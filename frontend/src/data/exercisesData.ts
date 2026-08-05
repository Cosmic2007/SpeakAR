import { Language, Word, learningPathData, supportedLanguages } from "./vocabularyData";

export interface ExerciseQuestion {
  id: string;
  category: string;
  lessonId: string;
  stepId: string;
  level: 1 | 2 | 3 | 4 | 5;
  difficulty: "easy" | "medium" | "hard";
  question: string;
  englishWord: string;
  options: Record<Language, string[]>;
  answers: Record<Language, string>;
  xp: number;
}

const buildOptionsForLanguage = (
  focusWord: Word,
  categoryWords: Word[],
  allWords: Word[],
  language: Language
): string[] => {
  const correct = focusWord.translations[language];
  const sameCategoryDistractors = categoryWords
    .filter((word) => word.word !== focusWord.word && word.level <= focusWord.level)
    .map((word) => word.translations[language])
    .filter((value) => value !== correct);

  const crossCategoryDistractors = allWords
    .filter(
      (word) =>
        word.category !== focusWord.category &&
        word.word !== focusWord.word &&
        word.level <= focusWord.level
    )
    .map((word) => word.translations[language])
    .filter((value) => value !== correct);

  const pool =
    focusWord.level <= 2
      ? sameCategoryDistractors
      : [...sameCategoryDistractors.slice(0, 2), ...crossCategoryDistractors];

  const distractors = [...new Set(pool)].slice(0, 3);

  while (distractors.length < 3) {
    distractors.push(correct);
  }

  return [correct, ...distractors.slice(0, 3)];
};

const buildQuestionOptions = (
  focusWord: Word,
  categoryWords: Word[],
  allWords: Word[]
): Record<Language, string[]> => {
  const entries = supportedLanguages.map((language) => [
    language,
    buildOptionsForLanguage(focusWord, categoryWords, allWords, language)
  ]);

  return Object.fromEntries(entries) as Record<Language, string[]>;
};

const buildQuestionAnswers = (focusWord: Word): Record<Language, string> => {
  const entries = supportedLanguages.map((language) => [language, focusWord.translations[language]]);
  return Object.fromEntries(entries) as Record<Language, string>;
};

const levelDifficulty = (level: number): "easy" | "medium" | "hard" => {
  if (level <= 2) return "easy";
  if (level <= 4) return "medium";
  return "hard";
};

const allWords = learningPathData.flatMap((category) => category.words);

export const exercisesData: ExerciseQuestion[] = learningPathData.flatMap((category) =>
  category.lessons.flatMap((lesson) =>
    lesson.steps.map((step) => {
      const focusWord = category.words.find((word) => word.word === step.focusWord) || category.words[0];
      return {
        id: `${lesson.id}-${step.id}`,
        category: category.category,
        lessonId: lesson.id,
        stepId: step.id,
        level: focusWord.level,
        difficulty: levelDifficulty(focusWord.level),
        question: `Translate to your selected language: ${focusWord.word}`,
        englishWord: focusWord.word,
        options: buildQuestionOptions(focusWord, category.words, allWords),
        answers: buildQuestionAnswers(focusWord),
        xp: focusWord.xp
      };
    })
  )
);
