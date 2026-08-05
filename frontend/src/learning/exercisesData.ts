import { Language, Word, getWordsByLevel, vocabularyWords } from "./vocabularyData";

export interface Exercise {
  id: string;
  level: number;
  type: "mcq" | "fill" | "listen";
  englishWord: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  xp: number;
}

const distractors = (pool: Word[], answer: string, language: Language, limit = 3): string[] =>
  pool
    .map((word) => word.translations[language])
    .filter((option) => option !== answer)
    .slice(0, limit);

const createExerciseForWord = (word: Word, language: Language): Exercise => {
  const answer = word.translations[language];
  const sameLevelPool = getWordsByLevel(word.level);

  if (word.level <= 2) {
    return {
      id: `ex-mcq-${word.id}-${language}`,
      level: word.level,
      type: "mcq",
      englishWord: word.word,
      question: `Translate: ${word.word}`,
      options: [answer, ...distractors(sameLevelPool, answer, language)],
      correctAnswer: answer,
      xp: word.xp
    };
  }

  if (word.level === 3) {
    return {
      id: `ex-fill-${word.id}-${language}`,
      level: word.level,
      type: "fill",
      englishWord: word.word,
      question: `Type translation for: ${word.word}`,
      correctAnswer: answer,
      xp: word.xp + 2
    };
  }

  return {
    id: `ex-listen-${word.id}-${language}`,
    level: word.level,
    type: "listen",
    englishWord: word.word,
    question: `Listen and select the word for: ${word.word}`,
    options: [answer, ...distractors(sameLevelPool, answer, language)],
    correctAnswer: answer,
    xp: word.xp + 4
  };
};

export const getExercisesForLanguageAndLevel = (language: Language, level: number): Exercise[] =>
  vocabularyWords
    .filter((word) => word.level <= level)
    .map((word) => createExerciseForWord(word, language));
