import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useAccessibility } from './AccessibilityContext';
import { useHistory } from './HistoryContext';
import { useSpeech } from './SpeechContext';
import { soundEffects } from '../utils/AudioFeedback';
import { voiceCommandService } from '../services/VoiceCommandService';
import { intentRouter, INTENTS } from '../services/IntentRouter';
import { smartIntentRouter } from '../services/SmartIntentRouter';

const VoiceContext = createContext(null);

export function VoiceProvider({ children, onTriggerScanner, onNavigateEmergency }) {
  const { speechRate, speechPitch, announce, triggerHaptic, currentLanguage, t } = useAccessibility();
  const { addHistoryItem } = useHistory();
  const { 
    speak: speechServiceSpeak, 
    stop: speechServiceStop, 
    pause: speechServicePause, 
    resume: speechServiceResume, 
    replay: speechServiceReplay,
    isSpeaking: centralIsSpeaking,
    isPaused: centralIsPaused
  } = useSpeech();

  // Primary WhisperFlow States
  const [listeningState, setListeningState] = useState('idle'); // 'idle' | 'listening' | 'processing' | 'speaking'
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [detectedIntent, setDetectedIntent] = useState(INTENTS.HELP);
  const [structuredIntent, setStructuredIntent] = useState({
    intent: 'HELP',
    confidence: '1.00',
    parameters: {}
  });
  const [processingState, setProcessingState] = useState({
    stage: 'idle',
    label: 'Ready for user speech'
  });

  const [aiResponse, setAiResponse] = useState(() => ({
    title: t('appName') + ' ' + t('navAssistant'),
    text: t('helpSpeech'),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    type: 'welcome'
  }));

  // Update welcome response when language switches
  useEffect(() => {
    setAiResponse({
      title: t('appName') + ' ' + t('navAssistant'),
      text: t('helpSpeech'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'welcome'
    });
  }, [currentLanguage, t]);

  const [audioLevel, setAudioLevel] = useState(0);
  const audioIntervalRef = useRef(null);

  // Synchronize helper boolean flags
  const isListening = listeningState === 'listening';
  const isProcessing = listeningState === 'processing';
  const isSpeaking = listeningState === 'speaking';

  // Read text aloud through Central Speech Service
  const speak = useCallback((text, onComplete = () => {}) => {
    if (!text) return;

    setListeningState('speaking');
    setProcessingState({
      stage: 'tts_speech',
      label: 'Speech Service Speaking Response'
    });

    speechServiceSpeak(text, {
      rate: speechRate || 1.0,
      pitch: speechPitch || 1.0,
      onStart: () => {
        setListeningState('speaking');
      },
      onEnd: () => {
        setListeningState('idle');
        setProcessingState({
          stage: 'idle',
          label: 'Ready for speech'
        });
        onComplete();
      },
      onError: () => {
        setListeningState('idle');
      }
    });
  }, [speechServiceSpeak, speechRate, speechPitch]);

  const stopSpeaking = useCallback(() => {
    speechServiceStop();
    setListeningState('idle');
    setProcessingState({
      stage: 'idle',
      label: 'Speech stopped'
    });
  }, [speechServiceStop]);

  const pauseSpeech = useCallback(() => {
    speechServicePause();
  }, [speechServicePause]);

  const resumeSpeech = useCallback(() => {
    speechServiceResume();
  }, [speechServiceResume]);

  /**
   * Complete execution of WhisperFlow pipeline:
   * User Speech → Whisper STT → Intent Detection → Workflow Routing → AI Service → Response → TTS
   */
  const executeVoiceCommand = useCallback(async (spokenQuery) => {
    if (!spokenQuery || spokenQuery.trim().length === 0) return;

    stopSpeaking();
    setListeningState('processing');
    setCurrentTranscript(spokenQuery);
    announce(`Received command: ${spokenQuery}`);

    try {
      const flowResult = await intentRouter.processWhisperFlow(spokenQuery, (progress) => {
        setProcessingState(progress);
        if (progress.intent) {
          setDetectedIntent(progress.intent);
        }
      });

      const { detectedIntent: finalIntent, structuredOutput, aiResult } = flowResult;
      setDetectedIntent(finalIntent);
      if (structuredOutput) {
        setStructuredIntent(structuredOutput);
      }
      soundEffects.playSuccess();
      triggerHaptic([60, 40]);

      const formattedResponse = {
        title: aiResult.title,
        text: aiResult.speech,
        details: aiResult.details,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: aiResult.category,
        data: aiResult.data,
        intent: finalIntent
      };

      setAiResponse(formattedResponse);

      // Save to Activity History
      addHistoryItem({
        type: aiResult.category,
        title: aiResult.title,
        category: finalIntent.name,
        summary: aiResult.speech,
        details: `${aiResult.details || ''} • Command: "${spokenQuery}"`,
        confidence: `${Math.round((finalIntent.confidence || 0.95) * 100)}%`
      });

      // Output TTS Response
      speak(aiResult.speech, () => {
        // Trigger modal or navigation action after speech starts
        if (aiResult.action === 'NAVIGATE_EMERGENCY' && onNavigateEmergency) {
          onNavigateEmergency();
        } else if (aiResult.action === 'OPEN_SCANNER' && onTriggerScanner) {
          onTriggerScanner(aiResult.category, aiResult.data);
        }
      });

      // If action is immediate emergency, navigate right away
      if (aiResult.action === 'NAVIGATE_EMERGENCY' && onNavigateEmergency) {
        onNavigateEmergency();
      } else if (aiResult.action === 'OPEN_SCANNER' && onTriggerScanner) {
        onTriggerScanner(aiResult.category, aiResult.data);
      }
    } catch (err) {
      console.error('WhisperFlow execution error:', err);
      setListeningState('idle');
      setProcessingState({ stage: 'error', label: 'Processing failed' });
    }
  }, [addHistoryItem, announce, onNavigateEmergency, onTriggerScanner, speak, stopSpeaking, triggerHaptic]);

  // Start listening via Whisper STT
  const startListening = useCallback(() => {
    stopSpeaking();
    setCurrentTranscript('');
    setListeningState('listening');
    setProcessingState({
      stage: 'whisper_stt',
      label: 'Whisper STT Listening to User Speech...'
    });

    soundEffects.playStartListening();
    triggerHaptic([100]);
    announce('Microphone active. Whisper STT listening.');

    voiceCommandService.startWhisperListening({
      onStart: () => {
        setListeningState('listening');
      },
      onTranscript: (interimText) => {
        setCurrentTranscript(interimText);
      },
      onAudioLevel: (level) => {
        setAudioLevel(level);
      },
      onEnd: (finalSpeech) => {
        const queryToProcess = finalSpeech || currentTranscript;
        setListeningState('idle');
        soundEffects.playStopListening();
        triggerHaptic([50]);
        if (queryToProcess && queryToProcess.trim().length > 0) {
          executeVoiceCommand(queryToProcess);
        }
      },
      onError: (err) => {
        setListeningState('idle');
        soundEffects.playStopListening();
        announce('Speech recognition error. You can tap the sample commands below.');
      }
    });
  }, [announce, currentTranscript, executeVoiceCommand, stopSpeaking, triggerHaptic]);

  const stopListening = useCallback(() => {
    voiceCommandService.stopListening();
    setListeningState('idle');
    soundEffects.playStopListening();

    if (currentTranscript && currentTranscript.trim().length > 0) {
      executeVoiceCommand(currentTranscript);
    }
  }, [currentTranscript, executeVoiceCommand]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  const replayLastResponse = useCallback(() => {
    if (aiResponse?.text) {
      speak(aiResponse.text);
    }
  }, [aiResponse, speak]);

  // Global keyboard shortcuts (Space or 'V' to toggle mic, Escape to silence)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.code === 'KeyV' || (e.code === 'Space' && !e.repeat)) {
        e.preventDefault();
        toggleListening();
      } else if (e.code === 'Escape') {
        stopSpeaking();
        if (isListening) stopListening();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isListening, stopListening, stopSpeaking, toggleListening]);

  const value = {
    // Required display states
    currentTranscript,
    transcript: currentTranscript,
    listeningState,
    isListening,
    isProcessing,
    isSpeaking,
    detectedIntent,
    structuredIntent,
    processingState,
    aiResponse,
    audioLevel,
    smartIntentRouter,

    // Controls
    startListening,
    stopListening,
    toggleListening,
    executeVoiceCommand,
    submitTextPrompt: executeVoiceCommand,
    speak,
    stopSpeaking,
    pauseSpeech,
    resumeSpeech,
    replayLastResponse,
    isPaused: centralIsPaused
  };

  return (
    <VoiceContext.Provider value={value}>
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoice() {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
}

export { VoiceContext };
