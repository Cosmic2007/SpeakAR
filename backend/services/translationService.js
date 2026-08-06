/**
 * SpeakAR Translation Service
 * Normalizes language codes & generates natural fallback translations for detected objects
 */

const languageCodeMap = {
  en: "english",
  english: "english",
  es: "spanish",
  spanish: "spanish",
  fr: "french",
  french: "french",
  de: "german",
  german: "german",
  it: "italian",
  italian: "italian",
  pt: "portuguese",
  portuguese: "portuguese",
  hi: "hindi",
  hindi: "hindi",
  te: "telugu",
  telugu: "telugu",
  kn: "kannada",
  kannada: "kannada",
  ja: "japanese",
  japanese: "japanese",
  ko: "korean",
  korean: "korean",
  zh: "chinese",
  chinese: "chinese"
};

const normalizeLanguageKey = (langInput) => {
  const clean = String(langInput || "spanish").trim().toLowerCase();
  return languageCodeMap[clean] || "spanish";
};

const fallbackTranslations = {
  bottle: {
    english: "Bottle",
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
  chair: {
    english: "Chair",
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
  table: {
    english: "Table",
    spanish: "Mesa",
    french: "Table",
    german: "Tisch",
    italian: "Tavolo",
    portuguese: "Mesa",
    hindi: "मेज़",
    telugu: "బల్ల",
    kannada: "ಮೇಜು",
    japanese: "テーブル",
    korean: "탁자",
    chinese: "桌子"
  },
  laptop: {
    english: "Laptop",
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
  cell phone: {
    english: "Phone",
    spanish: "Teléfono",
    french: "Téléphone",
    german: "Telefon",
    italian: "Telefono",
    portuguese: "Telefone",
    hindi: "फ़ोन",
    telugu: "ఫోన్",
    kannada: "ಫೋನ್",
    japanese: "携帯電話",
    korean: "전화기",
    chinese: "电话"
  },
  book: {
    english: "Book",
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
  cup: {
    english: "Cup",
    spanish: "Taza",
    french: "Tasse",
    german: "Tasse",
    italian: "Tazza",
    portuguese: "Xícara",
    hindi: "कप",
    telugu: "కప్పు",
    kannada: "ಕಪ್",
    japanese: "カップ",
    korean: "컵",
    chinese: "杯子"
  }
};

const getObjectTranslation = (objectName, targetLang) => {
  const langKey = normalizeLanguageKey(targetLang);
  const cleanName = String(objectName || "").trim().toLowerCase();
  
  if (fallbackTranslations[cleanName]) {
    return fallbackTranslations[cleanName][langKey] || objectName;
  }
  
  return `${objectName} (${langKey})`;
};

module.exports = {
  normalizeLanguageKey,
  getObjectTranslation
};
