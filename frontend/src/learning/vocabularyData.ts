export type Language =
  | "kannada"
  | "telugu"
  | "malayalam"
  | "hindi"
  | "spanish"
  | "german"
  | "french";

export interface Word {
  id: string;
  word: string;
  level: number;
  category: string;
  translations: Record<Language, string>;
  example: string;
  difficulty: "easy" | "medium" | "hard";
  xp: number;
}

const languages: Language[] = ["kannada", "telugu", "malayalam", "hindi", "spanish", "german", "french"];

const fillTranslations = (word: string, partial: Partial<Record<Language, string>>): Record<Language, string> =>
  languages.reduce((acc, language) => {
    acc[language] = partial[language] || word;
    return acc;
  }, {} as Record<Language, string>);

const w = (
  id: string,
  word: string,
  level: number,
  category: string,
  example: string,
  difficulty: "easy" | "medium" | "hard",
  xp: number,
  translations: Partial<Record<Language, string>>
): Word => ({
  id,
  word,
  level,
  category,
  example,
  difficulty,
  xp,
  translations: fillTranslations(word, translations)
});

export const supportedLanguages: Language[] = [...languages];

export const languageLabels: Record<Language, string> = {
  kannada: "Kannada",
  telugu: "Telugu",
  malayalam: "Malayalam",
  hindi: "Hindi",
  spanish: "Spanish",
  german: "German",
  french: "French"
};

export const speechLanguageCodes: Record<Language, string> = {
  kannada: "kn-IN",
  telugu: "te-IN",
  malayalam: "ml-IN",
  hindi: "hi-IN",
  spanish: "es-ES",
  german: "de-DE",
  french: "fr-FR"
};

