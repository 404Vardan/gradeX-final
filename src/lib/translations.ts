import { create } from "zustand";

type TranslationKey =
  | "home" | "predict" | "progress" | "quiz" | "community" | "resources"
  | "leaderboard" | "profile" | "greeting_morning" | "greeting_afternoon"
  | "greeting_evening" | "predict_score" | "your_prediction" | "risk_level"
  | "feasibility" | "biggest_weakness" | "gap" | "attendance" | "internal_marks"
  | "study_hours" | "assignments" | "prev_semester" | "unit_test" | "homework"
  | "class_participation" | "target" | "predicted" | "run_prediction"
  | "check_in" | "streak" | "level" | "xp" | "badges" | "history"
  | "roadmap" | "vibe_check" | "settings" | "language" | "sign_out"
  | "login" | "signup" | "email" | "password" | "name" | "branch" | "year"
  | "subjects" | "save" | "cancel" | "confirm" | "school" | "college"
  | "select_track" | "daily_checkin" | "no_predictions" | "loading"
  | "high" | "medium" | "low" | "week" | "search" | "post" | "reply"
  | "notes" | "papers" | "chapters" | "board_patterns";

type TranslationDict = Record<TranslationKey, string>;

const en: TranslationDict = {
  home: "Home", predict: "Predict", progress: "Progress", quiz: "Quiz",
  community: "Community", resources: "Resources", leaderboard: "Leaderboard",
  profile: "Profile", greeting_morning: "Good morning", greeting_afternoon: "Good afternoon",
  greeting_evening: "Good evening", predict_score: "Predict Score", your_prediction: "Your Prediction",
  risk_level: "Risk Level", feasibility: "Feasibility", biggest_weakness: "Biggest Weakness",
  gap: "Gap", attendance: "Attendance", internal_marks: "Internal Marks",
  study_hours: "Study Hours/Week", assignments: "Assignment Rate", prev_semester: "Previous Semester",
  unit_test: "Unit Test Marks", homework: "Homework Completion", class_participation: "Class Participation",
  target: "Target", predicted: "Predicted", run_prediction: "Run Prediction",
  check_in: "Check In", streak: "Streak", level: "Level", xp: "XP",
  badges: "Badges", history: "History", roadmap: "Roadmap", vibe_check: "Vibe Check",
  settings: "Settings", language: "Language", sign_out: "Sign Out",
  login: "Login", signup: "Sign Up", email: "Email", password: "Password",
  name: "Name", branch: "Branch", year: "Year", subjects: "Subjects",
  save: "Save", cancel: "Cancel", confirm: "Confirm", school: "School",
  college: "College", select_track: "I am a...", daily_checkin: "Daily Check-in",
  no_predictions: "No predictions yet", loading: "Loading...",
  high: "HIGH", medium: "MEDIUM", low: "LOW", week: "Week",
  search: "Search", post: "Post", reply: "Reply",
  notes: "Notes & Formulas", papers: "Previous Papers",
  chapters: "Chapters", board_patterns: "Board Patterns",
};

