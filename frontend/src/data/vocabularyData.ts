export type Language =
  | "telugu"
  | "malayalam"
  | "hindi"
  | "spanish"
  | "german"
  | "french";

export interface Word {
  word: string;
  category: string;
  level: 1 | 2 | 3 | 4 | 5;
  translations: Record<Language, string>;
  example: string;
  xp: number;
}

export interface Category {
  category: string;
  words: Word[];
}

export interface LearningStep {
  id: string;
  focusWord: string;
  explanation: string;
  practice: string;
}

export interface LearningLesson {
  id: string;
  title: string;
  objective: string;
  steps: LearningStep[];
}

export interface LearningCategory {
  category: string;
  intro: string;
  words: Word[];
  lessons: LearningLesson[];
}

interface RawWord {
  word: string;
  translations: Record<Language, string>;
  example: string;
  xp: number;
}

interface RawLearningCategory {
  category: string;
  intro: string;
  words: RawWord[];
  lessons: LearningLesson[];
}

export const supportedLanguages: Language[] = [
  "telugu",
  "malayalam",
  "hindi",
  "spanish",
  "german",
  "french"
];

export const languageLabels: Record<Language, string> = {
  telugu: "Telugu",
  malayalam: "Malayalam",
  hindi: "Hindi",
  spanish: "Spanish",
  german: "German",
  french: "French"
};

export const speechLanguageCodes: Record<Language, string> = {
  telugu: "te-IN",
  malayalam: "ml-IN",
  hindi: "hi-IN",
  spanish: "es-ES",
  german: "de-DE",
  french: "fr-FR"
};

