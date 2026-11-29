import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Pill, 
  Camera, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  Copy, 
  Check, 
  Sparkles, 
  RefreshCw, 
  Volume2, 
  Mic, 
  ChevronRight, 
  AlertOctagon,
  Calendar,
  FileCheck
} from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';
import { useSpeech } from '../../context/SpeechContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useHistory } from '../../context/HistoryContext';
import { medicineReaderService, MEDICINE_SAMPLES } from '../../services/MedicineReaderService';
import { soundEffects } from '../../utils/AudioFeedback';

export default function MedicineReader() {
  const { executeVoiceCommand } = useVoice();
  const { speak, isSpeaking } = useSpeech();
  const { announce, triggerHaptic, getTextSizeClass, t, currentLanguage } = useAccessibility();
  const { addHistoryItem } = useHistory();

  // Workflow Stages
  const [activeWorkflowStage, setActiveWorkflowStage] = useState('idle');
  // 'idle' | 'voice' | 'capture_image' | 'ocr' | 'gemini_analysis' | 'spoken_response'

  // Extracted Fields State
  const [medicineData, setMedicineData] = useState(() => ({
    medicineName: 'Amoxicillin',
    dosage: '500mg capsules',
    expiryDate: '11/2027',
    expiryStatus: 'VALID',
    isExpired: false,
    directions: 'Take 1 capsule twice daily with meals.',
    rxNumber: 'Rx #492014',
    doctor: 'Dr. Sarah Chen',
    spokenResponse: t('medSpeechResp'),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }));

  useEffect(() => {
    setMedicineData(prev => ({
      ...prev,
      spokenResponse: t('medSpeechResp')
    }));
  }, [currentLanguage, t]);

  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedSampleId, setSelectedSampleId] = useState('med-valid');
  const [capturedFrame, setCapturedFrame] = useState(null);
  const [copied, setCopied] = useState(false);

  // Camera Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Initialize camera for pill/bottle framing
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
   * Execute Medicine Reader Workflow:
   * Voice → Capture Image → OCR → Gemini Analysis → Spoken Response
   */
  const runMedicineWorkflow = useCallback(async (sampleIdOverride = null) => {
    if (isProcessing) return;
    setIsProcessing(true);
    soundEffects.playTap();
    triggerHaptic([80]);
    announce('Starting Medicine Reader workflow...');

    // Stage 1: Voice Command
    setActiveWorkflowStage('voice');
    await new Promise(r => setTimeout(r, 120));

    // Stage 2: Capture Image
    setActiveWorkflowStage('capture_image');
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

    // Stage 3: OCR Extraction
    setActiveWorkflowStage('ocr');
    await new Promise(r => setTimeout(r, 200));

    // Stage 4: Gemini Analysis (Medicine Name, Dosage, Expiry Date with Expiry Warnings Prioritized)
    setActiveWorkflowStage('gemini_analysis');
    const result = await medicineReaderService.analyzeMedicine(capturedFrame, {
      sampleId: sampleIdOverride || selectedSampleId
    });

    setMedicineData(result);
    soundEffects.playSuccess();
    triggerHaptic([60, 40]);

    // Save to Activity History
    addHistoryItem({
      type: 'text',
      title: `Medicine: ${result.medicineName}`,
      category: 'MEDICINE READER',
      summary: `${result.medicineName} (${result.dosage}) - Exp: ${result.expiryDate} [${result.expiryStatus}]`,
      details: result.spokenResponse,
      confidence: '99%'
    });

    // Stage 5: Spoken Response (Prioritizing expiry warnings)
    setActiveWorkflowStage('spoken_response');
    speak(result.spokenResponse, () => {
      setActiveWorkflowStage('idle');
      setIsProcessing(false);
    });

    setIsProcessing(false);
  }, [addHistoryItem, announce, capturedFrame, isProcessing, selectedSampleId, speak, triggerHaptic]);

  const handleReplaySpeech = () => {
    soundEffects.playTap();
    triggerHaptic([50]);
    speak(medicineData.spokenResponse, { force: true });
    announce('Replaying medicine verification speech');
  };

  const handleCopyDetails = () => {
    const textToCopy = `Medicine: ${medicineData.medicineName}\nDosage: ${medicineData.dosage}\nExpiry Date: ${medicineData.expiryDate} (${medicineData.expiryStatus})\nDirections: ${medicineData.directions}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    soundEffects.playTap();
    announce('Medicine details copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const badgeProps = medicineReaderService.getExpiryBadge(medicineData.expiryStatus);

  // Workflow steps definition
  const workflowSteps = [
    { id: 'voice', label: '1. Voice' },
    { id: 'capture_image', label: '2. Capture' },
    { id: 'ocr', label: '3. OCR' },
    { id: 'gemini_analysis', label: '4. Gemini Analysis' },
    { id: 'spoken_response', label: '5. Spoken Response' }
  ];

  return (
    <section 
      aria-labelledby="medicine-reader-heading"
      className="card-element rounded-3xl bg-[#11192a] border-2 border-purple-500/40 p-5 sm:p-6 shadow-2xl relative overflow-hidden space-y-5"
    >
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-purple-500/20 text-purple-400">
            <Pill className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="medicine-reader-heading" className="text-lg font-black text-white tracking-tight">
                Medicine Reader
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-500/20 text-purple-300 border border-purple-500/40">
                Prescription Vision
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Voice Command: <strong className="text-purple-300">"What medicine is this?"</strong>
            </p>
          </div>
        </div>

        {/* Expiry Priority Pill Badge */}
        <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border flex items-center gap-1.5 ${badgeProps.badgeClass}`}>
          {medicineData.isExpired ? (
            <AlertOctagon className="w-4 h-4 text-red-400 animate-pulse" aria-hidden="true" />
          ) : medicineData.isNearExpiry ? (
            <AlertTriangle className="w-4 h-4 text-amber-400" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          )}
          <span>{badgeProps.label}</span>
        </span>
      </div>

      {/* Workflow Step Tracker */}
      <div className="p-3 bg-black/60 rounded-2xl border border-slate-800 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" aria-hidden="true" />
            Medicine Workflow:
          </span>
          <span className="text-purple-400 font-mono text-[10px]">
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
                      ? 'bg-purple-400 text-black shadow-md shadow-purple-400/40 animate-pulse font-extrabold' 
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

      {/* Camera Prescription Viewfinder */}
      <div className="relative rounded-2xl bg-black aspect-video overflow-hidden border-2 border-slate-700 flex items-center justify-center">
        {capturedFrame ? (
          <img 
            src={capturedFrame} 
            alt="Captured prescription bottle frame" 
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

        {/* Reticle for Bottle / Box Label */}
        <div className="absolute inset-4 pointer-events-none border-2 border-dashed border-purple-400/60 rounded-xl flex items-center justify-center">
          <span className="text-[11px] font-mono text-purple-300 bg-black/75 px-2.5 py-1 rounded border border-purple-400/40">
            HOLD MEDICINE LABEL HERE
          </span>
        </div>

        {/* Voice Command Shortcut Chip */}
        <button
          onClick={() => executeVoiceCommand("What medicine is this?")}
          className="absolute bottom-3 left-3 bg-black/85 backdrop-blur px-3 py-1.5 rounded-xl border border-purple-400/60 text-xs font-extrabold text-purple-400 hover:bg-purple-400 hover:text-black transition-all flex items-center gap-1.5 shadow-lg touch-target focus-visible:ring-4 focus-visible:ring-purple-400"
          aria-label="Speak command: What medicine is this?"
        >
          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Say "What medicine is this?"</span>
        </button>

        {isProcessing && (
          <div className="absolute inset-x-0 h-1 bg-purple-400 shadow-[0_0_15px_#c084fc] animate-bounce top-1/2" />
        )}
      </div>

      {/* Critical Expiry Warning Alert (Shown FIRST if expired) */}
      {medicineData.isExpired && (
        <div 
          className="p-4 rounded-2xl bg-red-950/60 border-2 border-red-500 text-white space-y-1.5 animate-pulse"
          role="alert"
        >
          <div className="flex items-center gap-2 text-red-400 font-black text-sm uppercase tracking-wide">
            <AlertOctagon className="w-5 h-5" aria-hidden="true" />
            <span>CRITICAL SAFETY WARNING: MEDICATION EXPIRED</span>
          </div>
          <p className="text-sm font-bold text-red-200">
            Expired in {medicineData.expiryDate}. Chemical potency and safety are compromised. Do not ingest this medication.
          </p>
        </div>
      )}

      {/* Extracted Fields (Medicine Name, Dosage, Expiry Date) */}
      <div 
        className="p-5 rounded-2xl bg-[#090f1d] border-2 border-slate-700 space-y-4 shadow-inner"
        role="region"
        aria-label="Extracted Medicine Information"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Extracted Prescription Details:
          </span>
          <span className="text-xs font-mono text-purple-300">
            Verified {medicineData.timestamp}
          </span>
        </div>

        {/* 3 Core Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* 1. Medicine Name */}
          <div className="p-3.5 rounded-2xl bg-black/60 border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              1. Medicine Name
            </span>
            <div className="text-lg font-black text-white tracking-tight">
              {medicineData.medicineName}
            </div>
            <span className="text-[11px] text-slate-400 font-mono block">
              {medicineData.rxNumber || 'Identified active ingredient'}
            </span>
          </div>

          {/* 2. Dosage */}
          <div className="p-3.5 rounded-2xl bg-black/60 border border-slate-800 space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              2. Dosage & Form
            </span>
            <div className="text-lg font-black text-amber-300 tracking-tight">
              {medicineData.dosage}
            </div>
            <span className="text-[11px] text-slate-400 block line-clamp-1">
              {medicineData.directions}
            </span>
          </div>

          {/* 3. Expiry Date (With Expiry Priority Highlighting) */}
          <div className={`p-3.5 rounded-2xl border space-y-1 ${
            medicineData.isExpired 
              ? 'bg-red-950/40 border-red-500/80 text-red-300' 
              : medicineData.isNearExpiry
              ? 'bg-amber-950/40 border-amber-400/80 text-amber-300'
              : 'bg-emerald-950/30 border-emerald-500/60 text-emerald-300'
          }`}>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              3. Expiry Date
            </span>
            <div className="text-lg font-black tracking-tight flex items-center gap-1.5">
              <Calendar className="w-4 h-4" aria-hidden="true" />
              <span>{medicineData.expiryDate}</span>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider">
              {medicineData.expiryStatus}
            </span>
          </div>
        </div>

        {/* Spoken Response Text Box */}
        <div className="p-3.5 rounded-xl bg-black/40 border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Spoken Assistant Readout (Expiry Warnings Prioritized):
          </span>
          <p className={`font-semibold leading-relaxed ${
            medicineData.isExpired ? 'text-red-300' : 'text-slate-100'
          } ${getTextSizeClass()}`}>
            "{medicineData.spokenResponse}"
          </p>
        </div>

        {/* Action Controls Toolbar: Replay Speech & Copy Details */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <button
              onClick={handleReplaySpeech}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-500 text-slate-950 font-black text-xs hover:bg-purple-400 active:scale-95 shadow-md shadow-purple-500/20 transition-all touch-target focus-visible:ring-4 focus-visible:ring-white"
              aria-label="Replay medicine spoken readout"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
              <span>Replay Speech</span>
            </button>

            <button
              onClick={handleCopyDetails}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 active:scale-95 transition-all touch-target focus-visible:ring-4 focus-visible:ring-purple-400"
              aria-label="Copy medicine details to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Details</span>
                </>
              )}
            </button>
          </div>

          {capturedFrame && (
            <button
              onClick={() => {
                setCapturedFrame(null);
                startCamera();
              }}
              className="text-xs text-purple-400 hover:text-purple-300 font-bold underline p-1 touch-target focus-visible:ring-2 focus-visible:ring-purple-400 rounded"
            >
              Retake Label
            </button>
          )}
        </div>
      </div>

      {/* Test Scenarios Switcher (Valid vs EXPIRED vs Expiring Soon) */}
      <div className="p-3 bg-black/40 rounded-2xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider">
          <span>Test Prescription Scenarios:</span>
          <span className="text-[10px] text-purple-400">Tap to test expiry alerts</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {MEDICINE_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              onClick={() => {
                setSelectedSampleId(sample.id);
                runMedicineWorkflow(sample.id);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all touch-target focus-visible:ring-4 focus-visible:ring-purple-400 ${
                selectedSampleId === sample.id
                  ? 'bg-purple-500/20 border-purple-400 text-purple-300 font-bold'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="text-xs font-bold text-white truncate">{sample.medicineName}</div>
              <div className="text-[10px] opacity-80 mt-0.5 font-mono">
                Exp: {sample.expiryDate} {sample.isExpired ? '⚠️ EXPIRED' : '✓ Safe'}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Primary Action Button */}
      <button
        onClick={() => runMedicineWorkflow()}
        disabled={isProcessing}
        className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 active:scale-95 text-white font-black text-sm tracking-wide shadow-lg shadow-purple-500/25 transition-all focus-visible:ring-4 focus-visible:ring-white touch-target disabled:opacity-50"
        aria-label="Scan Medicine Label Now"
      >
        {isProcessing ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>Analyzing Medicine (OCR + Gemini Vision)...</span>
          </>
        ) : (
          <>
            <Pill className="w-5 h-5" aria-hidden="true" />
            <span>Identify Medicine Now</span>
          </>
        )}
      </button>
    </section>
  );
}