const hi: TranslationDict = {
  home: "होम", predict: "भविष्यवाणी", progress: "प्रगति", quiz: "क्विज़",
  community: "समुदाय", resources: "संसाधन", leaderboard: "लीडरबोर्ड",
  profile: "प्रोफ़ाइल", greeting_morning: "सुप्रभात", greeting_afternoon: "नमस्ते",
  greeting_evening: "शुभ संध्या", predict_score: "स्कोर की भविष्यवाणी", your_prediction: "आपकी भविष्यवाणी",
  risk_level: "जोखिम स्तर", feasibility: "संभावना", biggest_weakness: "सबसे बड़ी कमज़ोरी",
  gap: "अंतर", attendance: "उपस्थिति", internal_marks: "आंतरिक अंक",
  study_hours: "अध्ययन घंटे/सप्ताह", assignments: "असाइनमेंट दर", prev_semester: "पिछला सेमेस्टर",
  unit_test: "यूनिट टेस्ट अंक", homework: "होमवर्क पूर्णता", class_participation: "कक्षा भागीदारी",
  target: "लक्ष्य", predicted: "अनुमानित", run_prediction: "भविष्यवाणी करें",
  check_in: "चेक इन", streak: "स्ट्रीक", level: "स्तर", xp: "XP",
  badges: "बैज", history: "इतिहास", roadmap: "रोडमैप", vibe_check: "वाइब चेक",
  settings: "सेटिंग्स", language: "भाषा", sign_out: "साइन आउट",
  login: "लॉगिन", signup: "साइन अप", email: "ईमेल", password: "पासवर्ड",
  name: "नाम", branch: "शाखा", year: "वर्ष", subjects: "विषय",
  save: "सहेजें", cancel: "रद्द करें", confirm: "पुष्टि करें", school: "स्कूल",
  college: "कॉलेज", select_track: "मैं हूँ...", daily_checkin: "दैनिक चेक-इन",
  no_predictions: "अभी तक कोई भविष्यवाणी नहीं", loading: "लोड हो रहा है...",
  high: "उच्च", medium: "मध्यम", low: "निम्न", week: "सप्ताह",
  search: "खोजें", post: "पोस्ट", reply: "उत्तर",
  notes: "नोट्स और सूत्र", papers: "पिछले प्रश्नपत्र",
  chapters: "अध्याय", board_patterns: "बोर्ड पैटर्न",
};

const te: TranslationDict = {
  home: "హోమ్", predict: "అంచనా", progress: "పురోగతి", quiz: "క్విజ్",
  community: "సమాజం", resources: "వనరులు", leaderboard: "లీడర్‌బోర్డ్",
  profile: "ప్రొఫైల్", greeting_morning: "శుభోదయం", greeting_afternoon: "నమస్కారం",
  greeting_evening: "శుభ సాయంత్రం", predict_score: "స్కోర్ అంచనా", your_prediction: "మీ అంచనా",
  risk_level: "రిస్క్ స్థాయి", feasibility: "సాధ్యత", biggest_weakness: "అతిపెద్ద బలహీనత",
  gap: "అంతరం", attendance: "హాజరు", internal_marks: "ఇంటర్నల్ మార్కులు",
  study_hours: "అధ్యయన గంటలు/వారం", assignments: "అసైన్‌మెంట్ రేటు", prev_semester: "గత సెమిస్టర్",
  unit_test: "యూనిట్ టెస్ట్ మార్కులు", homework: "హోమ్‌వర్క్ పూర్తి", class_participation: "తరగతి భాగస్వామ్యం",
  target: "లక్ష్యం", predicted: "అంచనా", run_prediction: "అంచనా చేయండి",
  check_in: "చెక్ ఇన్", streak: "స్ట్రీక్", level: "స్థాయి", xp: "XP",
  badges: "బ్యాడ్జ్‌లు", history: "చరిత్ర", roadmap: "రోడ్‌మ్యాప్", vibe_check: "వైబ్ చెక్",
  settings: "సెట్టింగ్‌లు", language: "భాష", sign_out: "సైన్ అవుట్",
  login: "లాగిన్", signup: "సైన్ అప్", email: "ఇమెయిల్", password: "పాస్‌వర్డ్",
  name: "పేరు", branch: "బ్రాంచ్", year: "సంవత్సరం", subjects: "సబ్జెక్టులు",
  save: "సేవ్", cancel: "రద్దు", confirm: "నిర్ధారించు", school: "స్కూల్",
  college: "కాలేజ్", select_track: "నేను...", daily_checkin: "రోజువారీ చెక్-ఇన్",
  no_predictions: "ఇంకా అంచనాలు లేవు", loading: "లోడ్ అవుతోంది...",
  high: "అధిక", medium: "మధ్యస్థ", low: "తక్కువ", week: "వారం",
  search: "వెతకండి", post: "పోస్ట్", reply: "రిప్లై",
  notes: "నోట్స్ & ఫార్ములాలు", papers: "గత ప్రశ్నపత్రాలు",
  chapters: "అధ్యాయాలు", board_patterns: "బోర్డ్ పాటర్న్‌లు",
};

