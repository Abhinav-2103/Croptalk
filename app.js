// ══════════════════════════════════════════════
//  CROP TALK — AI Farming Assistant (app.js)
//  Powered by Google Gemini API
// ══════════════════════════════════════════════

// ── STATE ──
let apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
let selectedLang = 'en';
let selectedCrop = 'general';
let isRecording = false;
let speechRecognition = null;
let isSpeaking = false;
let speechSynth = window.speechSynthesis;
let imageBase64 = null;
let imageType = null;
let chatHistory = JSON.parse(localStorage.getItem('croptalk_history') || '[]');

const langNames = {
  en: 'English', hi: 'Hindi (हिंदी)', ta: 'Tamil (தமிழ்)', te: 'Telugu (తెలుగు)',
  kn: 'Kannada (ಕನ್ನಡ)', mr: 'Marathi (मराठी)', pa: 'Punjabi (ਪੰਜਾਬੀ)',
  bn: 'Bengali (বাংলা)', gu: 'Gujarati (ગુજરાતી)'
};
const langBCP = {
  en: 'en-IN', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN',
  kn: 'kn-IN', mr: 'mr-IN', pa: 'pa-IN', bn: 'bn-IN', gu: 'gu-IN'
};

// ── UI TRANSLATIONS ──
const ui = {
  en: {
    quickQ: ['My crop leaves are turning yellow', 'Brown spots on leaves', 'Best fertilizer for my crop', 'How to increase yield', 'Pest infestation treatment', 'When to irrigate', 'Organic farming advice'],
    placeholder: 'e.g. My wheat crop leaves are turning yellow and I see white powder on them. What disease is this?',
    askBtn: 'Ask Gemini AI',
    voiceTitle: 'Voice Input', voiceSub: 'Speak your question',
    imageTitle: 'Crop Image', imageSub: 'Upload for Gemini Vision analysis',
    typeTitle: 'Type Your Question', typeSub: 'Describe your farming problem',
    tapSpeak: 'Tap to speak', tapAgain: 'Tap to speak again', listening: '🔴 Listening... Speak now',
    dropText: '<strong>Click or drag</strong> a photo of your crop',
    dropSub: 'JPG, PNG, WEBP — Gemini Vision will analyze it',
    spokenPlaceholder: 'Your spoken question will appear here...',
    soilBtn: 'Analyze Soil with Gemini', calBtn: 'Generate Calendar with Gemini', mktBtn: 'Get Market Advice from Gemini',
    removeImg: '✕ Remove Image', copy: '📋 Copy', listen: 'Listen'
  },
  hi: {
    quickQ: ['मेरी फसल की पत्तियाँ पीली हो रही हैं', 'पत्तियों पर भूरे धब्बे हैं', 'मेरी फसल के लिए सबसे अच्छा खाद', 'उपज कैसे बढ़ाएं', 'कीट संक्रमण का इलाज', 'सिंचाई कब करें', 'जैविक खेती की सलाह'],
    placeholder: 'उदा. मेरी गेहूं की फसल की पत्तियाँ पीली हो रही हैं और उन पर सफेद पाउडर दिख रहा है। यह कौन सी बीमारी है?',
    askBtn: 'जेमिनी AI से पूछें',
    voiceTitle: 'आवाज़ से पूछें', voiceSub: 'अपना सवाल बोलें',
    imageTitle: 'फसल की फोटो', imageSub: 'बीमारी पहचान के लिए अपलोड करें',
    typeTitle: 'अपना सवाल लिखें', typeSub: 'अपनी खेती की समस्या बताएं',
    tapSpeak: 'बोलने के लिए टैप करें', tapAgain: 'फिर से बोलने के लिए टैप करें', listening: '🔴 सुन रहे हैं... अब बोलें',
    dropText: '<strong>क्लिक करें या खींचें</strong> अपनी फसल की फोटो',
    dropSub: 'JPG, PNG, WEBP — जेमिनी विज़न विश्लेषण करेगा',
    spokenPlaceholder: 'आपका बोला हुआ सवाल यहाँ दिखेगा...',
    soilBtn: 'जेमिनी से मिट्टी जाँचें', calBtn: 'जेमिनी से कैलेंडर बनाएं', mktBtn: 'जेमिनी से बाज़ार सलाह लें',
    removeImg: '✕ फोटो हटाएं', copy: '📋 कॉपी', listen: 'सुनें'
  },
  ta: {
    quickQ: ['என் பயிர் இலைகள் மஞ்சளாகிறது', 'இலைகளில் பழுப்பு புள்ளிகள்', 'என் பயிருக்கு சிறந்த உரம்', 'மகசூலை எப்படி அதிகரிப்பது', 'பூச்சி தாக்குதல் சிகிச்சை', 'எப்போது நீர் பாய்ச்ச வேண்டும்', 'இயற்கை வேளாண்மை ஆலோசனை'],
    placeholder: 'உதா. என் கோதுமை பயிர் இலைகள் மஞ்சளாகி வெள்ளை பொடி தெரிகிறது. இது என்ன நோய்?',
    askBtn: 'ஜெமினி AI-யிடம் கேளுங்கள்',
    voiceTitle: 'குரல் உள்ளீடு', voiceSub: 'உங்கள் கேள்வியைப் பேசுங்கள்',
    imageTitle: 'பயிர் படம்', imageSub: 'நோய் கண்டறிய பதிவேற்றுங்கள்',
    typeTitle: 'உங்கள் கேள்வியை எழுதுங்கள்', typeSub: 'உங்கள் விவசாய பிரச்சனையை விவரியுங்கள்',
    tapSpeak: 'பேச தட்டவும்', tapAgain: 'மீண்டும் பேச தட்டவும்', listening: '🔴 கேட்கிறது... இப்போது பேசுங்கள்',
    dropText: '<strong>கிளிக் செய்யவும்</strong> உங்கள் பயிர் படம்',
    dropSub: 'JPG, PNG, WEBP — ஜெமினி விஷன் பகுப்பாய்வு',
    spokenPlaceholder: 'உங்கள் பேச்சு கேள்வி இங்கே தோன்றும்...',
    soilBtn: 'ஜெமினியுடன் மண் பரிசோதனை', calBtn: 'ஜெமினியுடன் நாட்காட்டி', mktBtn: 'ஜெமினியிடம் சந்தை ஆலோசனை',
    removeImg: '✕ படம் நீக்கு', copy: '📋 நகல்', listen: 'கேளுங்கள்'
  },
  te: {
    quickQ: ['నా పంట ఆకులు పసుపు రంగులోకి మారుతున్నాయి', 'ఆకులపై గోధుమ మచ్చలు', 'నా పంటకు ఉత్తమ ఎరువు', 'దిగుబడి ఎలా పెంచాలి', 'పురుగు తెగులు చికిత్స', 'ఎప్పుడు నీరు పెట్టాలి', 'సేంద్రియ వ్యవసాయ సలహా'],
    placeholder: 'ఉదా. నా గోధుమ పంట ఆకులు పసుపు రంగులోకి మారి తెల్ల పొడి కనిపిస్తోంది. ఇది ఏ వ్యాధి?',
    askBtn: 'జెమినీ AI ని అడగండి',
    voiceTitle: 'వాయిస్ ఇన్‌పుట్', voiceSub: 'మీ ప్రశ్న చెప్పండి',
    imageTitle: 'పంట చిత్రం', imageSub: 'వ్యాధి గుర్తింపు కోసం అప్‌లోడ్',
    typeTitle: 'మీ ప్రశ్న రాయండి', typeSub: 'మీ వ్యవసాయ సమస్యను వివరించండి',
    tapSpeak: 'మాట్లాడటానికి నొక్కండి', tapAgain: 'మళ్ళీ మాట్లాడటానికి నొక్కండి', listening: '🔴 వింటోంది... ఇప్పుడు మాట్లాడండి',
    dropText: '<strong>క్లిక్ చేయండి</strong> మీ పంట ఫోటో',
    dropSub: 'JPG, PNG, WEBP — జెమినీ విజన్ విశ్లేషణ',
    spokenPlaceholder: 'మీ మాట్లాడిన ప్రశ్న ఇక్కడ కనిపిస్తుంది...',
    soilBtn: 'జెమినీతో నేల పరీక్ష', calBtn: 'జెమినీతో క్యాలెండర్', mktBtn: 'జెమినీ నుండి మార్కెట్ సలహా',
    removeImg: '✕ ఫోటో తొలగించు', copy: '📋 కాపీ', listen: 'వినండి'
  },
  kn: {
    quickQ: ['ನನ್ನ ಬೆಳೆಯ ಎಲೆಗಳು ಹಳದಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗುತ್ತಿವೆ', 'ಎಲೆಗಳ ಮೇಲೆ ಕಂದು ಚುಕ್ಕೆಗಳು', 'ನನ್ನ ಬೆಳೆಗೆ ಉತ್ತಮ ಗೊಬ್ಬರ', 'ಇಳುವರಿ ಹೇಗೆ ಹೆಚ್ಚಿಸುವುದು', 'ಕೀಟ ಬಾಧೆ ಚಿಕಿತ್ಸೆ', 'ಯಾವಾಗ ನೀರು ಹಾಕಬೇಕು', 'ಸಾವಯವ ಕೃಷಿ ಸಲಹೆ'],
    placeholder: 'ಉದಾ. ನನ್ನ ಗೋಧಿ ಬೆಳೆಯ ಎಲೆಗಳು ಹಳದಿಯಾಗಿ ಬಿಳಿ ಪುಡಿ ಕಾಣಿಸುತ್ತಿದೆ. ಇದು ಯಾವ ರೋಗ?',
    askBtn: 'ಜೆಮಿನಿ AI ಅನ್ನು ಕೇಳಿ',
    voiceTitle: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್', voiceSub: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಹೇಳಿ',
    imageTitle: 'ಬೆಳೆ ಚಿತ್ರ', imageSub: 'ರೋಗ ಪತ್ತೆಗೆ ಅಪ್‌ಲೋಡ್',
    typeTitle: 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ', typeSub: 'ನಿಮ್ಮ ಕೃಷಿ ಸಮಸ್ಯೆ ವಿವರಿಸಿ',
    tapSpeak: 'ಮಾತನಾಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ', tapAgain: 'ಮತ್ತೆ ಮಾತನಾಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ', listening: '🔴 ಕೇಳುತ್ತಿದೆ... ಈಗ ಮಾತನಾಡಿ',
    dropText: '<strong>ಕ್ಲಿಕ್ ಮಾಡಿ</strong> ನಿಮ್ಮ ಬೆಳೆ ಫೋಟೋ',
    dropSub: 'JPG, PNG, WEBP — ಜೆಮಿನಿ ವಿಷನ್ ವಿಶ್ಲೇಷಣೆ',
    spokenPlaceholder: 'ನಿಮ್ಮ ಮಾತಿನ ಪ್ರಶ್ನೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ...',
    soilBtn: 'ಜೆಮಿನಿಯಿಂದ ಮಣ್ಣು ಪರೀಕ್ಷೆ', calBtn: 'ಜೆಮಿನಿಯಿಂದ ಕ್ಯಾಲೆಂಡರ್', mktBtn: 'ಜೆಮಿನಿಯಿಂದ ಮಾರುಕಟ್ಟೆ ಸಲಹೆ',
    removeImg: '✕ ಫೋಟೋ ತೆಗೆ', copy: '📋 ನಕಲು', listen: 'ಆಲಿಸಿ'
  },
  mr: {
    quickQ: ['माझ्या पिकाची पाने पिवळी होत आहेत', 'पानांवर तपकिरी डाग', 'माझ्या पिकासाठी उत्तम खत', 'उत्पादन कसे वाढवावे', 'कीड लागण्यावर उपचार', 'पाणी कधी द्यावे', 'सेंद्रिय शेतीचा सल्ला'],
    placeholder: 'उदा. माझ्या गव्हाच्या पिकाची पाने पिवळी होत आहेत आणि पांढरी पावडर दिसत आहे. हा कोणता रोग आहे?',
    askBtn: 'जेमिनी AI ला विचारा',
    voiceTitle: 'आवाजाने विचारा', voiceSub: 'तुमचा प्रश्न बोला',
    imageTitle: 'पिकाचा फोटो', imageSub: 'रोग ओळखण्यासाठी अपलोड करा',
    typeTitle: 'तुमचा प्रश्न लिहा', typeSub: 'तुमची शेतीची समस्या सांगा',
    tapSpeak: 'बोलण्यासाठी टॅप करा', tapAgain: 'पुन्हा बोलण्यासाठी टॅप करा', listening: '🔴 ऐकत आहे... आता बोला',
    dropText: '<strong>क्लिक करा</strong> तुमच्या पिकाचा फोटो',
    dropSub: 'JPG, PNG, WEBP — जेमिनी विजन विश्लेषण',
    spokenPlaceholder: 'तुमचा बोललेला प्रश्न इथे दिसेल...',
    soilBtn: 'जेमिनीने माती तपासा', calBtn: 'जेमिनीने कॅलेंडर बनवा', mktBtn: 'जेमिनीकडून बाजार सल्ला',
    removeImg: '✕ फोटो काढा', copy: '📋 कॉपी', listen: 'ऐका'
  },
  pa: {
    quickQ: ['ਮੇਰੀ ਫਸਲ ਦੇ ਪੱਤੇ ਪੀਲੇ ਹੋ ਰਹੇ ਹਨ', 'ਪੱਤਿਆਂ ਤੇ ਭੂਰੇ ਧੱਬੇ', 'ਮੇਰੀ ਫਸਲ ਲਈ ਸਭ ਤੋਂ ਵਧੀਆ ਖਾਦ', 'ਝਾੜ ਕਿਵੇਂ ਵਧਾਈਏ', 'ਕੀੜੇ ਦਾ ਇਲਾਜ', 'ਪਾਣੀ ਕਦੋਂ ਦੇਣਾ', 'ਜੈਵਿਕ ਖੇਤੀ ਦੀ ਸਲਾਹ'],
    placeholder: 'ਉਦਾ. ਮੇਰੀ ਕਣਕ ਦੀ ਫਸਲ ਦੇ ਪੱਤੇ ਪੀਲੇ ਹੋ ਰਹੇ ਹਨ ਅਤੇ ਚਿੱਟਾ ਪਾਊਡਰ ਦਿਖ ਰਿਹਾ ਹੈ। ਇਹ ਕਿਹੜੀ ਬਿਮਾਰੀ ਹੈ?',
    askBtn: 'ਜੈਮਿਨੀ AI ਨੂੰ ਪੁੱਛੋ',
    voiceTitle: 'ਆਵਾਜ਼ ਨਾਲ ਪੁੱਛੋ', voiceSub: 'ਆਪਣਾ ਸਵਾਲ ਬੋਲੋ',
    imageTitle: 'ਫਸਲ ਦੀ ਫੋਟੋ', imageSub: 'ਬਿਮਾਰੀ ਪਛਾਣ ਲਈ ਅੱਪਲੋਡ',
    typeTitle: 'ਆਪਣਾ ਸਵਾਲ ਲਿਖੋ', typeSub: 'ਆਪਣੀ ਖੇਤੀ ਦੀ ਸਮੱਸਿਆ ਦੱਸੋ',
    tapSpeak: 'ਬੋਲਣ ਲਈ ਟੈਪ ਕਰੋ', tapAgain: 'ਦੁਬਾਰਾ ਬੋਲਣ ਲਈ ਟੈਪ ਕਰੋ', listening: '🔴 ਸੁਣ ਰਹੇ ਹਾਂ... ਹੁਣ ਬੋਲੋ',
    dropText: '<strong>ਕਲਿੱਕ ਕਰੋ</strong> ਆਪਣੀ ਫਸਲ ਦੀ ਫੋਟੋ',
    dropSub: 'JPG, PNG, WEBP — ਜੈਮਿਨੀ ਵਿਜ਼ਨ ਵਿਸ਼ਲੇਸ਼ਣ',
    spokenPlaceholder: 'ਤੁਹਾਡਾ ਬੋਲਿਆ ਸਵਾਲ ਇੱਥੇ ਦਿਖੇਗਾ...',
    soilBtn: 'ਜੈਮਿਨੀ ਨਾਲ ਮਿੱਟੀ ਜਾਂਚ', calBtn: 'ਜੈਮਿਨੀ ਨਾਲ ਕੈਲੰਡਰ', mktBtn: 'ਜੈਮਿਨੀ ਤੋਂ ਮੰਡੀ ਸਲਾਹ',
    removeImg: '✕ ਫੋਟੋ ਹਟਾਓ', copy: '📋 ਕਾਪੀ', listen: 'ਸੁਣੋ'
  },
  bn: {
    quickQ: ['আমার ফসলের পাতা হলুদ হয়ে যাচ্ছে', 'পাতায় বাদামী দাগ', 'আমার ফসলের জন্য সেরা সার', 'ফলন কীভাবে বাড়াবো', 'পোকার আক্রমণের চিকিৎসা', 'কখন সেচ দেবো', 'জৈব চাষের পরামর্শ'],
    placeholder: 'উদা. আমার গমের ফসলের পাতা হলুদ হয়ে যাচ্ছে এবং সাদা গুঁড়ো দেখা যাচ্ছে। এটা কী রোগ?',
    askBtn: 'জেমিনি AI-কে জিজ্ঞাসা করুন',
    voiceTitle: 'কণ্ঠস্বর ইনপুট', voiceSub: 'আপনার প্রশ্ন বলুন',
    imageTitle: 'ফসলের ছবি', imageSub: 'রোগ সনাক্তকরণের জন্য আপলোড',
    typeTitle: 'আপনার প্রশ্ন লিখুন', typeSub: 'আপনার কৃষি সমস্যা বর্ণনা করুন',
    tapSpeak: 'বলতে ট্যাপ করুন', tapAgain: 'আবার বলতে ট্যাপ করুন', listening: '🔴 শুনছি... এখন বলুন',
    dropText: '<strong>ক্লিক করুন</strong> আপনার ফসলের ছবি',
    dropSub: 'JPG, PNG, WEBP — জেমিনি ভিশন বিশ্লেষণ',
    spokenPlaceholder: 'আপনার বলা প্রশ্ন এখানে দেখাবে...',
    soilBtn: 'জেমিনি দিয়ে মাটি পরীক্ষা', calBtn: 'জেমিনি দিয়ে ক্যালেন্ডার', mktBtn: 'জেমিনি থেকে বাজার পরামর্শ',
    removeImg: '✕ ছবি সরান', copy: '📋 কপি', listen: 'শুনুন'
  },
  gu: {
    quickQ: ['મારા પાકના પાંદડા પીળા થઈ રહ્યા છે', 'પાંદડા પર ભૂરા ડાઘ', 'મારા પાક માટે શ્રેષ્ઠ ખાતર', 'ઉપજ કેવી રીતે વધારવી', 'જીવાત ઉપદ્રવની સારવાર', 'ક્યારે પાણી આપવું', 'જૈવિક ખેતીની સલાહ'],
    placeholder: 'ઉદા. મારા ઘઉંના પાકના પાંદડા પીળા થઈ રહ્યા છે અને સફેદ પાવડર દેખાય છે. આ કયો રોગ છે?',
    askBtn: 'જેમિની AI ને પૂછો',
    voiceTitle: 'અવાજથી પૂછો', voiceSub: 'તમારો પ્રશ્ન બોલો',
    imageTitle: 'પાકનો ફોટો', imageSub: 'રોગ ઓળખ માટે અપલોડ',
    typeTitle: 'તમારો પ્રશ્ન લખો', typeSub: 'તમારી ખેતીની સમસ્યા જણાવો',
    tapSpeak: 'બોલવા માટે ટેપ કરો', tapAgain: 'ફરીથી બોલવા ટેપ કરો', listening: '🔴 સાંભળી રહ્યા છીએ... હવે બોલો',
    dropText: '<strong>ક્લિક કરો</strong> તમારા પાકનો ફોટો',
    dropSub: 'JPG, PNG, WEBP — જેમિની વિઝન વિશ્લેષણ',
    spokenPlaceholder: 'તમારો બોલેલો પ્રશ્ન અહીં દેખાશે...',
    soilBtn: 'જેમિની વડે માટી તપાસ', calBtn: 'જેમિની વડે કૅલેન્ડર', mktBtn: 'જેમિની પાસેથી બજાર સલાહ',
    removeImg: '✕ ફોટો કાઢો', copy: '📋 કોપી', listen: 'સાંભળો'
  }
};

