/**
 * Realistic Mock and Sample Scenarios for SightMate Computer Vision & AI Assistant.
 * Allows visually impaired users to experience real-world scenarios immediately:
 * - Read text (mail, medicine prescriptions, signs)
 * - Object recognition (keys, cups, obstacles)
 * - Scene description (crosswalks, rooms, hallways)
 * - Currency detection ($5, $20, $100 bills)
 * - Color identification (clothing matching, item colors)
 */

export const PRESET_SCENARIOS = {
  text: [
    {
      id: 'text-1',
      title: 'Prescription Medication Bottle',
      subtitle: 'Pharmacy label with dosage',
      detectedText: 'Rx 492014 - Amoxicillin 500mg. Take 1 capsule twice daily with meals. Refills: 2. Dr. Sarah Chen.',
      description: 'Found medicine bottle: Amoxicillin 500mg capsules. Instructions state to take one capsule twice daily with meals.',
      confidence: 0.98,
      details: ['Brand: Amoxicillin', 'Dosage: 500mg', 'Frequency: Twice daily with food', 'Refills remaining: 2']
    },
    {
      id: 'text-2',
      title: 'Incoming Mail Envelope',
      subtitle: 'Standard envelope front',
      detectedText: 'First Class Mail: Priority Utility Bill - Due Dec 15th, 2026. Account ending in 4091.',
      description: 'Incoming mail from City Water & Power utility service. Amount due statement due on December 15th.',
      confidence: 0.95,
      details: ['Sender: City Utilities', 'Type: Bill statement', 'Due Date: Dec 15, 2026']
    },
    {
      id: 'text-3',
      title: 'Public Restroom Sign',
      subtitle: 'Wall mounted signage',
      detectedText: 'All-Gender Restroom - Wheelchair Accessible - Push Door',
      description: 'Restroom door sign located 3 feet ahead on the right. Indicates all-gender, wheelchair accessible facility with a push handle.',
      confidence: 0.99,
      details: ['Facility: Restroom', 'Accessibility: Wheelchair accessible', 'Door type: Push']
    }
  ],

  object: [
    {
      id: 'obj-1',
      title: 'Keys on Wooden Table',
      description: 'A ring of metal house keys and a dark blue car key fob resting at the 2 o\'clock position on a wooden table, approximately 18 inches away.',
      objects: [
        { name: 'Key ring with 4 keys', position: '18 inches ahead, slightly right', confidence: 0.96 },
        { name: 'Ceramic coffee mug', position: '12 inches directly ahead', confidence: 0.92 }
      ],
      hazardWarning: null
    },
    {
      id: 'obj-2',
      title: 'Footwear / Obstacle Warning',
      description: 'Caution: A pair of running shoes left directly in your walking pathway about 2 steps ahead.',
      objects: [
        { name: 'Sneakers / Shoes', position: '2 steps ahead on the floor', confidence: 0.97 }
      ],
      hazardWarning: 'Tripping obstacle directly on the floor 3 feet ahead.'
    },
    {
      id: 'obj-3',
      title: 'Reading Glasses & Wallet',
      description: 'A black leather wallet and a pair of tortoiseshell reading glasses on the counter next to a smartphone.',
      objects: [
        { name: 'Leather wallet', position: 'Center of counter', confidence: 0.94 },
        { name: 'Reading glasses', position: 'Left of wallet', confidence: 0.91 }
      ],
      hazardWarning: null
    }
  ],

  scene: [
    {
      id: 'scene-1',
      title: 'Pedestrian Street Crossing',
      description: 'You are at a street intersection. The pedestrian walk signal is illuminated white (Safe to cross). No approaching vehicles detected in the immediate lane.',
      environment: 'Outdoor Street Crossing',
      safetyStatus: 'Safe - Walk signal is active',
      details: [
        'Pedestrian countdown: 18 seconds remaining',
        'Crosswalk stripes clearly visible',
        'Curb ramp located directly underfoot'
      ]
    },
    {
      id: 'scene-2',
      title: 'Office Lobby Navigation',
      description: 'Spacious indoor building lobby. Reception desk is 15 paces forward. Automatic sliding glass doors to your left. Two elevators are straight ahead past the desk.',
      environment: 'Indoor Public Lobby',
      safetyStatus: 'Clear pathway',
      details: [
        'Flooring: Smooth marble tile',
        'Receptionist present at front desk',
        'Elevator bay located at 12 o\'clock'
      ]
    }
  ],

  currency: [
    {
      id: 'curr-1',
      title: 'Twenty Dollar Banknote ($20 USD)',
      description: 'Identified: United States Twenty Dollar bill ($20). Andrew Jackson portrait face up. Good physical condition.',
      denomination: '$20 USD',
      confidence: 0.99
    },
    {
      id: 'curr-2',
      title: 'Five Dollar Banknote ($5 USD)',
      description: 'Identified: United States Five Dollar bill ($5). Abraham Lincoln portrait facing up.',
      denomination: '$5 USD',
      confidence: 0.98
    },
    {
      id: 'curr-3',
      title: 'One Hundred Dollar Banknote ($100 USD)',
      description: 'Identified: United States One Hundred Dollar bill ($100). Benjamin Franklin portrait with blue 3D security ribbon on right.',
      denomination: '$100 USD',
      confidence: 0.99
    }
  ],

  color: [
    {
      id: 'color-1',
      title: 'Navy Blue Dress Shirt',
      description: 'The fabric in front of the lens is deep Navy Blue with subtle matte finish. Matches well with beige, khaki, or grey trousers.',
      colorName: 'Deep Navy Blue',
      hex: '#1e3a8a',
      lightLevel: 'Adequate lighting'
    },
    {
      id: 'color-2',
      title: 'Forest Green Jacket',
      description: 'Color detected is dark Forest Green with black zipper trim.',
      colorName: 'Forest Green',
      hex: '#166534',
      lightLevel: 'Bright lighting'
    },
    {
      id: 'color-3',
      title: 'Burgundy Wine Sweater',
      description: 'Color detected is warm Burgundy or Maroon.',
      colorName: 'Burgundy Maroon',
      hex: '#881337',
      lightLevel: 'Adequate lighting'
    }
  ]
};

