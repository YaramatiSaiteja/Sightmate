import React, { useState } from 'react';
import { Mic, MicOff, Radio, Sparkles, Cpu, GitBranch, ArrowRight, ShieldAlert, CheckCircle2, Code2, Tag } from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../utils/AudioFeedback';

export default function VoiceAssistantCard() {
  const { 
    currentTranscript,
    listeningState,
    isListening, 
    isSpeaking, 
    isProcessing, 
    detectedIntent,
    structuredIntent,
    processingState,
    toggleListening, 
    stopSpeaking, 
    executeVoiceCommand,
    audioLevel 
  } = useVoice();

  const { t, triggerHaptic } = useAccessibility();
  const [showJsonInspector, setShowJsonInspector] = useState(true);

  const handleMicClick = () => {
    soundEffects.playTap();
    triggerHaptic([80]);
    toggleListening();
  };

  // Supported commands explicitly matching the 6 intents with localized phrases
  const supportedCommands = [
    { 
      text: t('cmdSurroundings'), 
      intent: 'SURROUNDINGS_SCAN', 
      category: 'Surroundings', 
      color: 'border-emerald-500/40 text-emerald-300' 
    },
    { 
      text: t('cmdBottle'), 
      intent: 'OBJECT_FINDER', 
      category: 'Object Finder', 
      color: 'border-sky-400/40 text-sky-300' 
    },
    { 
      text: t('cmdDocument'), 
      intent: 'DOCUMENT_READER', 
      category: 'Document Reader', 
      color: 'border-amber-400/40 text-amber-300' 
    },
    { 
      text: t('cmdMedicine'), 
      intent: 'MEDICINE_READER', 
      category: 'Medicine Reader', 
      color: 'border-purple-400/40 text-purple-300' 
    },
    { 
      text: t('cmdEmergency'), 
      intent: 'EMERGENCY_SOS', 
      category: 'Emergency SOS', 
      color: 'border-red-500/60 text-red-300' 
    },
    { 
      text: t('cmdHelp'), 
      intent: 'HELP', 
      category: 'Voice Guide', 
      color: 'border-cyan-400/40 text-cyan-300' 
    }
  ];

  // WhisperFlow Stages for visualization
  const pipelineStages = [
    { id: 'user_speech', label: 'User Speech' },
    { id: 'whisper_stt', label: 'Whisper STT' },
    { id: 'intent_detection', label: 'Intent Detection' },
    { id: 'workflow_routing', label: 'Workflow Routing' },
    { id: 'ai_service', label: 'AI Service' },
    { id: 'tts_speech', label: 'Response / TTS' }
  ];

  const getStageActive = (stageId) => {
    if (processingState.stage === stageId) return 'active';
    if (stageId === 'whisper_stt' && (isListening || processingState.stage !== 'idle')) return 'done';
    if (stageId === 'user_speech' && (isListening || currentTranscript)) return 'done';
    return 'pending';
  };

  const currentStructuredOutput = structuredIntent || {
    intent: detectedIntent?.id || 'HELP',
    confidence: detectedIntent?.confidence || '0.98',
    parameters: detectedIntent?.parameters || {}
  };

  return (
    <section 
      aria-labelledby="voice-assistant-heading"
      className="card-element rounded-3xl bg-gradient-to-b from-[#131d33] to-[#0f1729] border-2 border-amber-400/30 p-5 sm:p-6 shadow-xl relative overflow-hidden space-y-5"
    >
      <h2 id="voice-assistant-heading" className="sr-only">
        WhisperFlow Voice Assistant Interaction
      </h2>

      {/* Top Status Banner with Listening State and Processing State */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <span className={`w-3.5 h-3.5 rounded-full ${
            isListening 
              ? 'bg-red-500 animate-ping' 
              : isSpeaking 
              ? 'bg-amber-400 animate-pulse' 
              : isProcessing 
              ? 'bg-cyan-400 animate-spin' 
              : 'bg-emerald-400'
          }`} />
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <span>Listening State: <strong className="text-amber-400">{listeningState.toUpperCase()}</strong></span>
              <span className="text-[10px] text-slate-500">|</span>
              <span className="text-slate-400 font-medium lowercase">Smart Router</span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              {processingState.label || 'Ready for voice interaction'}
            </p>
          </div>
        </div>

        {/* Mute Audio button when speaking */}
        {isSpeaking && (
          <button
            onClick={() => {
              stopSpeaking();
              soundEffects.playTap();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/20 text-amber-300 border border-amber-400/40 text-xs font-bold hover:bg-amber-400/30 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
            aria-label="Silence audio speech"
          >
            <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mute TTS</span>
          </button>
        )}
      </div>

      {/* WhisperFlow Architecture Pipeline Visualizer */}
      <div className="bg-black/50 p-3 rounded-2xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          <span className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
            WhisperFlow Pipeline:
          </span>
          <span className="text-amber-400 font-mono text-[10px]">
            {processingState.stage !== 'idle' ? `● ${processingState.stage}` : 'Standby'}
          </span>
        </div>

        {/* Step Flow Indicators */}
        <div className="flex items-center gap-1 overflow-x-auto py-1">
          {pipelineStages.map((stage, idx) => {
            const status = getStageActive(stage.id);
            return (
              <React.Fragment key={stage.id}>
                <div 
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-colors flex items-center gap-1 ${
                    status === 'active' 
                      ? 'bg-amber-400 text-black shadow-md shadow-amber-400/30 animate-pulse' 
                      : status === 'done' 
                      ? 'bg-slate-800 text-slate-300 border border-slate-700' 
                      : 'bg-black/40 text-slate-500'
                  }`}
                >
                  <span>{stage.label}</span>
                </div>
                {idx < pipelineStages.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-slate-600 flex-shrink-0" aria-hidden="true" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Central Interactive Voice Hub (Big Mic Touch Target) */}
      <div className="flex flex-col items-center justify-center py-2 text-center">
        <div className="relative flex items-center justify-center my-2">
          {isListening && (
            <>
              <div className="absolute w-36 h-36 rounded-full bg-red-500/20 animate-ping" />
              <div className="absolute w-44 h-44 rounded-full border-2 border-red-400/40 animate-pulse" />
            </>
          )}

          {/* Primary Voice Touch Target Button (100px x 100px) */}
          <button
            onClick={handleMicClick}
            aria-pressed={isListening}
            aria-label={isListening ? "Listening with Whisper STT. Tap to stop and process." : "Start Whisper voice command. Or press Spacebar"}
            className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all duration-200 shadow-2xl active:scale-95 focus-visible:ring-4 focus-visible:ring-white focus-visible:outline-none ${
              isListening
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/50 scale-105'
                : 'bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 hover:shadow-amber-400/40 hover:scale-102'
            }`}
          >
            {isListening ? (
              <Radio className="w-12 h-12 stroke-[2.5] animate-pulse" aria-hidden="true" />
            ) : (
              <Mic className="w-12 h-12 stroke-[2.5]" aria-hidden="true" />
            )}
            <span className="text-[11px] font-black uppercase tracking-wider mt-1">
              {isListening ? 'Listening...' : 'Tap to Speak'}
            </span>
          </button>
        </div>

        {/* Dynamic Waveform Simulation */}
        <div className="h-8 flex items-center justify-center gap-1.5 my-2" aria-hidden="true">
          {[0.3, 0.8, 1.0, 0.6, 0.9, 0.4, 0.7, 0.2].map((m, idx) => {
            const h = isListening
              ? Math.max(8, Math.min(32, (audioLevel * m + 0.2) * 36))
              : isSpeaking
              ? Math.sin(Date.now() / 200 + idx) * 10 + 14
              : 5;

            return (
              <span
                key={idx}
                style={{ height: `${h}px` }}
                className={`w-1.5 rounded-full transition-all duration-700 ${
                  isListening ? 'bg-red-400' : isSpeaking ? 'bg-amber-400' : 'bg-slate-700'
                }`}
              />
            );
          })}
        </div>

        {/* Current Transcript Display */}
        <div 
          className="w-full mt-2 p-4 rounded-2xl bg-black/60 border border-amber-400/40 text-left space-y-1.5"
          role="region"
          aria-label="Current transcribed speech"
        >
          <div className="flex items-center justify-between text-xs font-bold text-amber-400 uppercase tracking-wider">
            <span className="flex items-center gap-1.5">
              <span>Current Transcript:</span>
            </span>
            {isListening && <span className="animate-pulse text-red-400">● Live Mic</span>}
          </div>
          <p className="text-white text-base font-semibold italic min-h-[1.5rem]">
            {currentTranscript ? `"${currentTranscript}"` : <span className="text-slate-500 font-normal">Waiting for speech input...</span>}
          </p>
        </div>

        {/* Detected Intent & Structured Parameter Breakdown */}
        {detectedIntent && (
          <div className="w-full mt-3 p-4 rounded-2xl bg-slate-900/90 border border-slate-700 text-left space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Detected Intent:
                </span>
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-tight border ${detectedIntent.badgeColor || 'bg-amber-400/20 text-amber-300'}`}>
                  {detectedIntent.id || detectedIntent.name}
                </span>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 block uppercase font-bold">Confidence</span>
                <span className="text-sm font-mono font-bold text-emerald-400">
                  {detectedIntent.confidence}
                </span>
              </div>
            </div>

            {/* Extracted Parameters View */}
            {currentStructuredOutput.parameters && Object.keys(currentStructuredOutput.parameters).length > 0 && (
              <div className="pt-2 border-t border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-amber-400" aria-hidden="true" />
                  Extracted Parameters:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(currentStructuredOutput.parameters).map(([key, val]) => (
                    <span 
                      key={key}
                      className="px-2.5 py-1 rounded-lg bg-black/60 border border-slate-700 text-xs font-mono text-amber-300"
                    >
                      <strong className="text-slate-400 font-normal">{key}:</strong> {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Structured JSON Output Inspector Toggle */}
            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={() => setShowJsonInspector(!showJsonInspector)}
                className="flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 uppercase tracking-wider focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
              >
                <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showJsonInspector ? 'Hide Structured JSON Output' : 'View Structured JSON Output'}</span>
              </button>

              {showJsonInspector && (
                <pre className="mt-2 p-3 bg-black/90 rounded-xl border border-slate-800 text-[11px] font-mono text-emerald-400 overflow-x-auto selection:bg-emerald-950">
                  {JSON.stringify(currentStructuredOutput, null, 2)}
                </pre>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Supported Commands Panel (Direct Voice Command Invocations) */}
      <div className="pt-3 border-t border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Supported Smart Intents:
          </span>
          <span className="text-[10px] text-amber-400">Tap to trigger</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {supportedCommands.map((cmd) => (
            <button
              key={cmd.text}
              onClick={() => {
                soundEffects.playTap();
                triggerHaptic([50]);
                executeVoiceCommand(cmd.text);
              }}
              className={`p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border ${cmd.color} text-left transition-all active:scale-95 focus-visible:ring-4 focus-visible:ring-amber-400 touch-target flex items-center justify-between`}
              aria-label={`Execute command: ${cmd.text} for intent ${cmd.intent}`}
            >
              <div>
                <span className="text-[10px] font-bold uppercase opacity-80 block">
                  {cmd.intent}
                </span>
                <span className="text-sm font-bold text-white tracking-tight">
                  "{cmd.text}"
                </span>
              </div>
              <ArrowRight className="w-4 h-4 opacity-70" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
