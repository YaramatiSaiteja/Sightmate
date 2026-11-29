import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  FileText, 
  Camera, 
  Upload, 
  Volume2, 
  Copy, 
  Check, 
  RotateCcw, 
  AlertTriangle, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  Eye, 
  Zap, 
  Mic, 
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';
import { useSpeech } from '../../context/SpeechContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useHistory } from '../../context/HistoryContext';
import { documentOCRService } from '../../services/DocumentOCRService';
import { soundEffects } from '../../utils/AudioFeedback';

export default function DocumentReader() {
  const { executeVoiceCommand } = useVoice();
  const { speak, isSpeaking, stop } = useSpeech();
  const { announce, triggerHaptic, getTextSizeClass, t, currentLanguage } = useAccessibility();
  const { addHistoryItem } = useHistory();

  // Workflow Pipeline Stage
  const [activeWorkflowStage, setActiveWorkflowStage] = useState('idle');
  // 'idle' | 'voice' | 'intent_detection' | 'camera_capture' | 'ocr_extraction' | 'text_cleanup' | 'tts'

  // Document State
  const [capturedImage, setCapturedImage] = useState(null);
  const [extractedText, setExtractedText] = useState(() => t('sampleText'));

  // Sync sample text when language switches
  useEffect(() => {
    setExtractedText(t('sampleText'));
  }, [currentLanguage, t]);
  const [rawOcrText, setRawOcrText] = useState('');
  const [confidence, setConfidence] = useState(96);
  const [wordCount, setWordCount] = useState(32);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [copied, setCopied] = useState(false);

  // Quality & Blur Handling States
  const [isBlurry, setIsBlurry] = useState(false);
  const [blurScore, setBlurScore] = useState(82);
  const [isLowQuality, setIsLowQuality] = useState(false);
  const [qualityNotice, setQualityNotice] = useState(null);
  const [enhancedPreview, setEnhancedPreview] = useState(null);

  // Camera Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  // Initialize camera for document framing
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
   * Execute Document Reader Workflow:
   * Voice → Intent Detection → Camera Capture → OCR Extraction → Text Cleanup → Text To Speech
   */
  const runDocumentWorkflow = useCallback(async (imageInput = null) => {
    if (isProcessing) return;
    setIsProcessing(true);
    soundEffects.playTap();
    triggerHaptic([80]);
    announce('Starting Document Reader workflow...');

    // Stage 1: Voice
    setActiveWorkflowStage('voice');
    await new Promise(r => setTimeout(r, 120));

    // Stage 2: Intent Detection
    setActiveWorkflowStage('intent_detection');
    await new Promise(r => setTimeout(r, 150));

    // Stage 3: Camera Capture
    setActiveWorkflowStage('camera_capture');
    soundEffects.playShutter();
    let imageToProcess = imageInput;

    if (!imageToProcess && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      imageToProcess = canvas;
      setCapturedImage(canvas.toDataURL('image/jpeg', 0.9));
    }

    await new Promise(r => setTimeout(r, 180));

    // Stage 4: OCR Extraction via Tesseract.js & Preprocessing
    setActiveWorkflowStage('ocr_extraction');

    try {
      const ocrResult = await documentOCRService.extractDocumentText(
        imageToProcess || canvasRef.current,
        (progressInfo) => {
          setOcrProgress(Math.round((progressInfo.progress || 0) * 100));
          setProgressMessage(progressInfo.message || 'Processing document...');
        }
      );

      // Stage 5: Text Cleanup
      setActiveWorkflowStage('text_cleanup');
      setRawOcrText(ocrResult.rawText);
      setExtractedText(ocrResult.cleanedText);
      setConfidence(ocrResult.confidence);
      setWordCount(ocrResult.wordCount);
      setIsBlurry(ocrResult.isBlurry);
      setBlurScore(ocrResult.blurScore);
      setIsLowQuality(ocrResult.isLowQuality);
      setQualityNotice(ocrResult.qualityNotice);
      setEnhancedPreview(ocrResult.preprocessedImage);

      soundEffects.playSuccess();
      triggerHaptic([60, 40]);

      // Save to Activity History
      addHistoryItem({
        type: 'text',
        title: 'Document OCR Scan',
        category: 'DOCUMENT READER',
        summary: ocrResult.cleanedText.slice(0, 120) + (ocrResult.cleanedText.length > 120 ? '...' : ''),
        details: `Words: ${ocrResult.wordCount} • Confidence: ${ocrResult.confidence}% • Clarity: ${ocrResult.blurScore}/100`,
        confidence: `${ocrResult.confidence}%`
      });

      // Stage 6: Text To Speech
      setActiveWorkflowStage('tts');
      let speechOutput = ocrResult.cleanedText;
      if (ocrResult.qualityNotice) {
        speechOutput = `${ocrResult.qualityNotice} Here is what was read: ${ocrResult.cleanedText}`;
      }

      speak(speechOutput, () => {
        setActiveWorkflowStage('idle');
        setIsProcessing(false);
      });
    } catch (err) {
      console.warn('OCR execution failure:', err);
      announce('Document reading error. Please try again with clear lighting.');
    } finally {
      setIsProcessing(false);
      setActiveWorkflowStage('idle');
    }
  }, [addHistoryItem, announce, isProcessing, speak, triggerHaptic]);

  // Handle local file image upload
  const handleUploadImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    soundEffects.playTap();
    announce(`Uploading ${file.name} for document analysis`);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setCapturedImage(event.target.result);
        runDocumentWorkflow(img);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Replay speech
  const handleReplay = () => {
    soundEffects.playTap();
    triggerHaptic([50]);
    speak(extractedText, { force: true });
    announce('Replaying document reading');
  };

  // Copy text to clipboard
  const handleCopy = () => {
    if (!extractedText) return;
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    soundEffects.playTap();
    announce('Document text copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  // Workflow Steps
  const workflowSteps = [
    { id: 'voice', label: '1. Voice' },
    { id: 'intent_detection', label: '2. Intent' },
    { id: 'camera_capture', label: '3. Camera Capture' },
    { id: 'ocr_extraction', label: '4. Tesseract OCR' },
    { id: 'text_cleanup', label: '5. Text Cleanup' },
    { id: 'tts', label: '6. Text To Speech' }
  ];

  return (
    <section 
      aria-labelledby="document-reader-heading"
      className="card-element rounded-3xl bg-[#11192a] border-2 border-amber-400/40 p-5 sm:p-6 shadow-2xl relative overflow-hidden space-y-5"
    >
      {/* Hidden processing canvas & file input */}
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      <input 
        ref={fileInputRef} 
        type="file" 
        accept="image/*" 
        onChange={handleUploadImage} 
        className="hidden" 
        aria-hidden="true" 
      />

      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-amber-400/20 text-amber-400">
            <FileText className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 id="document-reader-heading" className="text-lg font-black text-white tracking-tight">
                Document Reader (Tesseract.js)
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-400/20 text-amber-300 border border-amber-400/40">
                OCR Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Voice Command: <strong className="text-amber-300">"Read this document"</strong>
            </p>
          </div>
        </div>

        {/* Upload Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
          aria-label="Upload document image from storage"
        >
          <Upload className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          <span>Upload</span>
        </button>
      </div>

      {/* Workflow Step Tracker */}
      <div className="p-3 bg-black/60 rounded-2xl border border-slate-800 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            Document OCR Workflow:
          </span>
          <span className="text-amber-400 font-mono text-[10px]">
            {activeWorkflowStage !== 'idle' ? `● ${activeWorkflowStage}` : 'Standby'}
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
                      ? 'bg-amber-400 text-black shadow-md shadow-amber-400/40 animate-pulse font-extrabold' 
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

      {/* Camera Document Viewfinder */}
      <div className="relative rounded-2xl bg-black aspect-video overflow-hidden border-2 border-slate-700 flex items-center justify-center">
        {capturedImage ? (
          <img 
            src={capturedImage} 
            alt="Captured document for OCR processing" 
            className="w-full h-full object-contain" 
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

        {/* Framing Guides */}
        <div className="absolute inset-4 pointer-events-none border-2 border-dashed border-amber-400/60 rounded-xl flex items-center justify-center">
          <span className="text-[11px] font-mono text-amber-300 bg-black/75 px-2.5 py-1 rounded border border-amber-400/40">
            ALIGN DOCUMENT HERE
          </span>
        </div>

        {/* Voice Command Shortcut Chip */}
        <button
          onClick={() => executeVoiceCommand("Read this document")}
          className="absolute bottom-3 left-3 bg-black/85 backdrop-blur px-3 py-1.5 rounded-xl border border-amber-400/60 text-xs font-extrabold text-amber-400 hover:bg-amber-400 hover:text-black transition-all flex items-center gap-1.5 shadow-lg touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
          aria-label="Speak command: Read this document"
        >
          <Mic className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Say "Read this document"</span>
        </button>

        {isProcessing && (
          <div className="absolute inset-x-0 h-1 bg-amber-400 shadow-[0_0_15px_#facc15] animate-bounce top-1/2" />
        )}
      </div>

      {/* Low-Quality / Blurry Document Warning & Quality Notice */}
      {(isBlurry || isLowQuality || qualityNotice) && (
        <div 
          className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-400/60 text-amber-200 text-xs space-y-1.5 animate-fade-in"
          role="alert"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <span>{isBlurry ? 'Blurry Document Detected' : 'Low Contrast / Lighting Notice'}</span>
            </span>
            <span className="font-mono text-[11px] bg-amber-400/20 px-2 py-0.5 rounded-full">
              Clarity: {blurScore}/100
            </span>
          </div>
          <p className="font-medium text-slate-200">
            {qualityNotice || 'Image contrast has been automatically enhanced to maximize OCR text legibility.'}
          </p>
        </div>
      )}

      {/* Extracted & Displayed Text Container */}
      <div 
        className="p-5 rounded-2xl bg-[#090f1d] border-2 border-slate-700 space-y-3 shadow-inner"
        role="region"
        aria-label="OCR Extracted Document Text"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Extracted Text:
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
              {confidence}% Confidence
            </span>
            <span className="text-xs text-slate-400 font-mono">
              {wordCount} words
            </span>
          </div>

          <span className="text-xs text-slate-400 font-mono">
            Cleaned & Formatted
          </span>
        </div>

        {/* Large Accessible Text Display */}
        <p className={`font-semibold text-slate-100 whitespace-pre-wrap leading-relaxed select-text ${getTextSizeClass()}`}>
          {extractedText}
        </p>

        {/* Feature Action Buttons: Replay Speech & Copy Text */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {/* Replay Speech Button */}
            <button
              onClick={handleReplay}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs hover:bg-amber-300 active:scale-95 shadow-md shadow-amber-400/20 transition-all touch-target focus-visible:ring-4 focus-visible:ring-white"
              aria-label="Replay document reading"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
              <span>Replay Speech</span>
            </button>

            {/* Copy Text Button */}
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 active:scale-95 transition-all touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
              aria-label="Copy extracted text to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Text</span>
                </>
              )}
            </button>
          </div>

          {capturedImage && (
            <button
              onClick={() => {
                setCapturedImage(null);
                startCamera();
              }}
              className="text-xs text-amber-400 hover:text-amber-300 font-bold underline p-1 touch-target focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
            >
              Retake Frame
            </button>
          )}
        </div>
      </div>

      {/* Primary Action Button: Read Document Now */}
      <button
        onClick={() => runDocumentWorkflow()}
        disabled={isProcessing}
        className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 active:scale-95 text-slate-950 font-black text-sm tracking-wide shadow-lg shadow-amber-400/25 transition-all focus-visible:ring-4 focus-visible:ring-white touch-target disabled:opacity-50"
        aria-label="Capture and Read Document Now"
      >
        {isProcessing ? (
          <>
            <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>{progressMessage || 'Reading Document (Tesseract OCR)...'}</span>
          </>
        ) : (
          <>
            <Camera className="w-5 h-5" aria-hidden="true" />
            <span>Read Document Now</span>
          </>
        )}
      </button>
    </section>
  );
}
