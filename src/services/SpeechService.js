/**
 * Central Speech Output Service
 * Wraps browser Speech Synthesis API to manage all application audio output.
 *
 * Requirements:
 * - Speak response automatically
 * - Pause
 * - Resume
 * - Stop
 * - Replay
 * - Multilingual support (English, Telugu, Hindi)
 *
 * All AI responses pass through this service.
 */

class SpeechService {
  constructor() {
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.currentUtterance = null;
    this.lastSpokenText = '';
    this.currentText = '';
    this.isSpeaking = false;
    this.isPaused = false;
    this.listeners = new Set();
    this.voices = [];
    this.currentLanguage = 'en'; // 'en' | 'te' | 'hi'

    this.initVoices();
  }

  setLanguage(lang) {
    this.currentLanguage = lang || 'en';
  }

  initVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = () => {
        this.voices = this.synth.getVoices();
        this.notifyState();
      };
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notifyState() {
    const state = this.getState();
    this.listeners.forEach(fn => fn(state));
  }

  getState() {
    return {
      isSpeaking: this.isSpeaking,
      isPaused: this.isPaused,
      currentText: this.currentText,
      lastSpokenText: this.lastSpokenText,
      voices: this.voices,
      language: this.currentLanguage
    };
  }

  /**
   * Find matching voice for the target language (te, hi, en)
   */
  findVoiceForLang(langCode) {
    if (!this.voices || this.voices.length === 0) return null;

    if (langCode === 'te') {
      const teluguVoice = this.voices.find(v =>
        v.lang === 'te-IN' || v.lang.startsWith('te') || v.name.toLowerCase().includes('telugu')
      );
      if (teluguVoice) return teluguVoice;
      // Fallback to Indian English / Hindi voice if Telugu voice is not installed on OS
      const indianVoice = this.voices.find(v => v.lang === 'en-IN' || v.lang.startsWith('hi'));
      if (indianVoice) return indianVoice;
    }

    if (langCode === 'hi') {
      const hindiVoice = this.voices.find(v =>
        v.lang === 'hi-IN' || v.lang.startsWith('hi') || v.name.toLowerCase().includes('hindi')
      );
      if (hindiVoice) return hindiVoice;
      const indianVoice = this.voices.find(v => v.lang === 'en-IN');
      if (indianVoice) return indianVoice;
    }

    // Default English
    return this.voices.find(v =>
      v.lang.startsWith('en') &&
      (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel') || v.name.includes('David'))
    ) || this.voices[0];
  }

  /**
   * Speak response automatically through Speech Synthesis API
   * @param {string} text - Response text to be vocalized
   * @param {Object} options - { rate, pitch, voice, lang, onStart, onEnd, onError, onBoundary }
   */
  speak(text, options = {}) {
    if (!this.synth || !text || typeof text !== 'string') return;

    const trimmed = text.trim();
    if (!trimmed) return;

    // Stop any existing speech output before speaking new response
    this.stop();

    this.currentText = trimmed;
    this.lastSpokenText = trimmed;
    this.isSpeaking = true;
    this.isPaused = false;
    this.notifyState();

    try {
      const targetLang = options.lang || this.currentLanguage || 'en';
      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.rate = options.rate ?? 1.0;
      utterance.pitch = options.pitch ?? 1.0;

      // Set language BCP-47 tag
      if (targetLang === 'te') utterance.lang = 'te-IN';
      else if (targetLang === 'hi') utterance.lang = 'hi-IN';
      else utterance.lang = 'en-US';

      // Select voice
      if (options.voice) {
        utterance.voice = options.voice;
      } else {
        const matchingVoice = this.findVoiceForLang(targetLang);
        if (matchingVoice) utterance.voice = matchingVoice;
      }

      utterance.onstart = () => {
        this.isSpeaking = true;
        this.isPaused = false;
        this.notifyState();
        if (options.onStart) options.onStart();
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        this.isPaused = false;
        this.currentText = '';
        this.currentUtterance = null;
        this.notifyState();
        if (options.onEnd) options.onEnd();
      };

      utterance.onpause = () => {
        this.isSpeaking = true;
        this.isPaused = true;
        this.notifyState();
        if (options.onPause) options.onPause();
      };

      utterance.onresume = () => {
        this.isSpeaking = true;
        this.isPaused = false;
        this.notifyState();
        if (options.onResume) options.onResume();
      };

      utterance.onerror = (e) => {
        // Interrupted errors happen normally on cancel()
        if (e.error !== 'interrupted' && e.error !== 'canceled') {
          console.warn('SpeechSynthesis error:', e);
        }
        this.isSpeaking = false;
        this.isPaused = false;
        this.currentText = '';
        this.currentUtterance = null;
        this.notifyState();
        if (options.onError) options.onError(e);
      };

      this.currentUtterance = utterance;
      this.synth.speak(utterance);
    } catch (err) {
      console.warn('SpeechService.speak exception:', err);
      this.isSpeaking = false;
      this.isPaused = false;
      this.notifyState();
    }
  }

  /**
   * Pause speech synthesis output
   */
  pause() {
    if (!this.synth || !this.isSpeaking || this.isPaused) return;
    try {
      this.synth.pause();
      this.isPaused = true;
      this.notifyState();
    } catch (e) {
      console.warn('SpeechService.pause exception:', e);
    }
  }

  /**
   * Resume paused speech synthesis output
   */
  resume() {
    if (!this.synth || !this.isPaused) return;
    try {
      this.synth.resume();
      this.isPaused = false;
      this.notifyState();
    } catch (e) {
      console.warn('SpeechService.resume exception:', e);
    }
  }

  /**
   * Stop / cancel all speech synthesis immediately
   */
  stop() {
    if (!this.synth) return;
    try {
      this.synth.cancel();
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentText = '';
      this.currentUtterance = null;
      this.notifyState();
    } catch (e) {
      console.warn('SpeechService.stop exception:', e);
    }
  }

  /**
   * Replay last spoken speech from the beginning
   * @param {Object} options - Override rate, pitch, or callbacks
   */
  replay(options = {}) {
    if (!this.lastSpokenText) return;
    this.speak(this.lastSpokenText, options);
  }
}

export const speechService = new SpeechService();
export default SpeechService;
