import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Camera, 
  Upload, 
  RotateCcw, 
  Eye, 
  Sliders, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  RefreshCw, 
  Volume2, 
  Activity, 
  Zap, 
  X,
  FlipHorizontal
} from 'lucide-react';
import { soundEffects } from '../../utils/AudioFeedback';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useVoice } from '../../context/VoiceContext';
import { useHistory } from '../../context/HistoryContext';
import { PRESET_SCENARIOS } from '../../utils/aiVisionMock';

export default function CameraSystem({ 
  onClose,
  onAnalysisResult,
  initialCategory = 'scene',
  isOpen = true
}) {
  const { announce, triggerHaptic, getTextSizeClass } = useAccessibility();
  const { speak, stopSpeaking } = useVoice();
  const { addHistoryItem } = useHistory();

  // Camera & Stream States
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraFacing, setCameraFacing] = useState('environment'); // 'environment' (back) | 'user' (front)
  const [cameraError, setCameraError] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState(null);

  // Scene Monitoring Mode States (Every 5 to 10 seconds)
  const [monitoringActive, setMonitoringActive] = useState(false);
  const [captureInterval, setCaptureInterval] = useState(6); // Default 6 seconds (range: 5 to 10s)
  const [lastAnalysisTimestamp, setLastAnalysisTimestamp] = useState(null);
  const [secondsUntilNextCapture, setSecondsUntilNextCapture] = useState(6);
  const [analysisCount, setAnalysisCount] = useState(0);

  // DOM Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);
  const monitorTimerRef = useRef(null);
  const countdownTimerRef = useRef(null);

  // Start Camera Stream
  const startCamera = useCallback(async (facing = cameraFacing) => {
    setCameraError(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: facing,
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraActive(true);
        announce('Camera activated. Viewfinder live.');
      } else {
        throw new Error('Camera access not supported by browser.');
      }
    } catch (err) {
      console.warn('Camera stream error:', err);
      setCameraActive(false);
      setCameraError('Camera access unavailable. Using simulated vision mode.');
      announce('Camera access unavailable. Simulated vision mode activated.');
    }
  }, [cameraFacing, announce]);

  // Stop Camera Stream
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setMonitoringActive(false);
  }, []);

  // Initialize camera when component opens
  useEffect(() => {
    if (isOpen) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, startCamera, stopCamera]);

  // Flip Camera Front/Back
  const toggleCameraFacing = () => {
    soundEffects.playTap();
    const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(nextFacing);
    startCamera(nextFacing);
  };

  /**
   * Capture a single image frame from the video stream onto canvas
   */
  const captureImageFrame = useCallback(() => {
    soundEffects.playShutter();
    triggerHaptic([60, 40]);

    if (videoRef.current && canvasRef.current && cameraActive) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedImage(dataUrl);
      announce('Image captured. Preview ready.');
      return dataUrl;
    } else {
      // Fallback simulated capture from scenario presets
      const scenarios = PRESET_SCENARIOS[initialCategory] || PRESET_SCENARIOS.scene;
      const sample = scenarios[Math.floor(Math.random() * scenarios.length)];
      // Generate placeholder SVG image
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
        <rect width="640" height="480" fill="#0f172a"/>
        <text x="50%" y="45%" font-family="sans-serif" font-size="24" fill="#facc15" text-anchor="middle" font-weight="bold">${sample.title}</text>
        <text x="50%" y="55%" font-family="sans-serif" font-size="14" fill="#94a3b8" text-anchor="middle">SightMate Camera Capture Frame</text>
      </svg>`;
      const sampleUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      setCapturedImage(sampleUrl);
      announce('Simulated frame captured.');
      return sampleUrl;
    }
  }, [cameraActive, initialCategory, announce, triggerHaptic]);

  /**
   * Handle user local file image upload
   */
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    soundEffects.playTap();
    triggerHaptic([50]);
    announce(`Uploading ${file.name}`);

    const reader = new FileReader();
    reader.onload = (event) => {
      setCapturedImage(event.target.result);
      announce('Image uploaded successfully. Preview ready.');
    };
    reader.readAsDataURL(file);
  };

  /**
   * Retake image: discards preview and returns to live viewfinder
   */
  const handleRetake = () => {
    soundEffects.playTap();
    triggerHaptic([40]);
    setCapturedImage(null);
    setAiAnalysisResult(null);
    announce('Image cleared. Viewfinder active.');
  };

  /**
   * Sends captured/selected frame for AI Analysis
   */
  const processFrameWithAI = useCallback(async (isAutomatedMonitoring = false) => {
    setIsAnalyzing(true);
    if (!isAutomatedMonitoring) {
      soundEffects.playTap();
      triggerHaptic([80]);
      announce('Analyzing frame with AI vision engine...');
    }

    // Pick contextual response
    const scenarios = PRESET_SCENARIOS[initialCategory] || PRESET_SCENARIOS.scene;
    const resultItem = scenarios[Math.floor(Math.random() * scenarios.length)];

    await new Promise(r => setTimeout(r, 900));

    setIsAnalyzing(false);
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLastAnalysisTimestamp(timeFormatted);
    setAnalysisCount(prev => prev + 1);

    const formattedResult = {
      title: resultItem.title,
      description: resultItem.description,
      detectedText: resultItem.detectedText,
      timestamp: timeFormatted,
      confidence: Math.round((resultItem.confidence || 0.96) * 100),
      isAutomated: isAutomatedMonitoring
    };

    setAiAnalysisResult(formattedResult);
    soundEffects.playSuccess();

    const readout = resultItem.description || resultItem.detectedText;
    speak(readout);
    announce(readout);

    // Save into Activity History
    addHistoryItem({
      type: initialCategory,
      title: resultItem.title,
      category: isAutomatedMonitoring ? 'SCENE MONITORING' : 'CAMERA SCAN',
      summary: readout,
      details: `Interval: ${captureInterval}s • Timestamp: ${timeFormatted}`,
      confidence: `${formattedResult.confidence}%`
    });

    if (onAnalysisResult) {
      onAnalysisResult(formattedResult);
    }
  }, [initialCategory, announce, triggerHaptic, captureInterval, speak, addHistoryItem, onAnalysisResult]);

  /**
   * Scene Monitoring Mode:
   * Keeps camera active, extracts ONLY ONE frame every 5 to 10 seconds.
   * Prevents API exhaustion, battery drain, and heating.
   */
  useEffect(() => {
    if (!monitoringActive) {
      if (monitorTimerRef.current) clearInterval(monitorTimerRef.current);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      setSecondsUntilNextCapture(captureInterval);
      return;
    }

    announce(`Scene monitoring mode active. Analyzing 1 frame every ${captureInterval} seconds.`);
    triggerHaptic([100, 50, 100]);

    // Initial immediate single extraction
    captureImageFrame();
    processFrameWithAI(true);
    setSecondsUntilNextCapture(captureInterval);

    // Countdown tick timer (1s updates)
    countdownTimerRef.current = setInterval(() => {
      setSecondsUntilNextCapture((prev) => {
        if (prev <= 1) {
          // Timer reached: extract single frame
          captureImageFrame();
          processFrameWithAI(true);
          return captureInterval;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
      if (monitorTimerRef.current) clearInterval(monitorTimerRef.current);
    };
  }, [monitoringActive, captureInterval, captureImageFrame, processFrameWithAI, announce, triggerHaptic]);

  const toggleSceneMonitoring = () => {
    soundEffects.playTap();
    if (!monitoringActive) {
      setCapturedImage(null); // Return to live stream
      setMonitoringActive(true);
    } else {
      setMonitoringActive(false);
      announce('Scene monitoring stopped.');
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="card-element rounded-3xl bg-[#0c1322] border-2 border-slate-700 shadow-2xl overflow-hidden flex flex-col space-y-4 p-4 sm:p-5 max-w-xl mx-auto"
      role="region"
      aria-label="Reusable Camera and Scene Monitoring System"
    >
      {/* Hidden processing canvas */}
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      <input 
        ref={fileInputRef} 
        type="file" 
        accept="image/*" 
        onChange={handleImageUpload} 
        className="hidden" 
        aria-hidden="true" 
      />

      {/* Top Header & Mode Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-400/20 text-amber-400">
            <Camera className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <span>Assistive Camera System</span>
              {monitoringActive && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse">
                  Monitoring Active
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400">
              {monitoringActive 
                ? `Extracting 1 frame every ${captureInterval}s` 
                : capturedImage 
                ? 'Previewing captured image' 
                : 'Live accessibility viewfinder'}
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={() => {
              stopSpeaking();
              soundEffects.playTap();
              stopCamera();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
            aria-label="Close camera"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Main Viewfinder / Image Preview Box */}
      <div className="relative rounded-2xl bg-black aspect-video overflow-hidden border-2 border-slate-700 flex flex-col items-center justify-center text-center">
        {capturedImage ? (
          /* Preview Mode */
          <div className="relative w-full h-full">
            <img 
              src={capturedImage} 
              alt="Captured camera preview for assistive vision analysis" 
              className="w-full h-full object-cover" 
            />
            <div className="absolute top-3 left-3 bg-black/70 backdrop-blur px-2.5 py-1 rounded-lg border border-slate-700 text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Image Preview</span>
            </div>
          </div>
        ) : cameraActive ? (
          /* Live Camera Stream */
          <div className="relative w-full h-full">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className="w-full h-full object-cover" 
            />
            
            {/* Viewfinder Reticle Overlay */}
            <div className="absolute inset-4 pointer-events-none border border-dashed border-amber-400/40 rounded-xl flex items-center justify-center">
              {monitoringActive ? (
                <div className="bg-black/75 px-3 py-1.5 rounded-xl border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center gap-2">
                  <Activity className="w-4 h-4 animate-spin text-emerald-400" aria-hidden="true" />
                  <span>Next extraction in {secondsUntilNextCapture}s</span>
                </div>
              ) : (
                <span className="text-[11px] font-mono text-amber-300 bg-black/60 px-2 py-0.5 rounded">
                  AI TARGET READY
                </span>
              )}
            </div>

            {/* Camera Switcher Button */}
            <button
              onClick={toggleCameraFacing}
              className="absolute bottom-3 right-3 p-2.5 rounded-full bg-black/70 text-white border border-slate-700 hover:bg-black touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
              aria-label="Switch between front and back camera"
            >
              <FlipHorizontal className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          /* Camera Offline / Fallback View */
          <div className="p-6 space-y-2">
            <Camera className="w-12 h-12 mx-auto text-amber-400/80" aria-hidden="true" />
            <div className="text-sm font-bold text-white">Camera Standby / Simulated</div>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              {cameraError || 'Tap "Open Camera" to activate lens or upload an image file.'}
            </p>
            <button
              onClick={() => startCamera()}
              className="mt-2 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 touch-target focus-visible:ring-4 focus-visible:ring-white"
            >
              Activate Camera
            </button>
          </div>
        )}

        {/* Scanning laser beam animation during AI analysis */}
        {isAnalyzing && (
          <div className="absolute inset-x-0 h-1 bg-amber-400 shadow-[0_0_15px_#facc15] animate-bounce top-1/2" />
        )}
      </div>

      {/* Scene Monitoring Mode Control Panel */}
      <div className="p-4 rounded-2xl bg-black/40 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className={`w-4 h-4 ${monitoringActive ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} aria-hidden="true" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Scene Monitoring Mode
            </span>
          </div>

          <button
            role="switch"
            aria-checked={monitoringActive}
            onClick={toggleSceneMonitoring}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors flex items-center gap-1.5 touch-target focus-visible:ring-4 focus-visible:ring-amber-400 ${
              monitoringActive 
                ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20' 
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            aria-label={monitoringActive ? "Stop Scene Monitoring Mode" : "Start Scene Monitoring Mode"}
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{monitoringActive ? 'Active (Tap to Stop)' : 'Start Monitoring'}</span>
          </button>
        </div>

        {/* Interval Adjustment Slider (5 to 10 seconds) */}
        <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs font-medium text-slate-300">
            <label htmlFor="capture-interval-slider">
              Capture Interval: <strong className="text-amber-400">{captureInterval} seconds</strong>
            </label>
            <span className="text-[11px] text-slate-400 font-mono">Allowed: 5s - 10s</span>
          </div>

          <input
            id="capture-interval-slider"
            type="range"
            min="5"
            max="10"
            step="1"
            value={captureInterval}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10);
              setCaptureInterval(val);
              setSecondsUntilNextCapture(val);
            }}
            className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            aria-valuemin="5"
            aria-valuemax="10"
            aria-valuenow={captureInterval}
            aria-label={`Scene monitoring capture interval: ${captureInterval} seconds`}
          />

          <div className="flex justify-between text-[10px] text-slate-500 px-1 font-mono">
            <span>5s (Faster)</span>
            <span>7s</span>
            <span>10s (Maximum Battery Saver)</span>
          </div>
        </div>

        {/* Live Monitoring Status & Timestamp Display */}
        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Status</span>
            <span className="font-bold flex items-center gap-1.5 mt-0.5">
              <span className={`w-2 h-2 rounded-full ${monitoringActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
              <span className={monitoringActive ? 'text-emerald-400' : 'text-slate-400'}>
                {monitoringActive ? `Active (${secondsUntilNextCapture}s timer)` : 'Standby'}
              </span>
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Last Analysis</span>
            <span className="font-mono text-amber-300 font-bold block mt-0.5 truncate">
              {lastAnalysisTimestamp ? `${lastAnalysisTimestamp}` : 'Awaiting 1st scan'}
            </span>
          </div>
        </div>

        {/* Efficiency Notice */}
        <p className="text-[11px] text-slate-400 italic">
          Protects battery and AI quota by extracting single frames periodically rather than continuous video streams.
        </p>
      </div>

      {/* AI Vision Analysis Results Banner */}
      {aiAnalysisResult && (
        <div className="p-4 rounded-2xl bg-amber-400/15 border border-amber-400/40 text-slate-100 space-y-2.5 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-amber-400 font-bold text-xs uppercase tracking-wide">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{aiAnalysisResult.title}</span>
            </span>
            <span className="text-[11px] bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-full font-mono font-bold">
              {aiAnalysisResult.confidence}% Confidence
            </span>
          </div>

          <p className="text-sm font-semibold text-white leading-relaxed">
            "{aiAnalysisResult.description || aiAnalysisResult.detectedText}"
          </p>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <span>Analyzed at: {aiAnalysisResult.timestamp}</span>
            <button
              onClick={() => speak(aiAnalysisResult.description || aiAnalysisResult.detectedText)}
              className="text-amber-400 hover:text-amber-300 font-bold underline flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
              aria-label="Read description aloud again"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Read Again</span>
            </button>
          </div>
        </div>
      )}

      {/* Action Controls Toolbar */}
      <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-2.5">
        {capturedImage ? (
          /* Preview Actions */
          <>
            <button
              onClick={() => processFrameWithAI(false)}
              disabled={isAnalyzing}
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-sm shadow-lg shadow-amber-400/20 transition-all focus-visible:ring-4 focus-visible:ring-white touch-target disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Analyzing Image...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Send for AI Analysis</span>
                </>
              )}
            </button>

            <button
              onClick={handleRetake}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-all focus-visible:ring-4 focus-visible:ring-amber-400 touch-target"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retake Image</span>
            </button>
          </>
        ) : (
          /* Live Camera Actions */
          <>
            <button
              onClick={() => {
                const img = captureImageFrame();
                if (img) processFrameWithAI(false);
              }}
              disabled={isAnalyzing || monitoringActive}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-95 text-slate-950 font-black text-sm shadow-lg shadow-amber-400/20 transition-all focus-visible:ring-4 focus-visible:ring-white touch-target disabled:opacity-50"
            >
              <Camera className="w-5 h-5" aria-hidden="true" />
              <span>Capture & Analyze</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition-all focus-visible:ring-4 focus-visible:ring-amber-400 touch-target"
              aria-label="Upload photo from device storage"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Upload Image</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
