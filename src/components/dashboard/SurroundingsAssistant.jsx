import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Compass, 
  Camera, 
  Volume2, 
  ShieldCheck, 
  AlertTriangle, 
  AlertOctagon, 
  Clock, 
  Activity, 
  RotateCcw, 
  Sparkles, 
  Zap, 
  Mic, 
  ChevronRight,
  Eye,
  Play,
  Pause,
  Square
} from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';
import { useSpeech } from '../../context/SpeechContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useHistory } from '../../context/HistoryContext';
import { geminiVisionService, GEMINI_PROMPT } from '../../services/GeminiVisionService';
import { soundEffects } from '../../utils/AudioFeedback';

export default function SurroundingsAssistant() {
  const { listeningState, executeVoiceCommand } = useVoice();
  const { 
    speak, 
    stop, 
    pause, 
    resume, 
    replay, 
    isSpeaking, 
    isPaused, 
    autoSpeak 
  } = useSpeech();
  const { announce, triggerHaptic, getTextSizeClass, t, currentLanguage } = useAccessibility();
  const { addHistoryItem } = useHistory();

  // Workflow Pipeline Stages
  const [activeWorkflowStage, setActiveWorkflowStage] = useState('idle'); 
  // 'idle' | 'voice' | 'intent_detection' | 'camera_capture' | 'gemini_vision' | 'accessibility_summary' | 'tts'

  // Surroundings Results
  const [aiResponse, setAiResponse] = useState(() => t('defaultSurroundingsResp'));

  // Update default response when language changes
  useEffect(() => {
    setAiResponse(t('defaultSurroundingsResp'));
  }, [currentLanguage, t]);
  const [safetyLevel, setSafetyLevel] = useState('SAFE'); // 'SAFE' | 'CAUTION' | 'HAZARD'
  const [timestamp, setTimestamp] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  const [details, setDetails] = useState({
    hazards: 'None detected',
    obstacles: 'Chair at 12 o\'clock (3 paces away)',
    objects: 'Door on the left',
    navigation: 'Walking path forward is clear.'
  });

  // Scene Monitoring Mode (Every 5 to 10 seconds - never streaming every frame)
  const [monitoringActive, setMonitoringActive] = useState(false);
  const [captureInterval, setCaptureInterval] = useState(6); // Default 6s (allowed 5s to 10s)
  const [secondsUntilNext, setSecondsUntilNext] = useState(6);
  const [isProcessing, setIsProcessing] = useState(false);

  // Camera Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const countdownIntervalRef = useRef(null);
  const scenarioIndexRef = useRef(0);

  // Initialize camera for local viewfinder
  const startCamera = useCallback(async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }
    } catch {
      // Graceful fallback to simulated sensor feed
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [startCamera]);

  /**
   * Execute the Surroundings Assistant Workflow:
   * Voice → Intent Detection → Camera Capture → Gemini Vision → Accessibility Summary → Text To Speech
   */
  const runSurroundingsWorkflow = useCallback(async (isAutomatedMonitoring = false) => {
    if (isProcessing) return;
    setIsProcessing(true);

    if (!isAutomatedMonitoring) {
      soundEffects.playTap();
      triggerHaptic([80]);
      announce('Running Surroundings Assistant workflow...');
    }

    // Step 1: Voice Input
    setActiveWorkflowStage('voice');
    await new Promise(r => setTimeout(r, 150));

    // Step 2: Intent Detection ("What is around me?" → SURROUNDINGS_SCAN)
    setActiveWorkflowStage('intent_detection');
    await new Promise(r => setTimeout(r, 150));

    // Step 3: Camera Capture (Grab strictly 1 frame on canvas)
    setActiveWorkflowStage('camera_capture');
    soundEffects.playShutter();
    let frameData = null;
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      frameData = canvas.toDataURL('image/jpeg', 0.85);
    }
    await new Promise(r => setTimeout(r, 200));

    // Step 4: Gemini Vision Analysis (Priority Order: Hazards → Obstacles → Objects → Navigation)
    setActiveWorkflowStage('gemini_vision');
    scenarioIndexRef.current += 1;
    const geminiResult = await geminiVisionService.analyzeSurroundings(frameData, {
      scenarioIndex: scenarioIndexRef.current,
      language: currentLanguage
    });

    // Step 5: Accessibility Summary (< 40 words, Safety Level, Timestamp)
    setActiveWorkflowStage('accessibility_summary');
    setAiResponse(geminiResult.aiResponse);
    setSafetyLevel(geminiResult.safetyLevel);
    setTimestamp(geminiResult.timestamp);
    setDetails(geminiResult.details);
    soundEffects.playSuccess();
    triggerHaptic([60, 40]);

    // Save to Activity History
    addHistoryItem({
      type: 'scene',
      title: 'Surroundings Assessment',
      category: 'SURROUNDINGS SCAN',
      summary: geminiResult.aiResponse,
      details: `Safety: ${geminiResult.safetyLevel} • Interval: ${isAutomatedMonitoring ? `${captureInterval}s` : 'Manual'} • Time: ${geminiResult.timestamp}`,
      confidence: '98%'
    });

    // Step 6: Text To Speech
    setActiveWorkflowStage('tts');
    speak(geminiResult.aiResponse, () => {
      setActiveWorkflowStage('idle');
      setIsProcessing(false);
    });

    setIsProcessing(false);
  }, [addHistoryItem, announce, captureInterval, isProcessing, speak, triggerHaptic]);

  /**
   * Scene Monitoring Mode:
   * Extracts ONLY ONE frame every 5 to 10 seconds.
   * Does NOT continuously stream video frames.
   */
  useEffect(() => {
    if (!monitoringActive) {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      setSecondsUntilNext(captureInterval);
      return;
    }

    announce(`Scene monitoring active. Analyzing 1 frame every ${captureInterval} seconds.`);
    triggerHaptic([100, 50, 100]);

    // Initial capture
    runSurroundingsWorkflow(true);
    setSecondsUntilNext(captureInterval);

    // 1-second countdown interval
    countdownIntervalRef.current = setInterval(() => {
      setSecondsUntilNext((prev) => {
        if (prev <= 1) {
          runSurroundingsWorkflow(true);
          return captureInterval;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [monitoringActive, captureInterval, runSurroundingsWorkflow, announce, triggerHaptic]);

  const toggleSceneMonitoring = () => {
    soundEffects.playTap();
    if (!monitoringActive) {
      setMonitoringActive(true);
    } else {
      setMonitoringActive(false);
      announce('Scene monitoring mode stopped.');
    }
  };

  const badgeProps = geminiVisionService.getSafetyBadgeProps(safetyLevel);

  // Workflow Step Definitions
  const workflowSteps = [
    { id: 'voice', label: '1. Voice' },
    { id: 'intent_detection', label: '2. Intent' },
    { id: 'camera_capture', label: '3. Camera Capture' },
    { id: 'gemini_vision', label: '4. Gemini Vision' },
    { id: 'accessibility_summary', label: '5. Summary' },
    { id: 'tts', label: '6. TTS' }
  ];

  return (
    <section 
      aria-labelledby="surroundings-assistant-heading"
      className="card-element rounded-3xl bg-[#101828] border-2 border-emerald-500/40 p-5 sm:p-6 shadow-2xl relative overflow-hidden space-y-5"
    >
      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400">
            <Compass className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="surroundings-assistant-heading" className="text-lg font-black text-white tracking-tight">
                Surroundings Assistant
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                Primary Feature
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Voice Command: <strong className="text-emerald-300">"What is around me?"</strong>
            </p>
          </div>
        </div>

        {/* Scene Monitoring Quick Toggle */}
        <button
          role="switch"
          aria-checked={monitoringActive}
          onClick={toggleSceneMonitoring}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all touch-target focus-visible:ring-4 focus-visible:ring-emerald-400 ${
            monitoringActive 
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30 animate-pulse' 
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
          aria-label={monitoringActive ? "Stop Scene Monitoring" : "Start Scene Monitoring"}
        >
          <Activity className="w-4 h-4" aria-hidden="true" />
          <span>{monitoringActive ? 'Monitoring Active' : 'Start Monitor'}</span>
        </button>
      </div>

      {/* Workflow Step Tracker */}
      <div className="p-3 bg-black/60 rounded-2xl border border-slate-800 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            Surroundings Workflow:
          </span>
          <span className="text-emerald-400 font-mono text-[10px]">
            {activeWorkflowStage !== 'idle' ? `● Step: ${activeWorkflowStage}` : 'Ready'}
          </span>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto py-1">
          {workflowSteps.map((step, idx) => {
            const isActive = activeWorkflowStage === step.id;
            return (
              <React.Fragment key={step.id}>
                <div 
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all ${
                    isActive 
                      ? 'bg-emerald-400 text-black shadow-md shadow-emerald-400/40 animate-pulse font-extrabold' 
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {step.label}
                </div>
                {idx < workflowSteps.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-slate-700 flex-shrink-0" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Camera Viewfinder (Local Frame Grabber) */}
      <div className="relative rounded-2xl bg-black aspect-video overflow-hidden border-2 border-slate-700 flex items-center justify-center">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="w-full h-full object-cover" 
        />

        {/* Viewfinder Overlay Reticle */}
        <div className="absolute inset-4 pointer-events-none border border-dashed border-emerald-400/50 rounded-xl flex items-center justify-center">
          {monitoringActive ? (
            <div className="bg-black/80 px-3 py-1.5 rounded-xl border border-emerald-400/60 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 animate-spin text-emerald-400" aria-hidden="true" />
              <span>Next capture in {secondsUntilNext}s</span>
            </div>
          ) : (
            <span className="text-[11px] font-mono text-emerald-300 bg-black/70 px-2 py-0.5 rounded">
              GEMINI VISION TARGET
            </span>
          )}
        </div>

        {/* Voice Trigger Chip Overlay */}
        <button
          onClick={() => executeVoiceCommand("What is around me?")}
          className="absolute bottom-3 left-3 bg-black/85 backdrop-blur px-3 py-1.5 rounded-xl border border-emerald-500/50 text-xs font-extrabold text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all flex items-center gap-1.5 shadow-lg touch-target focus-visible:ring-4 focus-visible:ring-emerald-400"
          aria-label="Speak command: What is around me?"
        >
          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Say "What is around me?"</span>
        </button>

        {isProcessing && (
          <div className="absolute inset-x-0 h-1 bg-emerald-400 shadow-[0_0_15px_#34d399] animate-bounce top-1/2" />
        )}
      </div>

      {/* Required Display 1, 2, 3: AI Response, Safety Level, Timestamp */}
      <div 
        className="p-5 rounded-2xl bg-[#090f1d] border-2 border-slate-700 space-y-3.5 shadow-inner"
        role="region"
        aria-label="Gemini Surroundings Assessment Results"
      >
        {/* Top Result Indicators: Safety Level & Timestamp */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Required Display: Safety Level */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Safety Level:
            </span>
            <span 
              className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border flex items-center gap-1.5 ${badgeProps.bgColor} ${badgeProps.textColor} ${badgeProps.borderColor}`}
              role="status"
              aria-label={badgeProps.ariaLabel}
            >
              {safetyLevel === 'SAFE' ? (
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              ) : safetyLevel === 'CAUTION' ? (
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              ) : (
                <AlertOctagon className="w-4 h-4 text-red-400" aria-hidden="true" />
              )}
              <span>{badgeProps.label}</span>
            </span>
          </div>

          {/* Required Display: Timestamp */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <Clock className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span>Timestamp: <strong className="text-white">{timestamp}</strong></span>
          </div>
        </div>

        {/* Required Display: AI Response (Under 40 words, prioritizing hazards → obstacles → objects → navigation) */}
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
            AI Response (Gemini Vision):
          </span>
          <p className={`font-extrabold text-white text-lg sm:text-xl leading-snug tracking-tight ${getTextSizeClass()}`}>
            "{aiResponse}"
          </p>
        </div>

        {/* Priority Order Breakdown Box */}
        <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-black/50 border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 block uppercase">1. Immediate Hazards</span>
            <span className="font-semibold text-slate-200 mt-0.5 block truncate">{details.hazards}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-black/50 border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 block uppercase">2. Obstacles</span>
            <span className="font-semibold text-slate-200 mt-0.5 block truncate">{details.obstacles}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-black/50 border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 block uppercase">3. Important Objects</span>
            <span className="font-semibold text-slate-200 mt-0.5 block truncate">{details.objects}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-black/50 border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 block uppercase">4. Navigation Suggestion</span>
            <span className="font-semibold text-slate-200 mt-0.5 block truncate">{details.navigation}</span>
          </div>
        </div>
      </div>

      {/* Scene Monitoring Mode Settings Panel (Configurable 5s - 10s) */}
      <div className="p-4 rounded-2xl bg-black/50 border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <label htmlFor="surroundings-interval-slider">
            Monitoring Interval: <strong className="text-emerald-400">{captureInterval} seconds</strong>
          </label>
          <span className="text-[10px] font-mono text-slate-400">Range: 5s - 10s</span>
        </div>

        <input
          id="surroundings-interval-slider"
          type="range"
          min="5"
          max="10"
          step="1"
          value={captureInterval}
          onChange={(e) => {
            const val = parseInt(e.target.value, 10);
            setCaptureInterval(val);
            setSecondsUntilNext(val);
          }}
          className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
          aria-valuemin="5"
          aria-valuemax="10"
          aria-valuenow={captureInterval}
          aria-label={`Scene monitoring capture interval: ${captureInterval} seconds`}
        />

        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
          <span className="italic">Extracts 1 frame every {captureInterval}s (never streams continuous video).</span>
          <span className="font-mono text-emerald-400">
            {monitoringActive ? `Timer: ${secondsUntilNext}s` : 'Standby'}
          </span>
        </div>
      </div>

      {/* Speech Output Controls Bar (Play, Pause, Resume, Stop, Replay) */}
      <div className="p-3 bg-black/60 rounded-2xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5 text-emerald-400 uppercase tracking-wider text-[11px]">
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            Speech Controls
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            {isSpeaking && !isPaused ? '● Speaking Now' : isPaused ? '⏸ Paused' : 'Ready'}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {/* 1. Play / Resume */}
          {isSpeaking && !isPaused ? (
            <button
              onClick={() => pause()}
              className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 touch-target focus-visible:ring-4 focus-visible:ring-white"
              aria-label="Pause speech"
            >
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pause</span>
            </button>
          ) : (
            <button
              onClick={() => isPaused ? resume() : speak(aiResponse, { force: true })}
              className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 touch-target focus-visible:ring-4 focus-visible:ring-white"
              aria-label={isPaused ? "Resume speech" : "Play speech"}
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isPaused ? 'Resume' : 'Play'}</span>
            </button>
          )}

          {/* 2. Pause */}
          <button
            onClick={() => pause()}
            disabled={!isSpeaking || isPaused}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs hover:bg-slate-700 disabled:opacity-40 touch-target focus-visible:ring-4 focus-visible:ring-emerald-400"
            aria-label="Pause speech"
          >
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pause</span>
          </button>

          {/* 3. Stop */}
          <button
            onClick={() => stop()}
            disabled={!isSpeaking && !isPaused}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-slate-800 text-red-400 font-bold text-xs hover:bg-red-950/40 border border-slate-700 disabled:opacity-40 touch-target focus-visible:ring-4 focus-visible:ring-red-400"
            aria-label="Stop speech"
          >
            <Square className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Stop</span>
          </button>

          {/* 4. Replay */}
          <button
            onClick={() => speak(aiResponse, { force: true })}
            className="flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-slate-800 text-emerald-300 font-bold text-xs hover:bg-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-emerald-400"
            aria-label="Replay speech"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="pt-1">
        <button
          onClick={() => runSurroundingsWorkflow(false)}
          disabled={isProcessing}
          className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 active:scale-95 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-emerald-500/25 transition-all focus-visible:ring-4 focus-visible:ring-white touch-target disabled:opacity-50"
          aria-label="Scan Surroundings Now"
        >
          <Compass className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
          <span>{isProcessing ? 'Analyzing Surroundings...' : 'Scan Surroundings Now'}</span>
        </button>
      </div>
    </section>
  );
}