// ── EXTENDED TRANSLATIONS (tabs, hero, labels, crops) ──
const ext = {
  en: {
    tabs: ['🩺 Crop Doctor', '🧪 Soil Analysis', '📅 Crop Calendar', '📊 Market Advisor'],
    heroTitle: '🌱 Your AI Farming Companion', heroDesc: 'Ask questions about crop diseases, soil health, pest control, and farming techniques — powered by Google Gemini AI',
    crops: ['🌾 General', '🌾 Wheat', '🍚 Rice', '🌿 Cotton', '🎋 Sugarcane', '🍅 Tomato', '🌽 Maize', '🥔 Potato'],
    cropLabel: '🌱 Crop:',
    soilTitle: 'AI Soil Health Analysis', soilSub: 'Enter your soil test values — Gemini AI will analyze',
    soilLabels: ['Soil pH', 'Nitrogen (kg/ha)', 'Phosphorus (kg/ha)', 'Potassium (kg/ha)', 'Organic Carbon (%)', 'Soil Type', 'Crop to Grow', 'Location/State'],
    calTitle: 'AI Crop Calendar Generator', calSub: 'Gemini creates a personalized seasonal planting guide',
    calLabels: ['Your Crop', 'Your State/Region', 'Farm Size (acres)', 'Irrigation Type'],
    mktTitle: 'AI Market Price Advisor', mktSub: 'Gemini advises on pricing, selling, and market trends',
    mktLabels: ['Crop Name', 'Quantity (quintals)', 'Your Mandi/Market', 'Current Price (₹/quintal)']
  },
  hi: {
    tabs: ['🩺 फसल डॉक्टर', '🧪 मिट्टी जाँच', '📅 फसल कैलेंडर', '📊 बाज़ार सलाहकार'],
    heroTitle: '🌱 आपका AI खेती साथी', heroDesc: 'फसल रोग, मिट्टी की सेहत, कीट नियंत्रण और खेती तकनीक के बारे में पूछें — Google Gemini AI द्वारा संचालित',
    crops: ['🌾 सामान्य', '🌾 गेहूं', '🍚 चावल', '🌿 कपास', '🎋 गन्ना', '🍅 टमाटर', '🌽 मक्का', '🥔 आलू'],
    cropLabel: '🌱 फसल:',
    soilTitle: 'AI मिट्टी स्वास्थ्य जाँच', soilSub: 'अपनी मिट्टी के परीक्षण मान दर्ज करें — जेमिनी AI विश्लेषण करेगा',
    soilLabels: ['मिट्टी pH', 'नाइट्रोजन (kg/ha)', 'फॉस्फोरस (kg/ha)', 'पोटैशियम (kg/ha)', 'ऑर्गेनिक कार्बन (%)', 'मिट्टी का प्रकार', 'उगाने वाली फसल', 'स्थान/राज्य'],
    calTitle: 'AI फसल कैलेंडर जनरेटर', calSub: 'जेमिनी आपके लिए मौसमी बुवाई योजना बनाएगा',
    calLabels: ['आपकी फसल', 'आपका राज्य/क्षेत्र', 'खेत का आकार (एकड़)', 'सिंचाई प्रकार'],
    mktTitle: 'AI बाज़ार मूल्य सलाहकार', mktSub: 'जेमिनी कीमत, बिक्री और बाज़ार रुझान पर सलाह देगा',
    mktLabels: ['फसल का नाम', 'मात्रा (क्विंटल)', 'आपकी मंडी/बाज़ार', 'वर्तमान मूल्य (₹/क्विंटल)']
  },
  ta: {
    tabs: ['🩺 பயிர் மருத்துவர்', '🧪 மண் பரிசோதனை', '📅 பயிர் நாட்காட்டி', '📊 சந்தை ஆலோசகர்'],
    heroTitle: '🌱 உங்கள் AI விவசாய தோழன்', heroDesc: 'பயிர் நோய்கள், மண் ஆரோக்கியம், பூச்சி கட்டுப்பாடு பற்றி கேளுங்கள் — Google Gemini AI',
    crops: ['🌾 பொது', '🌾 கோதுமை', '🍚 அரிசி', '🌿 பருத்தி', '🎋 கரும்பு', '🍅 தக்காளி', '🌽 மக்காச்சோளம்', '🥔 உருளை'],
    cropLabel: '🌱 பயிர்:',
    soilTitle: 'AI மண் ஆரோக்கிய பரிசோதனை', soilSub: 'மண் பரிசோதனை மதிப்புகளை உள்ளிடுங்கள்',
    soilLabels: ['மண் pH', 'நைட்ரஜன் (kg/ha)', 'பாஸ்பரஸ் (kg/ha)', 'பொட்டாசியம் (kg/ha)', 'கரிமச் சத்து (%)', 'மண் வகை', 'பயிரிட வேண்டிய பயிர்', 'இடம்/மாநிலம்'],
    calTitle: 'AI பயிர் நாட்காட்டி', calSub: 'ஜெமினி உங்களுக்கான பருவகால விதைப்பு வழிகாட்டி',
    calLabels: ['உங்கள் பயிர்', 'உங்கள் மாநிலம்/பகுதி', 'பண்ணை அளவு (ஏக்கர்)', 'நீர்ப்பாசன வகை'],
    mktTitle: 'AI சந்தை விலை ஆலோசகர்', mktSub: 'விலை, விற்பனை மற்றும் சந்தை போக்குகள்',
    mktLabels: ['பயிர் பெயர்', 'அளவு (குவிண்டால்)', 'உங்கள் சந்தை', 'தற்போதைய விலை (₹/குவிண்டால்)']
  },
  te: {
    tabs: ['🩺 పంట డాక్టర్', '🧪 నేల పరీక్ష', '📅 పంట క్యాలెండర్', '📊 మార్కెట్ సలహా'],
    heroTitle: '🌱 మీ AI వ్యవసాయ సహచరుడు', heroDesc: 'పంట వ్యాధులు, నేల ఆరోగ్యం, పురుగు నియంత్రణ గురించి అడగండి — Google Gemini AI',
    crops: ['🌾 సాధారణ', '🌾 గోధుమ', '🍚 వరి', '🌿 పత్తి', '🎋 చెరకు', '🍅 టమాటా', '🌽 మొక్కజొన్న', '🥔 బంగాళాదుంప'],
    cropLabel: '🌱 పంట:',
    soilTitle: 'AI నేల ఆరోగ్య పరీక్ష', soilSub: 'నేల పరీక్ష విలువలు నమోదు చేయండి',
    soilLabels: ['నేల pH', 'నత్రజని (kg/ha)', 'భాస్వరం (kg/ha)', 'పొటాషియం (kg/ha)', 'సేంద్రియ కార్బన్ (%)', 'నేల రకం', 'పండించే పంట', 'ప్రదేశం/రాష్ట్రం'],
    calTitle: 'AI పంట క్యాలెండర్', calSub: 'జెమినీ మీ కోసం సీజనల్ విత్తన గైడ్',
    calLabels: ['మీ పంట', 'మీ రాష్ట్రం/ప్రాంతం', 'పొలం పరిమాణం (ఎకరాలు)', 'నీటిపారుదల రకం'],
    mktTitle: 'AI మార్కెట్ ధర సలహా', mktSub: 'ధర, అమ్మకం మరియు మార్కెట్ ట్రెండ్‌లు',
    mktLabels: ['పంట పేరు', 'పరిమాణం (క్వింటాళ్లు)', 'మీ మండి/మార్కెట్', 'ప్రస్తుత ధర (₹/క్వింటాల్)']
  },
  kn: {
    tabs: ['🩺 ಬೆಳೆ ವೈದ್ಯ', '🧪 ಮಣ್ಣು ಪರೀಕ್ಷೆ', '📅 ಬೆಳೆ ಕ್ಯಾಲೆಂಡರ್', '📊 ಮಾರುಕಟ್ಟೆ ಸಲಹೆ'],
    heroTitle: '🌱 ನಿಮ್ಮ AI ಕೃಷಿ ಸಂಗಾತಿ', heroDesc: 'ಬೆಳೆ ರೋಗ, ಮಣ್ಣು ಆರೋಗ್ಯ, ಕೀಟ ನಿಯಂತ್ರಣ ಬಗ್ಗೆ ಕೇಳಿ — Google Gemini AI',
    crops: ['🌾 ಸಾಮಾನ್ಯ', '🌾 ಗೋಧಿ', '🍚 ಅಕ್ಕಿ', '🌿 ಹತ್ತಿ', '🎋 ಕಬ್ಬು', '🍅 ಟೊಮೇಟೊ', '🌽 ಮೆಕ್ಕೆಜೋಳ', '🥔 ಆಲೂಗಡ್ಡೆ'],
    cropLabel: '🌱 ಬೆಳೆ:',
    soilTitle: 'AI ಮಣ್ಣು ಆರೋಗ್ಯ ಪರೀಕ್ಷೆ', soilSub: 'ಮಣ್ಣು ಪರೀಕ್ಷೆ ಮೌಲ್ಯಗಳನ್ನು ನಮೂದಿಸಿ',
    soilLabels: ['ಮಣ್ಣು pH', 'ಸಾರಜನಕ (kg/ha)', 'ರಂಜಕ (kg/ha)', 'ಪೊಟ್ಯಾಶಿಯಂ (kg/ha)', 'ಸಾವಯವ ಇಂಗಾಲ (%)', 'ಮಣ್ಣು ವಿಧ', 'ಬೆಳೆಯಲು ಬೆಳೆ', 'ಸ್ಥಳ/ರಾಜ್ಯ'],
    calTitle: 'AI ಬೆಳೆ ಕ್ಯಾಲೆಂಡರ್', calSub: 'ಜೆಮಿನಿ ಋತುಮಾನ ಬಿತ್ತನೆ ಮಾರ್ಗದರ್ಶಿ',
    calLabels: ['ನಿಮ್ಮ ಬೆಳೆ', 'ನಿಮ್ಮ ರಾಜ್ಯ/ಪ್ರದೇಶ', 'ಹೊಲದ ಗಾತ್ರ (ಎಕರೆ)', 'ನೀರಾವರಿ ವಿಧ'],
    mktTitle: 'AI ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಸಲಹೆ', mktSub: 'ಬೆಲೆ, ಮಾರಾಟ ಮತ್ತು ಮಾರುಕಟ್ಟೆ ಪ್ರವೃತ್ತಿ',
    mktLabels: ['ಬೆಳೆ ಹೆಸರು', 'ಪ್ರಮಾಣ (ಕ್ವಿಂಟಾಲ್)', 'ನಿಮ್ಮ ಮಂಡಿ/ಮಾರುಕಟ್ಟೆ', 'ಪ್ರಸ್ತುತ ಬೆಲೆ (₹/ಕ್ವಿಂಟಾಲ್)']
  },
  mr: {
    tabs: ['🩺 पीक डॉक्टर', '🧪 माती तपासणी', '📅 पीक कॅलेंडर', '📊 बाजार सल्लागार'],
    heroTitle: '🌱 तुमचा AI शेती साथी', heroDesc: 'पिकांचे रोग, मातीचे आरोग्य, कीड नियंत्रण बद्दल विचारा — Google Gemini AI',
    crops: ['🌾 सामान्य', '🌾 गव्हू', '🍚 तांदूळ', '🌿 कापूस', '🎋 ऊस', '🍅 टोमॅटो', '🌽 मका', '🥔 बटाटा'],
    cropLabel: '🌱 पीक:',
    soilTitle: 'AI माती आरोग्य तपासणी', soilSub: 'तुमच्या मातीच्या चाचणी मूल्ये भरा',
    soilLabels: ['माती pH', 'नायट्रोजन (kg/ha)', 'फॉस्फरस (kg/ha)', 'पोटॅशियम (kg/ha)', 'सेंद्रिय कार्बन (%)', 'मातीचा प्रकार', 'पीक', 'स्थान/राज्य'],
    calTitle: 'AI पीक कॅलेंडर', calSub: 'जेमिनी हंगामी पेरणी मार्गदर्शक',
    calLabels: ['तुमचे पीक', 'तुमचे राज्य/प्रदेश', 'शेत आकार (एकर)', 'सिंचन प्रकार'],
    mktTitle: 'AI बाजार भाव सल्लागार', mktSub: 'भाव, विक्री आणि बाजार कल',
    mktLabels: ['पिकाचे नाव', 'प्रमाण (क्विंटल)', 'तुमची बाजारपेठ', 'सध्याचा भाव (₹/क्विंटल)']
  },
  pa: {
    tabs: ['🩺 ਫਸਲ ਡਾਕਟਰ', '🧪 ਮਿੱਟੀ ਜਾਂਚ', '📅 ਫਸਲ ਕੈਲੰਡਰ', '📊 ਮੰਡੀ ਸਲਾਹਕਾਰ'],
    heroTitle: '🌱 ਤੁਹਾਡਾ AI ਖੇਤੀ ਸਾਥੀ', heroDesc: 'ਫਸਲ ਰੋਗ, ਮਿੱਟੀ ਦੀ ਸਿਹਤ, ਕੀੜੇ ਕੰਟਰੋਲ ਬਾਰੇ ਪੁੱਛੋ — Google Gemini AI',
    crops: ['🌾 ਸਧਾਰਨ', '🌾 ਕਣਕ', '🍚 ਚਾਵਲ', '🌿 ਕਪਾਹ', '🎋 ਗੰਨਾ', '🍅 ਟਮਾਟਰ', '🌽 ਮੱਕੀ', '🥔 ਆਲੂ'],
    cropLabel: '🌱 ਫਸਲ:',
    soilTitle: 'AI ਮਿੱਟੀ ਸਿਹਤ ਜਾਂਚ', soilSub: 'ਆਪਣੀ ਮਿੱਟੀ ਦੀ ਜਾਂਚ ਦੇ ਮੁੱਲ ਦਰਜ ਕਰੋ',
    soilLabels: ['ਮਿੱਟੀ pH', 'ਨਾਈਟ੍ਰੋਜਨ (kg/ha)', 'ਫਾਸਫੋਰਸ (kg/ha)', 'ਪੋਟਾਸ਼ੀਅਮ (kg/ha)', 'ਆਰਗੈਨਿਕ ਕਾਰਬਨ (%)', 'ਮਿੱਟੀ ਦੀ ਕਿਸਮ', 'ਉਗਾਉਣ ਵਾਲੀ ਫਸਲ', 'ਥਾਂ/ਰਾਜ'],
    calTitle: 'AI ਫਸਲ ਕੈਲੰਡਰ', calSub: 'ਜੈਮਿਨੀ ਮੌਸਮੀ ਬਿਜਾਈ ਯੋਜਨਾ',
    calLabels: ['ਤੁਹਾਡੀ ਫਸਲ', 'ਤੁਹਾਡਾ ਰਾਜ/ਖੇਤਰ', 'ਖੇਤ ਦਾ ਆਕਾਰ (ਏਕੜ)', 'ਸਿੰਚਾਈ ਕਿਸਮ'],
    mktTitle: 'AI ਮੰਡੀ ਭਾਅ ਸਲਾਹਕਾਰ', mktSub: 'ਭਾਅ, ਵਿਕਰੀ ਅਤੇ ਮੰਡੀ ਰੁਝਾਨ',
    mktLabels: ['ਫਸਲ ਦਾ ਨਾਮ', 'ਮਾਤਰਾ (ਕੁਇੰਟਲ)', 'ਤੁਹਾਡੀ ਮੰਡੀ', 'ਮੌਜੂਦਾ ਭਾਅ (₹/ਕੁਇੰਟਲ)']
  },
  bn: {
    tabs: ['🩺 ফসল ডাক্তার', '🧪 মাটি পরীক্ষা', '📅 ফসল ক্যালেন্ডার', '📊 বাজার পরামর্শ'],
    heroTitle: '🌱 আপনার AI কৃষি সঙ্গী', heroDesc: 'ফসলের রোগ, মাটির স্বাস্থ্য, পোকা নিয়ন্ত্রণ সম্পর্কে জিজ্ঞাসা করুন — Google Gemini AI',
    crops: ['🌾 সাধারণ', '🌾 গম', '🍚 ধান', '🌿 তুলা', '🎋 আখ', '🍅 টমেটো', '🌽 ভুট্টা', '🥔 আলু'],
    cropLabel: '🌱 ফসল:',
    soilTitle: 'AI মাটি স্বাস্থ্য পরীক্ষা', soilSub: 'মাটির পরীক্ষার মান লিখুন',
    soilLabels: ['মাটি pH', 'নাইট্রোজেন (kg/ha)', 'ফসফরাস (kg/ha)', 'পটাশিয়াম (kg/ha)', 'জৈব কার্বন (%)', 'মাটির ধরন', 'চাষের ফসল', 'অবস্থান/রাজ্য'],
    calTitle: 'AI ফসল ক্যালেন্ডার', calSub: 'জেমিনি মৌসুমী বপন নির্দেশিকা',
    calLabels: ['আপনার ফসল', 'আপনার রাজ্য/অঞ্চল', 'জমির আকার (একর)', 'সেচ ধরন'],
    mktTitle: 'AI বাজার মূল্য পরামর্শ', mktSub: 'মূল্য, বিক্রয় এবং বাজার প্রবণতা',
    mktLabels: ['ফসলের নাম', 'পরিমাণ (কুইন্টাল)', 'আপনার হাট/বাজার', 'বর্তমান মূল্য (₹/কুইন্টাল)']
  },
  gu: {
    tabs: ['🩺 પાક ડૉક્ટર', '🧪 માટી તપાસ', '📅 પાક કૅલેન્ડર', '📊 બજાર સલાહ'],
    heroTitle: '🌱 તમારો AI ખેતી સાથી', heroDesc: 'પાકના રોગ, માટીની તંદુરસ્તી, જીવાત નિયંત્રણ વિશે પૂછો — Google Gemini AI',
    crops: ['🌾 સામાન્ય', '🌾 ઘઉં', '🍚 ચોખા', '🌿 કપાસ', '🎋 શેરડી', '🍅 ટામેટા', '🌽 મકાઈ', '🥔 બટાકા'],
    cropLabel: '🌱 પાક:',
    soilTitle: 'AI માટી તંદુરસ્તી તપાસ', soilSub: 'માટી તપાસના મૂલ્ય દાખલ કરો',
    soilLabels: ['માટી pH', 'નાઈટ્રોજન (kg/ha)', 'ફોસ્ફરસ (kg/ha)', 'પોટેશિયમ (kg/ha)', 'ઓર્ગેનિક કાર્બન (%)', 'માટીનો પ્રકાર', 'ઉગાડવાનો પાક', 'સ્થળ/રાજ્ય'],
    calTitle: 'AI પાક કૅલેન્ડર', calSub: 'જેમિની મોસમી વાવણી માર્ગદર્શિકા',
    calLabels: ['તમારો પાક', 'તમારું રાજ્ય/વિસ્તાર', 'ખેતરનું કદ (એકર)', 'સિંચાઈ પ્રકાર'],
    mktTitle: 'AI બજાર ભાવ સલાહ', mktSub: 'ભાવ, વેચાણ અને બજાર વલણ',
    mktLabels: ['પાકનું નામ', 'જથ્થો (ક્વિન્ટલ)', 'તમારું બજાર', 'હાલનો ભાવ (₹/ક્વિન્ટલ)']
  }
};

