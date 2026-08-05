import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { speakInLanguage } from "../../lib/speech";
import { Exercise, getExercisesForLanguageAndLevel } from "../../learning/exercisesData";
import { getCurrentLevel } from "../../learning/levelsConfig";
import { Language, getPronunciationGuide, languageLabels, vocabularyWords } from "../../learning/vocabularyData";

type NativeGuideLanguage = Language | "english";

const resolveNativeGuideLanguage = (raw: string): NativeGuideLanguage => {
  const code = String(raw || "").trim().toLowerCase();
  const map: Record<string, NativeGuideLanguage> = {
    en: "english",
    english: "english",
    kn: "kannada",
    kannada: "kannada",
    te: "telugu",
    telugu: "telugu",
    ml: "malayalam",
    malayalam: "malayalam",
    hi: "hindi",
    hindi: "hindi",
    es: "spanish",
    spanish: "spanish",
    de: "german",
    german: "german",
    fr: "french",
    french: "french"
  };
  return map[code] || "english";
};

const shuffle = <T,>(items: T[]): T[] => {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
};

const confettiPieces = Array.from({ length: 20 }, (_, idx) => ({
  id: idx,
  left: 6 + (idx * 4.5) % 88,
  delay: (idx % 6) * 0.12,
  duration: 1.8 + (idx % 5) * 0.2,
  color: ["#6366F1", "#8B5CF6", "#22D3EE", "#10B981", "#F59E0B"][idx % 5]
}));

