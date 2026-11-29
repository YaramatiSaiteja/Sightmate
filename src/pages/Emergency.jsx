import React, { useState, useEffect, useRef } from 'react';
import { 
  AlertTriangle, 
  Phone, 
  MapPin, 
  Volume2, 
  ShieldAlert, 
  UserPlus, 
  Check, 
  X, 
  BellRing, 
  Send, 
  Clock, 
  ExternalLink, 
  Trash2, 
  Edit3, 
  Star, 
  Mic, 
  Radio, 
  Share2,
  CheckCircle2,
  AlertOctagon
} from 'lucide-react';
import { useAccessibility } from '../context/AccessibilityContext';
import { soundEffects } from '../utils/AudioFeedback';
import { useVoice } from '../context/VoiceContext';
import { useSpeech } from '../context/SpeechContext';
import { emergencyService } from '../services/EmergencyService';

export default function Emergency() {
  const { emergencyContacts, addEmergencyContact, removeEmergencyContact, setPrimaryContact, announce, triggerHaptic, getTextSizeClass } = useAccessibility();
  const { executeVoiceCommand } = useVoice();
  const { speak, stop: stopSpeech } = useSpeech();

  // Navigation tab: 'SOS' | 'CONTACTS' | 'LOCATION' | 'HISTORY'
  const [activeTab, setActiveTab] = useState('SOS');

  // SOS States
  const [countdown, setCountdown] = useState(null);
  const [sosActive, setSosActive] = useState(false);
  const [sirenPlaying, setSirenPlaying] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [deliveryStatusLog, setDeliveryStatusLog] = useState([]);
  const [lastDispatchedAlert, setLastDispatchedAlert] = useState(null);

  // Voice-Only Assistant State
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [voiceHeardCommand, setVoiceHeardCommand] = useState('');
  const recognitionRef = useRef(null);

  // Contact Form Modal
  const [showContactModal, setShowContactModal] = useState(false);
  const [editingContactId, setEditingContactId] = useState(null);
  const [contactForm, setContactForm] = useState({ name: '', phone: '', relation: '', isPrimary: false });

  // Alert History
  const [alertHistory, setAlertHistory] = useState(() => emergencyService.getAlertHistory());

  // Location Data
  const currentLocation = emergencyService.getCurrentLocation();

  const countdownIntervalRef = useRef(null);
  const sirenIntervalRef = useRef(null);

  // Announce page on mount & prompt voice instructions
  useEffect(() => {
    const welcomeMsg = 'Emergency SOS screen active. You can speak voice commands hands-free: say "Cancel" to abort, say "Confirm" to send alert, or say "Call 911".';
    announce(welcomeMsg);
    speak(welcomeMsg);
    startVoiceListener();

    return () => {
      stopVoiceListener();
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      if (sirenIntervalRef.current) clearInterval(sirenIntervalRef.current);
    };
  }, []);

  /**
   * Voice-Only Listener for Hands-Free Emergency Control
   */
  const startVoiceListener = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsVoiceListening(true);
        };

        recognition.onresult = (event) => {
          const lastIdx = event.results.length - 1;
          const transcript = event.results[lastIdx][0].transcript.trim();
          setVoiceHeardCommand(transcript);
          handleVoiceCommand(transcript);
        };

        recognition.onerror = () => {
          setIsVoiceListening(false);
        };

        recognition.onend = () => {
          // Restart listener if page is still active for hands-free safety
          try {
            recognition.start();
          } catch {
            setIsVoiceListening(false);
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.warn('Emergency voice recognition start exception:', err);
      }
    }
  };

  const stopVoiceListener = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
      setIsVoiceListening(false);
    }
  };

  /**
   * Processes voice commands hands-free
   */
  const handleVoiceCommand = (spokenText) => {
    const result = emergencyService.parseEmergencyVoiceCommand(spokenText, emergencyContacts);
    if (!result) return;

    soundEffects.playTap();

    switch (result.action) {
      case 'CANCEL':
        handleCancelCountdown();
        break;
      case 'CONFIRM':
        if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
        setCountdown(null);
        triggerFullEmergency('Voice Command: "Confirm alert"');
        break;
      case 'CALL_911':
        handleCallEmergencyServices();
        break;
      case 'CALL_CONTACT':
        handleCallContact(result.contact);
        break;
      case 'SIREN_ON':
        startSiren();
        break;
      case 'SIREN_OFF':
        stopSiren();
        break;
      default:
        break;
    }
  };

  /**
   * Start 5-second countdown with audible siren beeps
   */
  const handleStartSosCountdown = (triggerMethod = 'SOS Touch Button') => {
    if (countdown !== null) return;
    soundEffects.playTap();
    triggerHaptic([200, 100, 200]);
    setCountdown(5);

    const promptText = 'Emergency SOS initiated. 5 seconds to cancel. Say "Cancel" or tap button to abort.';
    speak(promptText);
    announce(promptText, 'assertive');

    countdownIntervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownIntervalRef.current);
          triggerFullEmergency(triggerMethod);
          return null;
        }
        soundEffects.playEmergencyBeep(6 - prev);
        triggerHaptic([100]);
        announce(`${prev - 1} seconds remaining`);
        return prev - 1;
      });
    }, 1000);
  };

  const handleCancelCountdown = () => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    setCountdown(null);
    soundEffects.playTap();
    triggerHaptic([50]);
    const cancelMsg = 'Emergency SOS cancelled. No alert was sent.';
    speak(cancelMsg);
    announce(cancelMsg);
  };

  /**
   * Full Emergency Dispatch & Simulated Location Sharing
   */
  const triggerFullEmergency = async (triggerMethod = 'Voice: "Help me"') => {
    setSosActive(true);
    setIsDispatching(true);
    triggerHaptic([300, 150, 300, 150, 500]);

    const announcementText = `Emergency SOS dispatched! Alerting your ${emergencyContacts.length} emergency contacts with live GPS coordinates.`;
    speak(announcementText);
    announce(announcementText, 'assertive');

    // Simulate Location Sharing SMS Delivery Pipeline
    const deliveryLog = await emergencyService.simulateMessageDelivery(
      emergencyContacts,
      (currentLog) => {
        setDeliveryStatusLog(currentLog);
      }
    );

    setIsDispatching(false);
    soundEffects.playSuccess();

    // Record into Alert History
    const alertRecord = emergencyService.recordAlert({
      triggerMethod,
      urgency: 'CRITICAL',
      recipientsCount: emergencyContacts.length,
      deliveryLog
    });

    setLastDispatchedAlert(alertRecord);
    setAlertHistory(emergencyService.getAlertHistory());

    const deliveredMsg = `Location broadcast successfully delivered to all ${emergencyContacts.length} emergency contacts.`;
    speak(deliveredMsg);
    announce(deliveredMsg);

    // Start audible siren for nearby bystanders
    startSiren();
  };

  const startSiren = () => {
    setSirenPlaying(true);
    sirenIntervalRef.current = setInterval(() => {
      soundEffects.playEmergencyBeep(1.5);
    }, 400);
    announce('Audible bystander siren activated');
  };

  const stopSiren = () => {
    if (sirenIntervalRef.current) clearInterval(sirenIntervalRef.current);
    setSirenPlaying(false);
    stopSpeech();
    announce('Audible siren silenced');
  };

  const handleCallEmergencyServices = () => {
    soundEffects.playTap();
    triggerHaptic([150]);
    announce('Dialing 911 Emergency Services directly');
    window.location.href = 'tel:911';
  };

  const handleCallContact = (contact) => {
    soundEffects.playTap();
    triggerHaptic([60]);
    announce(`Calling ${contact.name}`);
    window.location.href = `tel:${contact.phone}`;
  };

  // Contact Form Actions
  const handleOpenAddContact = () => {
    setEditingContactId(null);
    setContactForm({ name: '', phone: '', relation: '', isPrimary: false });
    setShowContactModal(true);
  };

  const handleOpenEditContact = (c) => {
    setEditingContactId(c.id);
    setContactForm({ name: c.name, phone: c.phone, relation: c.relation, isPrimary: c.isPrimary });
    setShowContactModal(true);
  };

  const handleSaveContact = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.phone) return;

    if (editingContactId) {
      removeEmergencyContact(editingContactId);
      addEmergencyContact({ id: editingContactId, ...contactForm });
      announce(`Updated contact ${contactForm.name}`);
    } else {
      addEmergencyContact(contactForm);
      announce(`Added new contact ${contactForm.name}`);
    }

    setShowContactModal(false);
  };

  const handleClearAlertHistory = () => {
    soundEffects.playTap();
    emergencyService.clearAlertHistory();
    setAlertHistory([]);
    announce('Emergency alert history cleared');
  };

  return (
    <main 
      id="main-content" 
      tabIndex="-1" 
      className="px-4 py-4 sm:px-6 max-w-xl mx-auto space-y-5 pb-28 focus:outline-none"
      aria-label="Emergency Assistance and SOS"
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-red-500 tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-7 h-7" aria-hidden="true" />
            <span>Emergency Assistance</span>
          </h1>
          <p className="text-xs text-slate-400 font-medium">
            Voice Commands: <strong className="text-red-400">"Help me" • "Emergency" • "SOS"</strong>
          </p>
        </div>

        {sirenPlaying ? (
          <button
            onClick={stopSiren}
            className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs uppercase animate-pulse touch-target focus-visible:ring-4 focus-visible:ring-white"
            aria-label="Stop audible siren"
          >
            Mute Siren
          </button>
        ) : (
          <button
            onClick={startSiren}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs border border-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
            aria-label="Sound loud bystander alarm siren"
          >
            <BellRing className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
            Siren
          </button>
        )}
      </div>

      {/* Voice-Only Status Banner */}
      <div className="p-3 bg-red-950/40 rounded-2xl border border-red-500/40 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${isVoiceListening ? 'bg-red-500 animate-ping' : 'bg-slate-600'}`} />
          <span className="font-bold text-red-300">
            Voice-Only Mode Active:
          </span>
          <span className="text-slate-300">
            Say <strong>"Cancel"</strong>, <strong>"Confirm"</strong>, or <strong>"Call 911"</strong>
          </span>
        </div>
        {voiceHeardCommand && (
          <span className="font-mono text-[11px] bg-black/60 px-2 py-0.5 rounded text-amber-300 truncate max-w-[120px]">
            "{voiceHeardCommand}"
          </span>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex gap-2 p-1.5 bg-[#0d1424] rounded-2xl border border-slate-800 overflow-x-auto" role="tablist" aria-label="Emergency Features">
        {[
          { id: 'SOS', label: 'SOS Alarm' },
          { id: 'LOCATION', label: 'Live Location' },
          { id: 'CONTACTS', label: `Contacts (${emergencyContacts.length})` },
          { id: 'HISTORY', label: `Alert Log (${alertHistory.length})` }
        ].map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              soundEffects.playTap();
            }}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs whitespace-nowrap transition-all focus-visible:ring-4 focus-visible:ring-amber-400 touch-target ${
              activeTab === tab.id
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30 font-black'
                : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SOS TRIGGER & COUNTDOWN */}
      {activeTab === 'SOS' && (
        <div className="space-y-4">
          <div className="card-element p-6 rounded-3xl bg-gradient-to-b from-red-950/40 via-[#161224] to-[#11192a] border-2 border-red-500/50 flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden">
            {countdown !== null ? (
              /* Countdown Safety Screen */
              <div className="py-4 space-y-4 animate-scale-up">
                <div className="text-7xl font-black text-red-500 animate-bounce tracking-tighter">
                  {countdown}
                </div>
                <div className="text-xl font-black text-white">
                  Broadcasting SOS in {countdown} seconds!
                </div>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  Say <kbd className="bg-black px-1.5 py-0.5 rounded text-amber-300">"Cancel"</kbd> or tap below to abort.
                </p>
                <button
                  onClick={handleCancelCountdown}
                  className="w-full py-4 px-6 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-extrabold text-base border-2 border-white/40 shadow-xl touch-target focus-visible:ring-4 focus-visible:ring-white"
                  aria-label="Cancel Emergency SOS activation"
                >
                  Cancel SOS (Mistake)
                </button>
              </div>
            ) : (
              /* Giant Tactile SOS Button */
              <div className="flex flex-col items-center justify-center py-2 space-y-4">
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-44 h-44 rounded-full bg-red-600/20 animate-ping" />
                  <div className="absolute w-52 h-52 rounded-full border border-red-500/40 animate-pulse" />
                  
                  <button
                    onClick={() => handleStartSosCountdown('Touch SOS Button')}
                    className="relative z-10 w-36 h-36 rounded-full bg-gradient-to-tr from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 active:scale-95 text-white flex flex-col items-center justify-center shadow-2xl shadow-red-600/60 transition-transform focus-visible:ring-4 focus-visible:ring-white touch-target"
                    aria-label="Trigger Emergency SOS. Begins 5 second countdown before alert dispatch."
                  >
                    <AlertTriangle className="w-12 h-12 stroke-[2.5]" aria-hidden="true" />
                    <span className="text-2xl font-black tracking-wider mt-1">SOS</span>
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="text-base font-black text-white">
                    Tap or Say "Help Me" / "SOS"
                  </div>
                  <p className="text-xs text-slate-300 max-w-xs">
                    5-second safety countdown prevents false alarms. Usable hands-free with voice.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick 911 Call Trigger */}
          <button
            onClick={handleCallEmergencyServices}
            className="w-full flex items-center justify-center gap-3 p-4 rounded-2xl bg-red-600 hover:bg-red-500 active:scale-95 text-white font-black text-base shadow-lg shadow-red-900/30 transition-all border border-red-400 focus-visible:ring-4 focus-visible:ring-white touch-target"
            aria-label="Call 911 Emergency Services directly"
          >
            <Phone className="w-6 h-6" aria-hidden="true" />
            <span>Direct Call 911 Emergency</span>
          </button>
        </div>
      )}

      {/* TAB 2: LOCATION SHARING SIMULATION */}
      {activeTab === 'LOCATION' && (
        <div className="space-y-4">
          <section 
            aria-labelledby="location-heading"
            className="card-element p-5 rounded-2xl bg-[#11192a] border border-slate-700/80 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 id="location-heading" className="text-base font-bold text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-amber-400" aria-hidden="true" />
                <span>Simulated GPS Location Sharing</span>
              </h2>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">
                {currentLocation.accuracy}
              </span>
            </div>

            <div className="p-4 bg-black/50 rounded-xl border border-slate-800 space-y-2">
              <div className="font-mono text-xs text-slate-300">
                Lat: {currentLocation.latitude} N • Long: {currentLocation.longitude} W
              </div>
              <div className="text-amber-300 text-sm font-semibold">
                {currentLocation.address}
              </div>
              <a 
                href={currentLocation.mapsUrl} 
                target="_blank" 
                rel="noreferrer"
                className="text-xs text-sky-400 hover:underline flex items-center gap-1 pt-1"
              >
                <span>View Google Maps Share Link</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            {/* Simulated SMS Message Delivery Status */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span>Simulated SMS Delivery Feed:</span>
                <span className="text-amber-400">
                  {isDispatching ? 'Transmitting...' : `${deliveryStatusLog.length || emergencyContacts.length} Contacts`}
                </span>
              </div>

              <div className="space-y-2">
                {(deliveryStatusLog.length > 0 ? deliveryStatusLog : emergencyContacts).map((c) => (
                  <div 
                    key={c.id || c.name}
                    className="p-3 rounded-xl bg-black/40 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">{c.name}</div>
                      <div className="text-[11px] text-slate-400">{c.phone}</div>
                    </div>
                    <span className="font-bold font-mono text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                      <span>{c.status || 'Delivered ✓'}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => triggerFullEmergency('Manual Location Share')}
              className="w-full py-3 bg-amber-400 text-slate-950 font-black rounded-xl text-xs hover:bg-amber-300 touch-target focus-visible:ring-4 focus-visible:ring-white flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Broadcast Live Location to All Contacts</span>
            </button>
          </section>
        </div>
      )}

      {/* TAB 3: CONTACT MANAGEMENT */}
      {activeTab === 'CONTACTS' && (
        <section 
          aria-labelledby="contacts-heading"
          className="card-element p-5 rounded-2xl bg-[#11192a] border border-slate-700/80 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 id="contacts-heading" className="text-base font-bold text-white tracking-tight">
                Emergency Contact Management
              </h2>
              <p className="text-xs text-slate-400">Hands-free calling: Say "Call Sarah"</p>
            </div>
            <button
              onClick={handleOpenAddContact}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 font-bold text-xs border border-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
              aria-label="Add new contact"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Add Contact</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {emergencyContacts.map((contact) => (
              <div
                key={contact.id}
                className="p-3.5 rounded-xl bg-black/40 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm">{contact.name}</span>
                    {contact.isPrimary && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-amber-400 text-black">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400">{contact.relation} • {contact.phone}</div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleCallContact(contact)}
                    className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white touch-target focus-visible:ring-4 focus-visible:ring-white"
                    aria-label={`Call ${contact.name}`}
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    onClick={() => handleOpenEditContact(contact)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 touch-target focus-visible:ring-2 focus-visible:ring-amber-400"
                    aria-label={`Edit ${contact.name}`}
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    onClick={() => removeEmergencyContact(contact.id)}
                    className="p-2 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-950/30 touch-target focus-visible:ring-2 focus-visible:ring-red-400"
                    aria-label={`Delete ${contact.name}`}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: ALERT HISTORY */}
      {activeTab === 'HISTORY' && (
        <section 
          aria-labelledby="alert-history-heading"
          className="card-element p-5 rounded-2xl bg-[#11192a] border border-slate-700/80 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 id="alert-history-heading" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <Clock className="w-5 h-5 text-red-400" aria-hidden="true" />
                <span>Emergency Alert History</span>
              </h2>
              <p className="text-xs text-slate-400">Past broadcast dispatches & delivery logs</p>
            </div>

            {alertHistory.length > 0 && (
              <button
                onClick={handleClearAlertHistory}
                className="text-xs text-red-400 hover:text-red-300 font-bold underline"
              >
                Clear Log
              </button>
            )}
          </div>

          <div className="space-y-3">
            {alertHistory.length === 0 ? (
              <div className="p-6 text-center text-slate-400 text-xs bg-black/40 rounded-xl border border-slate-800">
                No past emergency alerts recorded.
              </div>
            ) : (
              alertHistory.map((item) => (
                <div 
                  key={item.id}
                  className="p-4 rounded-xl bg-black/50 border border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-red-400 uppercase tracking-wider">
                      {item.triggerMethod}
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      {new Date(item.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </div>

                  <div className="text-xs text-slate-300">
                    <div>Status: <strong className="text-emerald-400">{item.status}</strong></div>
                    <div>Location: {item.location?.address}</div>
                    <div className="text-slate-400 mt-1">Recipients: {item.recipientsCount} emergency contacts notified</div>
                  </div>

                  <button
                    onClick={() => speak(`Emergency alert recorded on ${new Date(item.timestamp).toLocaleDateString()}. Triggered by ${item.triggerMethod}. Dispatched to ${item.recipientsCount} contacts.`)}
                    className="flex items-center gap-1.5 text-xs text-amber-400 font-bold underline pt-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Read Record Aloud</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* Add / Edit Contact Modal Dialog */}
      {showContactModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form 
            onSubmit={handleSaveContact} 
            className="w-full max-w-sm bg-[#12192a] border border-slate-700 p-5 rounded-2xl shadow-2xl space-y-3.5 text-slate-100"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="font-bold text-sm text-white uppercase tracking-wider">
                {editingContactId ? 'Edit Emergency Contact' : 'New Emergency Contact'}
              </h3>
              <button 
                type="button" 
                onClick={() => setShowContactModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor="modal-name" className="text-xs text-slate-400 block mb-1">Full Name</label>
              <input
                id="modal-name"
                required
                value={contactForm.name}
                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                placeholder="e.g. Sarah Miller"
                className="w-full px-3 py-2 rounded-lg bg-black border border-slate-700 text-white text-sm focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div>
              <label htmlFor="modal-phone" className="text-xs text-slate-400 block mb-1">Phone Number</label>
              <input
                id="modal-phone"
                required
                type="tel"
                value={contactForm.phone}
                onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                placeholder="+1 (555) 234-5678"
                className="w-full px-3 py-2 rounded-lg bg-black border border-slate-700 text-white text-sm focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div>
              <label htmlFor="modal-relation" className="text-xs text-slate-400 block mb-1">Relationship</label>
              <input
                id="modal-relation"
                value={contactForm.relation}
                onChange={(e) => setContactForm({ ...contactForm, relation: e.target.value })}
                placeholder="e.g. Daughter, Caregiver, Doctor"
                className="w-full px-3 py-2 rounded-lg bg-black border border-slate-700 text-white text-sm focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-amber-400 text-slate-950 font-bold rounded-xl text-xs hover:bg-amber-300 touch-target focus-visible:ring-4 focus-visible:ring-white"
              >
                Save Contact
              </button>
              <button
                type="button"
                onClick={() => setShowContactModal(false)}
                className="px-4 py-2.5 bg-slate-800 text-slate-300 font-bold rounded-xl text-xs hover:bg-slate-700 touch-target focus-visible:ring-4 focus-visible:ring-amber-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