export const vocabularyWords: Word[] = [
  // Level 1 - Basic Survival
  w("l1-1", "Hello", 1, "Greetings", "Hello, how are you?", "easy", 10, { kannada: "ನಮಸ್ಕಾರ", telugu: "నమస్కారం", malayalam: "നമസ്കാരം", hindi: "नमस्ते", spanish: "Hola", german: "Hallo", french: "Bonjour" }),
  w("l1-2", "Thank you", 1, "Greetings", "Thank you for your help.", "easy", 10, { kannada: "ಧನ್ಯವಾದಗಳು", telugu: "ధన్యవాదాలు", malayalam: "നന്ദി", hindi: "धन्यवाद", spanish: "Gracias", german: "Danke", french: "Merci" }),
  w("l1-3", "Please", 1, "Greetings", "Please help me.", "easy", 10, { kannada: "ದಯವಿಟ್ಟು", telugu: "దయచేసి", malayalam: "ദയവായി", hindi: "कृपया", spanish: "Por favor", german: "Bitte", french: "S'il vous plaît" }),
  w("l1-4", "Yes", 1, "Essentials", "Yes, I understand.", "easy", 8, { kannada: "ಹೌದು", telugu: "అవును", malayalam: "അതെ", hindi: "हाँ", spanish: "Sí", german: "Ja", french: "Oui" }),
  w("l1-5", "No", 1, "Essentials", "No, not now.", "easy", 8, { kannada: "ಇಲ್ಲ", telugu: "కాదు", malayalam: "ഇല്ല", hindi: "नहीं", spanish: "No", german: "Nein", french: "Non" }),
  w("l1-6", "Water", 1, "Essentials", "I need water.", "easy", 10, { kannada: "ನೀರು", telugu: "నీరు", malayalam: "വെള്ളം", hindi: "पानी", spanish: "Agua", german: "Wasser", french: "Eau" }),
  w("l1-7", "Food", 1, "Essentials", "The food is good.", "easy", 10, { kannada: "ಆಹಾರ", telugu: "ఆహారం", malayalam: "ഭക്ഷണം", hindi: "खाना", spanish: "Comida", german: "Essen", french: "Nourriture" }),
  w("l1-8", "Help", 1, "Essentials", "Can you help me?", "easy", 12, { kannada: "ಸಹಾಯ", telugu: "సహాయం", malayalam: "സഹായം", hindi: "मदद", spanish: "Ayuda", german: "Hilfe", french: "Aide" }),
  w("l1-9", "Sorry", 1, "Greetings", "Sorry, I am late.", "easy", 10, { kannada: "ಕ್ಷಮಿಸಿ", telugu: "క్షమించండి", malayalam: "ക്ഷമിക്കണം", hindi: "माफ़ कीजिए", spanish: "Perdón", german: "Entschuldigung", french: "Pardon" }),
  w("l1-10", "Friend", 1, "People", "My friend is here.", "easy", 12, { kannada: "ಸ್ನೇಹಿತ", telugu: "స్నేహితుడు", malayalam: "സുഹൃത്ത്", hindi: "दोस्त", spanish: "Amigo", german: "Freund", french: "Ami" }),

  // Level 2 - Daily Conversation
  w("l2-1", "Family", 2, "People", "My family is in town.", "easy", 15, { telugu: "కుటుంబం", malayalam: "കുടുംബം", hindi: "परिवार", spanish: "Familia", german: "Familie", french: "Famille" }),
  w("l2-2", "Mother", 2, "People", "My mother is a teacher.", "easy", 15, { telugu: "అమ్మ", malayalam: "അമ്മ", hindi: "माँ", spanish: "Madre", german: "Mutter", french: "Mère" }),
  w("l2-3", "Father", 2, "People", "My father is at home.", "easy", 15, { telugu: "నాన్న", malayalam: "അച്ഛൻ", hindi: "पिता", spanish: "Padre", german: "Vater", french: "Père" }),
  w("l2-4", "Morning", 2, "Time", "Good morning everyone.", "easy", 15, { telugu: "ఉదయం", malayalam: "രാവിലെ", hindi: "सुबह", spanish: "Mañana", german: "Morgen", french: "Matin" }),
  w("l2-5", "Night", 2, "Time", "Good night and sleep well.", "easy", 15, { telugu: "రాత్రి", malayalam: "രാത്രി", hindi: "रात", spanish: "Noche", german: "Nacht", french: "Nuit" }),
  w("l2-6", "Work", 2, "Daily Life", "I go to work at nine.", "medium", 18, { telugu: "పని", malayalam: "ജോലി", hindi: "काम", spanish: "Trabajo", german: "Arbeit", french: "Travail" }),
  w("l2-7", "Home", 2, "Daily Life", "I am going home.", "easy", 15, { telugu: "ఇల్లు", malayalam: "വീട്", hindi: "घर", spanish: "Casa", german: "Haus", french: "Maison" }),
  w("l2-8", "School", 2, "Daily Life", "The school is nearby.", "medium", 18, { telugu: "పాఠశాల", malayalam: "സ്കൂൾ", hindi: "स्कूल", spanish: "Escuela", german: "Schule", french: "École" }),
  w("l2-9", "Market", 2, "Daily Life", "We are at the market.", "medium", 18, { telugu: "మార్కెట్", malayalam: "മാർക്കറ്റ്", hindi: "बाज़ार", spanish: "Mercado", german: "Markt", french: "Marché" }),
  w("l2-10", "Today", 2, "Time", "Today is a good day.", "easy", 15, { telugu: "ఈరోజు", malayalam: "ഇന്ന്", hindi: "आज", spanish: "Hoy", german: "Heute", french: "Aujourd'hui" }),

  // Level 3 - Situational
  w("l3-1", "Price", 3, "Market", "What is the price?", "medium", 20, { telugu: "ధర", malayalam: "വില", hindi: "कीमत", spanish: "Precio", german: "Preis", french: "Prix" }),
  w("l3-2", "Discount", 3, "Market", "Can you give a discount?", "medium", 20, { telugu: "డిస్కౌంట్", malayalam: "കിഴിവ്", hindi: "छूट", spanish: "Descuento", german: "Rabatt", french: "Remise" }),
  w("l3-3", "Ticket", 3, "Travel", "I need a train ticket.", "medium", 20, { telugu: "టికెట్", malayalam: "ടിക്കറ്റ്", hindi: "टिकट", spanish: "Billete", german: "Fahrkarte", french: "Billet" }),
  w("l3-4", "Station", 3, "Travel", "Where is the station?", "medium", 20, { telugu: "స్టేషన్", malayalam: "സ്റ്റേഷൻ", hindi: "स्टेशन", spanish: "Estación", german: "Bahnhof", french: "Gare" }),
  w("l3-5", "Restaurant", 3, "Restaurant", "This restaurant is famous.", "medium", 20, { telugu: "రెస్టారెంట్", malayalam: "റസ്റ്റോറന്റ്", hindi: "रेस्तरां", spanish: "Restaurante", german: "Restaurant", french: "Restaurant" }),
  w("l3-6", "Menu", 3, "Restaurant", "Please bring the menu.", "medium", 20, { telugu: "మెను", malayalam: "മെനു", hindi: "मेन्यू", spanish: "Menú", german: "Speisekarte", french: "Menu" }),
  w("l3-7", "Bill", 3, "Restaurant", "Can I get the bill?", "medium", 20, { telugu: "బిల్లు", malayalam: "ബിൽ", hindi: "बिल", spanish: "Cuenta", german: "Rechnung", french: "Addition" }),
  w("l3-8", "Direction", 3, "Travel", "Can you give directions?", "medium", 22, { telugu: "దారి", malayalam: "ദിശ", hindi: "दिशा", spanish: "Dirección", german: "Richtung", french: "Direction" }),
  w("l3-9", "Taxi", 3, "Travel", "I need a taxi now.", "medium", 20, { telugu: "టాక్సీ", malayalam: "ടാക്സി", hindi: "टैक्सी", spanish: "Taxi", german: "Taxi", french: "Taxi" }),
  w("l3-10", "Luggage", 3, "Travel", "My luggage is heavy.", "medium", 22, { telugu: "సామాను", malayalam: "സാധനങ്ങൾ", hindi: "सामान", spanish: "Equipaje", german: "Gepäck", french: "Bagage" }),

  // Level 4 - Grammar & Sentences
  w("l4-1", "Because", 4, "Connectors", "I stayed because it rained.", "hard", 24, { telugu: "ఎందుకంటే", malayalam: "കാരണം", hindi: "क्योंकि", spanish: "Porque", german: "Weil", french: "Parce que" }),
  w("l4-2", "Although", 4, "Connectors", "Although tired, I worked.", "hard", 24, { telugu: "అయినప్పటికీ", malayalam: "എങ്കിലും", hindi: "हालाँकि", spanish: "Aunque", german: "Obwohl", french: "Bien que" }),
  w("l4-3", "Before", 4, "Grammar", "Finish this before lunch.", "hard", 24, { telugu: "ముందు", malayalam: "മുമ്പ്", hindi: "पहले", spanish: "Antes", german: "Vor", french: "Avant" }),
  w("l4-4", "After", 4, "Grammar", "Call me after class.", "hard", 24, { telugu: "తర్వాత", malayalam: "ശേഷം", hindi: "बाद", spanish: "Después", german: "Nach", french: "Après" }),
  w("l4-5", "Usually", 4, "Grammar", "I usually walk home.", "hard", 24, { telugu: "సాధారణంగా", malayalam: "സാധാരണയായി", hindi: "आमतौर पर", spanish: "Usualmente", german: "Normalerweise", french: "Habituellement" }),
  w("l4-6", "Already", 4, "Grammar", "I already finished.", "hard", 24, { telugu: "ఇప్పటికే", malayalam: "ഇതിനകം", hindi: "पहले से", spanish: "Ya", german: "Schon", french: "Déjà" }),
  w("l4-7", "Maybe", 4, "Conversation", "Maybe I can join.", "hard", 24, { telugu: "బహుశా", malayalam: "ശരി സാധ്യത", hindi: "शायद", spanish: "Quizás", german: "Vielleicht", french: "Peut-être" }),
  w("l4-8", "Should", 4, "Grammar", "You should practice daily.", "hard", 24, { telugu: "చేయాలి", malayalam: "ചെയ്യണം", hindi: "चाहिए", spanish: "Debería", german: "Sollte", french: "Devrait" }),
  w("l4-9", "Could", 4, "Grammar", "Could you explain again?", "hard", 24, { telugu: "చేయగలరా", malayalam: "ചെയ്യാമോ", hindi: "क्या आप", spanish: "Podría", german: "Könnte", french: "Pourrait" }),
  w("l4-10", "Sentence", 4, "Grammar", "Write one sentence.", "hard", 24, { telugu: "వాక్యం", malayalam: "വാക്യം", hindi: "वाक्य", spanish: "Oración", german: "Satz", french: "Phrase" }),

  // Level 5 - Advanced Communication
  w("l5-1", "Opinion", 5, "Discussion", "In my opinion, this is better.", "hard", 28, { telugu: "అభిప్రాయం", malayalam: "അഭിപ്രായം", hindi: "राय", spanish: "Opinión", german: "Meinung", french: "Opinion" }),
  w("l5-2", "Evidence", 5, "Discussion", "Show evidence for your claim.", "hard", 28, { telugu: "సాక్ష్యం", malayalam: "തെളിവ്", hindi: "सबूत", spanish: "Evidencia", german: "Beweis", french: "Preuve" }),
  w("l5-3", "Strategy", 5, "Professional", "We need a clear strategy.", "hard", 28, { telugu: "వ్యూహం", malayalam: "തന്ത്രം", hindi: "रणनीति", spanish: "Estrategia", german: "Strategie", french: "Stratégie" }),
  w("l5-4", "Agreement", 5, "Professional", "We signed the agreement.", "hard", 28, { telugu: "ఒప్పందం", malayalam: "കരാർ", hindi: "समझौता", spanish: "Acuerdo", german: "Vereinbarung", french: "Accord" }),
  w("l5-5", "Challenge", 5, "Discussion", "This is a difficult challenge.", "hard", 28, { telugu: "సవాలు", malayalam: "വെല്ലുവിളി", hindi: "चुनौती", spanish: "Desafío", german: "Herausforderung", french: "Défi" }),
  w("l5-6", "Improve", 5, "Professional", "We must improve quality.", "hard", 28, { telugu: "మెరుగుపరచు", malayalam: "മെച്ചപ്പെടുത്തുക", hindi: "सुधारना", spanish: "Mejorar", german: "Verbessern", french: "Améliorer" }),
  w("l5-7", "Communicate", 5, "Discussion", "Please communicate clearly.", "hard", 30, { telugu: "సంప్రదించు", malayalam: "സംസാരിക്കുക", hindi: "संचार करना", spanish: "Comunicar", german: "Kommunizieren", french: "Communiquer" }),
  w("l5-8", "Perspective", 5, "Discussion", "I respect your perspective.", "hard", 30, { telugu: "దృక్కోణం", malayalam: "കാഴ്ചപ്പാട്", hindi: "दृष्टिकोण", spanish: "Perspectiva", german: "Perspektive", french: "Perspective" }),
  w("l5-9", "Negotiate", 5, "Professional", "We need to negotiate terms.", "hard", 30, { telugu: "చర్చించు", malayalam: "നടപടി ചർച്ച", hindi: "मोलभाव करना", spanish: "Negociar", german: "Verhandeln", french: "Négocier" }),
  w("l5-10", "Conclusion", 5, "Discussion", "Let us reach a conclusion.", "hard", 30, { telugu: "నిష్కర్ష", malayalam: "തീരുമാനം", hindi: "निष्कर्ष", spanish: "Conclusión", german: "Schlussfolgerung", french: "Conclusion" })
];

export const getWordsByLevel = (level: number): Word[] =>
  vocabularyWords.filter((word) => word.level === level);

export const getCategoriesByLevel = (level: number): string[] =>
  [...new Set(getWordsByLevel(level).map((word) => word.category))];

export const getUnlockedCategories = (userXP: number, getCurrentLevelFn: (xp: number) => number): string[] => {
  const level = getCurrentLevelFn(userXP);
  return [...new Set(vocabularyWords.filter((word) => word.level <= level).map((word) => word.category))];
};

export const getPronunciationGuide = (word: Word, language: Language): string => {
  const target = word.translations[language];
  return `${target} (${languageLabels[language]} sound guide)`;
};