// ── APPLY TRANSLATIONS ──
function applyTranslations() {
  const t = ui[selectedLang] || ui.en;
  const e = ext[selectedLang] || ext.en;

  // --- TABS ---
  document.getElementById('tabDiagnose').textContent = e.tabs[0];
  document.getElementById('tabSoil').textContent = e.tabs[1];
  document.getElementById('tabCalendar').textContent = e.tabs[2];
  document.getElementById('tabMarket').textContent = e.tabs[3];

  // --- HERO ---
  document.getElementById('heroTitle').textContent = e.heroTitle;
  document.getElementById('heroDesc').textContent = e.heroDesc;

  // --- CROP SELECTOR ---
  document.getElementById('cropLabel').textContent = e.cropLabel;
  const cropBtns = document.querySelectorAll('.crop-btn');
  e.crops.forEach((c, i) => { if (cropBtns[i]) cropBtns[i].textContent = c; });

  // --- CROP DOCTOR TAB ---
  const chips = document.querySelectorAll('#panel-diagnose .chip');
  t.quickQ.forEach((q, i) => { if (chips[i]) chips[i].textContent = q; });
  document.getElementById('questionInput').placeholder = t.placeholder;
  document.getElementById('askBtnText').textContent = t.askBtn;
  const cards = document.querySelectorAll('#panel-diagnose .card-title');
  const subs = document.querySelectorAll('#panel-diagnose .card-sub');
  if (cards[0]) cards[0].textContent = t.voiceTitle;
  if (subs[0]) subs[0].textContent = t.voiceSub;
  if (cards[1]) cards[1].textContent = t.imageTitle;
  if (subs[1]) subs[1].textContent = t.imageSub;
  if (cards[2]) cards[2].textContent = t.typeTitle;
  if (subs[2]) subs[2].textContent = t.typeSub;
  if (!isRecording) document.getElementById('micStatus').textContent = t.tapSpeak;
  const tb = document.getElementById('transcriptBox');
  if (tb.querySelector('span')) tb.innerHTML = '<span style="color:var(--mist);font-style:italic">' + t.spokenPlaceholder + '</span>';
  const dc = document.getElementById('dropContent');
  if (dc) { const dt = dc.querySelector('.drop-text'); if (dt) dt.innerHTML = t.dropText + '<br><span style="font-size:.7rem">' + t.dropSub + '</span>'; }
  document.getElementById('removeImgBtn').textContent = t.removeImg;
  document.getElementById('ttsBtnText').textContent = t.listen;

  // --- SOIL TAB ---
  document.getElementById('soilTitle').textContent = e.soilTitle;
  document.getElementById('soilSub').textContent = e.soilSub;
  document.getElementById('soilBtnText').textContent = t.soilBtn;
  const soilLblIds = ['lblSoilPH', 'lblSoilN', 'lblSoilP', 'lblSoilK', 'lblSoilOC', 'lblSoilType', 'lblSoilCrop', 'lblSoilLoc'];
  soilLblIds.forEach((id, i) => { const el = document.getElementById(id); if (el) el.textContent = e.soilLabels[i]; });

  // --- CALENDAR TAB ---
  document.getElementById('calTitle').textContent = e.calTitle;
  document.getElementById('calSub').textContent = e.calSub;
  document.getElementById('calBtnText').textContent = t.calBtn;
  const calLblIds = ['lblCalCrop', 'lblCalRegion', 'lblCalSize', 'lblCalIrrigation'];
  calLblIds.forEach((id, i) => { const el = document.getElementById(id); if (el) el.textContent = e.calLabels[i]; });

  // --- MARKET TAB ---
  document.getElementById('mktTitle').textContent = e.mktTitle;
  document.getElementById('mktSub').textContent = e.mktSub;
  document.getElementById('mktBtnText').textContent = t.mktBtn;
  const mktLblIds = ['lblMktCrop', 'lblMktQty', 'lblMktMandi', 'lblMktPrice'];
  mktLblIds.forEach((id, i) => { const el = document.getElementById(id); if (el) el.textContent = e.mktLabels[i]; });
}

