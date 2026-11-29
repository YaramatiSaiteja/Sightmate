import React, { useEffect, useRef } from 'react';
import { Globe, Check, Volume2, X } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { SUPPORTED_LANGUAGES } from '../../utils/translations';
import { soundEffects } from '../../utils/AudioFeedback';

export default function LanguageSelectionModal({ isOpen, onClose }) {
  const { currentLanguage, changeLanguage, t, triggerHaptic } = useAccessibility();
  const modalRef = useRef(null);
  const firstButtonRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      soundEffects.playTap();
      triggerHaptic([50]);
      setTimeout(() => {
        firstButtonRef.current?.focus();
      }, 60);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectLanguage = (langCode) => {
    changeLanguage(langCode);
    if (onClose) onClose();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="language-modal-title"
      ref={modalRef}
    >
      <div className="card-element w-full max-w-md bg-[#0e1627] border-2 border-amber-400 rounded-3xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-400/20 text-amber-400 border border-amber-400/30">
              <Globe className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2 id="language-modal-title" className="text-xl font-black text-white tracking-tight">
                {t('selectLanguage')}
              </h2>
              <p className="text-xs text-slate-400">
                Choose your spoken & display language
              </p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={() => {
                soundEffects.playTap();
                onClose();
              }}
              className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
              aria-label="Close language selector"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Spoken notice banner */}
        <div className="p-3.5 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-start gap-3">
          <Volume2 className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-amber-200/90 leading-relaxed font-medium">
            ఎంచుకున్న భాషలో స్క్రీన్ మరియు వాయిస్ సమాధానాలు ఉంటాయి.
            <br />
            Selected language will be used for both UI text and voice responses.
          </div>
        </div>

        {/* Language Selection Buttons */}
        <div className="space-y-3" role="radiogroup" aria-label="Select Application Language">
          {SUPPORTED_LANGUAGES.map((lang, idx) => {
            const isSelected = currentLanguage === lang.code;
            return (
              <button
                key={lang.code}
                ref={idx === 0 ? firstButtonRef : null}
                onClick={() => handleSelectLanguage(lang.code)}
                role="radio"
                aria-checked={isSelected}
                className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-150 touch-target select-none focus-visible:ring-4 focus-visible:ring-white ${
                  isSelected
                    ? 'bg-amber-400 text-black border-amber-400 font-extrabold shadow-lg shadow-amber-400/20'
                    : 'bg-black/50 border-slate-700 text-slate-200 hover:border-amber-400/50 hover:bg-slate-800/60'
                }`}
                aria-label={`Select ${lang.name} - ${lang.nativeName}`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-2xl" role="img" aria-label={lang.name}>
                    {lang.flag}
                  </span>
                  <div className="text-left">
                    <div className="text-base font-bold tracking-tight">
                      {lang.nativeName}
                    </div>
                    <div className={`text-xs ${isSelected ? 'text-black/80 font-semibold' : 'text-slate-400'}`}>
                      {lang.name}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isSelected && (
                    <div className="w-7 h-7 rounded-full bg-black text-amber-400 flex items-center justify-center">
                      <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer info */}
        <p className="text-[11px] text-center text-slate-400 pt-1">
          You can change your language anytime from Settings or the top header.
        </p>
      </div>
    </div>
  );
}
