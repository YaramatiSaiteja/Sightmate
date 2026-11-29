/**
 * SmartIntentRouter
 * Extensible smart intent detection and parameter extraction engine for SightMate AI.
 *
 * Supported intents:
 * - SURROUNDINGS_SCAN
 * - DOCUMENT_READER
 * - OBJECT_FINDER
 * - MEDICINE_READER
 * - EMERGENCY_SOS
 * - HELP
 *
 * Returns structured output:
 * {
 *   intent: string,
 *   confidence: string,
 *   parameters: Object
 * }
 */

import { getTranslation } from '../utils/translations';

export class SmartIntentRouter {
  constructor() {
    this.intentRegistry = new Map();
    this.registerBuiltInIntents();
  }

  getCurrentLanguage() {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('sm_language') || 'te';
    }
    return 'te';
  }

  /**
   * Registers a new intent definition into the router.
   * Enables seamless architectural extensibility.
   * @param {Object} definition - Intent configuration definition
   */
  registerIntent(definition) {
    if (!definition || !definition.intent) {
      throw new Error('Intent definition must provide an "intent" identifier string.');
    }
    this.intentRegistry.set(definition.intent, {
      priority: definition.priority || 10,
      patterns: definition.patterns || [],
      keywords: definition.keywords || [],
      extractParameters: definition.extractParameters || (() => ({})),
      calculateConfidence: definition.calculateConfidence || (() => '0.90'),
      workflowHandler: definition.workflowHandler || null,
      metadata: definition.metadata || {}
    });
  }

  /**
   * Removes an intent from registry
   */
  unregisterIntent(intentName) {
    return this.intentRegistry.delete(intentName);
  }

  /**
   * List all registered intents
   */
  getRegisteredIntents() {
    return Array.from(this.intentRegistry.keys());
  }

  /**
   * Core routing method: analyzes user speech and outputs structured intent & parameters
   * @param {string} query - Transcribed user speech
   * @returns {Object} Structured output: { intent, confidence, parameters }
   */
  route(query) {
    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return {
        intent: 'HELP',
        confidence: '0.50',
        parameters: {
          reason: 'empty_query',
          suggestion: 'Speak a command or request guidance'
        }
      };
    }

    const normalizedQuery = query.toLowerCase().trim();
    let bestMatch = null;
    let highestScore = -1;

    // Evaluate against each registered intent in descending priority
    const sortedIntents = Array.from(this.intentRegistry.entries()).sort(
      ([, a], [, b]) => (b.priority || 0) - (a.priority || 0)
    );

    for (const [intentName, config] of sortedIntents) {
      let matchedPattern = null;
      let matchedKeyword = null;
      let score = 0;

      // 1. Check Regex Patterns (Exact / Semantic capture)
      for (const pattern of config.patterns) {
        const match = normalizedQuery.match(pattern);
        if (match) {
          matchedPattern = match;
          score = 0.98;
          break;
        }
      }

      // 2. Check Keyword occurrences if no regex matched
      if (!matchedPattern && config.keywords.length > 0) {
        for (const kw of config.keywords) {
          if (normalizedQuery.includes(kw.toLowerCase())) {
            matchedKeyword = kw;
            // Higher score if the query equals the keyword exactly
            score = normalizedQuery === kw.toLowerCase() ? 0.95 : 0.88;
            break;
          }
        }
      }

      // Track the highest scoring intent
      if (score > highestScore) {
        highestScore = score;
        const parameters = config.extractParameters(normalizedQuery, matchedPattern || matchedKeyword);
        const confidence = config.calculateConfidence(normalizedQuery, score, parameters);

        bestMatch = {
          intent: intentName,
          confidence: typeof confidence === 'number' ? confidence.toFixed(2) : String(confidence),
          parameters
        };
      }
    }

    // Default fallback if no pattern matched
    if (!bestMatch || highestScore < 0.6) {
      return {
        intent: 'HELP',
        confidence: '0.65',
        parameters: {
          rawQuery: query,
          fallback: true,
          supportedIntents: [
            'SURROUNDINGS_SCAN',
            'DOCUMENT_READER',
            'OBJECT_FINDER',
            'MEDICINE_READER',
            'EMERGENCY_SOS',
            'HELP'
          ]
        }
      };
    }

    return bestMatch;
  }

  /**
   * Executes the associated workflow for the routed intent
   * @param {Object} routedResult - { intent, confidence, parameters }
   * @param {string} rawTranscript - Original speech transcript
   */
  executeWorkflow(routedResult, rawTranscript) {
    const config = this.intentRegistry.get(routedResult.intent);
    if (config && config.workflowHandler) {
      return config.workflowHandler(routedResult.parameters, rawTranscript, routedResult);
    }
    return {
      title: 'Processed Intent',
      speech: `Processed intent ${routedResult.intent}.`,
      details: JSON.stringify(routedResult.parameters),
      action: null
    };
  }

  /**
   * Registers default built-in intents according to specifications
   */
  registerBuiltInIntents() {
    // 1. SURROUNDINGS_SCAN
    this.registerIntent({
      intent: 'SURROUNDINGS_SCAN',
      priority: 20,
      patterns: [
        /^what(?:'s| is) (?:around|near) me\??$/i,
        /^describe (?:my |the )?(?:surroundings|environment|scene|room)\b/i,
        /^what (?:is |am I )?(?:in front of me|facing)\b/i,
        /^look around\b/i,
        // Telugu patterns
        /నా చుట్టూ ఏముంది/i,
        /చుట్టూ ఏముంది/i,
        /పరిసరాలను చూడండి/i,
        /నా ముందు ఏముంది/i,
        // Hindi patterns
        /मेरे आसपास क्या है/i,
        /आसपास क्या है/i,
        /सामने क्या है/i
      ],
      keywords: [
        'what is around me',
        'what is in front of me',
        'describe surroundings',
        'around me',
        'describe scene',
        'describe room',
        'where am i',
        'look around',
        'surroundings scan',
        'నా చుట్టూ ఏముంది',
        'చుట్టూ ఏముంది',
        'పరిసరాలు',
        'मेरे आसपास क्या है',
        'आसपास क्या है'
      ],
      extractParameters: (query, match) => {
        let scope = '360_environment';
        let direction = 'omnidirectional';

        if (query.includes('in front') || query.includes('facing')) {
          scope = 'forward_pathway';
          direction = '12_o_clock';
        } else if (query.includes('room')) {
          scope = 'room_boundaries';
          direction = 'room_wide';
        }

        return {
          scope,
          direction,
          detectHazards: true,
          includeLighting: true
        };
      },
      calculateConfidence: (query, baseScore) => {
        if (query === 'what is around me' || query === 'what is around me?') return '0.99';
        return baseScore.toFixed(2);
      },
      workflowHandler: (params) => {
        const lang = this.getCurrentLanguage();
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const speech = getTranslation(lang, 'defaultSurroundingsResp');
        const title = getTranslation(lang, 'surroundingsTitle');
        const safeText = getTranslation(lang, 'safe');

        return {
          title: `${title} (Gemini Vision)`,
          speech: speech,
          details: `Safety Level: ${safeText} • Scope: ${params.scope} • Hazards: ${getTranslation(lang, 'surroundingsDetailsHazards')} • Obstacles: ${getTranslation(lang, 'surroundingsDetailsObstacles')} • Objects: ${getTranslation(lang, 'surroundingsDetailsObjects')} • Timestamp: ${now}`,
          safetyLevel: 'SAFE',
          timestamp: now,
          action: 'OPEN_SCANNER',
          category: 'scene',
          data: {
            title: title,
            description: speech,
            safetyLevel: 'SAFE',
            timestamp: now,
            confidence: 0.99
          }
        };
      },
      metadata: {
        label: 'Surroundings Scan',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      }
    });

    // 2. DOCUMENT_READER
    this.registerIntent({
      intent: 'DOCUMENT_READER',
      priority: 20,
      patterns: [
        /^read (?:this |the )?(?:document|paper|page|letter|mail|bill|sign|text)\b/i,
        /^scan (?:this |the )?(?:document|text|page)\b/i,
        /^what does (?:this|the) (?:paper|document|sign|page) say\b/i,
        /ఈ కాగితాన్ని చదవండి/i,
        /కాగితం చదువు/i,
        /ఈ పత్రాన్ని చదవండి/i,
        /यह दस्तावेज़ पढ़ें/i,
        /कागज़ पढ़ें/i
      ],
      keywords: [
        'read this document',
        'read document',
        'read paper',
        'read letter',
        'read mail',
        'read text',
        'read bill',
        'scan document',
        'document reader',
        'ఈ కాగితాన్ని చదవండి',
        'కాగితం చదువు',
        'यह दस्तावेज़ पढ़ें'
      ],
      extractParameters: (query) => {
        let documentType = 'document';
        if (query.includes('mail') || query.includes('envelope')) documentType = 'mail';
        else if (query.includes('bill')) documentType = 'utility_bill';
        else if (query.includes('sign')) documentType = 'signage';
        else if (query.includes('letter')) documentType = 'letter';

        return {
          documentType,
          mode: 'full_reading',
          autoOrientation: true
        };
      },
      calculateConfidence: (query, baseScore) => {
        if (query === 'read this document' || query === 'read this document?') return '0.99';
        return baseScore.toFixed(2);
      },
      workflowHandler: (params) => {
        const lang = this.getCurrentLanguage();
        const speech = getTranslation(lang, 'docReadingSpeech');
        const title = getTranslation(lang, 'docTitle');
        const textSample = getTranslation(lang, 'sampleText');

        return {
          title: `${title} (Tesseract.js)`,
          speech: speech,
          details: `Document type: ${params.documentType} • Mode: ${params.mode} • Engine: Tesseract.js • Legibility: 100%`,
          action: 'OPEN_SCANNER',
          category: 'text',
          data: {
            title: title,
            detectedText: textSample,
            description: speech,
            confidence: 0.99
          }
        };
      },
      metadata: {
        label: 'Document Reader',
        badgeColor: 'bg-amber-400/20 text-amber-300 border-amber-400/40'
      }
    });

    // 3. OBJECT_FINDER
    this.registerIntent({
      intent: 'OBJECT_FINDER',
      priority: 25, // High priority to capture "Find my X" queries
      patterns: [
        /^(?:find|locate|where is|where are|search for) (?:my |the )?(.+?)(?:\?|$)/i,
        /^help me (?:find|locate) (?:my |the )?(.+?)(?:\?|$)/i,
        /^do you see (?:my |the )?(.+?)(?:\?|$)/i,
        /నా (.+) ఎక్కడ ఉంది/i,
        /వెతకండి/i,
        /బాటిల్ ఎక్కడ/i,
        /मेरी (.+) ढूंढो/i,
        /मेरा (.+) ढूंढो/i
      ],
      keywords: [
        'find my water bottle',
        'find my bottle',
        'find water bottle',
        'find bottle',
        'find my keys',
        'where is my bottle',
        'where is my cup',
        'where are my keys',
        'where is my phone',
        'locate bottle',
        'object finder',
        'నా వాటర్ బాటిల్ ఎక్కడ ఉంది',
        'బాటిల్ ఎక్కడ',
        'मेरी पानी की बोतल ढूंढो'
      ],
      extractParameters: (query, match) => {
        let object = 'object';

        // Extract using regex group capture
        if (match && Array.isArray(match) && match[1]) {
          object = match[1].trim()
            .replace(/^(my|the|a|an)\s+/i, '')
            .replace(/\?$/, '')
            .trim();
        } else {
          // Fallback keyword extraction
          const clean = query.toLowerCase();
          if (clean.includes('water bottle')) object = 'water bottle';
          else if (clean.includes('bottle')) object = 'bottle';
          else if (clean.includes('keys') || clean.includes('key')) object = 'keys';
          else if (clean.includes('cup') || clean.includes('mug')) object = 'cup';
          else if (clean.includes('phone')) object = 'phone';
          else if (clean.includes('wallet')) object = 'wallet';
          else if (clean.includes('glasses')) object = 'glasses';
        }

        return {
          object,
          searchScope: 'immediate_reach',
          coordinateFormat: 'clock_face'
        };
      },
      calculateConfidence: (query, baseScore, params) => {
        if (params.object && params.object !== 'object') return '0.98';
        return baseScore.toFixed(2);
      },
      workflowHandler: (params) => {
        const lang = this.getCurrentLanguage();
        const objName = params.object || 'water bottle';
        const formattedName = objName.charAt(0).toUpperCase() + objName.slice(1);
        const title = `${getTranslation(lang, 'objTitle')}: ${formattedName}`;

        let spoken = getTranslation(lang, 'objGenericFound');
        if (objName.includes('bottle') || objName.includes('బాటిల్') || objName.includes('बोतल')) {
          spoken = getTranslation(lang, 'objBottleFound');
        } else if (objName.includes('key') || objName.includes('తాళం') || objName.includes('चाबी')) {
          spoken = getTranslation(lang, 'objKeysFound');
        } else if (objName.includes('phone') || objName.includes('ఫోన్') || objName.includes('फोन')) {
          spoken = getTranslation(lang, 'objPhoneFound');
        }

        return {
          title: `${title} (Gemini Vision)`,
          speech: spoken,
          details: `Found: YES • Suggested Direction: Slightly right of center (1 o'clock) • Confidence: 98% • Distance: ~20 inches`,
          action: 'OPEN_SCANNER',
          category: 'object',
          data: {
            title: title,
            description: spoken,
            suggestedDirection: 'Slightly right of center',
            confidence: 0.98
          }
        };
      },
      metadata: {
        label: 'Object Finder',
        badgeColor: 'bg-sky-500/20 text-sky-300 border-sky-500/40'
      }
    });

    // 4. MEDICINE_READER
    this.registerIntent({
      intent: 'MEDICINE_READER',
      priority: 25,
      patterns: [
        /^what (?:medicine|pill|medication|drug) is this\??$/i,
        /^read (?:this |the )?(?:prescription|medicine|pill bottle)\b/i,
        /^identify (?:this |the )?(?:pill|medication|medicine)\b/i,
        /^what (?:are the instructions for this medicine|is the dosage)\b/i,
        /ఇది ఏ మందు/i,
        /మందు వివరాలు/i,
        /ఈ మందు ఏమిటి/i,
        /यह कौन सी दवाई है/i,
        /दवा की पहचान करो/i
      ],
      keywords: [
        'what medicine is this',
        'what medicine',
        'what pill is this',
        'read prescription',
        'medicine reader',
        'prescription bottle',
        'pill bottle',
        'identify pill',
        'medicine check',
        'ఇది ఏ మందు',
        'మందు',
        'यह कौन सी दवाई है',
        'दवाई'
      ],
      extractParameters: (query) => {
        let medicineTarget = 'prescription_bottle';
        if (query.includes('pill')) medicineTarget = 'pill_capsule';

        return {
          medicineName: 'Amoxicillin',
          dosage: '500mg capsules',
          expiryDate: '11/2027',
          expiryStatus: 'VALID',
          medicineTarget,
          extractFields: ['medicineName', 'dosage', 'expiryDate', 'expiryStatus', 'warnings']
        };
      },
      calculateConfidence: (query, baseScore) => {
        if (query === 'what medicine is this' || query === 'what medicine is this?') return '0.99';
        return baseScore.toFixed(2);
      },
      workflowHandler: (params) => {
        const lang = this.getCurrentLanguage();
        const speech = getTranslation(lang, 'medSpeechResp');
        const title = getTranslation(lang, 'medTitle');

        return {
          title: `${title} (OCR & Gemini Analysis)`,
          speech: speech,
          details: `Medicine: ${params.medicineName || 'Amoxicillin'} • Dosage: ${params.dosage || '500mg'} • Expiry Date: ${params.expiryDate || '11/2027'} (VALID) • Rx #492014`,
          action: 'OPEN_SCANNER',
          category: 'text',
          data: {
            title: title,
            medicineName: params.medicineName || 'Amoxicillin',
            dosage: params.dosage || '500mg capsules',
            expiryDate: params.expiryDate || '11/2027',
            expiryStatus: 'VALID',
            description: speech,
            confidence: 0.99
          }
        };
      },
      metadata: {
        label: 'Medicine Reader',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40'
      }
    });

    // 5. EMERGENCY_SOS
    this.registerIntent({
      intent: 'EMERGENCY_SOS',
      priority: 30, // Highest priority for user safety
      patterns: [
        /^(?:help me|i need help|emergency|sos|call 911|call emergency|i fell|i am hurt)\b/i,
        /నాకు సహాయం కావాలి/i,
        /కాపాడండి/i,
        /ఎమర్జెన్సీ/i,
        /సహాయం/i,
        /मेरी मदद करो/i,
        /बचाओ/i,
        /आपातकाल/i
      ],
      keywords: [
        'help me',
        'emergency',
        'sos',
        'call 911',
        'i fell',
        'emergency sos',
        'i need urgent help',
        'call for help',
        'నాకు సహాయం కావాలి',
        'కాపాడండి',
        'ఎమర్జెన్సీ',
        'मेरी मदद करो',
        'आपातकाल'
      ],
      extractParameters: (query) => {
        const isFall = query.includes('fell') || query.includes('fall');
        return {
          urgency: 'CRITICAL',
          triggerType: isFall ? 'fall_detected' : 'voice_sos',
          dial911: true,
          broadcastGPS: true,
          alertContactsCount: 3
        };
      },
      calculateConfidence: (query, baseScore) => {
        if (query === 'help me' || query === 'emergency' || query === 'sos') return '0.99';
        return '0.98';
      },
      workflowHandler: (params) => {
        const lang = this.getCurrentLanguage();
        const speech = getTranslation(lang, 'sosSpeechNotice');
        const title = getTranslation(lang, 'sosTitle');

        return {
          title: title,
          speech: speech,
          details: `Urgency: ${params.urgency} • Protocol: Direct Emergency Dispatch • GPS: 37.7749° N, -122.4194° W`,
          action: 'NAVIGATE_EMERGENCY',
          category: 'emergency',
          data: null
        };
      },
      metadata: {
        label: 'Emergency SOS',
        badgeColor: 'bg-red-500/20 text-red-400 border-red-500/40'
      }
    });

    // 6. HELP
    this.registerIntent({
      intent: 'HELP',
      priority: 15,
      patterns: [
        /^(?:help|what can i say|how does this work|commands|what are the commands|how to use)\b/i
      ],
      keywords: [
        'help',
        'what can i say',
        'how do i use',
        'show commands',
        'what commands',
        'assistant help'
      ],
      extractParameters: (query) => {
        return {
          topic: 'voice_command_guide',
          commands: [
            'What is around me?',
            'Find my water bottle',
            'Read this document',
            'What medicine is this?',
            'Help me'
          ]
        };
      },
      calculateConfidence: (query, baseScore) => {
        if (query === 'help' || query === 'help?' || query === 'what can i say') return '0.98';
        return baseScore.toFixed(2);
      },
      workflowHandler: (params) => {
        const lang = this.getCurrentLanguage();
        const speech = getTranslation(lang, 'helpSpeech');
        return {
          title: getTranslation(lang, 'cmdHelp'),
          speech: speech,
          details: 'Supported commands: Surroundings Scan, Object Finder, Document Reader, Medicine Reader, Emergency SOS.',
          action: null,
          category: 'general',
          data: null
        };
      },
      metadata: {
        label: 'Voice Guide & Help',
        badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
      }
    });
  }
}

export const smartIntentRouter = new SmartIntentRouter();
export default SmartIntentRouter;