// ── PARTICLES ──
(function () {
  const c = document.getElementById('particles');
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div'); p.className = 'particle';
    p.style.left = (Math.random() * 100) + 'vw';
    p.style.animationDuration = (10 + Math.random() * 20) + 's';
    p.style.animationDelay = (Math.random() * 15) + 's';
    const s = (2 + Math.random() * 3) + 'px'; p.style.width = s; p.style.height = s;
    c.appendChild(p);
  }
})();

// ── API KEY ──
function saveApiKey() {
  const v = document.getElementById('apiKeyInput').value.trim();
  if (!v) { showError('Please enter your Gemini API key'); return }
  apiKey = v; localStorage.setItem('croptalk_apikey', v); updateApiStatus();
  showToast('✅ API Key saved! You won\'t need to enter it again.');
}
function updateApiStatus() {
  const section = document.getElementById('apiSection');
  const el = document.getElementById('apiStatus');
  if (apiKey) {
    el.textContent = '✓ Connected to Gemini AI'; el.className = 'api-status ok';
    document.getElementById('apiKeyInput').value = apiKey.slice(0, 8) + '••••••••';
    // Auto-collapse: show compact badge instead of full form
    section.classList.add('api-connected');
  } else {
    el.textContent = '⚠ Enter your API key to start'; el.className = 'api-status missing';
    section.classList.remove('api-connected');
  }
}
updateApiStatus();