const ta: TranslationDict = {
  home: "முகப்பு", predict: "கணிப்பு", progress: "முன்னேற்றம்", quiz: "வினாடி",
  community: "சமூகம்", resources: "வளங்கள்", leaderboard: "தரவரிசை",
  profile: "சுயவிவரம்", greeting_morning: "காலை வணக்கம்", greeting_afternoon: "மதிய வணக்கம்",
  greeting_evening: "மாலை வணக்கம்", predict_score: "மதிப்பெண் கணிப்பு", your_prediction: "உங்கள் கணிப்பு",
  risk_level: "ஆபத்து நிலை", feasibility: "சாத்தியம்", biggest_weakness: "பெரிய பலவீனம்",
  gap: "இடைவெளி", attendance: "வருகை", internal_marks: "உள் மதிப்பெண்கள்",
  study_hours: "படிப்பு மணி/வாரம்", assignments: "ஒதுக்கீடு விகிதம்", prev_semester: "முந்தைய செமஸ்டர்",
  unit_test: "யூனிட் டெஸ்ட்", homework: "வீட்டுப்பாடம்", class_participation: "வகுப்பு பங்கேற்பு",
  target: "இலக்கு", predicted: "கணிக்கப்பட்டது", run_prediction: "கணிக்கவும்",
  check_in: "செக் இன்", streak: "ஸ்ட்ரீக்", level: "நிலை", xp: "XP",
  badges: "பேட்ஜ்கள்", history: "வரலாறு", roadmap: "வழிகாட்டி", vibe_check: "வைப் செக்",
  settings: "அமைப்புகள்", language: "மொழி", sign_out: "வெளியேறு",
  login: "உள்நுழை", signup: "பதிவு", email: "மின்னஞ்சல்", password: "கடவுச்சொல்",
  name: "பெயர்", branch: "கிளை", year: "ஆண்டு", subjects: "பாடங்கள்",
  save: "சேமி", cancel: "ரத்து", confirm: "உறுதி", school: "பள்ளி",
  college: "கல்லூரி", select_track: "நான்...", daily_checkin: "தினசரி செக்-இன்",
  no_predictions: "கணிப்புகள் இல்லை", loading: "ஏற்றுகிறது...",
  high: "உயர்", medium: "நடுத்தர", low: "குறை", week: "வாரம்",
  search: "தேடு", post: "பதிவு", reply: "பதில்",
  notes: "குறிப்புகள்", papers: "கடந்த தாள்கள்",
  chapters: "அத்தியாயங்கள்", board_patterns: "போர்டு வடிவங்கள்",
};

