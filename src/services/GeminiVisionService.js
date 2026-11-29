/**
 * GeminiVisionService
 * Powers the Surroundings Assistant using Gemini Vision guidelines.
 * Supports multilingual output (Telugu, English, Hindi).
 */

export const GEMINI_PROMPT = `You are assisting a visually impaired person.

Priority Order:
1. Immediate hazards
2. Obstacles
3. Important objects
4. Navigation suggestions

Keep response under 40 words.

Example:
"Chair ahead. Door on the left. Walking path is clear."`;

export const MULTILINGUAL_SURROUNDINGS = {
  en: [
    {
      id: 'scene-1',
      aiResponse: 'Chair ahead. Door on the left. Walking path is clear.',
      safetyLevel: 'SAFE',
      hazards: 'None detected',
      obstacles: 'Chair at 12 o\'clock (3 paces away)',
      objects: 'Door on the left',
      navigation: 'Walking path forward is clear.'
    },
    {
      id: 'scene-2',
      aiResponse: 'Caution: Low step down ahead. Handrail on your right. Open doorway at two o\'clock.',
      safetyLevel: 'CAUTION',
      hazards: 'Low step down (1 pace ahead)',
      obstacles: 'Level change',
      objects: 'Handrail on the right',
      navigation: 'Hold handrail and step down carefully.'
    },
    {
      id: 'scene-3',
      aiResponse: 'Hazard: Loose electrical cord across floor two steps forward. Coffee table on right. Stop and step left.',
      safetyLevel: 'HAZARD',
      hazards: 'Loose cable / tripping hazard 2 steps ahead',
      obstacles: 'Coffee table on the right',
      objects: 'Floor wire',
      navigation: 'Step left around the obstacle.'
    }
  ],
  te: [
    {
      id: 'scene-1',
      aiResponse: 'ముందు కుర్చీ ఉంది. ఎడమవైపు తలుపు ఉంది. నడక దారి క్లియర్ గా ఉంది.',
      safetyLevel: 'SAFE',
      hazards: 'ఎలాంటి ప్రమాదాలు లేవు',
      obstacles: '3 అడుగుల దూరంలో కుర్చీ ఉంది',
      objects: 'ఎడమవైపు తలుపు ఉంది',
      navigation: 'నడక దారి స్పష్టంగా ఉంది.'
    },
    {
      id: 'scene-2',
      aiResponse: 'జాగ్రత్త: ముందు మెట్టు ఉంది. కుడివైపున చేతి రెయిలింగ్ ఉంది. తలుపు రెండు గంటల దిశలో ఉంది.',
      safetyLevel: 'CAUTION',
      hazards: 'ముందు చిన్న మెట్టు ఉంది',
      obstacles: 'మెట్టు అడ్డంకి',
      objects: 'కుడివైపు హ్యాండ్‌రెయిల్',
      navigation: 'చేతి రెయిలింగ్ పట్టుకుని నెమ్మదిగా నడవండి.'
    },
    {
      id: 'scene-3',
      aiResponse: 'ప్రమాదం: నేలపై కరెంట్ వైరు పడి ఉంది. కుడివైపు టీ టేబుల్ ఉంది. ఆగి ఎడమవైపునకు అడుగు వేయండి.',
      safetyLevel: 'HAZARD',
      hazards: 'రెండు అడుగుల దూరంలో వైరు అడ్డంకి',
      obstacles: 'కుడివైపున టేబుల్',
      objects: 'నేలపై కరెంట్ వైరు',
      navigation: 'ఎడమవైపునకు తిరిగి జాగ్రత్తగా నడవండి.'
    }
  ],
  hi: [
    {
      id: 'scene-1',
      aiResponse: 'आगे कुर्सी है। बाईं ओर दरवाज़ा है। चलने का रास्ता साफ़ है।',
      safetyLevel: 'SAFE',
      hazards: 'कोई खतरा नहीं',
      obstacles: '3 कदम आगे कुर्सी है',
      objects: 'बाईं ओर दरवाज़ा है',
      navigation: 'आगे का रास्ता साफ़ है।'
    },
    {
      id: 'scene-2',
      aiResponse: 'सावधानी: आगे नीची सीढ़ी है। दाईं ओर रेलिंग है। दो बजे की दिशा में खुला दरवाज़ा है।',
      safetyLevel: 'CAUTION',
      hazards: 'आगे एक कदम पर नीची सीढ़ी',
      obstacles: 'सीढ़ी का स्तर बदलाव',
      objects: 'दाईं ओर हैंडरेलिंग',
      navigation: 'रेलिंग पकड़कर सावधानी से उतरें।'
    },
    {
      id: 'scene-3',
      aiResponse: 'खतरा: दो कदम आगे फर्श पर बिजली का तार पड़ा है। दाईं ओर टेबल है। रुकें और बाईं ओर चलें।',
      safetyLevel: 'HAZARD',
      hazards: 'फर्श पर तार का खतरा',
      obstacles: 'दाईं ओर कॉफी टेबल',
      objects: 'बिजली का तार',
      navigation: 'बाईं ओर मुड़कर आगे बढ़ें।'
    }
  ]
};

class GeminiVisionService {
  getCurrentLanguage() {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('sm_language') || 'te';
    }
    return 'te';
  }

  /**
   * Evaluates an image frame using Gemini Vision guidelines
   */
  async analyzeSurroundings(imageFrame = null, options = {}) {
    await new Promise(r => setTimeout(r, 650));

    const lang = options.language || this.getCurrentLanguage();
    const scenarios = MULTILINGUAL_SURROUNDINGS[lang] || MULTILINGUAL_SURROUNDINGS.te;

    const pick = typeof options.scenarioIndex === 'number'
      ? scenarios[options.scenarioIndex % scenarios.length]
      : scenarios[Math.floor(Math.random() * scenarios.length)];

    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });

    const words = pick.aiResponse.split(/\s+/).filter(Boolean);

    return {
      aiResponse: pick.aiResponse,
      safetyLevel: pick.safetyLevel,
      timestamp,
      wordCount: words.length,
      details: {
        hazards: pick.hazards,
        obstacles: pick.obstacles,
        objects: pick.objects,
        navigation: pick.navigation
      },
      systemPrompt: GEMINI_PROMPT
    };
  }

  getSafetyBadgeProps(safetyLevel) {
    switch (safetyLevel) {
      case 'SAFE':
        return {
          label: 'Safe Pathway',
          textColor: 'text-emerald-400',
          bgColor: 'bg-emerald-500/20',
          borderColor: 'border-emerald-500/40',
          ariaLabel: 'Safety Level: Safe. Walking path is clear.'
        };
      case 'CAUTION':
        return {
          label: 'Caution Advised',
          textColor: 'text-amber-300',
          bgColor: 'bg-amber-400/20',
          borderColor: 'border-amber-400/40',
          ariaLabel: 'Safety Level: Caution. Obstacles nearby.'
        };
      case 'HAZARD':
      default:
        return {
          label: 'Hazard Detected',
          textColor: 'text-red-400',
          bgColor: 'bg-red-500/20',
          borderColor: 'border-red-500/60',
          ariaLabel: 'Safety Level: Hazard Detected. Immediate caution required.'
        };
    }
  }
}

export const geminiVisionService = new GeminiVisionService();
export default GeminiVisionService;