// ── TABS ──
function switchTab(id, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('panel-' + id).classList.add('active');
}

// ── SELECTORS ──
function setLang(btn) {
  document.querySelectorAll('.pill-btn[data-lang]').forEach(b => b.classList.remove('active'));
  btn.classList.add('active'); selectedLang = btn.dataset.lang;
  applyTranslations();
}
function setCrop(el) {
  document.querySelectorAll('.crop-btn').forEach(t => t.classList.remove('active'));
  el.classList.add('active'); selectedCrop = el.dataset.crop;
}
function setQuestion(el) {
  document.getElementById('questionInput').value = el.textContent;
  document.getElementById('questionInput').focus();
}

// ── VOICE INPUT ──
function toggleMic() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
    showError('Speech recognition not supported. Please use Chrome.'); return;
  }
  isRecording ? stopRecording() : startRecording();
}
function startRecording() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  speechRecognition = new SR();
  speechRecognition.lang = langBCP[selectedLang] || 'en-IN';
  speechRecognition.continuous = false; speechRecognition.interimResults = true;
  speechRecognition.onstart = () => {
    isRecording = true;
    document.getElementById('micBtn').classList.add('recording');
    document.getElementById('micBtn').textContent = '⏹️';
    const lt = ui[selectedLang] || ui.en;
    document.getElementById('micStatus').textContent = lt.listening;
    document.getElementById('micStatus').className = 'mic-status active';
    document.getElementById('transcriptBox').innerHTML = '<span style="color:var(--mist);font-style:italic">' + lt.listening + '</span>';
  };
  speechRecognition.onresult = (e) => {
    let interim = '', final = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) final += t; else interim += t;
    }
    document.getElementById('transcriptBox').textContent = final || interim;
    if (final) document.getElementById('questionInput').value = final;
  };
  speechRecognition.onend = () => stopRecordingUI();
  speechRecognition.onerror = (e) => { stopRecordingUI(); if (e.error !== 'no-speech') showError('Mic error: ' + e.error); };
  speechRecognition.start();
}
function stopRecording() { if (speechRecognition) speechRecognition.stop(); stopRecordingUI(); }
function stopRecordingUI() {
  isRecording = false;
  document.getElementById('micBtn').classList.remove('recording');
  document.getElementById('micBtn').textContent = '🎙️';
  const rt = ui[selectedLang] || ui.en;
  document.getElementById('micStatus').textContent = rt.tapAgain;
  document.getElementById('micStatus').className = 'mic-status';
}