const rawLearningPathData: RawLearningCategory[] = [
  {
    category: "Restaurant",
    intro:
      "Learn words you need when ordering food, asking politely, and finishing a meal conversation.",
    words: [
      {
        word: "Water",
        translations: {
          telugu: "నీరు",
          malayalam: "വെള്ളം",
          hindi: "पानी",
          spanish: "Agua",
          german: "Wasser",
          french: "Eau"
        },
        example: "Please bring me some water.",
        xp: 10
      },
      {
        word: "Menu",
        translations: {
          telugu: "మెను",
          malayalam: "മെനു",
          hindi: "मेनू",
          spanish: "Menú",
          german: "Speisekarte",
          french: "Menu"
        },
        example: "Can I see the menu?",
        xp: 12
      },
      {
        word: "Bill",
        translations: {
          telugu: "బిల్లు",
          malayalam: "ബിൽ",
          hindi: "बिल",
          spanish: "Cuenta",
          german: "Rechnung",
          french: "Addition"
        },
        example: "Could you bring the bill, please?",
        xp: 12
      },
      {
        word: "Table",
        translations: {
          telugu: "టేబుల్",
          malayalam: "മേശ",
          hindi: "मेज़",
          spanish: "Mesa",
          german: "Tisch",
          french: "Table"
        },
        example: "We need a table for two.",
        xp: 10
      },
      {
        word: "Order",
        translations: {
          telugu: "ఆర్డర్",
          malayalam: "ഓർഡർ",
          hindi: "ऑर्डर",
          spanish: "Pedido",
          german: "Bestellung",
          french: "Commande"
        },
        example: "I am ready to order.",
        xp: 12
      }
    ],
    lessons: [
      {
        id: "restaurant-lesson-1",
        title: "Basic Requests",
        objective: "Ask for simple things politely in a restaurant.",
        steps: [
          {
            id: "restaurant-step-1",
            focusWord: "Water",
            explanation: "Use this word first when you need a drink before ordering.",
            practice: "Say: 'Water, please.' in your selected language."
          },
          {
            id: "restaurant-step-2",
            focusWord: "Menu",
            explanation: "Use this to ask what food options are available.",
            practice: "Say: 'Can I see the menu?'"
          },
          {
            id: "restaurant-step-3",
            focusWord: "Table",
            explanation: "Use this when entering a restaurant and asking for seating.",
            practice: "Say: 'Table for two, please.'"
          }
        ]
      },
      {
        id: "restaurant-lesson-2",
        title: "Ordering Flow",
        objective: "Place an order and end the interaction.",
        steps: [
          {
            id: "restaurant-step-4",
            focusWord: "Order",
            explanation: "This word helps you start the meal request confidently.",
            practice: "Say: 'I want to order now.'"
          },
          {
            id: "restaurant-step-5",
            focusWord: "Bill",
            explanation: "Use this at the end to request payment politely.",
            practice: "Say: 'Please bring the bill.'"
          }
        ]
      }
    ]
  },
  {
    category: "Market",
    intro:
      "Learn buying language for price negotiation, selecting items, and checkout actions.",
    words: [
      {
        word: "Price",
        translations: {
          telugu: "ధర",
          malayalam: "വില",
          hindi: "कीमत",
          spanish: "Precio",
          german: "Preis",
          french: "Prix"
        },
        example: "What is the price of this item?",
        xp: 10
      },
      {
        word: "Vegetables",
        translations: {
          telugu: "కూరగాయలు",
          malayalam: "പച്ചക്കറികൾ",
          hindi: "सब्जियां",
          spanish: "Verduras",
          german: "Gemüse",
          french: "Légumes"
        },
        example: "I need fresh vegetables from the market.",
        xp: 15
      },
      {
        word: "Bag",
        translations: {
          telugu: "బ్యాగ్",
          malayalam: "ബാഗ്",
          hindi: "बैग",
          spanish: "Bolsa",
          german: "Tasche",
          french: "Sac"
        },
        example: "Please give me a bag.",
        xp: 10
      },
      {
        word: "Money",
        translations: {
          telugu: "డబ్బు",
          malayalam: "പണം",
          hindi: "पैसा",
          spanish: "Dinero",
          german: "Geld",
          french: "Argent"
        },
        example: "I need to bring enough money.",
        xp: 12
      },
      {
        word: "Fresh",
        translations: {
          telugu: "తాజా",
          malayalam: "പുതിയത്",
          hindi: "ताज़ा",
          spanish: "Fresco",
          german: "Frisch",
          french: "Frais"
        },
        example: "These vegetables are fresh.",
        xp: 12
      }
    ],
    lessons: [
      {
        id: "market-lesson-1",
        title: "Asking and Checking",
        objective: "Ask price and quality confidently.",
        steps: [
          {
            id: "market-step-1",
            focusWord: "Price",
            explanation: "Use this to start any market interaction.",
            practice: "Say: 'What is the price?'"
          },
          {
            id: "market-step-2",
            focusWord: "Fresh",
            explanation: "Use this to check quality before buying.",
            practice: "Say: 'Are these fresh?'"
          },
          {
            id: "market-step-3",
            focusWord: "Vegetables",
            explanation: "Use this as a common shopping category word.",
            practice: "Say: 'I need vegetables.'"
          }
        ]
      },
      {
        id: "market-lesson-2",
        title: "Pay and Carry",
        objective: "Finish the purchase conversation smoothly.",
        steps: [
          {
            id: "market-step-4",
            focusWord: "Money",
            explanation: "Use this when discussing payment.",
            practice: "Say: 'I have money.'"
          },
          {
            id: "market-step-5",
            focusWord: "Bag",
            explanation: "Ask for this after finalizing items.",
            practice: "Say: 'Please give me a bag.'"
          }
        ]
      }
    ]
  },
  {
    category: "School",
    intro:
      "Build classroom communication from introducing materials to handling assignments.",
    words: [
      {
        word: "Teacher",
        translations: {
          telugu: "ఉపాధ్యాయుడు",
          malayalam: "അധ്യാപകൻ",
          hindi: "शिक्षक",
          spanish: "Profesor",
          german: "Lehrer",
          french: "Professeur"
        },
        example: "The teacher explained the lesson.",
        xp: 12
      },
      {
        word: "Book",
        translations: {
          telugu: "పుస్తకం",
          malayalam: "പുസ്തകം",
          hindi: "किताब",
          spanish: "Libro",
          german: "Buch",
          french: "Livre"
        },
        example: "I forgot my book at home.",
        xp: 10
      },
      {
        word: "Homework",
        translations: {
          telugu: "హోంవర్క్",
          malayalam: "ഗൃഹപാഠം",
          hindi: "गृहकार्य",
          spanish: "Tarea",
          german: "Hausaufgabe",
          french: "Devoirs"
        },
        example: "I completed my homework.",
        xp: 14
      },
      {
        word: "Classroom",
        translations: {
          telugu: "తరగతి గది",
          malayalam: "ക്ലാസ് മുറി",
          hindi: "कक्षा",
          spanish: "Aula",
          german: "Klassenzimmer",
          french: "Salle de classe"
        },
        example: "The classroom is on the first floor.",
        xp: 12
      },
      {
        word: "Exam",
        translations: {
          telugu: "పరీక్ష",
          malayalam: "പരീക്ഷ",
          hindi: "परीक्षा",
          spanish: "Examen",
          german: "Prüfung",
          french: "Examen"
        },
        example: "We have an exam tomorrow.",
        xp: 14
      }
    ],
    lessons: [
      {
        id: "school-lesson-1",
        title: "Classroom Basics",
        objective: "Speak basic school words in daily class context.",
        steps: [
          {
            id: "school-step-1",
            focusWord: "Teacher",
            explanation: "Use this when addressing or referring to your instructor.",
            practice: "Say: 'The teacher is here.'"
          },
          {
            id: "school-step-2",
            focusWord: "Classroom",
            explanation: "Use this to describe where learning happens.",
            practice: "Say: 'This is my classroom.'"
          },
          {
            id: "school-step-3",
            focusWord: "Book",
            explanation: "A core classroom noun for study conversations.",
            practice: "Say: 'Open your book.'"
          }
        ]
      },
      {
        id: "school-lesson-2",
        title: "Assignments and Tests",
        objective: "Talk about study tasks and evaluation.",
        steps: [
          {
            id: "school-step-4",
            focusWord: "Homework",
            explanation: "Use this when discussing work done at home.",
            practice: "Say: 'I finished my homework.'"
          },
          {
            id: "school-step-5",
            focusWord: "Exam",
            explanation: "Use this word while discussing test schedules.",
            practice: "Say: 'The exam is next week.'"
          }
        ]
      }
    ]
  }
];

