import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { soundEffects } from '../utils/AudioFeedback';
import { speechService } from '../services/SpeechService';
import { SUPPORTED_LANGUAGES, TRANSLATIONS, getTranslation } from '../utils/translations';

const AccessibilityContext = createContext(null);

const DEFAULT_CONTACTS = [
  { id: '1', name: 'Sarah Miller', relation: 'Daughter', phone: '+1 (555) 234-5678', isPrimary: true },
  { id: '2', name: 'David Miller', relation: 'Caregiver / Brother', phone: '+1 (555) 876-5432', isPrimary: false },
  { id: '3', name: 'Dr. Robert Hayes', relation: 'Physician', phone: '+1 (555) 912-3456', isPrimary: false }
];

export function AccessibilityProvider({ children }) {
  // Language configuration (en | te | hi)
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    return localStorage.getItem('sm_language') || 'te'; // Default to Telugu as requested or saved
  });

  // Track if user has done initial language selection
  const [hasSelectedInitialLanguage, setHasSelectedInitialLanguage] = useState(() => {
    return localStorage.getItem('sm_language_chosen') === 'true';
  });

  const [languageModalOpen, setLanguageModalOpen] = useState(() => {
    return localStorage.getItem('sm_language_chosen') !== 'true';
  });

  // Accessibility preferences
  const [textSize, setTextSize] = useState(() => {
    return localStorage.getItem('sm_textSize') || 'large'; // Default to large for visual impairment
  });

  const [highContrast, setHighContrast] = useState(() => {
    return localStorage.getItem('sm_highContrast') === 'true';
  });

  const [ultraContrast, setUltraContrast] = useState(() => {
    return localStorage.getItem('sm_ultraContrast') === 'true';
  });

  const [soundEnabled, setSoundEnabled] = useState(() => {
    return localStorage.getItem('sm_soundEnabled') !== 'false';
  });

  const [hapticEnabled, setHapticEnabled] = useState(() => {
    return localStorage.getItem('sm_hapticEnabled') !== 'false';
  });

  const [speechRate, setSpeechRate] = useState(() => {
    return parseFloat(localStorage.getItem('sm_speechRate') || '1.0');
  });

  const [speechPitch, setSpeechPitch] = useState(() => {
    return parseFloat(localStorage.getItem('sm_speechPitch') || '1.0');
  });

  // Emergency contacts
  const [emergencyContacts, setEmergencyContacts] = useState(() => {
    const saved = localStorage.getItem('sm_contacts');
    return saved ? JSON.parse(saved) : DEFAULT_CONTACTS;
  });

  // Screen reader live region announcement
  const [announcement, setAnnouncement] = useState({ text: '', priority: 'polite' });

  // Sync language with speechService
  useEffect(() => {
    localStorage.setItem('sm_language', currentLanguage);
    speechService.setLanguage(currentLanguage);
  }, [currentLanguage]);

  useEffect(() => {
    localStorage.setItem('sm_textSize', textSize);
  }, [textSize]);

  useEffect(() => {
    localStorage.setItem('sm_highContrast', highContrast.toString());
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem('sm_ultraContrast', ultraContrast.toString());
  }, [ultraContrast]);

  useEffect(() => {
    localStorage.setItem('sm_soundEnabled', soundEnabled.toString());
    soundEffects.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem('sm_hapticEnabled', hapticEnabled.toString());
  }, [hapticEnabled]);

  useEffect(() => {
    localStorage.setItem('sm_speechRate', speechRate.toString());
  }, [speechRate]);

  useEffect(() => {
    localStorage.setItem('sm_speechPitch', speechPitch.toString());
  }, [speechPitch]);

  useEffect(() => {
    localStorage.setItem('sm_contacts', JSON.stringify(emergencyContacts));
  }, [emergencyContacts]);

  // Haptic feedback trigger
  const triggerHaptic = useCallback((pattern = [50]) => {
    if (hapticEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore
      }
    }
  }, [hapticEnabled]);

  // Screen reader announcer
  const announce = useCallback((text, priority = 'polite') => {
    setAnnouncement({ text, priority, key: Date.now() });
  }, []);

  // Translation helper function
  const t = useCallback((key) => {
    return getTranslation(currentLanguage, key);
  }, [currentLanguage]);

  // Change language and announce/vocalize in that language
  const changeLanguage = useCallback((langCode) => {
    setCurrentLanguage(langCode);
    setHasSelectedInitialLanguage(true);
    localStorage.setItem('sm_language', langCode);
    localStorage.setItem('sm_language_chosen', 'true');
    speechService.setLanguage(langCode);

    const langObj = SUPPORTED_LANGUAGES.find(l => l.code === langCode) || SUPPORTED_LANGUAGES[0];
    soundEffects.playSuccess();
    triggerHaptic([60, 40, 60]);

    // Speak immediate confirmation in chosen language: "All responses will now be in Telugu"
    speechService.speak(langObj.greeting, { lang: langCode, force: true });
    announce(langObj.greeting, 'assertive');
  }, [announce, triggerHaptic]);

  const addEmergencyContact = (contact) => {
    const newContact = {
      id: Date.now().toString(),
      isPrimary: emergencyContacts.length === 0,
      ...contact
    };
    setEmergencyContacts(prev => [...prev, newContact]);
    announce(`Added emergency contact ${newContact.name}`);
  };

  const removeEmergencyContact = (id) => {
    setEmergencyContacts(prev => prev.filter(c => c.id !== id));
    announce('Emergency contact removed');
  };

  const setPrimaryContact = (id) => {
    setEmergencyContacts(prev => prev.map(c => ({
      ...c,
      isPrimary: c.id === id
    })));
    announce('Primary emergency contact updated');
  };

  // Text size classes helper
  const getTextSizeClass = () => {
    switch (textSize) {
      case 'xlarge':
        return 'text-xl leading-relaxed';
      case 'large':
        return 'text-lg leading-normal';
      case 'standard':
      default:
        return 'text-base leading-normal';
    }
  };

  const value = {
    currentLanguage,
    changeLanguage,
    t,
    languageModalOpen,
    setLanguageModalOpen,
    textSize,
    setTextSize,
    getTextSizeClass,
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
    emergencyContacts,
    addEmergencyContact,
    removeEmergencyContact,
    setPrimaryContact,
    announcement,
    announce,
    triggerHaptic
  };

  return (
    <AccessibilityContext.Provider value={value}>
      <div 
        className={`min-h-screen transition-colors duration-200 ${
          ultraContrast ? 'ultra-contrast bg-black text-white' : 
          highContrast ? 'high-contrast bg-[#080d1a] text-white' : 
          'bg-[#080d1a] text-slate-100'
        }`}
      >
        {children}
      </div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
}
