/**
 * Multilingual Translations & Language Resources
 * Supported Languages:
 * - English (en): Default global accessibility
 * - Telugu (te): తెలుగు
 * - Hindi (hi): हिन्दी
 */

export const SUPPORTED_LANGUAGES = [
  {
    code: 'te',
    name: 'Telugu',
    nativeName: 'తెలుగు',
    speechLang: 'te-IN',
    greeting: 'ఇకపై అన్ని సమాధానాలు మరియు సహాయం తెలుగులోనే ఉంటాయి.',
    flag: '🇮🇳'
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    speechLang: 'en-US',
    greeting: 'All responses will now be in English.',
    flag: '🇬🇧'
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    speechLang: 'hi-IN',
    greeting: 'अब से सभी प्रतिक्रियाएं और सहायता हिन्दी में होंगी।',
    flag: '🇮🇳'
  }
];

export const TRANSLATIONS = {
  en: {
    // Navigation
    navAssistant: 'Assistant',
    navHistory: 'History',
    navEmergency: 'Emergency',
    navSettings: 'Settings',
    navLanguage: 'Language',

    // Header & SOS
    appName: 'SightMate',
    appSub: 'Voice Accessibility Assistant',
    quickSos: 'SOS',
    highVis: 'High Vis',
    shortcutsBtn: 'Keyboard Shortcuts (?)',
    selectLanguage: 'Choose Language',

    // Voice Assistant Card
    voiceTitle: 'Voice Command Assistant',
    voiceSubtitle: 'Speak naturally to activate AI assistance',
    tapToSpeak: 'Tap to Speak',
    listening: 'Listening...',
    processing: 'Processing AI intent...',
    speaking: 'Speaking response...',
    trySaying: 'Try saying:',
    cmdSurroundings: 'What is around me?',
    cmdBottle: 'Find my water bottle',
    cmdDocument: 'Read this document',
    cmdMedicine: 'What medicine is this?',
    cmdEmergency: 'Help me',
    cmdHelp: 'Help guide',
    recognizedTranscript: 'Recognized Voice:',
    structuredOutput: 'Structured Intent Output',

    // Surroundings Assistant
    surroundingsTitle: 'Surroundings Assistant',
    surroundingsSubtitle: 'Real-time hazard detection & spatial obstacle guidance',
    sceneMonitoring: 'Scene Monitoring',
    monitoringActive: 'Monitoring Active',
    monitoringPaused: 'Monitoring Off',
    captureInterval: 'Capture Interval',
    lastAnalysis: 'Last Analysis',
    safetyLevel: 'Safety Level',
    safe: 'SAFE',
    caution: 'CAUTION',
    hazard: 'HAZARD',
    scanNow: 'Scan Surroundings Now',
    replayAudio: 'Replay Speech',
    pauseSpeech: 'Pause Speech',
    resumeSpeech: 'Resume Speech',
    stopSpeech: 'Stop Speech',
    defaultSurroundingsResp: 'Chair ahead. Door on the left. Walking path is clear.',
    surroundingsDetailsHazards: 'None detected',
    surroundingsDetailsObstacles: 'Chair ahead at 3 paces',
    surroundingsDetailsObjects: 'Door on the left',
    surroundingsDetailsNav: 'Walking path is clear',

    // Document Reader
    docTitle: 'Document Reader',
    docSubtitle: 'Extract and listen to printed documents & letters',
    readDocBtn: 'Capture & Read Document',
    copyText: 'Copy Extracted Text',
    copiedText: 'Copied to Clipboard!',
    sampleText: 'First Class Mail: Priority Utility Bill - Due Dec 15th, 2026. Account ending in 4091. Amount due: $42.50.',
    docReadingSpeech: 'Reading document: First Class Mail. City Water and Power utility bill statement. Account number ending in 4091. Amount due: $42.50. Payment due by December 15, 2026.',

    // Medicine Reader
    medTitle: 'Medicine Reader',
    medSubtitle: 'Identify medication names, dosages, and expiry alerts',
    scanMedBtn: 'Scan Medicine Package',
    medName: 'Medicine Name',
    medDosage: 'Dosage / Directions',
    medExpiry: 'Expiry Date',
    expiryWarning: 'Warning: Expiry date is 11/2027. Verified safe for use. Take with meals.',
    medSpeechResp: 'Medicine identified: Amoxicillin, 500mg capsules. Expiry date is November 2027, verified safe. Instructions: Take one capsule twice daily with meals.',

    // Object Finder
    objTitle: 'Object Finder',
    objSubtitle: 'Locate household objects with audio spatial directions',
    findObjBtn: 'Find Object',
    searchingFor: 'Searching For',
    foundStatus: 'Status: Found',
    notFoundStatus: 'Status: Looking...',
    suggestedDirection: 'Suggested Direction',
    confidence: 'Confidence',
    objBottleFound: 'Water bottle appears slightly right of center.',
    objKeysFound: 'Keys appear slightly right of center on the table.',
    objPhoneFound: 'Phone appears slightly left of center.',
    objGenericFound: 'Object located slightly right of center.',

    // Emergency SOS
    sosTitle: 'Emergency Assistance',
    sosSubtitle: 'Hands-free voice SOS triggers and location sharing',
    sosActiveAlert: 'EMERGENCY SOS ALERT TRIGGERED',
    sirenOn: 'Siren Active',
    sirenOff: 'Start Siren',
    cancelSos: 'Cancel Emergency (Say "Cancel")',
    confirmSos: 'Confirm SOS (Say "Confirm")',
    callContact: 'Call Contact',
    contactsTitle: 'Emergency Contacts',
    alertHistory: 'Alert History',
    simulatedSms: 'Simulated location SMS sent to all contacts.',
    sosSpeechNotice: 'Emergency alert activated. Simulated distress SMS with GPS coordinates sent to Sarah Miller and all emergency contacts.',

    // Help
    helpSpeech: 'SightMate AI assistance. You can say: What is around me, Find my water bottle, Read this document, What medicine is this, or Help me in case of emergency.',

    // Settings
    settingsTitle: 'Assistant Settings',
    settingsSubtitle: 'Customize voice speed, haptic vibrations, contrast and font scaling',
    voiceAudioHeading: 'Voice & Audio Feedback',
    speechSpeed: 'Speech Speed',
    voicePitch: 'Voice Pitch',
    audioEarcons: 'Audio Earcon Chimes',
    hapticFeedback: 'Haptic Vibration',
    visualScalingHeading: 'Visual & Display Scaling',
    assistantTextSize: 'Assistant Text Size',
    highContrastAccents: 'High Contrast Accents',
    ultraBlackOled: 'Ultra-Black Contrast (OLED)',
    resetDefaults: 'Reset All Accessibility Defaults',
    languageHeading: 'Assistant Language',
    currentLanguageDesc: 'Change spoken feedback and visual display language'
  },

  te: {
    // Navigation
    navAssistant: 'అసిస్టెంట్',
    navHistory: 'చరిత్ర',
    navEmergency: 'అత్యవసరం (SOS)',
    navSettings: 'సెట్టింగ్‌లు',
    navLanguage: 'భాష',

    // Header & SOS
    appName: 'సైట్‌మేట్',
    appSub: 'వాయిస్ యాక్సెసిబిలిటీ అసిస్టెంట్',
    quickSos: 'అత్యవసరం',
    highVis: 'హై విజిబిలిటీ',
    shortcutsBtn: 'కీబోర్డ్ షార్ట్‌కట్‌లు (?)',
    selectLanguage: 'భాషను ఎంచుకోండి',

    // Voice Assistant Card
    voiceTitle: 'వాయిస్ కమాండ్ అసిస్టెంట్',
    voiceSubtitle: 'AI సహాయం కోసం సహజంగా మాట్లాడండి',
    tapToSpeak: 'మాట్లాడటానికి నొక్కండి',
    listening: 'వింటున్నాను...',
    processing: 'AI అర్థం చేసుకుంటోంది...',
    speaking: 'సమాధానం చెబుతున్నాను...',
    trySaying: 'ఇలా అడగండి:',
    cmdSurroundings: 'నా చుట్టూ ఏముంది?',
    cmdBottle: 'నా వాటర్ బాటిల్ ఎక్కడ ఉంది?',
    cmdDocument: 'ఈ కాగితాన్ని చదవండి',
    cmdMedicine: 'ఇది ఏ మందు?',
    cmdEmergency: 'నాకు సహాయం కావాలి',
    cmdHelp: 'సహాయం గైడ్',
    recognizedTranscript: 'గుర్తించిన మాటలు:',
    structuredOutput: 'నిర్మాణాత్మక ఫలితం',

    // Surroundings Assistant
    surroundingsTitle: 'పరిసరాల సహాయకుడు',
    surroundingsSubtitle: 'ప్రమాదాల గుర్తింపు మరియు నడక మార్గ సూచనలు',
    sceneMonitoring: 'దృశ్య పర్యవేక్షణ',
    monitoringActive: 'పర్యవేక్షణ కొనసాగుతోంది',
    monitoringPaused: 'పర్యవేక్షణ నిలిపివేయబడింది',
    captureInterval: 'సమయ వ్యవధి',
    lastAnalysis: 'చివరి విశ్లేషణ',
    safetyLevel: 'భద్రతా స్థాయి',
    safe: 'సురక్షితం',
    caution: 'జాగ్రత్త',
    hazard: 'ప్రమాదం',
    scanNow: 'ఇప్పుడే చుట్టూ స్కాన్ చేయండి',
    replayAudio: 'మళ్ళీ వినండి',
    pauseSpeech: 'ఆపండి',
    resumeSpeech: 'కొనసాగించండి',
    stopSpeech: 'పూర్తిగా ఆపండి',
    defaultSurroundingsResp: 'ముందు కుర్చీ ఉంది. ఎడమవైపు తలుపు ఉంది. నడక దారి క్లియర్ గా ఉంది.',
    surroundingsDetailsHazards: 'ఎలాంటి ప్రమాదాలు లేవు',
    surroundingsDetailsObstacles: '3 అడుగుల దూరంలో కుర్చీ ఉంది',
    surroundingsDetailsObjects: 'ఎడమవైపు తలుపు ఉంది',
    surroundingsDetailsNav: 'నడక దారి క్లియర్ గా ఉంది',

    // Document Reader
    docTitle: 'డాక్యుమెంట్ రీడర్',
    docSubtitle: 'పుస్తకాలు మరియు కాగితాలను స్వరం ద్వారా చదివి వినిపిస్తుంది',
    readDocBtn: 'ఫోటో తీసి చదవండి',
    copyText: 'టెక్స్ట్ కాపీ చేయండి',
    copiedText: 'క్లిప్‌బోర్డ్‌కి కాపీ అయ్యింది!',
    sampleText: 'విద్యుత్ మరియు తాగునీటి బిల్లు. అకౌంట్ నంబర్: 4091. చెల్లించవలసిన మొత్తం: ₹425. గడువు తేదీ: డిసెంబర్ 15, 2026.',
    docReadingSpeech: 'కాగితం చదువుతున్నాను: విద్యుత్ మరియు తాగునీటి బిల్లు. అకౌంట్ నంబర్ 4091. చెల్లించవలసిన మొత్తం ₹425. గడువు తేదీ డిసెంబర్ 15, 2026.',

    // Medicine Reader
    medTitle: 'మెడిసిన్ రీడర్',
    medSubtitle: 'మందు పేరు, మోతాదు మరియు గడువు తేదీ (ఎక్స్‌పైరీ) గుర్తింపు',
    scanMedBtn: 'మందు ప్యాకెట్ స్కాన్ చేయండి',
    medName: 'మందు పేరు',
    medDosage: 'మోతాదు / వాడే విధానం',
    medExpiry: 'గడువు తేదీ (Expiry)',
    expiryWarning: 'గడువు తేదీ నవంబర్ 2027. వాడటానికి సురక్షితమైనది. భోజనం తర్వాత వేసుకోండి.',
    medSpeechResp: 'గుర్తించిన మందు: అమోక్సిసిలిన్, 500 మిల్లీగ్రాముల క్యాప్సూల్స్. గడువు తేదీ నవంబర్ 2027. వాడటానికి సురక్షితం. సూచన: రోజుకు రెండుసార్లు భోజనం తర్వాత ఒక క్యాప్సూల్ వేసుకోండి.',

    // Object Finder
    objTitle: 'వస్తువులను వెతకండి',
    objSubtitle: 'మీ వస్తువులు ఏ దిశలో ఉన్నాయో స్వరంతో చెబుతుంది',
    findObjBtn: 'వస్తువును వెతకండి',
    searchingFor: 'వెతుకుతున్న వస్తువు',
    foundStatus: 'స్థితి: దొరికింది',
    notFoundStatus: 'స్థితి: వెతుకుతున్నాను...',
    suggestedDirection: 'సూచించిన దిశ',
    confidence: 'ఖచ్చితత్వం',
    objBottleFound: 'వాటర్ బాటిల్ మధ్యభాగానికి కొద్దిగా కుడివైపున కనిపిస్తోంది.',
    objKeysFound: 'తాళంచెవులు బల్లపై కొద్దిగా కుడివైపున ఉన్నాయి.',
    objPhoneFound: 'ఫోన్ మధ్యభాగానికి కొద్దిగా ఎడమవైపున ఉంది.',
    objGenericFound: 'వస్తువు మధ్యభాగానికి కొద్దిగా కుడివైపున ఉంది.',

    // Emergency SOS
    sosTitle: 'అత్యవసర సహాయం (SOS)',
    sosSubtitle: 'స్వరం ద్వారా ఎమర్జెన్సీ అలర్ట్ మరియు లొకేషన్ షేరింగ్',
    sosActiveAlert: 'అత్యవసర సహాయ హెచ్చరిక ప్రారంభమైంది',
    sirenOn: 'సైరన్ మోగుతోంది',
    sirenOff: 'సైరన్ ఆన్ చేయండి',
    cancelSos: 'రద్దు చేయండి ("Cancel" అనండి)',
    confirmSos: 'ఖరారు చేయండి ("Confirm" అనండి)',
    callContact: 'కాల్ చేయండి',
    contactsTitle: 'అత్యవసర కాంటాక్ట్‌లు',
    alertHistory: 'అలర్ట్ హిస్టరీ',
    simulatedSms: 'మీ కాంటాక్ట్‌లకు లొకేషన్ SMS పంపబడింది.',
    sosSpeechNotice: 'అత్యవసర సహాయ హెచ్చరిక ప్రారంభించబడింది. మీ కుటుంబ సభ్యులకు మీ జీపీఎస్ లొకేషన్‌తో ఎమర్జెన్సీ మెసేజ్ పంపబడింది.',

    // Help
    helpSpeech: 'సైట్‌మేట్ AI సహాయం. మీరు ఇలా మాట్లాడవచ్చు: నా చుట్టూ ఏముంది, నా వాటర్ బాటిల్ ఎక్కడ ఉంది, ఈ కాగితాన్ని చదవండి, ఇది ఏ మందు, లేదా అత్యవసర సహాయం కోసం హెల్ప్ అనండి.',

    // Settings
    settingsTitle: 'అసిస్టెంట్ సెట్టింగ్‌లు',
    settingsSubtitle: 'స్వర వేగం, వైబ్రేషన్, కాంట్రాస్ట్ మరియు భాష మార్చుకోండి',
    voiceAudioHeading: 'వాయిస్ & ఆడియో సెట్టింగ్‌లు',
    speechSpeed: 'మాటల వేగం',
    voicePitch: 'స్వర పిచ్',
    audioEarcons: 'ఆడియో శబ్దాలు (Earcons)',
    hapticFeedback: 'వైబ్రేషన్ (Haptic)',
    visualScalingHeading: 'డిస్‌ప్లే & సైజ్',
    assistantTextSize: 'టెక్స్ట్ పరిమాణం',
    highContrastAccents: 'హై కాంట్రాస్ట్ మోడ్',
    ultraBlackOled: 'అల్ట్రా బ్లాక్ మోడ్ (OLED)',
    resetDefaults: 'అన్ని సెట్టింగ్‌లను రీసెట్ చేయండి',
    languageHeading: 'అసిస్టెంట్ భాష',
    currentLanguageDesc: 'స్వర సమాధానాలు మరియు స్క్రీన్ భాషను ఎంచుకోండి'
  },

  hi: {
    // Navigation
    navAssistant: 'सहायक',
    navHistory: 'इतिहास',
    navEmergency: 'आपातकालीन (SOS)',
    navSettings: 'सेटिंग्स',
    navLanguage: 'भाषा',

    // Header & SOS
    appName: 'साइटमेट',
    appSub: 'वॉइस एक्सेसिबिलिटी सहायक',
    quickSos: 'आपातकाल',
    highVis: 'हाई विज़िबिलिटी',
    shortcutsBtn: 'कीबोर्ड शॉर्टकट (?)',
    selectLanguage: 'भाषा चुनें',

    // Voice Assistant Card
    voiceTitle: 'वॉइस कमांड सहायक',
    voiceSubtitle: 'AI सहायता सक्रिय करने के लिए स्वाभाविक रूप से बोलें',
    tapToSpeak: 'बोलने के लिए टैप करें',
    listening: 'सुन रहा हूँ...',
    processing: 'AI समझ रहा है...',
    speaking: 'उत्तर दे रहा हूँ...',
    trySaying: 'ऐसे बोलें:',
    cmdSurroundings: 'मेरे आसपास क्या है?',
    cmdBottle: 'मेरी पानी की बोतल ढूंढो',
    cmdDocument: 'यह दस्तावेज़ पढ़ें',
    cmdMedicine: 'यह कौन सी दवाई है?',
    cmdEmergency: 'मेरी मदद करो',
    cmdHelp: 'मदद गाइड',
    recognizedTranscript: 'पहचानी गई आवाज़:',
    structuredOutput: 'संरचित आउटपुट',

    // Surroundings Assistant
    surroundingsTitle: 'परिवेश सहायक',
    surroundingsSubtitle: 'खतरों की पहचान और रास्ता मार्गदर्शन',
    sceneMonitoring: 'दृश्य निगरानी',
    monitoringActive: 'निगरानी चालू है',
    monitoringPaused: 'निगरानी बंद है',
    captureInterval: 'समय अंतराल',
    lastAnalysis: 'अंतिम विश्लेषण',
    safetyLevel: 'सुरक्षा स्तर',
    safe: 'सुरक्षित',
    caution: 'सावधानी',
    hazard: 'खतरा',
    scanNow: 'अभी आसपास स्कैन करें',
    replayAudio: 'फिर से सुनें',
    pauseSpeech: 'रोकें',
    resumeSpeech: 'जारी रखें',
    stopSpeech: 'बंद करें',
    defaultSurroundingsResp: 'आगे कुर्सी है। बाईं ओर दरवाज़ा है। चलने का रास्ता साफ़ है।',
    surroundingsDetailsHazards: 'कोई खतरा नहीं',
    surroundingsDetailsObstacles: '3 कदम आगे कुर्सी है',
    surroundingsDetailsObjects: 'बाईं ओर दरवाज़ा है',
    surroundingsDetailsNav: 'आगे का रास्ता साफ़ है',

    // Document Reader
    docTitle: 'दस्तावेज़ पाठक',
    docSubtitle: 'मुद्रित दस्तावेज़ और पत्र पढ़कर सुनाएं',
    readDocBtn: 'फोटो खींचकर पढ़ें',
    copyText: 'टेक्स्ट कॉपी करें',
    copiedText: 'क्लिपबोर्ड पर कॉपी हो गया!',
    sampleText: 'बिजली और जल उपयोगिता बिल। खाता संख्या: 4091। देय राशि: ₹425। अंतिम तिथि: 15 दिसंबर, 2026।',
    docReadingSpeech: 'दस्तावेज़ पढ़ रहा हूँ: बिजली और जल उपयोगिता बिल। खाता संख्या 4091। देय राशि ₹425। अंतिम तिथि 15 दिसंबर, 2026।',

    // Medicine Reader
    medTitle: 'दवा पाठक',
    medSubtitle: 'दवा का नाम, खुराक और समाप्ति तिथि (Expiry) पहचानें',
    scanMedBtn: 'दवा का पैकेट स्कैन करें',
    medName: 'दवा का नाम',
    medDosage: 'खुराक / उपयोग विधि',
    medExpiry: 'समाप्ति तिथि (Expiry)',
    expiryWarning: 'समाप्ति तिथि नवंबर 2027 है। उपयोग के लिए सुरक्षित। भोजन के बाद लें।',
    medSpeechResp: 'पहचानी गई दवा: अमोक्सिसिलिन, 500 मिलीग्राम कैप्सूल। समाप्ति तिथि नवंबर 2027 है, सुरक्षित है। निर्देश: भोजन के बाद दिन में दो बार एक कैप्सूल लें।',

    // Object Finder
    objTitle: 'वस्तु खोजक',
    objSubtitle: 'ध्वनि दिशा निर्देशों के साथ वस्तुएं ढूंढें',
    findObjBtn: 'वस्तु ढूंढें',
    searchingFor: 'खोज रहे हैं',
    foundStatus: 'स्थिति: मिल गई',
    notFoundStatus: 'स्थिति: खोज जारी है...',
    suggestedDirection: 'सुझाई गई दिशा',
    confidence: 'सटीकता',
    objBottleFound: 'पानी की बोतल केंद्र से थोड़ी दाईं ओर दिखाई दे रही है।',
    objKeysFound: 'चाबियां मेज पर थोड़ी दाईं ओर रखी हैं।',
    objPhoneFound: 'फोन केंद्र से थोड़ी बाईं ओर है।',
    objGenericFound: 'वस्तु केंद्र से थोड़ी दाईं ओर स्थित है।',

    // Emergency SOS
    sosTitle: 'आपातकालीन सहायता (SOS)',
    sosSubtitle: 'वॉइस कमांड द्वारा आपातकालीन संदेश और लोकेशन शेयरिंग',
    sosActiveAlert: 'आपातकालीन SOS अलर्ट सक्रिय हो गया है',
    sirenOn: 'सायरन बज रहा है',
    sirenOff: 'सायरन बजाएं',
    cancelSos: 'रद्द करें ("Cancel" कहें)',
    confirmSos: 'पुष्टि करें ("Confirm" कहें)',
    callContact: 'कॉल करें',
    contactsTitle: 'आपातकालीन संपर्क',
    alertHistory: 'अलर्ट इतिहास',
    simulatedSms: 'सभी संपर्कों को लोकेशन SMS भेज दिया गया है।',
    sosSpeechNotice: 'आपातकालीन अलर्ट सक्रिय हो गया है। आपके परिजनों को जीपीएस लोकेशन के साथ संकट संदेश भेज दिया गया है।',

    // Help
    helpSpeech: 'साइटमेट AI सहायता। आप कह सकते हैं: मेरे आसपास क्या है, मेरी पानी की बोतल ढूंढो, यह दस्तावेज़ पढ़ें, यह कौन सी दवाई है, या आपातकाल के लिए मदद मांगें।',

    // Settings
    settingsTitle: 'सहायक सेटिंग्स',
    settingsSubtitle: 'आवाज़ की गति, कंपन, कंट्रास्ट और भाषा बदलें',
    voiceAudioHeading: 'वॉइस और ऑडियो सेटिंग्स',
    speechSpeed: 'बोलने की गति',
    voicePitch: 'आवाज़ का पिच',
    audioEarcons: 'ऑडियो टोन (Earcons)',
    hapticFeedback: 'कंपन (Haptic)',
    visualScalingHeading: 'डिस्प्ले और आकार',
    assistantTextSize: 'टेक्स्ट का आकार',
    highContrastAccents: 'हाई कंट्रास्ट मोड',
    ultraBlackOled: 'अल्ट्रा ब्लैक मोड (OLED)',
    resetDefaults: 'सभी सेटिंग्स रीसेट करें',
    languageHeading: 'सहायक की भाषा',
    currentLanguageDesc: 'बोलने और स्क्रीन की भाषा चुनें'
  }
};

/**
 * Get translation for key in selected language with fallback to English
 */
export function getTranslation(lang, key) {
  const currentLang = TRANSLATIONS[lang] || TRANSLATIONS.te;
  return currentLang[key] || TRANSLATIONS.en[key] || key;
}
