import { apiUrl } from './api';

export type LanguageDto = {
  code: string;
  name: string;
  script?: string;
};

export type CourseDto = {
  _id: string;
  title: string;
  fromLanguage: string;
  toLanguage: string;
};

export type LessonDto = {
  _id: string;
  title: string;
  order: number;
};

export type UnitDto = {
  _id: string;
  title: string;
  order: number;
  lessons: LessonDto[];
};

export type ExerciseDto = {
  _id: string;
  type: string;
  prompt: string;
  answer?: string | string[];
  choices?: string[];
  xp?: number;
};

export type LearningWord = {
  id: string;
  word: string;
  translation: string;
  pronunciation: string;
  definition: string;
  example: string;
  difficulty: 'easy' | 'medium' | 'hard';
};

const fallbackLanguageNames: Record<string, string> = {
  en: 'English',
  fr: 'French',
  kn: 'Kannada',
  hi: 'Hindi',
  te: 'Telugu'
};

export const getLanguageName = (code: string, languages: LanguageDto[]) =>
  languages.find((lang) => lang.code === code)?.name || fallbackLanguageNames[code] || code.toUpperCase();

export const fetchLanguages = async (): Promise<LanguageDto[]> => {
  const response = await fetch(apiUrl('/api/languages'));
  if (!response.ok) return [];
  const data = await response.json();
  if (!Array.isArray(data?.languages)) return [];
  return data.languages
    .map((lang: { code?: string; name?: string; script?: string }) => ({
      code: String(lang.code || '').toLowerCase().trim(),
      name: String(lang.name || '').trim(),
      script: String(lang.script || '').trim()
    }))
    .filter((lang: LanguageDto) => lang.code && lang.name);
};

export const fetchCourses = async (): Promise<CourseDto[]> => {
  const response = await fetch(apiUrl('/api/courses'));
  if (!response.ok) return [];
  const data = await response.json();
  if (!Array.isArray(data?.courses)) return [];
  return data.courses;
};

export const pickCourseForUser = (
  courses: CourseDto[],
  nativeLanguage: string,
  learningLanguage: string
): CourseDto | null => {
  const nativeCode = String(nativeLanguage || '').toLowerCase().trim();
  const learningCode = String(learningLanguage || '').toLowerCase().trim();

  return (
    courses.find((course) => course.fromLanguage === nativeCode && course.toLanguage === learningCode) ||
    courses.find((course) => course.toLanguage === learningCode) ||
    null
  );
};

export const fetchUnitsForCourse = async (courseId: string): Promise<UnitDto[]> => {
  const response = await fetch(apiUrl(`/api/courses/${courseId}/units`));
  if (!response.ok) return [];
  const data = await response.json();
  if (!Array.isArray(data?.units)) return [];
  return data.units;
};

const extractEnglishFromPrompt = (prompt: string): string => {
  const quoteMatch = prompt.match(/'([^']+)'/);
  if (quoteMatch?.[1]) return quoteMatch[1];

  const colonParts = prompt.split(':');
  if (colonParts.length > 1) return colonParts[colonParts.length - 1].trim();

  return prompt;
};

export const buildWordsFromExercises = (exercises: ExerciseDto[]): LearningWord[] => {
  const words: LearningWord[] = [];
  const seen = new Set<string>();

  for (const ex of exercises) {
    if (!ex || !ex.prompt) continue;
    if (Array.isArray(ex.answer)) continue;
    const answer = String(ex.answer || '').trim();
    if (!answer || seen.has(answer.toLowerCase())) continue;

    const english = extractEnglishFromPrompt(ex.prompt);
    words.push({
      id: ex._id,
      word: answer,
      translation: english,
      pronunciation: answer,
      definition: `${answer} means "${english}"`,
      example: `${english} -> ${answer}`,
      difficulty: 'easy'
    });
    seen.add(answer.toLowerCase());
  }

  return words;
};

const lessonExercises = async (lessonId: string): Promise<ExerciseDto[]> => {
  const response = await fetch(apiUrl(`/api/lessons/${lessonId}`));
  if (!response.ok) return [];
  const data = await response.json();
  if (!Array.isArray(data?.exercises)) return [];
  return data.exercises;
};

export const fetchExercisesForLesson = lessonExercises;

export const fetchWordsForCourse = async (units: UnitDto[]): Promise<LearningWord[]> => {
  const lessonIds = units.flatMap((unit) => unit.lessons.map((lesson) => lesson._id));
  if (lessonIds.length === 0) return [];
  const results = await Promise.all(lessonIds.map((lessonId) => lessonExercises(lessonId)));
  const exercises = results.flat();
  return buildWordsFromExercises(exercises);
};
