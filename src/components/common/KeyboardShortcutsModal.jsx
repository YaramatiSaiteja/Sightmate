import React, { useEffect, useRef } from 'react';
import { Keyboard, X, Volume2, ShieldAlert, Sparkles, Mic, FileText, Pill, Compass, Play, Pause, CornerDownLeft } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useSpeech } from '../../context/SpeechContext';
import { soundEffects } from '../../utils/AudioFeedback';

export const KEYBOARD_SHORTCUTS = [
  { key: 'Space / V', desc: 'Toggle Voice Command Microphone', category: 'Voice' },
  { key: 'S', desc: 'Start Surroundings Scan', category: 'Features' },
  { key: 'D', desc: 'Open Document Reader OCR', category: 'Features' },
  { key: 'M', desc: 'Identify Medicine & Check Expiry', category: 'Features' },
  { key: 'O', desc: 'Find Lost Objects', category: 'Features' },
  { key: 'E / SOS', desc: 'Jump to Emergency SOS screen', category: 'Safety' },
  { key: '1, 2, 3, 4', desc: 'Navigate: 1=Assistant, 2=History, 3=Emergency, 4=Settings', category: 'Navigation' },
  { key: 'P', desc: 'Pause / Resume Spoken Output', category: 'Speech' },
  { key: 'R', desc: 'Replay Last AI Spoken Feedback', category: 'Speech' },
  { key: 'Escape', desc: 'Silence Speech or Close Modal', category: 'Speech' },
  { key: '? / H', desc: 'Open & Read Keyboard Shortcuts aloud', category: 'Help' },
];

export default function KeyboardShortcutsModal({ isOpen, onClose }) {
  const { announce, triggerHaptic } = useAccessibility();
  const { speak, stop } = useSpeech();
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  // Focus trap and keyboard handlers
  useEffect(() => {
    if (isOpen) {
      soundEffects.playTap();
      triggerHaptic([40]);
      
      // Focus modal or close button on open
      setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 50);

      // Read aloud for non-visual users
      const shortcutSpeech = "Keyboard Shortcuts opened. Press 1 for Assistant, 2 for History, 3 for Emergency SOS, 4 for Settings. Press Space or V to speak. S for Surroundings, D for Documents, M for Medicine, O for Objects. P to pause speech, R to replay. Press Escape to close.";
      speak(shortcutSpeech);
      announce("Keyboard Shortcuts dialog opened", "assertive");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleReadAloud = () => {
    soundEffects.playTap();
    const fullText = KEYBOARD_SHORTCUTS.map(s => `${s.key}: ${s.desc}`).join('. ');
    speak(`Keyboard shortcut instructions: ${fullText}`);
  };

  const handleClose = () => {
    stop();
    soundEffects.playTap();
    onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
      ref={modalRef}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          handleClose();
        }
      }}
    >
      <div className="card-element w-full max-w-lg bg-[#0e1627] border-2 border-amber-400 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-400/20 text-amber-400 border border-amber-400/30">
              <Keyboard className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2 id="shortcuts-modal-title" className="text-xl font-black text-white tracking-tight">
                Keyboard Shortcuts
              </h2>
              <p className="text-xs text-slate-400">Total hands-free accessibility control</p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            onClick={handleClose}
            className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
            aria-label="Close keyboard shortcuts dialog (Escape)"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Action button to hear full shortcut list */}
        <div className="flex gap-2">
          <button
            onClick={handleReadAloud}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-400 text-black font-extrabold text-sm hover:bg-amber-300 touch-target focus-visible:ring-4 focus-visible:ring-white"
            aria-label="Read all keyboard shortcuts aloud"
          >
            <Volume2 className="w-4 h-4" aria-hidden="true" />
            <span>Read Shortcuts Aloud</span>
          </button>
        </div>

        {/* Shortcuts Table / List */}
        <div className="space-y-2 divide-y divide-slate-800/80" role="list" aria-label="Available shortcuts list">
          {KEYBOARD_SHORTCUTS.map((shortcut, idx) => (
            <div key={idx} className="pt-2 flex items-center justify-between gap-3 text-sm" role="listitem">
              <span className="text-slate-300 font-medium">
                {shortcut.desc}
              </span>
              <kbd className="px-2.5 py-1 rounded-lg bg-black/60 border border-amber-400/60 text-amber-400 font-mono font-bold text-xs shadow-inner whitespace-nowrap">
                {shortcut.key}
              </kbd>
            </div>
          ))}
        </div>

        {/* Footer info */}
        <div className="pt-2 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-400">
            Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 font-mono text-amber-400 font-bold">Esc</kbd> anytime to dismiss this dialog or silence speech.
          </p>
        </div>
      </div>
    </div>
  );
}