const Practice: React.FC = () => {
  const { user, preferredLanguage, addXP } = useApp();
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");
  const [typedAnswer, setTypedAnswer] = useState("");
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [speechNotice, setSpeechNotice] = useState("");

  const userXP = user?.totalXP || 0;
  const nativeGuideLanguage = resolveNativeGuideLanguage(user?.nativeLanguage || "");
  const currentLevel = getCurrentLevel(userXP);
  const exercises = useMemo(
    () => getExercisesForLanguageAndLevel(preferredLanguage, currentLevel),
    [preferredLanguage, currentLevel]
  );
  const exercise: Exercise | undefined = exercises[index];
  const options = useMemo(() => shuffle(exercise?.options || []), [exercise?.id]);
  const progress = exercises.length ? Math.round(((index + 1) / exercises.length) * 100) : 0;
  const nativeGuide = useMemo(() => {
    if (!exercise) return "";
    const word = vocabularyWords.find((item) => item.word === exercise.englishWord);
    if (!word) return exercise.englishWord;
    return nativeGuideLanguage === "english"
      ? getPronunciationGuide(word, preferredLanguage)
      : word.translations[nativeGuideLanguage];
  }, [exercise, nativeGuideLanguage, preferredLanguage]);

  useEffect(() => {
    if (index >= exercises.length) {
      setIndex(0);
    }
  }, [exercises.length, index]);

  const pronounce = async () => {
    if (!exercise) return;
    const result = await speakInLanguage(exercise.correctAnswer, preferredLanguage);
    if (!result.ok) {
      setSpeechNotice(result.message);
      setTimeout(() => setSpeechNotice(""), 2500);
      return;
    }
    setSpeechNotice(
      result.provider === "backend"
        ? `Using backend pronunciation API (${result.voiceLang})`
        : `Using browser voice: ${result.voiceLang}`
    );
    setTimeout(() => setSpeechNotice(""), 1500);
  };

  const submit = async () => {
    if (!exercise || locked) return;
    const answer = exercise.type === "fill" ? typedAnswer.trim() : selectedOption;
    if (!answer) return;

    const isCorrect = answer.toLowerCase() === exercise.correctAnswer.toLowerCase();
    setLocked(true);
    setFeedback(isCorrect ? "correct" : "wrong");

    if (isCorrect) {
      setScore((prev) => prev + 1);
      await addXP(exercise.xp);
    }

    setTimeout(() => {
      setLocked(false);
      setFeedback(null);
      setSelectedOption("");
      setTypedAnswer("");
      const last = index >= exercises.length - 1;
      if (last) setDone(true);
      else setIndex((prev) => prev + 1);
    }, 900);
  };

  const restart = () => {
    setIndex(0);
    setSelectedOption("");
    setTypedAnswer("");
    setLocked(false);
    setFeedback(null);
    setScore(0);
    setDone(false);
  };

  if (exercises.length === 0) {
    return (
      <div className="card rounded-3xl p-8 text-center">
        <p className="text-lg font-semibold text-gray-900 dark:text-white">No exercises unlocked yet for your level.</p>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Earn more XP on vocabulary to unlock practice sets.</p>
      </div>
    );
  }

  if (done) {
    const accuracy = Math.round((score / Math.max(1, exercises.length)) * 100);
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="card relative mx-auto max-w-2xl overflow-hidden rounded-[30px] border border-indigo-200/60 p-8 text-center dark:border-indigo-900/40"
      >
        <div className="pointer-events-none absolute inset-0">
          {confettiPieces.map((piece) => (
            <motion.span
              key={piece.id}
              className="absolute top-0 h-2.5 w-1.5 rounded-full"
              style={{ left: `${piece.left}%`, backgroundColor: piece.color }}
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: [0, 230], opacity: [0, 1, 0], rotate: [0, 180, 360] }}
              transition={{ duration: piece.duration, delay: piece.delay, repeat: Infinity, repeatDelay: 0.2, ease: "easeOut" }}
            />
          ))}
        </div>
        <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white">Session Complete</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">Score: {score} / {exercises.length} ({accuracy}%)</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">Level {currentLevel} • {languageLabels[preferredLanguage]}</p>

        <div className="mx-auto mt-5 grid max-w-md grid-cols-2 gap-3">
          <div className="rounded-2xl bg-indigo-50 p-3 dark:bg-indigo-900/25">
            <p className="text-xs uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-300">Accuracy</p>
            <p className="mt-1 text-2xl font-bold text-indigo-700 dark:text-indigo-200">{accuracy}%</p>
          </div>
          <div className="rounded-2xl bg-cyan-50 p-3 dark:bg-cyan-900/25">
            <p className="text-xs uppercase tracking-[0.16em] text-cyan-600 dark:text-cyan-300">Earned XP</p>
            <p className="mt-1 text-2xl font-bold text-cyan-700 dark:text-cyan-200">+{score * (exercises[0]?.xp || 0)}</p>
          </div>
        </div>

        <button onClick={restart} className="btn-primary mt-6 w-full max-w-sm">
          Try Again
        </button>
      </motion.div>
    );
  }

  if (!exercise) return <div className="card rounded-3xl p-6">No exercise available.</div>;

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-2">
      <section>
        <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white">Exercises Arena</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Level {currentLevel} • {languageLabels[preferredLanguage]}
        </p>
      </section>

      {speechNotice && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200">
          {speechNotice}
        </div>
      )}

      <div className="card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Question {index + 1} / {exercises.length}</span>
          <span className="rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-3 py-1 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25">
            +{exercise.xp} XP
          </span>
        </div>

        <div className="mb-4 h-2.5 rounded-full bg-gray-200 dark:bg-gray-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.32, ease: "easeInOut" }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500"
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={exercise.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="space-y-4"
          >
            <motion.div animate={feedback === "wrong" ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }} transition={{ duration: 0.35 }}>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{exercise.question}</h2>
              <p className="mt-2 text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Type: {exercise.type}</p>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">Pronunciation guide: {nativeGuide}</p>
            </motion.div>

            {(exercise.type === "mcq" || exercise.type === "listen") && (
              <>
                {exercise.type === "listen" && (
                  <button
                    type="button"
                    onClick={pronounce}
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-300 bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-700 transition hover:scale-[1.01] dark:border-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-300"
                  >
                    <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.95)]" />
                    Play Audio
                  </button>
                )}
                <div className="grid gap-2 sm:grid-cols-2">
                  {options.map((option, idx) => {
                    const selected = selectedOption === option;
                    const correct = feedback && option.toLowerCase() === exercise.correctAnswer.toLowerCase();
                    const wrong = feedback === "wrong" && selected && !correct;
                    return (
                      <motion.button
                        key={option + idx}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => !locked && setSelectedOption(option)}
                        className={`rounded-2xl border px-3 py-3 text-left text-sm font-medium transition-all duration-200 ${
                          correct
                            ? "border-emerald-500 bg-emerald-50 text-emerald-700 shadow-[0_0_20px_rgba(16,185,129,0.25)] dark:bg-emerald-900/20 dark:text-emerald-300"
                            : wrong
                            ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-300"
                            : selected
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300"
                            : "border-gray-200 bg-white/70 text-gray-700 hover:border-indigo-300 dark:border-gray-700 dark:bg-gray-900/55 dark:text-gray-200"
                        }`}
                      >
                        {option}
                      </motion.button>
                    );
                  })}
                </div>
              </>
            )}

            {exercise.type === "fill" && (
              <input
                value={typedAnswer}
                onChange={(event) => setTypedAnswer(event.target.value)}
                placeholder="Type your answer"
                className="input"
              />
            )}

            <div className="flex items-center justify-between pt-1">
              <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">Score: {score}</p>
              <button
                onClick={submit}
                disabled={locked || (exercise.type === "fill" ? !typedAnswer.trim() : !selectedOption)}
                className={`rounded-2xl px-5 py-2.5 text-sm font-semibold text-white transition ${
                  feedback === "correct"
                    ? "bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.35)]"
                    : "bg-gradient-to-r from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/30 hover:scale-[1.01]"
                } disabled:cursor-not-allowed disabled:opacity-60`}
              >
                {locked ? (feedback === "correct" ? "Correct" : "Incorrect") : "Submit"}
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Practice;
