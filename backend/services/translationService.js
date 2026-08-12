/**
 * SpeakAR Translation Service
 * Normalizes language codes & generates natural translations for AR detected objects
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
  ml: "malayalam",
  malayalam: "malayalam",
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
  bottle: { english: "Bottle", spanish: "Botella", french: "Bouteille", german: "Flasche", italian: "Bottiglia", portuguese: "Garrafa", hindi: "बोतल", telugu: "సీసా", kannada: "ಬಾಟಲಿ", malayalam: "കുപ്പി", japanese: "ボトル", korean: "병", chinese: "瓶子" },
  chair: { english: "Chair", spanish: "Silla", french: "Chaise", german: "Stuhl", italian: "Sedia", portuguese: "Cadeira", hindi: "कुर्सी", telugu: "కుర్చీ", kannada: "ಕುರ್ಚಿ", malayalam: "കസേര", japanese: "椅子", korean: "의자", chinese: "椅子" },
  table: { english: "Table", spanish: "Mesa", french: "Table", german: "Tisch", italian: "Tavolo", portuguese: "Mesa", hindi: "मेज़", telugu: "బల్ల", kannada: "ಮೇಜು", malayalam: "മേശ", japanese: "テーブル", korean: "탁자", chinese: "桌子" },
  "dining table": { english: "Dining Table", spanish: "Mesa de comedor", french: "Table à manger", german: "Esstisch", italian: "Tavolo da pranzo", portuguese: "Mesa de jantar", hindi: "खाने की मेज़", telugu: "భోజన బల్ల", kannada: "ಊಟದ ಮೇಜು", malayalam: "ഭക്ഷണ മേശ", japanese: "ダイニングテーブル", korean: "식탁", chinese: "餐桌" },
  laptop: { english: "Laptop", spanish: "Portátil", french: "Ordinateur portable", german: "Laptop", italian: "Computer portatile", portuguese: "Notebook", hindi: "लैपटॉप", telugu: "ల్యాప్‌టాప్", kannada: "ಲ್ಯಾಪ್‌ಟಾಪ್", malayalam: "ലാപ്‌ടോപ്പ്", japanese: "ノートパソコン", korean: "노트북", chinese: "笔记本电脑" },
  phone: { english: "Phone", spanish: "Teléfono", french: "Téléphone", german: "Telefon", italian: "Telefono", portuguese: "Telefone", hindi: "फ़ोन", telugu: "ఫోన్", kannada: "ಫೋನ್", malayalam: "ഫോൺ", japanese: "携帯電話", korean: "전화기", chinese: "电话" },
  "cell phone": { english: "Phone", spanish: "Teléfono", french: "Téléphone", german: "Telefon", italian: "Telefono", portuguese: "Telefone", hindi: "फ़ोन", telugu: "ఫోన్", kannada: "ಫೋನ್", malayalam: "ഫോൺ", japanese: "携帯電話", korean: "전화기", chinese: "电话" },
  mobile: { english: "Phone", spanish: "Teléfono", french: "Téléphone", german: "Telefon", italian: "Telefono", portuguese: "Telefone", hindi: "फ़ोन", telugu: "ఫోన్", kannada: "ಫೋನ್", malayalam: "ഫോൺ", japanese: "携帯電話", korean: "전화기", chinese: "电话" },
  book: { english: "Book", spanish: "Libro", french: "Livre", german: "Buch", italian: "Libro", portuguese: "Livro", hindi: "किताब", telugu: "పుస్తకం", kannada: "ಪುಸ್ತಕ", malayalam: "പുസ്തകം", japanese: "本", korean: "책", chinese: "书" },
  cup: { english: "Cup", spanish: "Taza", french: "Tasse", german: "Tasse", italian: "Tazza", portuguese: "Xícara", hindi: "कप", telugu: "కప్పు", kannada: "ಕಪ್", malayalam: "കപ്പ്", japanese: "カップ", korean: "컵", chinese: "杯子" },
  keyboard: { english: "Keyboard", spanish: "Teclado", french: "Clavier", german: "Tastatur", italian: "Tastiera", portuguese: "Teclado", hindi: "कीबोर्ड", telugu: "కీబోర్డ్", kannada: "ಕೀಬೋರ್ಡ್", malayalam: "കീബോർഡ്", japanese: "キーボード", korean: "키보드", chinese: "键盘" },
  mouse: { english: "Mouse", spanish: "Ratón", french: "Souris", german: "Maus", italian: "Mouse", portuguese: "Mouse", hindi: "माउस", telugu: "మౌస్", kannada: "ಮೌಸ್", malayalam: "മൗസ്", japanese: "マウス", korean: "마우스", chinese: "鼠标" },
  tv: { english: "Television", spanish: "Televisión", french: "Télévision", german: "Fernseher", italian: "Televisore", portuguese: "Televisão", hindi: "टीवी", telugu: "టీవీ", kannada: "ಟಿವಿ", malayalam: "ടിവി", japanese: "テレビ", korean: "телевизор", chinese: "电视" },
  monitor: { english: "Monitor", spanish: "Pantalla", french: "Écran", german: "Monitor", italian: "Schermo", portuguese: "Monitor", hindi: "मॉनिटर", telugu: "మానిటర్", kannada: "ಮಾನಿಟರ್", malayalam: "മോണിറ്റർ", japanese: "モニター", korean: "모니터", chinese: "显示器" },
  person: { english: "Person", spanish: "Persona", french: "Personne", german: "Person", italian: "Persona", portuguese: "Pessoa", hindi: "व्यक्ति", telugu: "వ్యక్తి", kannada: "ವ್ಯಕ್ತಿ", malayalam: "ആൾ", japanese: "人", korean: "사람", chinese: "人" },
  clock: { english: "Clock", spanish: "Reloj", french: "Horloge", german: "Uhr", italian: "Orologio", portuguese: "Relógio", hindi: "घड़ी", telugu: "గడియారం", kannada: "ಗಡಿಯಾರ", malayalam: "ക്ലോക്ക്", japanese: "時計", korean: "시계", chinese: "钟表" },
  scissors: { english: "Scissors", spanish: "Tijeras", french: "Ciseaux", german: "Schere", italian: "Forbici", portuguese: "Tesoura", hindi: "कैंची", telugu: "కత్తెర", kannada: "ಕತ್ತರಿ", malayalam: "കത്രിക", japanese: "ハサミ", korean: "가위", chinese: "剪刀" },
  backpack: { english: "Backpack", spanish: "Mochila", french: "Sac à dos", german: "Rucksack", italian: "Zaino", portuguese: "Mochila", hindi: "बैकपैक / बस्ता", telugu: "బ్యాక్‌ప్యాక్", kannada: "ಬ್ಯಾಕ್‌ಪ್ಯಾಕ್", malayalam: "ബാഗ്", japanese: "バックパック", korean: "배낭", chinese: "背包" },
  umbrella: { english: "Umbrella", spanish: "Paraguas", french: "Parapluie", german: "Regenschirm", italian: "Ombrello", portuguese: "Guarda-chuva", hindi: "छाता", telugu: "గొడుగు", kannada: "ಕೊಡೆ", malayalam: "കുട", japanese: "傘", korean: "우산", chinese: "雨伞" },
  handbag: { english: "Handbag", spanish: "Bolso", french: "Sac à main", german: "Handtasche", italian: "Borsa", portuguese: "Bolsa", hindi: "पर्स", telugu: "చేతిసంచి", kannada: "ಹ್ಯಾಂಡ್‌ಬ್ಯಾಗ್", malayalam: "കൈസഞ്ചി", japanese: "ハンドバッグ", korean: "핸드백", chinese: "手提包" },
  tie: { english: "Necktie", spanish: "Corbata", french: "Cravate", german: "Krawatte", italian: "Cravatta", portuguese: "Gravata", hindi: "टाई", telugu: "టై", kannada: "ಟೈ", malayalam: "ടൈ", japanese: "ネクタイ", korean: "넥타이", chinese: "领带" },
  suitcase: { english: "Suitcase", spanish: "Maleta", french: "Valise", german: "Koffer", italian: "Valigia", portuguese: "Mala", hindi: "सूटकेस", telugu: "సూట్‌కేస్", kannada: "ಸೂಟ್‌ಕೇಸ್", malayalam: "സ്യൂട്ട്കേസ്", japanese: "スーツケース", korean: "여행가방", chinese: "手提箱" },
  car: { english: "Car", spanish: "Coche", french: "Voiture", german: "Auto", italian: "Auto", portuguese: "Carro", hindi: "गाड़ी", telugu: "కారు", kannada: "ಕಾರು", malayalam: "കാർ", japanese: "車", korean: "自動車", chinese: "汽车" },
  bicycle: { english: "Bicycle", spanish: "Bicicleta", french: "Vélo", german: "Fahrrad", italian: "Bicicletta", portuguese: "Bicicleta", hindi: "साइकिल", telugu: "సైకిల్", kannada: "ಸೈಕಲ್", malayalam: "സൈക്കിൾ", japanese: "自転車", korean: "자전거", chinese: "自行车" },
  couch: { english: "Couch / Sofa", spanish: "Sofá", french: "Canapé", german: "Sofa", italian: "Divano", portuguese: "Sofá", hindi: "सोफा", telugu: "సోఫా", kannada: "ಸೋಫಾ", malayalam: "സോഫ", japanese: "ソファ", korean: "소파", chinese: "沙发" },
  "potted plant": { english: "Potted Plant", spanish: "Planta", french: "Plante en pot", german: "Topfpflanze", italian: "Pianta", portuguese: "Planta", hindi: "पौधा", telugu: "మొక్క", kannada: "ಗಿಡ", malayalam: "ചെടി", japanese: "観葉植物", korean: "화분", chinese: "盆栽" },
  bed: { english: "Bed", spanish: "Cama", french: "Lit", german: "Bett", italian: "Letto", portuguese: "Cama", hindi: "बिस्तर", telugu: "మంచం", kannada: "ಮಂಚ", malayalam: "കട്ടിൽ", japanese: "ベッド", korean: "침대", chinese: "床" },
  dog: { english: "Dog", spanish: "Perro", french: "Chien", german: "Hund", italian: "Cane", portuguese: "Cão", hindi: "कुत्ता", telugu: "కుక్క", kannada: "ನಾಯಿ", malayalam: "പട്ടി", japanese: "犬", korean: "개", chinese: "狗" },
  cat: { english: "Cat", spanish: "Gato", french: "Chat", german: "Katze", italian: "Gatto", portuguese: "Gato", hindi: "बिल्ली", telugu: "పిల్లి", kannada: "ಬೆಕ್ಕು", malayalam: "പൂച്ച", japanese: "猫", korean: "고양이", chinese: "猫" },
  apple: { english: "Apple", spanish: "Manzana", french: "Pomme", german: "Apfel", italian: "Mela", portuguese: "Maçã", hindi: "सेब", telugu: "ఆపిల్", kannada: "ಸೇಬು", malayalam: "ആപ്പിൾ", japanese: "リンゴ", korean: "사과", chinese: "苹果" },
  banana: { english: "Banana", spanish: "Plátano", french: "Banane", german: "Banane", italian: "Banana", portuguese: "Banana", hindi: "केला", telugu: "అరటిపండు", kannada: "ಬಾಳೆಹಣ್ಣು", malayalam: "വാഴപ്പഴം", japanese: "バナナ", korean: "바나나", chinese: "香蕉" },
  bowl: { english: "Bowl", spanish: "Cuenco", french: "Bol", german: "Schüssel", italian: "Ciotola", portuguese: "Tigela", hindi: "कटोरा", telugu: "గిన్నె", kannada: "ಬಟ್ಟಲು", malayalam: "കിണ്ണം", japanese: "ボウル", korean: "그릇", chinese: "碗" },
  spoon: { english: "Spoon", spanish: "Cuchara", french: "Cuillère", german: "Löffel", italian: "Cucchiaio", portuguese: "Colher", hindi: "चम्मच", telugu: "స్పూన్", kannada: "ಚಮಚ", malayalam: "സ്പൂൺ", japanese: "スプーン", korean: "숟가락", chinese: "勺子" },
  fork: { english: "Fork", spanish: "Tenedor", french: "Fourchette", german: "Gabel", italian: "Forchetta", portuguese: "Garfo", hindi: "कांटा", telugu: "ఫోర్క్", kannada: "ಫೋರ್ಕ್", malayalam: "ഫോർക്ക്", japanese: "フォーク", korean: "포크", chinese: "叉子" },
  knife: { english: "Knife", spanish: "Cuchillo", french: "Couteau", german: "Messer", italian: "Coltello", portuguese: "Faca", hindi: "चाकू", telugu: "కత్తి", kannada: "ಚಾಕು", malayalam: "കത്തി", japanese: "ナイフ", korean: "칼", chinese: "刀" }
};

const getObjectTranslation = (objectName, targetLang) => {
  const langKey = normalizeLanguageKey(targetLang);
  const cleanName = String(objectName || "").trim().toLowerCase();

  if (fallbackTranslations[cleanName]) {
    return fallbackTranslations[cleanName][langKey] || fallbackTranslations[cleanName]["english"] || objectName;
  }

  return objectName.charAt(0).toUpperCase() + objectName.slice(1);
};

const buildLocalizedExample = (translatedWord, targetLang) => {
  const langKey = normalizeLanguageKey(targetLang);
  const word = String(translatedWord || "").trim();

  const templates = {
    french: `C'est un/une ${word.toLowerCase()}.`,
    spanish: `Esto es un/una ${word.toLowerCase()}.`,
    german: `Das ist ein/eine ${word.toLowerCase()}.`,
    italian: `Questo è un/una ${word.toLowerCase()}.`,
    portuguese: `Este é um/uma ${word.toLowerCase()}.`,
    hindi: `यह एक ${word} है।`,
    telugu: `ఇది ఒక ${word}.`,
    kannada: `ಇದು ಒಂದು ${word}.`,
    malayalam: `ഇത് ഒരു ${word} ആണ്.`,
    japanese: `これは${word}です。`,
    korean: `이것은 ${word}입니다.`,
    chinese: `这是一个${word}。`,
    english: `This is a ${word.toLowerCase()}.`
  };

  return templates[langKey] || `This is ${word}.`;
};

module.exports = {
  normalizeLanguageKey,
  getObjectTranslation,
  buildLocalizedExample
};