// ── IMAGE INPUT ──
function handleDragOver(e) { e.preventDefault(); document.getElementById('imageDrop').classList.add('drag-over'); }
function handleDragLeave() { document.getElementById('imageDrop').classList.remove('drag-over'); }
function handleDrop(e) {
  e.preventDefault(); document.getElementById('imageDrop').classList.remove('drag-over');
  const f = e.dataTransfer.files[0]; if (f && f.type.startsWith('image/')) processImageFile(f);
}
function handleImageFile(e) { const f = e.target.files[0]; if (f) processImageFile(f); }
function processImageFile(file) {
  const r = new FileReader();
  r.onload = (e) => {
    imageBase64 = e.target.result.split(',')[1]; imageType = file.type;
    document.getElementById('previewImg').src = e.target.result;
    document.getElementById('previewImg').style.display = 'block';
    document.getElementById('removeImgBtn').style.display = 'block';
    document.getElementById('dropContent').style.display = 'none';
  }; r.readAsDataURL(file);
}
function removeImage() {
  imageBase64 = null; imageType = null;
  document.getElementById('previewImg').style.display = 'none';
  document.getElementById('removeImgBtn').style.display = 'none';
  document.getElementById('dropContent').style.display = 'block';
  document.getElementById('imageInput').value = '';
}

// ── GEMINI API CALL (CORE) ──
async function callGemini(promptText, useImage = false) {
  if (!apiKey) throw new Error('Please set your Gemini API key first.');
  const parts = [{ text: promptText }];
  if (useImage && imageBase64) {
    parts.push({ inlineData: { mimeType: imageType || 'image/jpeg', data: imageBase64 } });
  }
  const model = 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0.7, maxOutputTokens: 1500 } })
  });
  if (!res.ok) { const e = await res.json(); throw new Error(e.error?.message || `API Error ${res.status}`); }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!text) throw new Error('No response from Gemini.');
  return text;
}

// ── LOADING HELPERS ──
function setLoading(btnIconId, btnTextId, loading, defaultIcon, defaultText, loadingText) {
  const iconEl = document.getElementById(btnIconId);
  const textEl = document.getElementById(btnTextId);
  if (loading) {
    iconEl.innerHTML = '<div class="spinner"></div>'; textEl.textContent = loadingText;
  } else {
    iconEl.innerHTML = defaultIcon; textEl.textContent = defaultText;
  }
}