const kn: TranslationDict = {
  home: "ಮುಖಪುಟ", predict: "ಮುನ್ಸೂಚನೆ", progress: "ಪ್ರಗತಿ", quiz: "ಕ್ವಿಜ್",
  community: "ಸಮುದಾಯ", resources: "ಸಂಪನ್ಮೂಲಗಳು", leaderboard: "ಲೀಡರ್‌ಬೋರ್ಡ್",
  profile: "ಪ್ರೊಫೈಲ್", greeting_morning: "ಶುಭೋದಯ", greeting_afternoon: "ನಮಸ್ಕಾರ",
  greeting_evening: "ಶುಭ ಸಂಜೆ", predict_score: "ಸ್ಕೋರ್ ಮುನ್ಸೂಚನೆ", your_prediction: "ನಿಮ್ಮ ಮುನ್ಸೂಚನೆ",
  risk_level: "ಅಪಾಯ ಮಟ್ಟ", feasibility: "ಸಾಧ್ಯತೆ", biggest_weakness: "ದೊಡ್ಡ ದೌರ್ಬಲ್ಯ",
  gap: "ಅಂತರ", attendance: "ಹಾಜರಾತಿ", internal_marks: "ಆಂತರಿಕ ಅಂಕಗಳು",
  study_hours: "ಅಧ್ಯಯನ ಗಂಟೆ/ವಾರ", assignments: "ಅಸೈನ್‌ಮೆಂಟ್ ದರ", prev_semester: "ಹಿಂದಿನ ಸೆಮಿಸ್ಟರ್",
  unit_test: "ಯೂನಿಟ್ ಟೆಸ್ಟ್", homework: "ಹೋಮ್‌ವರ್ಕ್", class_participation: "ತರಗತಿ ಭಾಗವಹಿಸುವಿಕೆ",
  target: "ಗುರಿ", predicted: "ಅಂದಾಜು", run_prediction: "ಮುನ್ಸೂಚಿಸಿ",
  check_in: "ಚೆಕ್ ಇನ್", streak: "ಸ್ಟ್ರೀಕ್", level: "ಮಟ್ಟ", xp: "XP",
  badges: "ಬ್ಯಾಡ್ಜ್‌ಗಳು", history: "ಇತಿಹಾಸ", roadmap: "ರೋಡ್‌ಮ್ಯಾಪ್", vibe_check: "ವೈಬ್ ಚೆಕ್",
  settings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು", language: "ಭಾಷೆ", sign_out: "ಸೈನ್ ಔಟ್",
  login: "ಲಾಗಿನ್", signup: "ಸೈನ್ ಅಪ್", email: "ಇಮೇಲ್", password: "ಪಾಸ್‌ವರ್ಡ್",
  name: "ಹೆಸರು", branch: "ಶಾಖೆ", year: "ವರ್ಷ", subjects: "ವಿಷಯಗಳು",
  save: "ಉಳಿಸಿ", cancel: "ರದ್ದು", confirm: "ಖಚಿತಪಡಿಸಿ", school: "ಶಾಲೆ",
  college: "ಕಾಲೇಜು", select_track: "ನಾನು...", daily_checkin: "ದೈನಿಕ ಚೆಕ್-ಇನ್",
  no_predictions: "ಇನ್ನೂ ಮುನ್ಸೂಚನೆಗಳಿಲ್ಲ", loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
  high: "ಹೆಚ್ಚು", medium: "ಮಧ್ಯಮ", low: "ಕಡಿಮೆ", week: "ವಾರ",
  search: "ಹುಡುಕಿ", post: "ಪೋಸ್ಟ್", reply: "ಉತ್ತರ",
  notes: "ನೋಟ್ಸ್", papers: "ಹಿಂದಿನ ಪ್ರಶ್ನೆಪತ್ರಿಕೆಗಳು",
  chapters: "ಅಧ್ಯಾಯಗಳು", board_patterns: "ಬೋರ್ಡ್ ಪ್ಯಾಟರ್ನ್‌ಗಳು",
};

const mr: TranslationDict = {
  home: "मुख्यपृष्ठ", predict: "अंदाज", progress: "प्रगती", quiz: "क्विझ",
  community: "समुदाय", resources: "साधने", leaderboard: "लीडरबोर्ड",
  profile: "प्रोफाइल", greeting_morning: "सुप्रभात", greeting_afternoon: "नमस्कार",
  greeting_evening: "शुभ संध्याकाळ", predict_score: "गुण अंदाज", your_prediction: "तुमचा अंदाज",
  risk_level: "धोका पातळी", feasibility: "शक्यता", biggest_weakness: "सर्वात मोठी कमकुवतता",
  gap: "अंतर", attendance: "उपस्थिती", internal_marks: "अंतर्गत गुण",
  study_hours: "अभ्यास तास/आठवडा", assignments: "असाइनमेंट दर", prev_semester: "मागील सेमिस्टर",
  unit_test: "युनिट टेस्ट", homework: "गृहपाठ", class_participation: "वर्ग सहभाग",
  target: "लक्ष्य", predicted: "अंदाजित", run_prediction: "अंदाज करा",
  check_in: "चेक इन", streak: "स्ट्रीक", level: "स्तर", xp: "XP",
  badges: "बॅज", history: "इतिहास", roadmap: "रोडमॅप", vibe_check: "वाइब चेक",
  settings: "सेटिंग्ज", language: "भाषा", sign_out: "साइन आउट",
  login: "लॉगिन", signup: "साइन अप", email: "ईमेल", password: "पासवर्ड",
  name: "नाव", branch: "शाखा", year: "वर्ष", subjects: "विषय",
  save: "जतन करा", cancel: "रद्द करा", confirm: "पुष्टी करा", school: "शाळा",
  college: "महाविद्यालय", select_track: "मी आहे...", daily_checkin: "दैनिक चेक-इन",
  no_predictions: "अजून अंदाज नाही", loading: "लोड होत आहे...",
  high: "उच्च", medium: "मध्यम", low: "निम्न", week: "आठवडा",
  search: "शोधा", post: "पोस्ट", reply: "उत्तर",
  notes: "नोट्स", papers: "मागील प्रश्नपत्रिका",
  chapters: "अध्याय", board_patterns: "बोर्ड पॅटर्न",
};

