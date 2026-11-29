import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Eye, 
  Camera, 
  Volume2, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  RotateCcw, 
  Sparkles, 
  RefreshCw, 
  Compass, 
  Mic, 
  ChevronRight, 
  Search,
  Crosshair,
  Key,
  Smartphone,
  Milk,
  Navigation as NavigationIcon
} from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';
import { useSpeech } from '../../context/SpeechContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useHistory } from '../../context/HistoryContext';
import { objectFinderService, OBJECT_PRESETS } from '../../services/ObjectFinderService';
import { soundEffects } from '../../utils/AudioFeedback';

export default function ObjectFinder() {
  const { executeVoiceCommand } = useVoice();
  const { speak, isSpeaking } = useSpeech();
  const { announce, triggerHaptic, getTextSizeClass, t, currentLanguage } = useAccessibility();
  const { addHistoryItem } = useHistory();

  // Workflow Pipeline Stages
  const [activeWorkflowStage, setActiveWorkflowStage] = useState('idle');
  // 'idle' | 'voice' | 'object_extraction' | 'image_capture' | 'gemini_vision' | 'object_localization'

  // Target & Localization States
  const [targetObject, setTargetObject] = useState('water bottle');
  const [localizationResult, setLocalizationResult] = useState(() => ({
    targetObject: 'water bottle',
    foundStatus: 'FOUND', // 'FOUND' | 'NOT_FOUND'
    isFound: true,
    suggestedDirection: 'Slightly right of center',
    clockDirection: '1 o\'clock',
    distance: '20 inches (50 cm)',
    confidence: '98%',
    spokenResponse: t('objBottleFound'),
    boundingBox: { x: 58, y: 38, width: 22, height: 45 },
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }));

  useEffect(() => {
    setLocalizationResult(prev => ({
      ...prev,
      spokenResponse: t('objBottleFound')
    }));
  }, [currentLanguage, t]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedFrame, setCapturedFrame] = useState(null);

  // Camera Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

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
      // Graceful fallback
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [startCamera]);

  /**
   * Run Object Finder Workflow:
   * Voice → Object Extraction → Image Capture → Gemini Vision → Object Localization
   */
  const runObjectFinderWorkflow = useCallback(async (spokenQuery = null) => {
    if (isProcessing) return;
    setIsProcessing(true);
    soundEffects.playTap();
    triggerHaptic([80]);

    // Stage 1: Voice Input
    setActiveWorkflowStage('voice');
    await new Promise(r => setTimeout(r, 120));

    // Stage 2: Object Extraction
    setActiveWorkflowStage('object_extraction');
    const extracted = spokenQuery 
      ? objectFinderService.extractTargetObject(spokenQuery) 
      : targetObject;
    setTargetObject(extracted);
    announce(`Searching for ${extracted}...`);
    await new Promise(r => setTimeout(r, 150));

    // Stage 3: Image Capture
    setActiveWorkflowStage('image_capture');
    soundEffects.playShutter();
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      setCapturedFrame(canvas.toDataURL('image/jpeg', 0.85));
    }
    await new Promise(r => setTimeout(r, 160));

    // Stage 4: Gemini Vision Analysis
    setActiveWorkflowStage('gemini_vision');
    await new Promise(r => setTimeout(r, 200));

    // Stage 5: Object Localization
    setActiveWorkflowStage('object_localization');
    const result = await objectFinderService.localizeObject(extracted, capturedFrame);
    setLocalizationResult(result);
    soundEffects.playSuccess();
    triggerHaptic([60, 40]);

    // Save to Activity History
    addHistoryItem({
      type: 'object',
      title: `Located: ${result.targetObject}`,
      category: 'OBJECT FINDER',
      summary: result.spokenResponse,
      details: `Status: ${result.foundStatus} • Direction: ${result.suggestedDirection} • Confidence: ${result.confidence}`,
      confidence: result.confidence
    });

    // Spoken Response via Central Speech Service
    speak(result.spokenResponse, () => {
      setActiveWorkflowStage('idle');
      setIsProcessing(false);
    });

    setIsProcessing(false);
  }, [addHistoryItem, announce, capturedFrame, isProcessing, speak, targetObject, triggerHaptic]);

  const handleReplaySpeech = () => {
    soundEffects.playTap();
    triggerHaptic([50]);
    speak(localizationResult.spokenResponse, { force: true });
    announce('Replaying object direction guidance');
  };

  const statusBadge = objectFinderService.getStatusBadge(localizationResult.isFound);

  // Workflow steps definition
  const workflowSteps = [
    { id: 'voice', label: '1. Voice' },
    { id: 'object_extraction', label: '2. Extract Object' },
    { id: 'image_capture', label: '3. Capture' },
    { id: 'gemini_vision', label: '4. Gemini Vision' },
    { id: 'object_localization', label: '5. Localization' }
  ];

  // Quick Preset Test Buttons matching user's commands
  const sampleCommands = [
    { text: 'Find my bottle', target: 'water bottle', icon: Milk },
    { text: 'Find my keys', target: 'keys', icon: Key },
    { text: 'Find my phone', target: 'phone', icon: Smartphone }
  ];

  return (
    <section 
      aria-labelledby="object-finder-heading"
      className="card-element rounded-3xl bg-[#11192a] border-2 border-sky-500/40 p-5 sm:p-6 shadow-2xl relative overflow-hidden space-y-5"
    >
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-sky-500/20 text-sky-400">
            <Search className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="object-finder-heading" className="text-lg font-black text-white tracking-tight">
                Object Finder
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-sky-500/20 text-sky-300 border border-sky-500/40">
                Spatial Guidance
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Voice: <strong className="text-sky-300">"Find my keys" • "Find my bottle" • "Find my phone"</strong>
            </p>
          </div>
        </div>

        {/* Found / Not Found Status Display Badge */}
        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border flex items-center gap-1.5 ${statusBadge.badgeClass}`}>
          {localizationResult.isFound ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-400" aria-hidden="true" />
          )}
          <span>{statusBadge.label}</span>
        </span>
      </div>

      {/* Workflow Step Tracker */}
      <div className="p-3 bg-black/60 rounded-2xl border border-slate-800 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />
            Finder Pipeline:
          </span>
          <span className="text-sky-400 font-mono text-[10px]">
            {activeWorkflowStage !== 'idle' ? `● ${activeWorkflowStage}` : 'Ready'}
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
                      ? 'bg-sky-400 text-black shadow-md shadow-sky-400/40 animate-pulse font-extrabold' 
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

      {/* Camera Viewfinder with Object Localization Bounding Box */}
      <div className="relative rounded-2xl bg-black aspect-video overflow-hidden border-2 border-slate-700 flex items-center justify-center">
        {capturedFrame ? (
          <img 
            src={capturedFrame} 
            alt={`Captured frame locating ${targetObject}`} 
            className="w-full h-full object-cover" 
          />
        ) : (
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-full h-full object-cover" 
          />
        )}

        {/* Spatial Bounding Box Reticle Overlay (Where object is detected) */}
        {localizationResult.isFound && localizationResult.boundingBox && (
          <div 
            style={{
              left: `${localizationResult.boundingBox.x}%`,
              top: `${localizationResult.boundingBox.y}%`,
              width: `${localizationResult.boundingBox.width}%`,
              height: `${localizationResult.boundingBox.height}%`
            }}
            className="absolute border-2 border-sky-400 bg-sky-400/15 rounded-xl shadow-[0_0_15px_#38bdf8] flex items-start justify-center p-1 animate-pulse pointer-events-none"
          >
            <span className="bg-sky-500 text-black font-black text-[10px] px-1.5 py-0.2 rounded uppercase tracking-tighter">
              {localizationResult.targetObject}
            </span>
          </div>
        )}

        {/* Center Target Crosshair */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <Crosshair className="w-8 h-8 text-white/30 stroke-1" aria-hidden="true" />
        </div>

        {/* Voice Trigger Chip Overlay */}
        <button
          onClick={() => executeVoiceCommand(`Find my ${targetObject}`)}
          className="absolute bottom-3 left-3 bg-black/85 backdrop-blur px-3 py-1.5 rounded-xl border border-sky-400/60 text-xs font-extrabold text-sky-400 hover:bg-sky-400 hover:text-black transition-all flex items-center gap-1.5 shadow-lg touch-target focus-visible:ring-4 focus-visible:ring-sky-400"
          aria-label={`Speak command: Find my ${targetObject}`}
        >
          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Say "Find my {targetObject}"</span>
        </button>

        {isProcessing && (
          <div className="absolute inset-x-0 h-1 bg-sky-400 shadow-[0_0_15px_#38bdf8] animate-bounce top-1/2" />
        )}
      </div>

      {/* Required Displays: 1. Found / Not Found, 2. Suggested direction, 3. Confidence indicator */}
      <div 
        className="p-5 rounded-2xl bg-[#090f1d] border-2 border-slate-700 space-y-4 shadow-inner"
        role="region"
        aria-label="Object Localization Guidance Results"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Display 1: Found / Not Found */}
          <div className="p-3.5 rounded-2xl bg-black/60 border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              1. Detection Status
            </span>
            <div className={`text-base font-black tracking-tight ${localizationResult.isFound ? 'text-emerald-400' : 'text-amber-400'}`}>
              {localizationResult.isFound ? 'Found in View ✓' : 'Not Detected in View'}
            </div>
            <span className="text-[11px] text-slate-400 font-mono block">
              Target: {localizationResult.targetObject}
            </span>
          </div>

          {/* Display 2: Suggested Direction */}
          <div className="p-3.5 rounded-2xl bg-black/60 border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block flex items-center gap-1">
              <NavigationIcon className="w-3 h-3 text-sky-400" aria-hidden="true" />
              2. Suggested Direction
            </span>
            <div className="text-base font-black text-sky-300 tracking-tight">
              {localizationResult.suggestedDirection}
            </div>
            <span className="text-[11px] text-slate-400 block font-mono">
              Clock: {localizationResult.clockDirection} • {localizationResult.distance}
            </span>
          </div>

          {/* Display 3: Confidence Indicator */}
          <div className="p-3.5 rounded-2xl bg-black/60 border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              3. Confidence Indicator
            </span>
            <div className="text-base font-black text-emerald-400 tracking-tight font-mono">
              {localizationResult.confidence}
            </div>
            <span className="text-[11px] text-slate-400 block font-mono">
              Timestamp: {localizationResult.timestamp}
            </span>
          </div>
        </div>

        {/* Spoken Response Readout (e.g. "Water bottle appears slightly right of center.") */}
        <div className="p-3.5 rounded-xl bg-black/40 border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Spoken Spatial Guidance Response:
          </span>
          <p className={`font-extrabold text-white text-base sm:text-lg leading-snug ${getTextSizeClass()}`}>
            "{localizationResult.spokenResponse}"
          </p>
        </div>

        {/* Action Controls: Replay Guidance Speech */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 flex-wrap">
          <button
            onClick={handleReplaySpeech}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-400 text-slate-950 font-black text-xs hover:bg-sky-300 active:scale-95 shadow-md shadow-sky-400/20 transition-all touch-target focus-visible:ring-4 focus-visible:ring-white"
            aria-label="Replay directional guidance speech"
          >
            <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
            <span>Replay Direction Speech</span>
          </button>

          {capturedFrame && (
            <button
              onClick={() => {
                setCapturedFrame(null);
                startCamera();
              }}
              className="text-xs text-sky-400 hover:text-sky-300 font-bold underline p-1 touch-target focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
            >
              Scan Again
            </button>
          )}
        </div>
      </div>

      {/* One-Tap Voice Command Preset Triggers */}
      <div className="p-3 bg-black/40 rounded-2xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
          <span>Supported Object Finder Commands:</span>
          <span className="text-[10px] text-sky-400">Tap to search</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {sampleCommands.map((cmd) => (
            <button
              key={cmd.text}
              onClick={() => {
                setTargetObject(cmd.target);
                runObjectFinderWorkflow(cmd.text);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all touch-target focus-visible:ring-4 focus-visible:ring-sky-400 flex flex-col justify-between ${
                targetObject === cmd.target
                  ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
              aria-label={`Search for ${cmd.target}`}
            >
              <cmd.icon className="w-4 h-4 text-sky-400 mb-1" aria-hidden="true" />
              <div className="text-xs font-bold text-white">"{cmd.text}"</div>
            </button>
          ))}
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        onClick={() => runObjectFinderWorkflow()}
        disabled={isProcessing}
        className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 active:scale-95 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-sky-500/25 transition-all focus-visible:ring-4 focus-visible:ring-white touch-target disabled:opacity-50"
        aria-label="Find Target Object Now"
      >
        {isProcessing ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>Locating {targetObject} (Gemini Vision)...</span>
          </>
        ) : (
          <>
            <Search className="w-5 h-5" aria-hidden="true" />
            <span>Locate {targetObject} Now</span>
          </>
        )}
      </button>
    </section>
  );
}
