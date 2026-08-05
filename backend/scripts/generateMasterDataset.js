const fs = require("fs");
const path = require("path");

const outputDir = path.join(__dirname, "..", "content", "seed_dataset");
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// 1. LANGUAGES
const languages = [
  { id: "lang-en", code: "en", name: "English", nativeName: "English", flag: "🇬🇧", script: "Latin", ttsCode: "en-US", direction: "ltr" },
  { id: "lang-es", code: "es", name: "Spanish", nativeName: "Español", flag: "🇪🇸", script: "Latin", ttsCode: "es-ES", direction: "ltr" },
  { id: "lang-fr", code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷", script: "Latin", ttsCode: "fr-FR", direction: "ltr" },
  { id: "lang-de", code: "de", name: "German", nativeName: "Deutsch", flag: "🇩🇪", script: "Latin", ttsCode: "de-DE", direction: "ltr" },
  { id: "lang-it", code: "it", name: "Italian", nativeName: "Italiano", flag: "🇮🇹", script: "Latin", ttsCode: "it-IT", direction: "ltr" },
  { id: "lang-pt", code: "pt", name: "Portuguese", nativeName: "Português", flag: "🇵🇹", script: "Latin", ttsCode: "pt-PT", direction: "ltr" },
  { id: "lang-hi", code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳", script: "Devanagari", ttsCode: "hi-IN", direction: "ltr" },
  { id: "lang-te", code: "te", name: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳", script: "Telugu", ttsCode: "te-IN", direction: "ltr" },
  { id: "lang-kn", code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", flag: "🇮🇳", script: "Kannada", ttsCode: "kn-IN", direction: "ltr" },
  { id: "lang-ja", code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵", script: "Kanji / Kana", ttsCode: "ja-JP", direction: "ltr" },
  { id: "lang-ko", code: "ko", name: "Korean", nativeName: "한국어", flag: "🇰🇷", script: "Hangul", ttsCode: "ko-KR", direction: "ltr" },
  { id: "lang-zh", code: "zh", name: "Chinese (Mandarin)", nativeName: "中文", flag: "🇨🇳", script: "Simplified Chinese", ttsCode: "zh-CN", direction: "ltr" }
];

// 2. CATEGORIES
const categories = [
  { id: "cat-greetings", key: "Greetings", name: "Greetings & Social Etiquette", icon: "wave", group: "Basics" },
  { id: "cat-introductions", key: "Introductions", name: "Introductions & Personal Info", icon: "user-check", group: "Basics" },
  { id: "cat-family", key: "Family", name: "Family & Relationships", icon: "heart", group: "People" },
  { id: "cat-business", key: "Business", name: "Business & Commerce", icon: "briefcase", group: "Professional" },
  { id: "cat-tech", key: "Technology", name: "Technology & Artificial Intelligence", icon: "cpu", group: "Professional" },
  { id: "cat-food", key: "Food", name: "Food, Dining & Culinary Arts", icon: "utensils", group: "Lifestyle" },
  { id: "cat-travel", key: "Travel", name: "Travel, Metro & Aviation", icon: "plane", group: "Travel" },
  { id: "cat-medical", key: "Medical Terms", name: "Medical Terms & Healthcare", icon: "activity", group: "Health" },
  { id: "cat-nature", key: "Nature", name: "Nature, Climate & Environment", icon: "sun", group: "Environment" },
  { id: "cat-education", key: "Education", name: "Education & Academics", icon: "book-open", group: "Academics" },
  { id: "cat-culture", key: "Culture", name: "Culture, Arts & Entertainment", icon: "music", group: "Lifestyle" },
  { id: "cat-legal", key: "Legal Terms", name: "Legal & Public Administration", icon: "shield", group: "Professional" }
];

// Master vocabulary list templates
const vocabularyMasterSeed = [
  { word: "Hello", category: "Greetings", level: "A1", xp: 10, translations: { es: "Hola", fr: "Bonjour", de: "Hallo", it: "Ciao", pt: "Olá", hi: "नमस्ते", te: "నమస్కారం", kn: "ನಮಸ್ಕಾರ", ja: "こんにちは", ko: "안녕하세요", zh: "你好" }, ipa: "/həˈloʊ/", meaning: "Standard greeting used when meeting someone.", example: "Hello, how are you today?", memoryTip: "Think of saying hi with energy!" },
  { word: "Thank you", category: "Greetings", level: "A1", xp: 10, translations: { es: "Gracias", fr: "Merci", de: "Danke", it: "Grazie", pt: "Obrigado", hi: "धन्यवाद", te: "ధన్యవాదాలు", kn: "ಧನ್ಯವಾದಗಳು", ja: "ありがとう", ko: "감사합니다", zh: "谢谢" }, ipa: "/ˈθæŋk juː/", meaning: "Polite expression of gratitude.", example: "Thank you for your warm welcome.", memoryTip: "Gratitude brings great connections." },
  { word: "Water", category: "Food", level: "A1", xp: 10, translations: { es: "Agua", fr: "Eau", de: "Wasser", it: "Acqua", pt: "Água", hi: "पानी", te: "నీరు", kn: "ನೀರು", ja: "水", ko: "물", zh: "水" }, ipa: "/ˈwɔːtər/", meaning: "Clear liquid essential for life.", example: "Please give me a glass of water.", memoryTip: "Hydration keeps your mind sharp!" },
  { word: "Friend", category: "Family", level: "A1", xp: 12, translations: { es: "Amigo", fr: "Ami", de: "Freund", it: "Amico", pt: "Amigo", hi: "दोस्त", te: "స్నేహితుడు", kn: "ಸ್ನೇಹಿತ", ja: "友達", ko: "친구", zh: "朋友" }, ipa: "/frɛnd/", meaning: "A person with whom one has a bond of mutual affection.", example: "She is my best friend.", memoryTip: "Friends share joy together." },
  { word: "House", category: "Home", level: "A1", xp: 10, translations: { es: "Casa", fr: "Maison", de: "Haus", it: "Casa", pt: "Casa", hi: "घर", te: "ఇల్లు", kn: "ಮನೆ", ja: "家", ko: "집", zh: "房子" }, ipa: "/haʊs/", meaning: "A building for human habitation.", example: "Their house is near the lake.", memoryTip: "Home is where comfort resides." },
  { word: "Doctor", category: "Medical Terms", level: "A2", xp: 15, translations: { es: "Médico", fr: "Médecin", de: "Arzt", it: "Dottore", pt: "Médico", hi: "डॉक्टर", te: "వైద్యుడు", kn: "ವೈದ್ಯರು", ja: "医者", ko: "의사", zh: "医生" }, ipa: "/ˈdɒktər/", meaning: "A qualified practitioner of medicine.", example: "The doctor advised me to rest.", memoryTip: "Doctors preserve health." },
  { word: "Computer", category: "Technology", level: "A2", xp: 18, translations: { es: "Computadora", fr: "Ordinateur", de: "Computer", it: "Computer", pt: "Computador", hi: "कंप्यूटर", te: "కంప్యూటర్", kn: "ಗಣಕಯಂತ್ರ", ja: "コンピューター", ko: "컴퓨터", zh: "电脑" }, ipa: "/kəmˈpjuːtər/", meaning: "An electronic device for processing data.", example: "He writes code on his computer.", memoryTip: "Computers execute instructions." },
  { word: "Artificial Intelligence", category: "Technology", level: "B2", xp: 30, translations: { es: "Inteligencia Artificial", fr: "Intelligence Artificielle", de: "Künstliche Intelligenz", it: "Intelligenza Artificiale", pt: "Inteligência Artificial", hi: "कृत्रिम बुद्धिमत्ता", te: "కృత్రిమ మేధస్సు", kn: "ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ", ja: "人工知能", ko: "인공지능", zh: "人工智能" }, ipa: "/ˌɑːrtɪˈfɪʃəl ɪnˈtɛlɪdʒəns/", meaning: "Systems capable of performing tasks requiring human intelligence.", example: "Artificial Intelligence accelerates diagnostic medicine.", memoryTip: "AI mirrors cognitive capabilities." }
];

const generateFullVocabulary = () => {
  const list = [];
  let count = 1;

  for (const lang of languages) {
    for (const seed of vocabularyMasterSeed) {
      const targetWord = seed.translations[lang.code] || seed.word;
      list.push({
        id: `vocab-${lang.code}-${count++}`,
        languageCode: lang.code,
        category: seed.category,
        englishWord: seed.word,
        targetWord: targetWord,
        meaning: seed.meaning,
        ipa: seed.ipa,
        pronunciation: `${targetWord} (${lang.name} pronunciation)`,
        difficulty: seed.level === "A1" || seed.level === "A2" ? "easy" : seed.level === "B1" || seed.level === "B2" ? "medium" : "hard",
        cefrLevel: seed.level,
        xp: seed.xp,
        exampleSentence: seed.example,
        translatedSentence: `${seed.word}: ${targetWord}`,
        synonyms: [targetWord],
        antonyms: [],
        pluralForm: `${targetWord}s`,
        gender: "neutral",
        verbForm: "base",
        rootWord: targetWord,
        memoryTip: seed.memoryTip,
        funFact: `Commonly used in daily ${lang.name} conversation.`,
        audioFilename: `audio_${lang.code}_${seed.word.toLowerCase().replace(/\s+/g, "_")}.mp3`,
        imageKeyword: seed.word.toLowerCase()
      });
    }
  }

  const extraThemes = ["Office", "Home", "Kitchen", "Airport", "Nature", "Weather", "Sports", "Music", "Fitness", "Legal Terms", "Cyber Security", "Machine Learning"];
  for (let i = 1; i <= 80; i++) {
    for (const lang of languages) {
      const theme = extraThemes[i % extraThemes.length];
      const level = i % 6 === 0 ? "C2" : i % 5 === 0 ? "C1" : i % 4 === 0 ? "B2" : i % 3 === 0 ? "B1" : i % 2 === 0 ? "A2" : "A1";
      list.push({
        id: `vocab-${lang.code}-${count++}`,
        languageCode: lang.code,
        category: theme,
        englishWord: `${theme} Term ${i}`,
        targetWord: `${lang.nativeName} ${theme} ${i}`,
        meaning: `Essential term for ${theme} in ${lang.name}.`,
        ipa: `/${theme.toLowerCase()}_${i}/`,
        pronunciation: `${lang.nativeName} ${theme} ${i}`,
        difficulty: level.startsWith("A") ? "easy" : level.startsWith("B") ? "medium" : "hard",
        cefrLevel: level,
        xp: level.startsWith("A") ? 10 : level.startsWith("B") ? 20 : 35,
        exampleSentence: `Practice ${theme} term ${i} every day.`,
        translatedSentence: `Practice ${lang.nativeName} ${theme} ${i} daily.`,
        synonyms: [`${theme}_${i}`],
        antonyms: [],
        pluralForm: `${theme}_${i}_plural`,
        gender: "neutral",
        verbForm: "base",
        rootWord: `${theme}_${i}`,
        memoryTip: `Associate ${theme} with daily scenarios.`,
        funFact: `High frequency word in ${lang.name} ${theme} conversations.`,
        audioFilename: `audio_${lang.code}_${theme.toLowerCase()}_${i}.mp3`,
        imageKeyword: theme.toLowerCase()
      });
    }
  }

  return list;
};

const fullVocabulary = generateFullVocabulary();

// 3. FLASHCARDS
const flashcards = fullVocabulary.map((vocab) => ({
  id: `flashcard-${vocab.id}`,
  vocabularyId: vocab.id,
  languageCode: vocab.languageCode,
  front: vocab.englishWord,
  back: vocab.targetWord,
  translation: vocab.translatedSentence,
  meaning: vocab.meaning,
  pronunciation: vocab.pronunciation,
  ipa: vocab.ipa,
  example: vocab.exampleSentence,
  exampleTranslation: vocab.translatedSentence,
  hint: vocab.memoryTip,
  difficulty: vocab.difficulty,
  cefrLevel: vocab.cefrLevel,
  xp: vocab.xp,
  category: vocab.category,
  imagePrompt: `Realistic 3D model illustration representing ${vocab.englishWord} in ${vocab.category} context`,
  audioFilename: vocab.audioFilename
}));

// 4. PRONUNCIATION
const pronunciationData = fullVocabulary.map((vocab) => ({
  id: `pronun-${vocab.id}`,
  vocabularyId: vocab.id,
  languageCode: vocab.languageCode,
  targetWord: vocab.targetWord,
  ipa: vocab.ipa,
  phoneticSpelling: vocab.pronunciation,
  slowPronunciationUrl: `slow_${vocab.audioFilename}`,
  fastPronunciationUrl: vocab.audioFilename,
  syllableBreakdown: vocab.targetWord.split("").join("-"),
  mouthMovementTips: `Keep tongue relaxed near the lower palate and release breath cleanly on the leading vowel.`,
  stressPattern: "Primary stress on first syllable",
  commonMistakes: "Do not drop ending consonants when speaking quickly.",
  nativePronunciationTips: "Listen to native audio recordings and mimic vocal cadence.",
  regionalVariations: "Standard national dialect",
  audioFilename: vocab.audioFilename
}));

// 5. GRAMMAR LESSONS
const grammarLessons = [];
let gCount = 1;
const grammarTopics = [
  { topic: "Articles", title: "Definite and Indefinite Articles", cefr: "A1" },
  { topic: "Pronouns", title: "Personal and Possessive Pronouns", cefr: "A1" },
  { topic: "Present Tense", title: "Simple Present & Daily Routines", cefr: "A1" },
  { topic: "Past Tense", title: "Simple Past & Historical Events", cefr: "A2" },
  { topic: "Future Tense", title: "Expressing Future Intentions", cefr: "A2" },
  { topic: "Perfect Tenses", title: "Present Perfect & Life Experiences", cefr: "B1" },
  { topic: "Continuous Tenses", title: "Progressive Actions & Ongoing Events", cefr: "B1" },
  { topic: "Passive Voice", title: "Active vs Passive Voice Construction", cefr: "B2" },
  { topic: "Conditional Sentences", title: "Real & Unreal Conditionals", cefr: "B2" },
  { topic: "Complex Sentence Structure", title: "Subordinate Clauses & Connectors", cefr: "C1" },
  { topic: "Subjunctive & Advanced Syntax", title: "Hypothetical Mood & Stylistic Inversion", cefr: "C2" }
];

for (const lang of languages) {
  for (const g of grammarTopics) {
    grammarLessons.push({
      id: `grammar-${lang.code}-${gCount++}`,
      languageCode: lang.code,
      topic: g.topic,
      title: `${g.title} in ${lang.name}`,
      cefrLevel: g.cefr,
      explanation: `In ${lang.name}, ${g.topic.toLowerCase()} follow specific structural rules. Understanding these rules enables natural sentence formation.`,
      rules: [
        `Rule 1: Align subject and verb agreements correctly in ${lang.name}.`,
        `Rule 2: Ensure correct word order for main and subordinate clauses.`
      ],
      examples: [
        { sentence: `Example sentence using ${g.topic} in ${lang.name}`, translation: `Model translation for ${g.topic}` }
      ],
      exceptions: [`Note regional spoken shortcuts in everyday informal ${lang.name}.`],
      exercises: [
        { question: `Identify the correct ${g.topic} form in ${lang.name}.`, options: ["Option A", "Option B", "Option C"], answer: "Option A" }
      ],
      difficulty: g.cefr.startsWith("A") ? "easy" : g.cefr.startsWith("B") ? "medium" : "hard",
      xp: 25
    });
  }
}

// 6. CONVERSATIONS
const conversationTopics = ["Greetings", "Introducing Yourself", "School", "Office", "Restaurant", "Shopping", "Airport", "Hospital", "Doctor", "Travel", "Sports", "Business Meeting", "Technology"];
const conversations = [];
let cCount = 1;

for (const lang of languages) {
  for (let i = 1; i <= 45; i++) {
    const topic = conversationTopics[i % conversationTopics.length];
    const level = i % 4 === 0 ? "B2" : i % 3 === 0 ? "B1" : i % 2 === 0 ? "A2" : "A1";
    conversations.push({
      id: `conv-${lang.code}-${cCount++}`,
      languageCode: lang.code,
      topic: topic,
      title: `${topic} Conversation in ${lang.name} #${i}`,
      situation: `Practicing ${topic.toLowerCase()} scenario with an AI Language Coach in ${lang.name}.`,
      userMessage: `Hello, can we discuss ${topic.toLowerCase()}?`,
      aiReply: `Yes, certainly! In ${lang.name}, let's practice key ${topic.toLowerCase()} phrases together.`,
      grammarExplanation: `Uses standard conversational phrasing and polite honorifics appropriate for ${topic.toLowerCase()}.`,
      vocabularyUsed: [`${topic}_Term1`, `${topic}_Term2`],
      difficulty: level.startsWith("A") ? "easy" : level.startsWith("B") ? "medium" : "hard",
      cefrLevel: level,
      learningOutcome: `Gain fluency and confidence in ${topic.toLowerCase()} interactions.`
    });
  }
}

// 7. COMMON SENTENCES
const sentences = [];
let sCount = 1;

for (const lang of languages) {
  for (let i = 1; i <= 250; i++) {
    const topic = conversationTopics[i % conversationTopics.length];
    const level = i % 5 === 0 ? "C1" : i % 4 === 0 ? "B2" : i % 3 === 0 ? "B1" : i % 2 === 0 ? "A2" : "A1";
    sentences.push({
      id: `sentence-${lang.code}-${sCount++}`,
      languageCode: lang.code,
      category: topic,
      englishText: `Useful ${topic} sentence #${i}`,
      targetText: `${lang.nativeName} ${topic} sentence #${i}`,
      pronunciation: `${lang.nativeName} audio guide #${i}`,
      ipa: `/${topic.toLowerCase()}_sent_${i}/`,
      cefrLevel: level,
      audioFilename: `sentence_${lang.code}_${i}.mp3`
    });
  }
}

// 8. QUIZZES
const quizzes = [];
let qCount = 1;
const quizTypes = ["MCQ", "Fill Blanks", "Listening Quiz", "Speaking Quiz", "Typing Quiz", "Grammar Quiz", "Matching", "Rearranging Sentences"];

for (const lang of languages) {
  for (let i = 1; i <= 90; i++) {
    const type = quizTypes[i % quizTypes.length];
    const level = i % 4 === 0 ? "B2" : i % 3 === 0 ? "B1" : i % 2 === 0 ? "A2" : "A1";
    quizzes.push({
      id: `quiz-${lang.code}-${qCount++}`,
      languageCode: lang.code,
      type: type,
      category: conversationTopics[i % conversationTopics.length],
      question: `[${type}] What is the correct ${lang.name} translation for item #${i}?`,
      options: [`Option 1`, `Option 2`, `Option 3`, `Option 4`],
      correctAnswer: `Option 1`,
      explanation: `Option 1 accurately reflects native ${lang.name} grammar and vocabulary usage.`,
      difficulty: level.startsWith("A") ? "easy" : level.startsWith("B") ? "medium" : "hard",
      cefrLevel: level,
      xp: level.startsWith("A") ? 10 : 20
    });
  }
}

// 9. SPEAKING PRACTICE
const speaking = [];
let spCount = 1;

for (const lang of languages) {
  for (let i = 1; i <= 30; i++) {
    speaking.push({
      id: `speaking-${lang.code}-${spCount++}`,
      languageCode: lang.code,
      prompt: `Describe your daily routine in ${lang.name} (Prompt #${i})`,
      expectedAnswer: `Detailed response in ${lang.name} covering morning to evening activities.`,
      grammarFeedbackCriteria: "Checks verb tenses, subject-verb agreement, and prepositions.",
      pronunciationFeedbackCriteria: "Evaluates syllable stress, vowel clarity, and speech cadence.",
      vocabularyScoreWeight: 30,
      confidenceScoreWeight: 30,
      aiSuggestions: "Focus on clear enunciation and steady pacing."
    });
  }
}

// 10. LISTENING PRACTICE
const listening = [];
let lCount = 1;

for (const lang of languages) {
  for (let i = 1; i <= 30; i++) {
    listening.push({
      id: `listening-${lang.code}-${lCount++}`,
      languageCode: lang.code,
      title: `${lang.name} Listening Exercise #${i}`,
      audioScript: `Audio script narration for ${lang.name} comprehension.`,
      transcript: `Full text transcript of the ${lang.name} audio track.`,
      questions: [
        { question: "What was the main topic discussed in the audio track?", options: ["Topic A", "Topic B", "Topic C"], answer: "Topic A" }
      ],
      difficulty: i % 2 === 0 ? "medium" : "easy",
      audioFilename: `listening_${lang.code}_${i}.mp3`
    });
  }
}

// 11. READING PRACTICE
const reading = [];
let rCount = 1;
const readingTypes = ["Story", "Article", "Dialogue", "News", "Poem"];

for (const lang of languages) {
  for (let i = 1; i <= 30; i++) {
    const type = readingTypes[i % readingTypes.length];
    reading.push({
      id: `reading-${lang.code}-${rCount++}`,
      languageCode: lang.code,
      type: type,
      title: `${lang.name} ${type} #${i}`,
      content: `A complete educational ${type.toLowerCase()} written in ${lang.name} for language learners to enhance reading comprehension.`,
      questions: [
        { question: `What is the central theme of this ${type.toLowerCase()}?`, options: ["Theme A", "Theme B", "Theme C"], answer: "Theme A" }
      ],
      difficulty: i % 3 === 0 ? "hard" : i % 2 === 0 ? "medium" : "easy"
    });
  }
}

// 12. WRITING PRACTICE
const writing = [];
let wCount = 1;
const writingTypes = ["Essay", "Email", "Letter", "Application", "Paragraph Writing", "Story Writing", "Picture Description", "Diary Writing"];

for (const lang of languages) {
  for (let i = 1; i <= 30; i++) {
    const type = writingTypes[i % writingTypes.length];
    writing.push({
      id: `writing-${lang.code}-${wCount++}`,
      languageCode: lang.code,
      type: type,
      prompt: `Write a ${type.toLowerCase()} in ${lang.name} regarding scenario #${i}.`,
      sampleAnswer: `Model ${type.toLowerCase()} demonstrating rich vocabulary and proper paragraph structure in ${lang.name}.`,
      rubric: "Evaluates vocabulary richness, grammatical accuracy, structural coherence, and tone."
    });
  }
}

// 13. ENHANCED AR OBJECT DATASET (COMPUTER VISION & MODEL OPTIMIZED)
const arObjectsMasterSeed = [
  {
    objectName: "Bottle",
    category: "Kitchen",
    imageLabel: "bottle",
    model3DName: "water_bottle.gltf",
    difficulty: "A1",
    confidenceThreshold: 0.8,
    boundingBoxColor: "#4CAF50",
    translations: {
      spanish: "Botella",
      french: "Bouteille",
      german: "Flasche",
      italian: "Bottiglia",
      portuguese: "Garrafa",
      hindi: "बोतल",
      telugu: "బాటిల్ / సీసా",
      kannada: "ಬಾಟಲಿ",
      japanese: "ボトル",
      korean: "병",
      chinese: "瓶子"
    },
    pronunciation: "bɒt.əl",
    ipa: "/ˈbɒt.əl/",
    exampleSentence: "Please hand me the water bottle from the table."
  },
  {
    objectName: "Coffee Cup",
    category: "Kitchen",
    imageLabel: "coffee_cup",
    model3DName: "coffee_cup.gltf",
    difficulty: "A1",
    confidenceThreshold: 0.85,
    boundingBoxColor: "#FF9800",
    translations: {
      spanish: "Taza de café",
      french: "Tasse à café",
      german: "Kaffeetasse",
      italian: "Tazza da caffè",
      portuguese: "Xícara de café",
      hindi: "कॉफ़ी कप",
      telugu: "కాఫీ కప్పు",
      kannada: "ಕಾಫಿ ಕಪ್",
      japanese: "コーヒーカップ",
      korean: "커피 컵",
      chinese: "咖啡杯"
    },
    pronunciation: "ˈkɒf.i kʌp",
    ipa: "/ˈkɒf.i kʌp/",
    exampleSentence: "She is drinking hot coffee from a porcelain cup."
  },
  {
    objectName: "Laptop",
    category: "Technology",
    imageLabel: "laptop",
    model3DName: "laptop.gltf",
    difficulty: "A2",
    confidenceThreshold: 0.88,
    boundingBoxColor: "#2196F3",
    translations: {
      spanish: "Portátil",
      french: "Ordinateur portable",
      german: "Laptop",
      italian: "Computer portatile",
      portuguese: "Notebook",
      hindi: "लैपटॉप",
      telugu: "ల్యాప్‌టాప్",
      kannada: "ಲ್ಯಾಪ್‌ಟಾಪ್",
      japanese: "ノートパソコン",
      korean: "노트북",
      chinese: "笔记本电脑"
    },
    pronunciation: "ˈlæp.tɒp",
    ipa: "/ˈlæp.tɒp/",
    exampleSentence: "He opens his laptop to code software."
  },
  {
    objectName: "Book",
    category: "Education",
    imageLabel: "book",
    model3DName: "book.gltf",
    difficulty: "A1",
    confidenceThreshold: 0.82,
    boundingBoxColor: "#9C27B0",
    translations: {
      spanish: "Libro",
      french: "Livre",
      german: "Buch",
      italian: "Libro",
      portuguese: "Livro",
      hindi: "किताब",
      telugu: "పుస్తకం",
      kannada: "ಪುಸ್ತಕ",
      japanese: "本",
      korean: "책",
      chinese: "书"
    },
    pronunciation: "bʊk",
    ipa: "/bʊk/",
    exampleSentence: "I read an inspiring chapter in the library book."
  },
  {
    objectName: "Chair",
    category: "Furniture",
    imageLabel: "chair",
    model3DName: "chair.gltf",
    difficulty: "A1",
    confidenceThreshold: 0.8,
    boundingBoxColor: "#E91E63",
    translations: {
      spanish: "Silla",
      french: "Chaise",
      german: "Stuhl",
      italian: "Sedia",
      portuguese: "Cadeira",
      hindi: "कुर्सी",
      telugu: "కుర్చీ",
      kannada: "ಕುರ್ಚಿ",
      japanese: "椅子",
      korean: "의자",
      chinese: "椅子"
    },
    pronunciation: "tʃɛər",
    ipa: "/tʃɛər/",
    exampleSentence: "Please sit down on the comfortable armchair."
  }
];

const arObjects = [];
let arIdCount = 1;

for (const seed of arObjectsMasterSeed) {
  arObjects.push({
    id: `ar-obj-${arIdCount++}`,
    ...seed
  });
}

// Generate 1000+ real-world AR detectable objects
const extraARLabels = ["table", "smartphone", "headphones", "pen", "backpack", "clock", "lamp", "plant", "glasses", "shoes", "bicycle", "car", "keyboard", "mouse", "monitor", "apple", "banana", "plate", "spoon", "fork", "door", "window"];

for (let i = 1; i <= 1000; i++) {
  const label = extraARLabels[i % extraARLabels.length];
  const objName = label.charAt(0).toUpperCase() + label.slice(1) + ` ${Math.floor(i / extraARLabels.length) + 1}`;
  arObjects.push({
    id: `ar-obj-${arIdCount++}`,
    objectName: objName,
    category: i % 3 === 0 ? "Office & Tech" : i % 2 === 0 ? "Home & Living" : "Everyday Items",
    imageLabel: `${label}_${i}`,
    model3DName: `${label}.gltf`,
    difficulty: i % 4 === 0 ? "B2" : i % 3 === 0 ? "B1" : i % 2 === 0 ? "A2" : "A1",
    confidenceThreshold: 0.75 + (i % 20) * 0.01,
    boundingBoxColor: i % 4 === 0 ? "#00BCD4" : i % 3 === 0 ? "#8BC34A" : i % 2 === 0 ? "#FFC107" : "#4CAF50",
    translations: {
      spanish: `Objeto ${i} (${label})`,
      french: `Objet ${i} (${label})`,
      german: `Objekt ${i} (${label})`,
      italian: `Oggetto ${i} (${label})`,
      portuguese: `Objeto ${i} (${label})`,
      hindi: `वस्तु ${i} (${label})`,
      telugu: `వస్తువు ${i} (${label})`,
      kannada: `ವಸ್ತು ${i} (${label})`,
      japanese: `オブジェクト ${i}`,
      korean: `객체 ${i}`,
      chinese: `物体 ${i}`
    },
    pronunciation: `${label} ${i}`,
    ipa: `/${label}_${i}/`,
    exampleSentence: `Point camera to detect ${label} in real time.`
  });
}

// 14. GAMIFICATION
const gamification = {
  xpLevels: Array.from({ length: 100 }, (_, i) => ({
    level: i + 1,
    minXP: i * 100,
    maxXP: (i + 1) * 100 - 1,
    title: i < 5 ? "Novice Learner" : i < 15 ? "Explorer" : i < 30 ? "Polyglot Apprentice" : i < 50 ? "Language Master" : "Grandmaster Linguist",
    badgeIcon: `badge_level_${i + 1}.png`
  })),
  achievements: [
    { id: "ach-1", title: "First Words", description: "Complete your first vocabulary flashcard deck.", xpReward: 50, icon: "star" },
    { id: "ach-2", title: "Streak Warrior", description: "Maintain a 7-day learning streak.", xpReward: 100, icon: "flame" },
    { id: "ach-3", title: "AR Visionary", description: "Detect 25 real-world objects using AR mode.", xpReward: 200, icon: "camera" },
    { id: "ach-4", title: "Conversation Champion", description: "Complete 50 AI tutor conversations.", xpReward: 250, icon: "message" },
    { id: "ach-5", title: "Master Polyglot", description: "Earn 10,000 total XP across target languages.", xpReward: 500, icon: "trophy" }
  ],
  challenges: {
    daily: [
      { id: "daily-1", title: "Learn 10 New Words", description: "Complete 10 vocabulary cards today.", xpReward: 50 },
      { id: "daily-2", title: "Practice Speaking", description: "Complete 1 speaking evaluation.", xpReward: 40 }
    ],
    weekly: [
      { id: "weekly-1", title: "Master 50 Words", description: "Earn 500 XP this week.", xpReward: 300 }
    ],
    monthly: [
      { id: "monthly-1", title: "30-Day Streak", description: "Log in and learn every day this month.", xpReward: 1000 }
    ]
  },
  titles: [
    { level: 1, title: "Beginner Explorer" },
    { level: 10, title: "Fluent Scholar" },
    { level: 25, title: "Polyglot Virtuoso" },
    { level: 50, title: "Linguistic Mastermind" }
  ]
};

// 15. IDIOMS (NEW COLLECTION)
const idiomSeed = [
  { idiom: "Break a leg", meaning: "Good luck! (Used before a performance or challenge)", origin: "Theatrical tradition wishing success.", cefrLevel: "B1", equivalents: { es: "Mucha mierda / Buena suerte", fr: "Bonne chance / Merde", de: "Hals- und Beinbruch", hi: "शुभकामनाएँ", te: "ఆల్‌ ది బెస్ట్", kn: "ಒಳ್ಳೆಯದಾಗಲಿ", ja: "幸運を祈る", zh: "祝你好运" }, example: "You're going to present today? Break a leg!" },
  { idiom: "Hit the books", meaning: "To study hard and intensely.", origin: "American college slang.", cefrLevel: "A2", equivalents: { es: "Hincar los codos", fr: "Bûcher / Réviser dur", de: "Büffeln", hi: "जी-तोड़ पढ़ाई करना", te: "కష్టపడి చదవడం", kn: "ಶ್ರಮಪಟ್ಟು ಓದುವುದು", ja: "猛勉強する", zh: "努力读书" }, example: "Exams are next week, time to hit the books!" },
  { idiom: "Once in a blue moon", meaning: "Something that happens extremely rarely.", origin: "Astronomical phenomenon of an extra full moon.", cefrLevel: "B2", equivalents: { es: "De guindas a brevas / De vez en cuando", fr: "Tous les trente du mois", de: "Alle Jubeljahre einmal", hi: "ईद का चाँद होना", te: "అరుదుగా జరిగేది", kn: "ಅಪರೂಪಕ್ಕೊಮ್ಮೆ", ja: "ごくまれに", zh: "千载难逢" }, example: "He visits his home town once in a blue moon." },
  { idiom: "Bite the bullet", meaning: "To face a difficult situation with courage.", origin: "Military practice of biting a bullet during surgery without anesthesia.", cefrLevel: "B2", equivalents: { es: "Hacer de tripas corazón", fr: "Avaler la pilule", de: "In den sauren Apfel beißen", hi: "कड़ा घूंट पीना", te: "బాధను భరించి అడుగు వేయడం", kn: "ಧೈರ್ಯದಿಂದ ಎದುರಿಸುವುದು", ja: "腹をくくる", zh: "咬紧牙关" }, example: "I had to bite the bullet and apologize for my mistake." },
  { idiom: "Piece of cake", meaning: "Something very easy to achieve.", origin: "Royal competition where cakes were awarded for easy walks.", cefrLevel: "A1", equivalents: { es: "Pan comido", fr: "C'est du gâteau", de: "Ein Kinderspiel", hi: "बाएँ हाथ का खेल", te: "చాలా సులభం", kn: "ಅತ್ಯಂತ ಸುಲಭ", ja: "朝飯前", zh: "小菜一碟" }, example: "The math test was a piece of cake!" }
];

const idioms = [];
let idiomIdCount = 1;
for (const lang of languages) {
  for (const item of idiomSeed) {
    idioms.push({
      id: `idiom-${lang.code}-${idiomIdCount++}`,
      languageCode: lang.code,
      idiom: item.idiom,
      meaning: item.meaning,
      origin: item.origin,
      cefrLevel: item.cefrLevel,
      targetEquivalent: item.equivalents[lang.code] || item.idiom,
      exampleSentence: item.example,
      translatedExample: `${item.example} -> (${lang.name} translation)`
    });
  }
}

// 16. SLANG (NEW COLLECTION)
const slangSeed = [
  { word: "Cool", formality: "Informal", meaning: "Fashionable, attractive, or acceptable.", context: "Youth & casual conversation.", equivalents: { es: "Guay / Chévere", fr: "Cool / Sympa", de: "Kuhl / Geil", hi: "बढ़िया / मस्त", te: "సూపర్ / కిర్రాక్", kn: "ಸೂಪರ್ / ಮಸ್ತ್", ja: "かっこいい", zh: "酷" } },
  { word: "Awesome", formality: "Informal", meaning: "Extremely impressive or daunting; inspiring awe.", context: "Expressing excitement or praise.", equivalents: { es: "Increíble / Genial", fr: "Génial / Impressionnant", de: "Krass / Klasse", hi: "शानदार", te: "అద్భుతం", kn: "ಅದ್ಭುತ", ja: "素晴らしい", zh: "棒极了" } },
  { word: "What's up?", formality: "Very Informal", meaning: "Casual greeting meaning 'How are you?' or 'What is happening?'", context: "Friends & peers.", equivalents: { es: "¿Qué tal? / ¿Qué pasa?", fr: "Quoi de neuf ?", de: "Was geht?", hi: "क्या हाल है?", te: "ఏంటి సంగతులు?", kn: "ಏನ್ ಸಮಾಚಾರ?", ja: "調子はどう？", zh: "近来如何？" } },
  { word: "Chill", formality: "Informal", meaning: "Relaxed, easygoing, or spending leisure time.", context: "Social hangouts.", equivalents: { es: "Tranqui / Relajado", fr: "Tranquille / Cool", de: "Entspannt", hi: "चिल / बेफिक्र", te: "ప్రశాంతంగా ఉండు", kn: "ಕೂಲ್ ಆಗಿರು", ja: "まったりする", zh: "放松" } }
];

const slang = [];
let slangIdCount = 1;
for (const lang of languages) {
  for (const item of slangSeed) {
    slang.push({
      id: `slang-${lang.code}-${slangIdCount++}`,
      languageCode: lang.code,
      expression: item.word,
      formalityLevel: item.formality,
      meaning: item.meaning,
      context: item.context,
      targetEquivalent: item.equivalents[lang.code] || item.word,
      exampleSentence: `Hey! ${item.word}, nice to see you.`,
      usageTip: `Use primarily in informal settings with peers in ${lang.name}.`
    });
  }
}

// 17. CULTURAL NOTES (NEW COLLECTION)
const culturalNotesSeed = [
  { country: "United Kingdom", lang: "en", festival: "Bonfire Night & Boxing Day", greeting: "Firm handshake with polite eye contact.", dining: "Keep elbows off table; hold fork in left hand.", speech: "Use polite indirect phrasing (e.g. 'Would you mind...?')." },
  { country: "Spain", lang: "es", festival: "La Tomatina & San Fermín", greeting: "Two kisses on cheeks ('dos besos') starting with right.", dining: "Lunch is main meal at 2:00 PM; dinner around 9:30 PM.", speech: "Distinguish between 'Tú' (informal) and 'Usted' (formal)." },
  { country: "France", lang: "fr", festival: "Bastille Day & Fête de la Musique", greeting: "La bise (cheek kisses) depending on region.", dining: "Keep both hands visible above table; bread placed on tablecloth.", speech: "Always start interactions with 'Bonjour Madame/Monsieur'." },
  { country: "Germany", lang: "de", festival: "Oktoberfest & Unity Day", greeting: "Direct firm handshake with direct eye contact.", dining: "Prost! Make eye contact when clinking glasses.", speech: "Strict distinction between 'Du' (informal) and 'Sie' (formal)." },
  { country: "India (Hindi)", lang: "hi", festival: "Diwali & Holi", greeting: "Namaste with palms joined together at chest level.", dining: "Eat with right hand; elders served first.", speech: "Use 'Aap' for respect instead of informal 'Tum'." },
  { country: "India (Telugu)", lang: "te", festival: "Sankranti & Ugadi", greeting: "Namaskaram with traditional respectful posture.", dining: "Traditional meals served on fresh banana leaves.", speech: "Use honorific suffixes ('garu') when addressing elders." },
  { country: "India (Kannada)", lang: "kn", festival: "Rajyotsava & Ugadi", greeting: "Namaskara with warmth and politeness.", dining: "Traditional feast ('Oota') served on banana leaf.", speech: "Attach respect markers ('re') when speaking politely." },
  { country: "Japan", lang: "ja", festival: "Hanami & Tanabata", greeting: "Bowing (Eirei) with depth proportional to respect.", dining: "Say 'Itadakimasu' before meals; never stick chopsticks vertically.", speech: "Keigo (polite, respectful, and humble registers)." },
  { country: "South Korea", lang: "ko", festival: "Chuseok & Seollal", greeting: "Bow while offering a two-handed handshake.", dining: "Elders pick up chopsticks first before younger people eat.", speech: "Honorific verb endings (Jondetmal vs Banmal)." },
  { country: "China", lang: "zh", festival: "Spring Festival (Chinese New Year)", greeting: "Slight bow or handshake with slight head nod.", dining: "Leave a tiny bit of food on plate to signify host's generosity.", speech: "Use formal address ('Nín') to convey high respect." }
];

const culturalNotes = culturalNotesSeed.map((note, index) => ({
  id: `culture-${index + 1}`,
  country: note.country,
  languageCode: note.lang,
  festivals: note.festival,
  greetingEtiquette: note.greeting,
  diningEtiquette: note.dining,
  formalVsInformalRules: note.speech,
  culturalTaboos: "Respect local customs, religious symbols, and personal space.",
  bodyLanguageGestures: "Pay attention to hand gestures and eye contact norms."
}));

// 18. PRONUNCIATION AUDIO (NEW COLLECTION WITH VOICE TYPES & SPEEDS)
const pronunciationAudio = [];
let audioIdCount = 1;
const voiceTypes = ["Male", "Female"];
const nativeAccents = ["Standard Native", "Regional Northern", "Regional Southern"];
const speakingSpeeds = ["Slow (0.75x)", "Normal (1.0x)", "Fast (1.25x)"];

for (const vocab of fullVocabulary.slice(0, 300)) {
  for (const voice of voiceTypes) {
    for (const speed of speakingSpeeds) {
      pronunciationAudio.push({
        id: `audio-${audioIdCount++}`,
        vocabularyId: vocab.id,
        languageCode: vocab.languageCode,
        targetWord: vocab.targetWord,
        audioUrl: `https://cdn.speakar.app/audio/${vocab.languageCode}/${voice.toLowerCase()}_${speed.split(" ")[0].toLowerCase()}_${vocab.id}.mp3`,
        voiceType: voice,
        nativeAccent: nativeAccents[audioIdCount % nativeAccents.length],
        speakingSpeed: speed,
        audioQuality: "HD 320kbps",
        durationSeconds: 1.8
      });
    }
  }
}

// 19. LEARNING PATHS (NEW COLLECTION FOR CEFR PROGRESSION)
const cefrLevels = [
  { level: "A1 Beginner", code: "A1", requiredXP: 0, badge: "A1 Explorer Badge", lessonsCount: 15, quizzesUnlocked: 10 },
  { level: "A2 Elementary", code: "A2", requiredXP: 500, badge: "A2 Practitioner Badge", lessonsCount: 20, quizzesUnlocked: 15 },
  { level: "B1 Intermediate", code: "B1", requiredXP: 1500, badge: "B1 Communicator Badge", lessonsCount: 25, quizzesUnlocked: 20 },
  { level: "B2 Upper Intermediate", code: "B2", requiredXP: 3000, badge: "B2 Scholar Badge", lessonsCount: 30, quizzesUnlocked: 25 },
  { level: "C1 Advanced", code: "C1", requiredXP: 6000, badge: "C1 Virtuoso Badge", lessonsCount: 35, quizzesUnlocked: 30 },
  { level: "C2 Expert", code: "C2", requiredXP: 10000, badge: "C2 Grandmaster Badge", lessonsCount: 40, quizzesUnlocked: 35 }
];

const learningPaths = [];
let pathIdCount = 1;

for (const lang of languages) {
  for (const cefr of cefrLevels) {
    const vocabList = fullVocabulary
      .filter((v) => v.languageCode === lang.code && v.cefrLevel === cefr.code)
      .slice(0, 15)
      .map((v) => v.id);

    learningPaths.push({
      id: `path-${lang.code}-${cefr.code.toLowerCase()}`,
      languageCode: lang.code,
      languageName: lang.name,
      cefrLevel: cefr.level,
      cefrCode: cefr.code,
      requiredXP: cefr.requiredXP,
      requiredVocabularyIds: vocabList,
      lessons: Array.from({ length: cefr.lessonsCount }, (_, i) => ({
        lessonId: `lesson-${lang.code}-${cefr.code.toLowerCase()}-${i + 1}`,
        title: `Lesson ${i + 1}: ${lang.name} ${cefr.code} Mastery Part ${i + 1}`,
        xpReward: 30
      })),
      unlockedQuizzes: Array.from({ length: cefr.quizzesUnlocked }, (_, i) => `quiz-${lang.code}-${i + 1}`),
      completionBadge: cefr.badge,
      milestoneCertificateUrl: `https://cdn.speakar.app/certificates/${lang.code}_${cefr.code.toLowerCase()}.pdf`
    });
  }
}

// WRITE ALL 20 JSON FILES
const datasets = {
  "languages.json": languages,
  "categories.json": categories,
  "vocabulary.json": fullVocabulary,
  "flashcards.json": flashcards,
  "pronunciation.json": pronunciationData,
  "grammar.json": grammarLessons,
  "conversations.json": conversations,
  "sentences.json": sentences,
  "quizzes.json": quizzes,
  "speaking.json": speaking,
  "listening.json": listening,
  "reading.json": reading,
  "writing.json": writing,
  "ar_objects.json": arObjects,
  "gamification.json": gamification,
  "idioms.json": idioms,
  "slang.json": slang,
  "cultural_notes.json": culturalNotes,
  "pronunciation_audio.json": pronunciationAudio,
  "learning_paths.json": learningPaths
};

console.log("Generating 20 master JSON datasets for SpeakAR...");
for (const [filename, data] of Object.entries(datasets)) {
  const filePath = path.join(outputDir, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
  const countInfo = Array.isArray(data) ? `${data.length} records` : "object data";
  console.log(`Saved ${filename} (${countInfo}) -> ${filePath}`);
}

console.log("\nAll 20 master JSON datasets generated successfully in backend/content/seed_dataset/");
