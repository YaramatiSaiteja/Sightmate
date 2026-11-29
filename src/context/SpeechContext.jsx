import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { speechService } from '../services/SpeechService';
import { soundEffects } from '../utils/AudioFeedback';

const SpeechContext = createContext(null);

export function SpeechProvider({ children }) {
  // Speech Output States from Central Service
  const [speechState, setSpeechState] = useState(speechService.getState());
  const [autoSpeak, setAutoSpeak] = useState(() => {
    return localStorage.getItem('sm_autoSpeak') !== 'false'; // Default to true: Speak response automatically
  });

  const [speechRate, setSpeechRate] = useState(() => {
    return parseFloat(localStorage.getItem('sm_speechRate') || '1.0');
  });

  const [speechPitch, setSpeechPitch] = useState(() => {
    return parseFloat(localStorage.getItem('sm_speechPitch') || '1.0');
  });

  const [selectedVoice, setSelectedVoice] = useState(null);

  // Subscribe to central speech service updates
  useEffect(() => {
    const unsubscribe = speechService.subscribe((updated) => {
      setSpeechState({ ...updated });
    });
    return () => unsubscribe();
  }, []);

  // Save autoSpeak preference
  useEffect(() => {
    localStorage.setItem('sm_autoSpeak', autoSpeak.toString());
  }, [autoSpeak]);

  useEffect(() => {
    localStorage.setItem('sm_speechRate', speechRate.toString());
  }, [speechRate]);

  useEffect(() => {
    localStorage.setItem('sm_speechPitch', speechPitch.toString());
  }, [speechPitch]);

  /**
   * Speak response automatically through Speech Synthesis API
   * @param {string} text - Response text to be spoken
   * @param {Object} options - Override options { force, onStart, onEnd }
   */
  const speak = useCallback((text, options = {}) => {
    if (!text) return;
    // Speak automatically unless autoSpeak is disabled AND force is not set
    if (!autoSpeak && !options.force) {
      // Just record last spoken text without synthesizing sound
      speechService.lastSpokenText = text;
      return;
    }

    speechService.speak(text, {
      rate: options.rate ?? speechRate,
      pitch: options.pitch ?? speechPitch,
      voice: options.voice ?? selectedVoice,
      onStart: () => {
        if (options.onStart) options.onStart();
      },
      onEnd: () => {
        if (options.onEnd) options.onEnd();
      },
      onPause: options.onPause,
      onResume: options.onResume,
      onError: options.onError
    });
  }, [autoSpeak, speechRate, speechPitch, selectedVoice]);

  /**
   * Pause speech synthesis
   */
  const pause = useCallback(() => {
    soundEffects.playTap();
    speechService.pause();
  }, []);

  /**
   * Resume paused speech synthesis
   */
  const resume = useCallback(() => {
    soundEffects.playTap();
    speechService.resume();
  }, []);

  /**
   * Stop / cancel speech synthesis
   */
  const stop = useCallback(() => {
    soundEffects.playTap();
    speechService.stop();
  }, []);

  /**
   * Replay last spoken speech from beginning
   */
  const replay = useCallback((options = {}) => {
    soundEffects.playTap();
    speechService.replay({
      rate: options.rate ?? speechRate,
      pitch: options.pitch ?? speechPitch,
      voice: options.voice ?? selectedVoice,
      ...options
    });
  }, [speechRate, speechPitch, selectedVoice]);

  const value = {
    // States
    isSpeaking: speechState.isSpeaking,
    isPaused: speechState.isPaused,
    currentText: speechState.currentText,
    lastSpokenText: speechState.lastSpokenText,
    availableVoices: speechState.voices,
    autoSpeak,
    speechRate,
    speechPitch,
    selectedVoice,

    // Controls
    speak,
    pause,
    resume,
    stop,
    replay,
    setAutoSpeak,
    setSpeechRate,
    setSpeechPitch,
    setSelectedVoice,
    speechService
  };

  return (
    <SpeechContext.Provider value={value}>
      {children}
    </SpeechContext.Provider>
  );
}

export function useSpeech() {
  const context = useContext(SpeechContext);
  if (!context) {
    throw new Error('useSpeech must be used within a SpeechProvider');
  }
  return context;
}

export { SpeechContext };
export default SpeechProvider;