/**
 * Intelligent mock AI assistant query resolver for common voice questions
 */
export function processVoiceIntent(rawTranscript) {
  const query = rawTranscript.toLowerCase().trim();

  if (query.includes('emergency') || query.includes('sos') || query.includes('help me') || query.includes('call 911')) {
    return {
      type: 'emergency',
      action: 'NAVIGATE_EMERGENCY',
      title: 'Emergency Triggered',
      speech: 'Emergency assistance requested. Opening Emergency SOS screen now with rapid dial and alerts.',
      details: 'Navigating to Emergency response screen.'
    };
  }

  if (query.includes('read') || query.includes('text') || query.includes('letter') || query.includes('prescription') || query.includes('sign')) {
    const item = PRESET_SCENARIOS.text[0];
    return {
      type: 'text',
      action: 'OPEN_SCANNER',
      category: 'text',
      title: item.title,
      speech: item.description,
      details: item.detectedText,
      data: item
    };
  }

  if (query.includes('money') || query.includes('dollar') || query.includes('currency') || query.includes('cash') || query.includes('bill')) {
    const item = PRESET_SCENARIOS.currency[0];
    return {
      type: 'currency',
      action: 'OPEN_SCANNER',
      category: 'currency',
      title: item.title,
      speech: item.description,
      details: item.denomination,
      data: item
    };
  }

  if (query.includes('color') || query.includes('what color') || query.includes('shade') || query.includes('clothes')) {
    const item = PRESET_SCENARIOS.color[0];
    return {
      type: 'color',
      action: 'OPEN_SCANNER',
      category: 'color',
      title: item.title,
      speech: item.description,
      details: item.colorName,
      data: item
    };
  }

  if (query.includes('where am i') || query.includes('scene') || query.includes('surroundings') || query.includes('describe') || query.includes('walkway') || query.includes('street')) {
    const item = PRESET_SCENARIOS.scene[0];
    return {
      type: 'scene',
      action: 'OPEN_SCANNER',
      category: 'scene',
      title: item.title,
      speech: item.description,
      details: item.safetyStatus,
      data: item
    };
  }

  if (query.includes('find') || query.includes('object') || query.includes('key') || query.includes('cup') || query.includes('obstacle') || query.includes('what is in front')) {
    const item = PRESET_SCENARIOS.object[0];
    return {
      type: 'object',
      action: 'OPEN_SCANNER',
      category: 'object',
      title: item.title,
      speech: item.description,
      details: item.objects.map(o => `${o.name} (${o.position})`).join(', '),
      data: item
    };
  }

  if (query.includes('battery') || query.includes('power') || query.includes('charge')) {
    return {
      type: 'status',
      title: 'Battery & System Status',
      speech: 'Your battery is currently at 88 percent and charging. System status is optimal with strong network connection.',
      details: 'Battery: 88% • Network: 5G Online • Sensors: Active'
    };
  }

  if (query.includes('time') || query.includes('date')) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    return {
      type: 'general',
      title: 'Current Time & Date',
      speech: `It is currently ${timeStr} on ${dateStr}.`,
      details: `${timeStr} - ${dateStr}`
    };
  }

  // General helpful AI response
  return {
    type: 'general',
    title: 'SightMate Voice Assistant',
    speech: `I heard: "${rawTranscript}". You can ask me to read text, identify objects, check currency, describe your surroundings, detect colors, or trigger emergency assistance.`,
    details: `Query processed: "${rawTranscript}"`
  };
}