const gu: TranslationDict = {
  home: "હોમ", predict: "આગાહી", progress: "પ્રગતિ", quiz: "ક્વિઝ",
  community: "સમુદાય", resources: "સંસાધનો", leaderboard: "લીડરબોર્ડ",
  profile: "પ્રોફાઇલ", greeting_morning: "સુપ્રભાત", greeting_afternoon: "નમસ્તે",
  greeting_evening: "શુભ સાંજ", predict_score: "સ્કોર આગાહી", your_prediction: "તમારી આગાહી",
  risk_level: "જોખમ સ્તર", feasibility: "શક્યતા", biggest_weakness: "સૌથી મોટી નબળાઈ",
  gap: "અંતર", attendance: "હાજરી", internal_marks: "આંતરિક ગુણ",
  study_hours: "અભ્યાસ કલાક/અઠવાડિયું", assignments: "એસાઈનમેન્ટ દર", prev_semester: "પાછલું સેમેસ્ટર",
  unit_test: "યુનિટ ટેસ્ટ", homework: "ગૃહકાર્ય", class_participation: "વર્ગ ભાગીદારી",
  target: "લક્ષ્ય", predicted: "અંદાજિત", run_prediction: "આગાહી કરો",
  check_in: "ચેક ઇન", streak: "સ્ટ્રીક", level: "સ્તર", xp: "XP",
  badges: "બેજ", history: "ઇતિહાસ", roadmap: "રોડમેપ", vibe_check: "વાઇબ ચેક",
  settings: "સેટિંગ્સ", language: "ભાષા", sign_out: "સાઇન આઉટ",
  login: "લોગિન", signup: "સાઇન અપ", email: "ઈમેલ", password: "પાસવર્ડ",
  name: "નામ", branch: "શાખા", year: "વર્ષ", subjects: "વિષયો",
  save: "સાચવો", cancel: "રદ કરો", confirm: "પુષ્ટિ કરો", school: "શાળા",
  college: "કોલેજ", select_track: "હું છું...", daily_checkin: "દૈનિક ચેક-ઇન",
  no_predictions: "હજુ કોઈ આગાહી નથી", loading: "લોડ થઈ રહ્યું છે...",
  high: "ઉચ્ચ", medium: "મધ્યમ", low: "નીચું", week: "અઠવાડિયું",
  search: "શોધો", post: "પોસ્ટ", reply: "જવાબ",
  notes: "નોટ્સ", papers: "અગાઉના પ્રશ્નપત્રો",
  chapters: "અધ્યાય", board_patterns: "બોર્ડ પેટર્ન",
};

