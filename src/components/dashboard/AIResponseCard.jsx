import React, { useState } from 'react';
import { Volume2, VolumeX, Copy, Check, RotateCcw, ThumbsUp, Sparkles, Pause, Play, Square } from 'lucide-react';
import { useVoice } from '../../context/VoiceContext';
import { useSpeech } from '../../context/SpeechContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../utils/AudioFeedback';

export default function AIResponseCard() {
  const { aiResponse } = useVoice();
  const { 
    isSpeaking, 
    isPaused, 
    speak, 
    pause, 
    resume, 
    stop, 
    replay, 
    autoSpeak, 
    setAutoSpeak 
  } = useSpeech();

  const { getTextSizeClass, announce, triggerHaptic } = useAccessibility();
  const [copied, setCopied] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(false);

  const handleCopy = () => {
    if (!aiResponse?.text) return;
    navigator.clipboard.writeText(aiResponse.text);
    setCopied(true);
    soundEffects.playTap();
    announce('Response copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = () => {
    setFeedbackGiven(true);
    soundEffects.playTap();
    announce('Thank you for the feedback');
  };

  const handlePlayOrResume = () => {
    soundEffects.playTap();
    triggerHaptic([50]);
    if (isPaused) {
      resume();
      announce('Resumed audio readout');
    } else {
      speak(aiResponse?.text, { force: true });
      announce('Reading AI response aloud');
    }
  };

  const handlePause = () => {
    soundEffects.playTap();
    pause();
    announce('Paused audio readout');
  };

  const handleStop = () => {
    soundEffects.playTap();
    stop();
    announce('Stopped audio readout');
  };

  const handleReplay = () => {
    soundEffects.playTap();
    triggerHaptic([60]);
    if (aiResponse?.text) {
      speak(aiResponse.text, { force: true });
    } else {
      replay();
    }
    announce('Replaying response from beginning');
  };

  return (
    <section 
      aria-labelledby="ai-response-heading"
      className="card-element rounded-3xl bg-[#11192a] border border-slate-700/80 p-5 sm:p-6 shadow-xl relative overflow-hidden space-y-4"
    >
      {/* Header bar */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-400/10 text-amber-400">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 id="ai-response-heading" className="text-base font-bold text-white tracking-tight">
              {aiResponse?.title || 'AI Assistant Response'}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-slate-400">
                {aiResponse?.timestamp || 'Updated just now'}
              </span>
              {aiResponse?.intent && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-slate-700">
                  {aiResponse.intent.name || aiResponse.intent.id}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Central Speech Output State Badge */}
        <div className="flex items-center gap-1.5">
          <span className={`w-2.5 h-2.5 rounded-full ${
            isSpeaking && !isPaused ? 'bg-amber-400 animate-ping' : isPaused ? 'bg-amber-400' : 'bg-slate-600'
          }`} />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            {isSpeaking && !isPaused ? 'Speaking' : isPaused ? 'Paused' : 'Ready'}
          </span>
        </div>
      </div>

      {/* Spoken Text Body */}
      <div className="py-1">
        <p className={`font-semibold text-slate-100 ${getTextSizeClass()}`}>
          {aiResponse?.text || 'No response available yet. Ask a question or use a Quick Action.'}
        </p>

        {aiResponse?.details && (
          <div className="mt-3 p-3.5 rounded-2xl bg-black/40 border border-slate-800 text-xs sm:text-sm font-medium text-amber-300">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Workflow Breakdown:
            </span>
            {aiResponse.details}
          </div>
        )}
      </div>

      {/* Central Speech Control Panel (Pause, Resume, Stop, Replay, Auto-Speak) */}
      <div className="p-3 bg-black/60 rounded-2xl border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-300">
          <span className="flex items-center gap-1.5 text-amber-400 uppercase tracking-wider text-[11px]">
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            Speech Output Controls
          </span>

          <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-slate-400 font-semibold select-none">
            <input 
              type="checkbox" 
              checked={autoSpeak} 
              onChange={(e) => setAutoSpeak(e.target.checked)}
              className="accent-amber-400 rounded" 
            />
            <span>Auto-Speak</span>
          </label>
        </div>

        {/* Playback Button Group */}
        <div className="grid grid-cols-4 gap-2">
          {/* 1. Play / Resume */}
          {isSpeaking && !isPaused ? (
            <button
              onClick={handlePause}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 active:scale-95 touch-target focus-visible:ring-4 focus-visible:ring-white transition-all shadow-md"
              aria-label="Pause speech synthesis"
            >
              <Pause className="w-4 h-4" aria-hidden="true" />
              <span className="mt-0.5">Pause</span>
            </button>
          ) : (
            <button
              onClick={handlePlayOrResume}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 active:scale-95 touch-target focus-visible:ring-4 focus-visible:ring-white transition-all shadow-md"
              aria-label={isPaused ? "Resume speech synthesis" : "Play speech synthesis"}
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span className="mt-0.5">{isPaused ? 'Resume' : 'Play'}</span>
            </button>
          )}

          {/* 2. Pause */}
          <button
            onClick={handlePause}
            disabled={!isSpeaking || isPaused}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs hover:bg-slate-700 active:scale-95 touch-target focus-visible:ring-4 focus-visible:ring-amber-400 transition-all disabled:opacity-40"
            aria-label="Pause audio"
          >
            <Pause className="w-4 h-4" aria-hidden="true" />
            <span className="mt-0.5">Pause</span>
          </button>

          {/* 3. Stop */}
          <button
            onClick={handleStop}
            disabled={!isSpeaking && !isPaused}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800 text-red-400 font-bold text-xs hover:bg-red-950/40 border border-slate-700 active:scale-95 touch-target focus-visible:ring-4 focus-visible:ring-red-400 transition-all disabled:opacity-40"
            aria-label="Stop audio speech"
          >
            <Square className="w-4 h-4" aria-hidden="true" />
            <span className="mt-0.5">Stop</span>
          </button>

          {/* 4. Replay */}
          <button
            onClick={handleReplay}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-slate-800 text-amber-300 font-bold text-xs hover:bg-slate-700 active:scale-95 touch-target focus-visible:ring-4 focus-visible:ring-amber-400 transition-all"
            aria-label="Replay speech from beginning"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span className="mt-0.5">Replay</span>
          </button>
        </div>
      </div>

      {/* Response Action Toolbar */}
      <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2 flex-wrap">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 text-xs font-semibold focus-visible:ring-4 focus-visible:ring-amber-400 touch-target"
          aria-label="Copy response text"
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

        <button
          onClick={handleFeedback}
          disabled={feedbackGiven}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors focus-visible:ring-4 focus-visible:ring-amber-400 touch-target ${
            feedbackGiven 
              ? 'text-emerald-400 bg-emerald-950/40 border border-emerald-800' 
              : 'text-slate-400 hover:text-slate-200 bg-slate-800/40'
          }`}
          aria-label="Mark response as helpful"
        >
          <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{feedbackGiven ? 'Helpful ✓' : 'Helpful'}</span>
        </button>
      </div>
    </section>
  );
}
