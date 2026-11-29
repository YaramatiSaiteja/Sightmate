import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { AlertTriangle, Eye, Keyboard, Globe } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { soundEffects } from '../../utils/AudioFeedback';
import { SUPPORTED_LANGUAGES } from '../../utils/translations';

export default function Header({ onOpenShortcuts, onOpenLanguage }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentLanguage, t, highContrast, ultraContrast, triggerHaptic } = useAccessibility();

  const handleSosClick = () => {
    soundEffects.playTap();
    triggerHaptic([100, 50, 100]);
    navigate('/emergency');
  };

  const handleShortcutsClick = () => {
    soundEffects.playTap();
    triggerHaptic([40]);
    if (onOpenShortcuts) onOpenShortcuts();
  };

  const handleLanguageClick = () => {
    soundEffects.playTap();
    triggerHaptic([40]);
    if (onOpenLanguage) onOpenLanguage();
  };

  const isEmergencyPage = location.pathname === '/emergency';
  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 z-40 bg-[#0c1322]/95 backdrop-blur border-b border-slate-800 px-4 py-3 sm:px-6" role="banner">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
        {/* Brand Link */}
        <NavLink 
          to="/" 
          className="flex items-center gap-3 focus-visible:ring-4 focus-visible:ring-amber-400 rounded-xl p-1"
          aria-label={`${t('appName')} AI Home Dashboard`}
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-slate-950 shadow-lg shadow-amber-500/20">
            <Eye className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-white">
                {t('appName')}<span className="text-amber-400">AI</span>
              </span>
              {(highContrast || ultraContrast) && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-yellow-400 text-black">
                  {t('highVis')}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-medium">{t('appSub')}</p>
          </div>
        </NavLink>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Language Selector Button */}
          <button
            onClick={handleLanguageClick}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400 transition-colors"
            aria-label={`Current language: ${currentLangObj.name}. Click to change language`}
            title={t('selectLanguage')}
          >
            <Globe className="w-4 h-4" aria-hidden="true" />
            <span className="text-xs font-bold font-sans">{currentLangObj.nativeName}</span>
          </button>

          {/* Keyboard Shortcuts Trigger Button */}
          <button
            onClick={handleShortcutsClick}
            className="hidden sm:flex items-center justify-center p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-400 border border-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400 transition-colors"
            aria-label={t('shortcutsBtn')}
            title="Keyboard Shortcuts (?)"
          >
            <Keyboard className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* Quick SOS Trigger Button in Header for Instant Access */}
          {!isEmergencyPage && (
            <button
              onClick={handleSosClick}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 active:scale-95 text-white font-bold text-sm tracking-wide shadow-lg shadow-red-900/30 transition-all border border-red-400 focus-visible:ring-4 focus-visible:ring-red-300 touch-target"
              aria-label={`${t('quickSos')} - Instant Access`}
            >
              <AlertTriangle className="w-5 h-5 stroke-[2.5] animate-pulse" aria-hidden="true" />
              <span>{t('quickSos')}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