const pa: TranslationDict = {
  home: "ਹੋਮ", predict: "ਭਵਿੱਖਬਾਣੀ", progress: "ਤਰੱਕੀ", quiz: "ਕੁਇਜ਼",
  community: "ਭਾਈਚਾਰਾ", resources: "ਸਰੋਤ", leaderboard: "ਲੀਡਰਬੋਰਡ",
  profile: "ਪ੍ਰੋਫਾਈਲ", greeting_morning: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ", greeting_afternoon: "ਨਮਸਤੇ",
  greeting_evening: "ਸ਼ੁਭ ਸ਼ਾਮ", predict_score: "ਸਕੋਰ ਭਵਿੱਖਬਾਣੀ", your_prediction: "ਤੁਹਾਡੀ ਭਵਿੱਖਬਾਣੀ",
  risk_level: "ਖ਼ਤਰੇ ਦਾ ਪੱਧਰ", feasibility: "ਸੰਭਾਵਨਾ", biggest_weakness: "ਸਭ ਤੋਂ ਵੱਡੀ ਕਮਜ਼ੋਰੀ",
  gap: "ਫਰਕ", attendance: "ਹਾਜ਼ਰੀ", internal_marks: "ਅੰਦਰੂਨੀ ਅੰਕ",
  study_hours: "ਪੜ੍ਹਾਈ ਘੰਟੇ/ਹਫ਼ਤਾ", assignments: "ਅਸਾਈਨਮੈਂਟ ਦਰ", prev_semester: "ਪਿਛਲਾ ਸਮੈਸਟਰ",
  unit_test: "ਯੂਨਿਟ ਟੈਸਟ", homework: "ਹੋਮਵਰਕ", class_participation: "ਕਲਾਸ ਭਾਗੀਦਾਰੀ",
  target: "ਟੀਚਾ", predicted: "ਅਨੁਮਾਨਿਤ", run_prediction: "ਭਵਿੱਖਬਾਣੀ ਕਰੋ",
  check_in: "ਚੈਕ ਇਨ", streak: "ਸਟ੍ਰੀਕ", level: "ਪੱਧਰ", xp: "XP",
  badges: "ਬੈਜ", history: "ਇਤਿਹਾਸ", roadmap: "ਰੋਡਮੈਪ", vibe_check: "ਵਾਈਬ ਚੈਕ",
  settings: "ਸੈਟਿੰਗਾਂ", language: "ਭਾਸ਼ਾ", sign_out: "ਸਾਈਨ ਆਊਟ",
  login: "ਲੌਗਇਨ", signup: "ਸਾਈਨ ਅੱਪ", email: "ਈਮੇਲ", password: "ਪਾਸਵਰਡ",
  name: "ਨਾਮ", branch: "ਸ਼ਾਖਾ", year: "ਸਾਲ", subjects: "ਵਿਸ਼ੇ",
  save: "ਸੇਵ ਕਰੋ", cancel: "ਰੱਦ ਕਰੋ", confirm: "ਪੁਸ਼ਟੀ", school: "ਸਕੂਲ",
  college: "ਕਾਲਜ", select_track: "ਮੈਂ ਹਾਂ...", daily_checkin: "ਰੋਜ਼ਾਨਾ ਚੈਕ-ਇਨ",
  no_predictions: "ਅਜੇ ਕੋਈ ਭਵਿੱਖਬਾਣੀ ਨਹੀਂ", loading: "ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...",
  high: "ਉੱਚ", medium: "ਦਰਮਿਆਨਾ", low: "ਘੱਟ", week: "ਹਫ਼ਤਾ",
  search: "ਖੋਜੋ", post: "ਪੋਸਟ", reply: "ਜਵਾਬ",
  notes: "ਨੋਟਸ", papers: "ਪਿਛਲੇ ਪ੍ਰਸ਼ਨ ਪੱਤਰ",
  chapters: "ਅਧਿਆਇ", board_patterns: "ਬੋਰਡ ਪੈਟਰਨ",
};

const LANGUAGES = { en, hi, te, ta, kn, mr, gu, pa };
export type Language = keyof typeof LANGUAGES;

export const LANGUAGE_NAMES: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  te: "తెలుగు",
  ta: "தமிழ்",
  kn: "ಕನ್ನಡ",
  mr: "मराठी",
  gu: "ગુજરાતી",
  pa: "ਪੰਜਾਬੀ",
};

interface LanguageState {
  lang: Language;
  setLang: (lang: Language) => void;
}

export const useLanguageStore = create<LanguageState>((set) => ({
  lang: (localStorage.getItem("gradex_language") as Language) || "en",
  setLang: (lang) => {
    localStorage.setItem("gradex_language", lang);
    set({ lang });
  },
}));

export function useTranslation() {
  const lang = useLanguageStore((s) => s.lang);
  const dict = LANGUAGES[lang] || en;
  return {
    t: (key: TranslationKey) => dict[key] || en[key] || key,
    lang,
  };
}
