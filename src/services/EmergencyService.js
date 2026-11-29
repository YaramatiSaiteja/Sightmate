/**
 * EmergencyService
 * Manages location sharing simulation, contact alerts dispatch,
 * voice-only command resolution, and chronological alert history.
 */

const DEFAULT_ALERT_HISTORY = [
  {
    id: 'alert-1',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
    triggerMethod: 'Voice Command: "Help me"',
    urgency: 'CRITICAL',
    location: {
      latitude: 37.774929,
      longitude: -122.419416,
      address: '450 Mission St, San Francisco, CA 94105',
      mapsUrl: 'https://maps.google.com/?q=37.774929,-122.419416'
    },
    recipientsCount: 3,
    status: 'Delivered & Resolved',
    deliveryLog: [
      { name: 'Sarah Miller', phone: '+1 (555) 234-5678', status: 'Delivered', latency: '0.8s' },
      { name: 'David Miller', phone: '+1 (555) 876-5432', status: 'Delivered', latency: '1.2s' },
      { name: 'Dr. Robert Hayes', phone: '+1 (555) 912-3456', status: 'Delivered', latency: '1.5s' }
    ]
  }
];

class EmergencyService {
  constructor() {
    this.currentCoordinates = {
      latitude: 37.774929,
      longitude: -122.419416,
      accuracy: '± 4 meters (High Accuracy GPS)',
      address: '450 Mission St, San Francisco, CA 94105',
      mapsUrl: 'https://maps.google.com/?q=37.774929,-122.419416'
    };
  }

  getCurrentLocation() {
    return this.currentCoordinates;
  }

  /**
   * Generates formatted SOS text message
   */
  generateSmsPayload(senderName = 'SightMate User') {
    const loc = this.currentCoordinates;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `EMERGENCY ALERT: ${senderName} requested immediate assistance at ${time}! Live GPS Location: ${loc.mapsUrl} (Near ${loc.address}). Automated message via SightMate AI.`;
  }

  /**
   * Simulates real-time SMS delivery to each emergency contact with staggered delivery checkmarks
   * @param {Array} contacts - List of emergency contacts
   * @param {Function} onProgress - Callback as each contact delivery updates
   * @returns {Promise<Array>} Complete delivery log
   */
  async simulateMessageDelivery(contacts = [], onProgress = () => {}) {
    const deliveryLog = contacts.map(c => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      relation: c.relation,
      status: 'Dispatching...',
      delivered: false
    }));

    onProgress([...deliveryLog]);

    for (let i = 0; i < deliveryLog.length; i++) {
      await new Promise(r => setTimeout(r, 600));
      deliveryLog[i].status = 'Delivered ✓';
      deliveryLog[i].delivered = true;
      deliveryLog[i].timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      onProgress([...deliveryLog]);
    }

    return deliveryLog;
  }

  /**
   * Alert History Management
   */
  getAlertHistory() {
    if (typeof localStorage === 'undefined') return DEFAULT_ALERT_HISTORY;
    const saved = localStorage.getItem('sm_alert_history');
    return saved ? JSON.parse(saved) : DEFAULT_ALERT_HISTORY;
  }

  recordAlert(alertData) {
    const history = this.getAlertHistory();
    const newAlert = {
      id: `alert-${Date.now()}`,
      timestamp: new Date().toISOString(),
      location: this.currentCoordinates,
      status: 'Delivered & Active',
      ...alertData
    };
    const updated = [newAlert, ...history];
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sm_alert_history', JSON.stringify(updated));
    }
    return newAlert;
  }

  clearAlertHistory() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('sm_alert_history');
    }
    return [];
  }

  /**
   * Voice-Only Command Parser for Hands-Free Emergency Operation
   * Allows visually impaired users to control emergency actions purely with speech.
   * @param {string} voiceText - Transcribed user speech on Emergency screen
   * @param {Array} contacts - Available emergency contacts
   */
  parseEmergencyVoiceCommand(voiceText, contacts = []) {
    if (!voiceText) return null;
    const clean = voiceText.toLowerCase().trim();

    // 1. Cancel / Abort Countdown
    if (clean.includes('cancel') || clean.includes('stop') || clean.includes('abort') || clean.includes('mistake') || clean.includes('false alarm') || clean.includes('nevermind')) {
      return { action: 'CANCEL', message: 'Emergency countdown cancelled.' };
    }

    // 2. Confirm / Send Alert Immediately
    if (clean.includes('confirm') || clean.includes('send') || clean.includes('now') || clean.includes('dispatch') || clean.includes('broadcast')) {
      return { action: 'CONFIRM', message: 'Emergency alert dispatched immediately.' };
    }

    // 3. Call 911 / Emergency Services
    if (clean.includes('call 911') || clean.includes('dial 911') || clean.includes('call emergency') || clean.includes('police') || clean.includes('ambulance')) {
      return { action: 'CALL_911', message: 'Calling 911 Emergency Services.' };
    }

    // 4. Siren Controls
    if (clean.includes('sound siren') || clean.includes('siren on') || clean.includes('alarm on') || clean.includes('loud alarm')) {
      return { action: 'SIREN_ON', message: 'Sounding loud audible siren alarm.' };
    }
    if (clean.includes('silence') || clean.includes('siren off') || clean.includes('alarm off') || clean.includes('mute siren')) {
      return { action: 'SIREN_OFF', message: 'Silencing audible siren alarm.' };
    }

    // 5. Hands-free contact dialing: "Call Sarah", "Call David", "Call daughter"
    if (clean.includes('call') || clean.includes('dial')) {
      for (const contact of contacts) {
        const contactName = (contact.name || '').toLowerCase();
        const contactRelation = (contact.relation || '').toLowerCase();
        const nameParts = contactName.split(/\s+/).filter(Boolean);

        const matchedName = clean.includes(contactName) || nameParts.some(p => p.length > 2 && clean.includes(p));
        const matchedRelation = contactRelation && clean.includes(contactRelation);

        if (matchedName || matchedRelation) {
          return {
            action: 'CALL_CONTACT',
            contact,
            message: `Calling ${contact.name}`
          };
        }
      }
    }

    return null;
  }
}

export const emergencyService = new EmergencyService();
export default EmergencyService;