const addWordLevelAndCategory = (category: string, words: RawWord[]): Word[] =>
  words.map((word, index) => ({
    ...word,
    category,
    level: Math.min(5, index + 1) as 1 | 2 | 3 | 4 | 5
  }));

export const learningPathData: LearningCategory[] = rawLearningPathData.map((category) => ({
  ...category,
  words: addWordLevelAndCategory(category.category, category.words)
}));

export const vocabularyData: Category[] = learningPathData.map((category) => ({
  category: category.category,
  words: category.words
}));

export const pronunciationGuideData: Record<string, Record<Language, string>> = {
  Water: {
    telugu: "neeru (nee-roo)",
    malayalam: "vellam (vel-lum)",
    hindi: "paani (paa-nee)",
    spanish: "agua (aa-gwa)",
    german: "wasser (vah-ser)",
    french: "eau (oh)"
  },
  Menu: {
    telugu: "menu (meh-noo)",
    malayalam: "menu (meh-noo)",
    hindi: "menu (meh-noo)",
    spanish: "menu (meh-noo)",
    german: "speisekarte (shpai-zeh-kar-teh)",
    french: "menu (meh-nyoo)"
  },
  Bill: {
    telugu: "billu (bil-loo)",
    malayalam: "bil (bil)",
    hindi: "bill (bil)",
    spanish: "cuenta (kwen-tah)",
    german: "rechnung (raikh-noong)",
    french: "addition (ah-dee-syon)"
  },
  Table: {
    telugu: "table (tay-bul)",
    malayalam: "mesha (may-sha)",
    hindi: "mez (mayz)",
    spanish: "mesa (meh-sah)",
    german: "tisch (tish)",
    french: "table (tah-bluh)"
  },
  Order: {
    telugu: "order (or-der)",
    malayalam: "order (or-der)",
    hindi: "order (or-der)",
    spanish: "pedido (peh-dee-doh)",
    german: "bestellung (beh-shtel-loong)",
    french: "commande (ko-mon-d)"
  },
  Price: {
    telugu: "dhara (dha-raa)",
    malayalam: "vila (vi-la)",
    hindi: "keemat (kee-mat)",
    spanish: "precio (preh-syo)",
    german: "preis (prais)",
    french: "prix (pree)"
  },
  Vegetables: {
    telugu: "kooragayalu (koo-ra-ga-yaa-loo)",
    malayalam: "pachakkarikal (pa-cha-ka-ri-kal)",
    hindi: "sabziyan (sub-zee-yaan)",
    spanish: "verduras (ver-doo-ras)",
    german: "gemuese (geh-myoo-zeh)",
    french: "legumes (lay-goom)"
  },
  Bag: {
    telugu: "bag (bag)",
    malayalam: "bag (bag)",
    hindi: "bag (bag)",
    spanish: "bolsa (bol-sah)",
    german: "tasche (ta-shuh)",
    french: "sac (sak)"
  },
  Money: {
    telugu: "dabbu (dab-boo)",
    malayalam: "panam (pa-num)",
    hindi: "paisa (pai-saa)",
    spanish: "dinero (dee-neh-ro)",
    german: "geld (gelt)",
    french: "argent (ar-zhon)"
  },
  Fresh: {
    telugu: "taaja (taa-ja)",
    malayalam: "puthiyath (pu-thi-yath)",
    hindi: "taaza (taa-zaa)",
    spanish: "fresco (fres-koh)",
    german: "frisch (frish)",
    french: "frais (fray)"
  },
  Teacher: {
    telugu: "upadhyayudu (u-paa-dhyaa-yu-du)",
    malayalam: "adhyapakan (adh-yaa-pa-kan)",
    hindi: "shikshak (shik-shak)",
    spanish: "profesor (pro-feh-sor)",
    german: "lehrer (lay-rer)",
    french: "professeur (pro-feh-sur)"
  },
  Book: {
    telugu: "pustakam (pus-ta-kam)",
    malayalam: "pustakam (pus-ta-kam)",
    hindi: "kitaab (ki-taab)",
    spanish: "libro (lee-bro)",
    german: "buch (bookh)",
    french: "livre (leevr)"
  },
  Homework: {
    telugu: "homework (hoam-vark)",
    malayalam: "grihapatham (gri-ha-pa-tham)",
    hindi: "grihkaarya (grih-kaar-ya)",
    spanish: "tarea (taa-reh-ah)",
    german: "hausaufgabe (house-auf-gaa-buh)",
    french: "devoirs (duh-vwar)"
  },
  Classroom: {
    telugu: "taragati gadi (ta-ra-ga-ti ga-di)",
    malayalam: "class muri (klas moo-ree)",
    hindi: "kaksha (kak-shaa)",
    spanish: "aula (ow-la)",
    german: "klassenzimmer (kla-sen-tsi-mer)",
    french: "salle de classe (sal duh klas)"
  },
  Exam: {
    telugu: "pareeksha (pa-reek-sha)",
    malayalam: "pareeksha (pa-reek-sha)",
    hindi: "pareeksha (pa-reek-sha)",
    spanish: "examen (ek-sah-men)",
    german: "pruefung (proo-foong)",
    french: "examen (eg-za-men)"
  }
};

export const getPronunciationGuide = (englishWord: string, language: Language): string =>
  pronunciationGuideData[englishWord]?.[language] || "Use the Pronounce button for audio guidance.";