// ── CROP DOCTOR (Main Tab) ──
function buildPrompt(question) {
  const langName = langNames[selectedLang] || 'English';
  const cropCtx = selectedCrop !== 'general' ? `The farmer is growing ${selectedCrop}. ` : '';
  const imgCtx = imageBase64 ? 'The farmer has shared a photo of the crop. Analyze the image for disease, pest damage, or visible problems. ' : '';
  return `You are CropTalk, an expert AI agricultural advisor for Indian farmers. ${cropCtx}${imgCtx}

IMPORTANT INSTRUCTIONS:
1. Respond ONLY in ${langName}. If not English, write entirely in ${langName} script.
2. Be practical, specific and use simple language a village farmer can understand.
3. Recommend pesticide/fertilizer brand names available in Indian markets (e.g., Dithane M-45, Confidor, DAP, Urea).
4. Structure your response with these section markers:
   [DIAGNOSIS] - What is the problem / disease / pest
   [TREATMENT] - Step by step treatment with dosage and timing
   [PREVENTION] - How to prevent this in future
   [TIP] - One important local farming tip
5. Keep it concise but complete. Use bullet points.
6. If the question is about general farming (not disease), adapt sections accordingly.

Farmer's question: ${question}`;
}

async function askGemini() {
  if (!apiKey) { showError('⚠ Please enter your Gemini API key first.'); return; }
  const question = document.getElementById('questionInput').value.trim() || document.getElementById('transcriptBox').textContent.trim();
  if (!question || question === 'Your spoken question will appear here...') { showError('Please type or speak your question first.'); return; }
  const btn = document.getElementById('askBtn'); btn.disabled = true; btn.classList.add('loading');
  setLoading('askBtnIcon', 'askBtnText', true, '', '', 'Asking Gemini AI...');
  hideError(); document.getElementById('responseSection').classList.remove('visible');
  try {
    const prompt = buildPrompt(question);
    const rawText = await callGemini(prompt, true);
    document.getElementById('responseLabel').textContent = 'AI FARMING ADVICE';
    displayResponse(rawText, question); saveToHistory(question, rawText);
  } catch (err) { showError('❌ ' + err.message); }
  finally { btn.disabled = false; btn.classList.remove('loading'); setLoading('askBtnIcon', 'askBtnText', false, '🧠', 'Ask Gemini AI', ''); }
}

// ── SOIL ANALYSIS ──
async function askSoilAnalysis() {
  if (!apiKey) { showError('⚠ Please set your Gemini API key first.'); return; }
  const pH = document.getElementById('soilPH').value;
  const N = document.getElementById('soilN').value;
  const P = document.getElementById('soilP').value;
  const K = document.getElementById('soilK').value;
  const OC = document.getElementById('soilOC').value;
  const type = document.getElementById('soilType').value;
  const crop = document.getElementById('soilCrop').value;
  const loc = document.getElementById('soilLocation').value;
  if (!pH && !N && !type) { showError('Please enter at least soil pH, Nitrogen, or soil type.'); return; }
  const langName = langNames[selectedLang] || 'English';
  const prompt = `You are CropTalk Soil Analyst, an expert AI soil health advisor for Indian farmers.

Soil Test Results:
- pH: ${pH || 'Not provided'}
- Nitrogen: ${N || 'N/A'} kg/ha
- Phosphorus: ${P || 'N/A'} kg/ha
- Potassium: ${K || 'N/A'} kg/ha
- Organic Carbon: ${OC || 'N/A'}%
- Soil Type: ${type || 'Not specified'}
- Crop to grow: ${crop || 'Not specified'}
- Location: ${loc || 'India'}

Respond in ${langName}. Structure your response:
[DIAGNOSIS] - Overall soil health assessment (good/moderate/poor) and why
[TREATMENT] - Specific fertilizers and amendments needed with exact quantities per acre
[PREVENTION] - Long-term soil health improvement tips
[TIP] - One key soil management tip for this region

Use brand names available in Indian markets. Be practical and specific.`;

  setLoading('soilBtnIcon', 'soilBtnText', true, '', '', 'Analyzing Soil...');
  hideError(); document.getElementById('responseSection').classList.remove('visible');
  try {
    const rawText = await callGemini(prompt);
    document.getElementById('responseLabel').textContent = 'SOIL HEALTH ANALYSIS';
    displayResponse(rawText, 'Soil Analysis'); saveToHistory('Soil Analysis: pH=' + pH + ' N=' + N + ' P=' + P + ' K=' + K, rawText);
  } catch (err) { showError('❌ ' + err.message); }
  finally { setLoading('soilBtnIcon', 'soilBtnText', false, '🧪', 'Analyze Soil with Gemini', ''); }
}

// ── CROP CALENDAR ──
async function askCropCalendar() {
  if (!apiKey) { showError('⚠ Please set your Gemini API key first.'); return; }
  const crop = document.getElementById('calCrop').value;
  const region = document.getElementById('calRegion').value;
  const size = document.getElementById('calSize').value;
  const irrigation = document.getElementById('calIrrigation').value;
  if (!crop || !region) { showError('Please enter crop name and region.'); return; }
  const langName = langNames[selectedLang] || 'English';
  const prompt = `You are CropTalk Calendar Planner, an expert AI agricultural planner for Indian farmers.

Create a detailed seasonal crop calendar for:
- Crop: ${crop}
- Region: ${region}
- Farm size: ${size || '5'} acres
- Irrigation: ${irrigation || 'Mixed'}
- Current month: ${new Date().toLocaleString('en', { month: 'long', year: 'numeric' })}

Respond in ${langName}. Structure as a month-by-month calendar:
[CALENDAR] - Month-by-month planting, care, and harvest schedule
[TREATMENT] - Key inputs needed at each stage (seeds, fertilizers, pesticides) with quantities
[PREVENTION] - Seasonal risks to watch out for
[TIP] - Expert tip for maximizing yield in this region

Be specific with dates, quantities, and locally available products.`;

  setLoading('calBtnIcon', 'calBtnText', true, '', '', 'Generating Calendar...');
  hideError(); document.getElementById('responseSection').classList.remove('visible');
  try {
    const rawText = await callGemini(prompt);
    document.getElementById('responseLabel').textContent = 'CROP CALENDAR';
    displayResponse(rawText, 'Crop Calendar: ' + crop + ' in ' + region);
    saveToHistory('Calendar: ' + crop + ' in ' + region, rawText);
  } catch (err) { showError('❌ ' + err.message); }
  finally { setLoading('calBtnIcon', 'calBtnText', false, '📅', 'Generate Calendar with Gemini', ''); }
}

// ── MARKET ADVISOR ──
async function askMarketAdvice() {
  if (!apiKey) { showError('⚠ Please set your Gemini API key first.'); return; }
  const crop = document.getElementById('mktCrop').value;
  const qty = document.getElementById('mktQty').value;
  const mandi = document.getElementById('mktMandi').value;
  const price = document.getElementById('mktPrice').value;
  if (!crop) { showError('Please enter crop name.'); return; }
  const langName = langNames[selectedLang] || 'English';
  const prompt = `You are CropTalk Market Advisor, an expert AI agricultural market analyst for Indian farmers.

Market Query:
- Crop: ${crop}
- Quantity: ${qty || 'Not specified'} quintals
- Market/Mandi: ${mandi || 'Local mandi'}
- Current price offered: ₹${price || 'Not specified'}/quintal
- Current date: ${new Date().toLocaleDateString('en-IN')}

Respond in ${langName}. Structure your response:
[DIAGNOSIS] - Current market situation analysis for this crop
[TREATMENT] - Selling strategy: should the farmer sell now, store, or wait? With reasoning
[PREVENTION] - Price risks and how to mitigate (MSP, contracts, storage tips)
[TIP] - One key market insight or government scheme the farmer should know about

Reference MSP (Minimum Support Price) if applicable. Be practical.`;

  setLoading('mktBtnIcon', 'mktBtnText', true, '', '', 'Getting Market Advice...');
  hideError(); document.getElementById('responseSection').classList.remove('visible');
  try {
    const rawText = await callGemini(prompt);
    document.getElementById('responseLabel').textContent = 'MARKET ADVICE';
    displayResponse(rawText, 'Market: ' + crop);
    saveToHistory('Market advice: ' + crop + ' at ₹' + price + '/q', rawText);
  } catch (err) { showError('❌ ' + err.message); }
  finally { setLoading('mktBtnIcon', 'mktBtnText', false, '📊', 'Get Market Advice from Gemini', ''); }
}

