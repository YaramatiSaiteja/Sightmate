import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { AccessibilityProvider, useAccessibility } from './context/AccessibilityContext';
import { HistoryProvider } from './context/HistoryContext';
import { SpeechProvider, useSpeech } from './context/SpeechContext';
import { VoiceProvider, useVoice } from './context/VoiceContext';
import Header from './components/common/Header';
import Navigation from './components/common/Navigation';
import ScreenReaderAnnouncement from './components/common/ScreenReaderAnnouncement';
import VisionScannerModal from './components/common/VisionScannerModal';
import KeyboardShortcutsModal from './components/common/KeyboardShortcutsModal';
import LanguageSelectionModal from './components/common/LanguageSelectionModal';
import { soundEffects } from './utils/AudioFeedback';

// Pages
import Dashboard from './pages/Dashboard';
import ActivityHistory from './pages/ActivityHistory';
import Emergency from './pages/Emergency';
import Settings from './pages/Settings';
import CameraPage from './pages/CameraPage';

function AppContent() {
  const navigate = useNavigate();
  const { announce, triggerHaptic, languageModalOpen, setLanguageModalOpen, currentLanguage } = useAccessibility();
  const { pause, resume, replay, stop, isPaused, isSpeaking } = useSpeech();
  const { toggleListening, executeVoiceCommand } = useVoice();

  const [globalScanner, setGlobalScanner] = useState({
    isOpen: false,
    category: 'text',
    data: null
  });

  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);

  const handleTriggerScanner = (category, data) => {
    setGlobalScanner({
      isOpen: true,
      category: category || 'text',
      data: data || null
    });
  };

  const handleNavigateEmergency = () => {
    navigate('/emergency');
  };

  // Global Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't intercept typing in inputs or textareas
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') {
        if (e.key === 'Escape') {
          document.activeElement.blur();
        }
        return;
      }

      const key = e.key.toLowerCase();

      // Help Modal / Read shortcuts (? or H)
      if (key === '?' || (key === 'h' && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault();
        setShortcutsModalOpen(prev => !prev);
        return;
      }

      // Voice Mic Toggle (Space or V)
      if ((e.code === 'Space' && activeTag !== 'button') || key === 'v') {
        e.preventDefault();
        soundEffects.playTap();
        triggerHaptic([70]);
        toggleListening();
        return;
      }

      // Numeric Page Navigation (1: Assistant, 2: History, 3: Emergency, 4: Settings)
      if (key === '1') {
        e.preventDefault();
        soundEffects.playTap();
        navigate('/');
        announce('Navigated to Assistant Dashboard');
        return;
      }
      if (key === '2') {
        e.preventDefault();
        soundEffects.playTap();
        navigate('/history');
        announce('Navigated to Activity History');
        return;
      }
      if (key === '3' || key === 'e') {
        e.preventDefault();
        soundEffects.playTap();
        navigate('/emergency');
        announce('Navigated to Emergency SOS screen');
        return;
      }
      if (key === '4') {
        e.preventDefault();
        soundEffects.playTap();
        navigate('/settings');
        announce('Navigated to Assistant Settings');
        return;
      }

      // Surroundings Scan (S)
      if (key === 's') {
        e.preventDefault();
        soundEffects.playTap();
        executeVoiceCommand('What is around me?');
        announce('Starting Surroundings Scan');
        return;
      }

      // Document OCR (D)
      if (key === 'd') {
        e.preventDefault();
        soundEffects.playTap();
        handleTriggerScanner('text', null);
        announce('Opening Document OCR Reader');
        return;
      }

      // Medicine Reader (M)
      if (key === 'm') {
        e.preventDefault();
        soundEffects.playTap();
        handleTriggerScanner('medicine', null);
        announce('Opening Medicine Reader');
        return;
      }

      // Object Finder (O)
      if (key === 'o') {
        e.preventDefault();
        soundEffects.playTap();
        handleTriggerScanner('object', { targetObject: 'water bottle' });
        announce('Opening Object Finder');
        return;
      }

      // Pause / Resume Speech (P)
      if (key === 'p') {
        e.preventDefault();
        if (isPaused) {
          resume();
          announce('Speech resumed');
        } else {
          pause();
          announce('Speech paused');
        }
        return;
      }

      // Replay Speech (R)
      if (key === 'r') {
        e.preventDefault();
        replay();
        announce('Replaying last speech');
        return;
      }

      // Silence / Escape
      if (e.key === 'Escape') {
        stop();
        if (shortcutsModalOpen) setShortcutsModalOpen(false);
        if (globalScanner.isOpen) setGlobalScanner(prev => ({ ...prev, isOpen: false }));
        announce('Audio silenced');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, isPaused, shortcutsModalOpen, globalScanner.isOpen, toggleListening, pause, resume, replay, stop, executeVoiceCommand, announce, triggerHaptic]);

  return (
    <div className="flex flex-col min-h-screen text-slate-100 relative">
      {/* Accessible Multi-Target Skip Navigation Bar */}
      <nav aria-label="Skip navigation links" className="sr-only focus-within:not-sr-only">
        <div className="fixed top-2 left-2 z-50 flex flex-wrap gap-2 p-2 bg-slate-900 border-2 border-amber-400 rounded-xl shadow-2xl">
          <a 
            href="#main-content" 
            className="px-4 py-2 bg-amber-400 text-black font-extrabold rounded-lg focus:outline-none focus:ring-2 focus:ring-white"
          >
            Skip to Main Content
          </a>
          <a 
            href="#primary-navigation" 
            className="px-4 py-2 bg-slate-800 text-white font-bold rounded-lg border border-slate-700 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            Skip to Navigation
          </a>
          <button 
            onClick={() => setShortcutsModalOpen(true)}
            className="px-4 py-2 bg-slate-800 text-amber-400 font-bold rounded-lg border border-amber-400/40 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-400"
          >
            Keyboard Shortcuts (?)
          </button>
        </div>
      </nav>

      {/* Screen Reader Live Announcement Region */}
      <ScreenReaderAnnouncement />

      {/* Top Header */}
      <Header 
        onOpenShortcuts={() => setShortcutsModalOpen(true)} 
        onOpenLanguage={() => setLanguageModalOpen(true)}
      />

      {/* Main Routed Content */}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/camera" element={<CameraPage />} />
          <Route path="/history" element={<ActivityHistory />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </div>

      {/* Fixed Mobile Bottom Navigation */}
      <div id="primary-navigation">
        <Navigation />
      </div>

      {/* Global Vision Scanner Modal */}
      <VisionScannerModal
        isOpen={globalScanner.isOpen}
        category={globalScanner.category}
        initialData={globalScanner.data}
        onClose={() => setGlobalScanner(prev => ({ ...prev, isOpen: false }))}
      />

      {/* Global Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        isOpen={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />

      {/* Global Language Selection Modal (opens on start or via Header/Settings) */}
      <LanguageSelectionModal
        isOpen={languageModalOpen}
        onClose={() => setLanguageModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AccessibilityProvider>
        <HistoryProvider>
          <SpeechProvider>
            <VoiceProvider>
              <AppContent />
            </VoiceProvider>
          </SpeechProvider>
        </HistoryProvider>
      </AccessibilityProvider>
    </BrowserRouter>
  );
}
