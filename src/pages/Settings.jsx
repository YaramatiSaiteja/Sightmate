import React from 'react';
import { Settings as SettingsIcon, Sliders, Volume2, Eye, Vibrate, Bell, RotateCcw, ShieldCheck, Globe, Check } from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useVoice } from '../context/VoiceContext';
import { soundEffects } from '../utils/AudioFeedback';
import { SUPPORTED_LANGUAGES } from '../utils/translations';

export default function Settings() {
  const {
    currentLanguage,
    changeLanguage,
    t,
    textSize,
    setTextSize,
    highContrast,
    setHighContrast,
    ultraContrast,
    setUltraContrast,
    soundEnabled,
    setSoundEnabled,
    hapticEnabled,
    setHapticEnabled,
    speechRate,
    setSpeechRate,
    speechPitch,
    setSpeechPitch,
    announce,
    triggerHaptic,
    getTextSizeClass
  } = useAccessibility();

  const { speak } = useVoice();

  const handleTestSpeech = () => {
    soundEffects.playTap();
    triggerHaptic([60]);
    const testText = "Hello! SightMate AI voice speed and pitch test. How does this sound for your assistive feedback?";
    speak(testText);
    announce('Playing voice synthesis test');
  };

  const handleResetDefaults = () => {
    soundEffects.playTap();
    triggerHaptic([100]);
    setTextSize('large');
    setHighContrast(false);
    setUltraContrast(false);
    setSoundEnabled(true);
    setHapticEnabled(true);
    setSpeechRate(1.0);
    setSpeechPitch(1.0);
    announce('Settings reset to default accessibility configuration');
  };

  return (
    <main 
      id="main-content" 
      tabIndex="-1" 
      className="px-4 py-4 sm:px-6 max-w-xl mx-auto space-y-5 pb-28 focus:outline-none"
      aria-label="Settings and Preferences"
    >
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-7 h-7 text-amber-400" aria-hidden="true" />
          <span>{t('settingsTitle')}</span>
        </h1>
        <p className="text-xs text-slate-400 font-medium">
          {t('settingsSubtitle')}
        </p>
      </div>

      {/* Language Selection Card */}
      <section 
        aria-labelledby="language-settings-heading"
        className="card-element p-5 rounded-2xl bg-[#11192a] border-2 border-amber-400/40 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 id="language-settings-heading" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <Globe className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <span>{t('languageHeading')}</span>
          </h2>
          <span className="text-[11px] text-amber-400 font-bold px-2 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30">
            {SUPPORTED_LANGUAGES.find(l => l.code === currentLanguage)?.nativeName}
          </span>
        </div>
        <p className="text-xs text-slate-400">
          {t('currentLanguageDesc')}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = currentLanguage === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => changeLanguage(lang.code)}
                className={`p-3.5 rounded-xl border flex items-center justify-between transition-all touch-target focus-visible:ring-4 focus-visible:ring-amber-400 ${
                  isSelected 
                    ? 'bg-amber-400 text-black border-amber-400 font-black shadow-md' 
                    : 'bg-black/50 border-slate-700 text-slate-200 hover:border-slate-500 hover:bg-slate-800'
                }`}
                aria-pressed={isSelected}
                aria-label={`Select ${lang.name}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{lang.flag}</span>
                  <div className="text-left">
                    <div className="text-sm font-bold leading-tight">{lang.nativeName}</div>
                    <div className={`text-[10px] ${isSelected ? 'text-black/80 font-bold' : 'text-slate-400'}`}>
                      {lang.name}
                    </div>
                  </div>
                </div>
                {isSelected && <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Voice & Speech Synthesis Settings */}
      <section 
        aria-labelledby="voice-settings-heading"
        className="card-element p-5 rounded-2xl bg-[#11192a] border border-slate-700/80 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 id="voice-settings-heading" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <Volume2 className="w-5 h-5 text-amber-400" aria-hidden="true" />
            <span>Voice & Audio Feedback</span>
          </h2>
          <button
            onClick={handleTestSpeech}
            className="px-3 py-1.5 rounded-xl bg-amber-400 text-black font-extrabold text-xs hover:bg-amber-300 touch-target focus-visible:ring-4 focus-visible:ring-white"
            aria-label="Test voice speech rate and pitch"
          >
            Test Voice
          </button>
        </div>

        {/* Speech Rate Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-slate-300">
            <label htmlFor="speech-rate-slider">Speech Speed: {speechRate}x</label>
            <span className="text-amber-400">{speechRate < 1 ? 'Slower' : speechRate > 1.2 ? 'Faster' : 'Normal'}</span>
          </div>
          <input
            id="speech-rate-slider"
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={speechRate}
            onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            aria-valuemin="0.5"
            aria-valuemax="2.0"
            aria-valuenow={speechRate}
            aria-label={`Speech Speed Rate: ${speechRate} times`}
          />
        </div>

        {/* Speech Pitch Slider */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-slate-300">
            <label htmlFor="speech-pitch-slider">Voice Pitch: {speechPitch}</label>
            <span className="text-amber-400">{speechPitch < 0.9 ? 'Deeper' : speechPitch > 1.1 ? 'Higher' : 'Default'}</span>
          </div>
          <input
            id="speech-pitch-slider"
            type="range"
            min="0.6"
            max="1.5"
            step="0.1"
            value={speechPitch}
            onChange={(e) => setSpeechPitch(parseFloat(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            aria-valuemin="0.6"
            aria-valuemax="1.5"
            aria-valuenow={speechPitch}
            aria-label={`Voice Pitch: ${speechPitch}`}
          />
        </div>

        {/* Sound Effects Toggle */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <div>
            <div className="text-sm font-bold text-white">Audio Earcon Chimes</div>
            <div className="text-xs text-slate-400">Play pleasant audio tones when actions start or succeed</div>
          </div>
          <button
            role="switch"
            aria-checked={soundEnabled}
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              soundEffects.playTap();
            }}
            className={`w-14 h-8 rounded-full transition-colors p-1 flex items-center touch-target focus-visible:ring-4 focus-visible:ring-amber-400 ${
              soundEnabled ? 'bg-amber-400 justify-end' : 'bg-slate-700 justify-start'
            }`}
            aria-label="Toggle audio chimes"
          >
            <span className={`w-6 h-6 rounded-full bg-slate-950 shadow-md ${soundEnabled ? 'bg-black' : 'bg-white'}`} />
          </button>
        </div>

        {/* Haptic Feedback Toggle */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <div>
            <div className="text-sm font-bold text-white">Haptic Vibration</div>
            <div className="text-xs text-slate-400">Tactile physical vibration on taps and voice triggers</div>
          </div>
          <button
            role="switch"
            aria-checked={hapticEnabled}
            onClick={() => {
              setHapticEnabled(!hapticEnabled);
              triggerHaptic([60]);
            }}
            className={`w-14 h-8 rounded-full transition-colors p-1 flex items-center touch-target focus-visible:ring-4 focus-visible:ring-amber-400 ${
              hapticEnabled ? 'bg-amber-400 justify-end' : 'bg-slate-700 justify-start'
            }`}
            aria-label="Toggle tactile haptic feedback"
          >
            <span className={`w-6 h-6 rounded-full bg-slate-950 shadow-md ${hapticEnabled ? 'bg-black' : 'bg-white'}`} />
          </button>
        </div>
      </section>

      {/* Visual Accessibility & Contrast */}
      <section 
        aria-labelledby="display-settings-heading"
        className="card-element p-5 rounded-2xl bg-[#11192a] border border-slate-700/80 space-y-4"
      >
        <h2 id="display-settings-heading" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <Eye className="w-5 h-5 text-amber-400" aria-hidden="true" />
          <span>Visual & Display Scaling</span>
        </h2>

        {/* Text Size Scaler */}
        <div className="space-y-2">
          <span className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            Assistant Text Size:
          </span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'standard', label: 'Standard', desc: '16px' },
              { id: 'large', label: 'Large', desc: '18px (Default)' },
              { id: 'xlarge', label: 'X-Large', desc: '22px' }
            ].map((size) => (
              <button
                key={size.id}
                onClick={() => {
                  setTextSize(size.id);
                  soundEffects.playTap();
                  triggerHaptic([40]);
                  announce(`Text size set to ${size.label}`);
                }}
                className={`p-3 rounded-xl border text-center transition-all focus-visible:ring-4 focus-visible:ring-amber-400 touch-target ${
                  textSize === size.id
                    ? 'bg-amber-400 text-black border-amber-400 font-extrabold shadow-md'
                    : 'bg-black/40 border-slate-700 text-slate-300 hover:border-slate-600'
                }`}
                aria-pressed={textSize === size.id}
              >
                <div className="text-sm font-bold">{size.label}</div>
                <div className="text-[10px] opacity-80 mt-0.5">{size.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* High Contrast Mode Toggle */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <div>
            <div className="text-sm font-bold text-white">High Contrast Accents</div>
            <div className="text-xs text-slate-400">Bright vivid borders & yellow accessibility highlights</div>
          </div>
          <button
            role="switch"
            aria-checked={highContrast}
            onClick={() => {
              setHighContrast(!highContrast);
              soundEffects.playTap();
              announce(`High contrast mode ${!highContrast ? 'enabled' : 'disabled'}`);
            }}
            className={`w-14 h-8 rounded-full transition-colors p-1 flex items-center touch-target focus-visible:ring-4 focus-visible:ring-amber-400 ${
              highContrast ? 'bg-amber-400 justify-end' : 'bg-slate-700 justify-start'
            }`}
            aria-label="Toggle high contrast mode"
          >
            <span className={`w-6 h-6 rounded-full bg-slate-950 shadow-md ${highContrast ? 'bg-black' : 'bg-white'}`} />
          </button>
        </div>

        {/* Ultra OLED Pure Black Mode Toggle */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <div>
            <div className="text-sm font-bold text-white">Ultra-Black Contrast (OLED)</div>
            <div className="text-xs text-slate-400">Pure black backgrounds with maximum lumens contrast</div>
          </div>
          <button
            role="switch"
            aria-checked={ultraContrast}
            onClick={() => {
              setUltraContrast(!ultraContrast);
              soundEffects.playTap();
              announce(`Ultra black mode ${!ultraContrast ? 'enabled' : 'disabled'}`);
            }}
            className={`w-14 h-8 rounded-full transition-colors p-1 flex items-center touch-target focus-visible:ring-4 focus-visible:ring-amber-400 ${
              ultraContrast ? 'bg-amber-400 justify-end' : 'bg-slate-700 justify-start'
            }`}
            aria-label="Toggle ultra black contrast"
          >
            <span className={`w-6 h-6 rounded-full bg-slate-950 shadow-md ${ultraContrast ? 'bg-black' : 'bg-white'}`} />
          </button>
        </div>
      </section>

      {/* Reset Defaults */}
      <div className="pt-2 text-center">
        <button
          onClick={handleResetDefaults}
          className="flex items-center justify-center gap-2 mx-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
          aria-label="Reset all settings to default"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reset All Accessibility Defaults</span>
        </button>
      </div>
    </main>
  );
}