// ── DISPLAY RESPONSE ──
function displayResponse(text, question) {
  const el = document.getElementById('responseText');
  const sections = {
    diagnosis: extractSection(text, 'DIAGNOSIS'),
    treatment: extractSection(text, 'TREATMENT'),
    prevention: extractSection(text, 'PREVENTION'),
    calendar: extractSection(text, 'CALENDAR'),
    tip: extractSection(text, 'TIP')
  };
  let html = '';
  if (sections.diagnosis) html += `<div class="diagnosis-block"><div class="block-label">🔍 Diagnosis</div>${formatText(sections.diagnosis)}</div>`;
  if (sections.calendar) html += `<div class="treatment-block" style="border-left-color:var(--sun)"><div class="block-label" style="color:var(--sun2)">📅 Calendar</div>${formatText(sections.calendar)}</div>`;
  if (sections.treatment) html += `<div class="treatment-block"><div class="block-label">💊 Treatment / Action Plan</div>${formatText(sections.treatment)}</div>`;
  if (sections.prevention) html += `<div class="treatment-block" style="border-left-color:var(--sprout)"><div class="block-label" style="color:var(--sprout)">🛡️ Prevention</div>${formatText(sections.prevention)}</div>`;
  if (sections.tip) html += `<div class="tip-block"><div class="block-label">💡 Expert Tip</div>${formatText(sections.tip)}</div>`;
  if (!html) html = `<div style="white-space:pre-wrap;line-height:1.8">${escapeHtml(text)}</div>`;
  el.innerHTML = html; el.dataset.fullText = text;
  document.getElementById('responseSection').classList.add('visible');
  document.getElementById('responseSection').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function extractSection(text, section) {
  const re = new RegExp(`\\[${section}\\]([\\s\\S]*?)(?=\\[\\w+\\]|$)`, 'i');
  const m = text.match(re); return m ? m[1].trim() : '';
}
function formatText(text) {
  return '<div style="font-size:.86rem;line-height:1.75;color:var(--cream)">' +
    escapeHtml(text).replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--sprout)">$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>') + '</div>';
}
function escapeHtml(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// ── COPY RESPONSE ──
function copyResponse() {
  const text = document.getElementById('responseText').dataset.fullText || '';
  navigator.clipboard.writeText(text).then(() => showToast('✓ Copied to clipboard!')).catch(() => showToast('Copy failed'));
}
function showToast(msg) {
  const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ── TEXT TO SPEECH ──
function toggleTTS() {
  if (isSpeaking) {
    speechSynth.cancel(); isSpeaking = false;
    document.getElementById('ttsBtn').classList.remove('speaking');
    document.getElementById('ttsBtnText').textContent = 'Listen'; return;
  }
  const text = document.getElementById('responseText').dataset.fullText || '';
  if (!text) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = langBCP[selectedLang] || 'en-IN'; u.rate = 0.9; u.pitch = 1;
  const voices = speechSynth.getVoices();
  const v = voices.find(v => v.lang.startsWith((langBCP[selectedLang] || 'en-IN').split('-')[0])) || null;
  if (v) u.voice = v;
  u.onstart = () => { isSpeaking = true; document.getElementById('ttsBtn').classList.add('speaking'); document.getElementById('ttsBtnText').textContent = 'Stop'; };
  u.onend = u.onerror = () => { isSpeaking = false; document.getElementById('ttsBtn').classList.remove('speaking'); document.getElementById('ttsBtnText').textContent = 'Listen'; };
  speechSynth.speak(u);
}

// ── HISTORY ──
function saveToHistory(q, a) {
  chatHistory.unshift({ question: q, answer: a, lang: selectedLang, crop: selectedCrop, time: Date.now() });
  chatHistory = chatHistory.slice(0, 15);
  localStorage.setItem('croptalk_history', JSON.stringify(chatHistory)); renderHistory();
}
function renderHistory() {
  if (!chatHistory.length) return;
  document.getElementById('historySection').style.display = 'block';
  document.getElementById('historyList').innerHTML = chatHistory.map((item, i) => `
    <div class="history-item" onclick="loadHistory(${i})">
      <div class="history-q">❓ ${escapeHtml(item.question.slice(0, 100))}${item.question.length > 100 ? '...' : ''}</div>
      <div class="history-a">${escapeHtml(stripTags(item.answer).slice(0, 150))}...</div>
      <div class="history-meta">${new Date(item.time).toLocaleString()} · ${item.crop} · ${item.lang.toUpperCase()}</div>
    </div>`).join('');
}
function loadHistory(i) {
  const item = chatHistory[i];
  document.getElementById('questionInput').value = item.question;
  displayResponse(item.answer, item.question);
}
function stripTags(html) { return html.replace(/<[^>]*>/g, '').replace(/\[.*?\]/g, ''); }

// ── ERROR ──
function showError(msg) { const el = document.getElementById('errorMsg'); el.textContent = msg; el.classList.add('visible'); }
function hideError() { document.getElementById('errorMsg').classList.remove('visible'); }

// ── WEATHER (simulated with seasonal data) ──
(function loadWeather() {
  const month = new Date().getMonth();
  const seasons = [
    { icon: '❄️', temp: '12-18', desc: 'Winter — Rabi season active', tip: 'Good time for wheat, mustard irrigation' },
    { icon: '❄️', temp: '14-22', desc: 'Late Winter — Harvest approaching', tip: 'Monitor wheat for rust disease' },
    { icon: '🌸', temp: '22-32', desc: 'Spring — Prepare for Zaid crops', tip: 'Start nursery for summer vegetables' },
    { icon: '☀️', temp: '30-40', desc: 'Summer — Hot & dry', tip: 'Ensure adequate irrigation, mulch to retain moisture' },
    { icon: '☀️', temp: '35-44', desc: 'Peak Summer — Heat stress risk', tip: 'Use shade nets for sensitive crops' },
    { icon: '🌧️', temp: '28-35', desc: 'Pre-Monsoon — Prepare for Kharif', tip: 'Begin land preparation for rice/maize' },
    { icon: '🌧️', temp: '26-32', desc: 'Monsoon — Kharif season', tip: 'Monitor for fungal diseases in humid weather' },
    { icon: '🌧️', temp: '25-30', desc: 'Active Monsoon — Peak rainfall', tip: 'Ensure proper drainage to prevent waterlogging' },
    { icon: '🌧️', temp: '24-30', desc: 'Late Monsoon — Sowing window closing', tip: 'Apply second dose of nitrogen fertilizer' },
    { icon: '🍂', temp: '22-28', desc: 'Autumn — Rabi preparation', tip: 'Start preparing fields for wheat/chickpea' },
    { icon: '🍂', temp: '18-24', desc: 'Post-Monsoon — Rabi sowing', tip: 'Optimal time for wheat sowing in North India' },
    { icon: '❄️', temp: '10-20', desc: 'Early Winter — Rabi growing', tip: 'Watch for foggy conditions affecting crops' }
  ];
  const s = seasons[month];
  document.getElementById('weatherIcon').textContent = s.icon;
  document.getElementById('weatherTemp').textContent = s.temp + '°C';
  document.getElementById('weatherDetail').textContent = s.desc;
  document.getElementById('weatherTip').textContent = '💡 ' + s.tip;
})();

// ── ENTER KEY ──
document.getElementById('questionInput').addEventListener('keydown', e => { if (e.key === 'Enter' && e.ctrlKey) askGemini(); });

// ── INIT ──
renderHistory();
applyTranslations();
speechSynth.onvoiceschanged = () => { speechSynth.getVoices(); };

// ── WINDOW EXPORTS FOR HTML ONCLICK ──
window.saveApiKey = saveApiKey;
window.switchTab = switchTab;
window.setLang = setLang;
window.setCrop = setCrop;
window.setQuestion = setQuestion;
window.toggleMic = toggleMic;
window.handleDragOver = handleDragOver;
window.handleDragLeave = handleDragLeave;
window.handleDrop = handleDrop;
window.handleImageFile = handleImageFile;
window.removeImage = removeImage;
window.askGemini = askGemini;
window.askSoilAnalysis = askSoilAnalysis;
window.askCropCalendar = askCropCalendar;
window.askMarketAdvice = askMarketAdvice;
window.copyResponse = copyResponse;
window.toggleTTS = toggleTTS;
window.loadHistory = loadHistory;
