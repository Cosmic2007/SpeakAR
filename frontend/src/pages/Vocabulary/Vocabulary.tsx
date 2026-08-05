import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { speakInLanguage } from "../../lib/speech";
import {
  Language,
  Word,
  getCategoriesByLevel,
  getPronunciationGuide,
  getWordsByLevel,
  languageLabels
} from "../../learning/vocabularyData";
import { Floor, getCurrentLevel, isLevelUnlocked, levelsConfig } from "../../learning/levelsConfig";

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

const difficultyWidth: Record<string, string> = {
  easy: "w-1/3",
  medium: "w-2/3",
  hard: "w-full"
};

const Vocabulary: React.FC = () => {
  const { user, preferredLanguage, addXP } = useApp();
  const [selectedLevel, setSelectedLevel] = useState<Floor>(1);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [learnedWordIds, setLearnedWordIds] = useState<Record<string, boolean>>({});
  const [speechNotice, setSpeechNotice] = useState("");
  const [xpToast, setXpToast] = useState<{ word: string; xp: number } | null>(null);
  const [flippedWordIds, setFlippedWordIds] = useState<Record<string, boolean>>({});

  const userXP = user?.totalXP || 0;
  const nativeGuideLanguage = resolveNativeGuideLanguage(user?.nativeLanguage || "");
  const currentLevel = getCurrentLevel(userXP);
  const levelUnlocked = isLevelUnlocked(userXP, selectedLevel);

  const levelCategories = useMemo(() => getCategoriesByLevel(selectedLevel), [selectedLevel]);
  const wordsAtLevel = useMemo(() => getWordsByLevel(selectedLevel), [selectedLevel]);
  const filteredWords = useMemo(
    () =>
      selectedCategory === "all"
        ? wordsAtLevel
        : wordsAtLevel.filter((word) => word.category === selectedCategory),
    [wordsAtLevel, selectedCategory]
  );

  const speak = async (word: Word) => {
    const result = await speakInLanguage(word.translations[preferredLanguage], preferredLanguage);
    if (!result.ok) {
      setSpeechNotice(result.message);
      setTimeout(() => setSpeechNotice(""), 3000);
      return;
    }
    setSpeechNotice(
      result.provider === "backend"
        ? `Using backend pronunciation API (${result.voiceLang})`
        : `Using browser voice: ${result.voiceLang}`
    );
    setTimeout(() => setSpeechNotice(""), 1600);
  };

  const toggleFlip = (wordId: string) => {
    setFlippedWordIds((prev) => ({ ...prev, [wordId]: !prev[wordId] }));
  };

  const learnWord = async (word: Word) => {
    if (!levelUnlocked || learnedWordIds[word.id]) return;
    setSelectedWord(word);
    setLearnedWordIds((prev) => ({ ...prev, [word.id]: true }));
    await addXP(word.xp);
    setXpToast({ word: word.word, xp: word.xp });
    setTimeout(() => setXpToast(null), 1400);
  };

  const featuredWord = selectedWord || filteredWords[0] || null;

  const wordDetails = useMemo(() => {
    if (!featuredWord) return null;
    const nativeGuide =
      nativeGuideLanguage === "english"
        ? getPronunciationGuide(featuredWord, preferredLanguage)
        : featuredWord.translations[nativeGuideLanguage];
    return {
      translation: featuredWord.translations[preferredLanguage],
      pronunciation: getPronunciationGuide(featuredWord, preferredLanguage),
      nativeGuide,
      contextLine: `Use "${featuredWord.word}" in ${featuredWord.category} conversations at level ${featuredWord.level}.`,
      memoryTip: `Tip: connect "${featuredWord.word}" with this phrase: ${featuredWord.example}`
    };
  }, [featuredWord, preferredLanguage, nativeGuideLanguage]);

  return (
    <div className="space-y-5 pb-2">
      <section className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900 dark:text-white">Vocabulary Studio</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Current level: {currentLevel} • Learning {languageLabels[preferredLanguage]}
          </p>
        </div>
        <p className="rounded-xl bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300">
          Tap card to flip and reveal translation
        </p>
      </section>

      {speechNotice && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/20 dark:text-amber-200">
          {speechNotice}
        </div>
      )}

      <section className="card rounded-3xl p-3 sm:p-4">
        <p className="mb-3 text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Level Filter</p>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          {levelsConfig.map((item) => {
            const unlocked = isLevelUnlocked(userXP, item.level);
            const active = selectedLevel === item.level;
            return (
              <button
                key={item.level}
                onClick={() => setSelectedLevel(item.level)}
                className={`rounded-2xl border p-3 text-left transition-all duration-300 ${
                  active
                    ? "border-indigo-400 bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25"
                    : "border-gray-200 bg-white/60 text-gray-700 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-200"
                }`}
              >
                <p className="text-sm font-bold">Level {item.level}</p>
                <p className={`text-xs ${active ? "text-white/80" : "text-gray-500 dark:text-gray-400"}`}>{item.title}</p>
                {!unlocked && <p className={`mt-1 text-[11px] font-semibold ${active ? "text-white" : "text-rose-500"}`}>Locked</p>}
              </button>
            );
          })}
        </div>
      </section>

      <section className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            selectedCategory === "all"
              ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/30"
              : "bg-white/70 text-gray-700 dark:bg-gray-900/55 dark:text-gray-200"
          }`}
        >
          All Categories
        </button>
        {levelCategories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              selectedCategory === category
                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/30"
                : "bg-white/70 text-gray-700 dark:bg-gray-900/55 dark:text-gray-200"
            }`}
          >
            {category}
          </button>
        ))}
      </section>

      {!levelUnlocked && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-300">
          This floor is locked. Gain more XP to unlock it.
        </div>
      )}

      <AnimatePresence>
        {featuredWord && wordDetails && (
          <motion.section
            key={featuredWord.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="card soft-ring mx-auto w-full max-w-3xl rounded-[32px] p-4 sm:p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Featured Flashcard</p>
                <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white">{featuredWord.category}</h2>
              </div>
              <button
                onClick={() => setSelectedWord(null)}
                className="rounded-full border border-gray-300 px-3 py-1 text-xs font-semibold text-gray-600 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Reset Focus
              </button>
            </div>

            <button
              onClick={() => toggleFlip(featuredWord.id)}
              className="group mx-auto block w-full max-w-xl"
              style={{ perspective: "1200px" }}
            >
              <motion.div
                animate={{ rotateY: flippedWordIds[featuredWord.id] ? 180 : 0, y: -2 }}
                transition={{ duration: 0.36, ease: "easeInOut" }}
                className="relative h-72 w-full rounded-[30px]"
                style={{ transformStyle: "preserve-3d" }}
                whileHover={{ y: -8 }}
              >
                <div
                  className="absolute inset-0 rounded-[30px] border border-indigo-200/70 bg-gradient-to-br from-indigo-500 to-purple-500 p-6 text-white shadow-2xl shadow-indigo-500/30"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <div className="flex items-start justify-between">
                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">+{featuredWord.xp} XP</span>
                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">{featuredWord.difficulty}</span>
                  </div>
                  <div className="mt-7 text-center">
                    <p className="text-xs uppercase tracking-[0.2em] text-white/70">Front</p>
                    <p className="mt-2 font-display text-4xl font-bold">{featuredWord.word}</p>
                    <p className="mt-2 text-sm text-white/80">Tap to flip</p>
                  </div>
                  <div className="mt-8 flex items-center justify-between text-sm text-white/80">
                    <span>Category: {featuredWord.category}</span>
                    <span>Level {featuredWord.level}</span>
                  </div>
                </div>

                <div
                  className="absolute inset-0 rounded-[30px] border border-cyan-200/70 bg-gradient-to-br from-cyan-500 to-indigo-500 p-6 text-white shadow-2xl shadow-cyan-500/30"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                  <div className="flex items-start justify-between">
                    <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">Translation</span>
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        void speak(featuredWord);
                      }}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white shadow-[0_0_16px_rgba(56,189,248,0.7)] transition hover:scale-105"
                      aria-label="Play pronunciation"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 5 6 9H3v6h3l5 4z" />
                        <path d="M15.5 8.5a5.5 5.5 0 0 1 0 7" />
                        <path d="M18 6a8.5 8.5 0 0 1 0 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="mt-6 text-center">
                    <p className="font-display text-4xl font-bold">{wordDetails.translation}</p>
                    <p className="mt-3 text-sm text-white/90">{wordDetails.pronunciation}</p>
                    <p className="mt-2 text-xs text-white/75">Guide: {wordDetails.nativeGuide}</p>
                  </div>
                  <p className="mt-8 rounded-2xl bg-white/15 px-3 py-2 text-sm text-white/90">{featuredWord.example}</p>
                </div>
              </motion.div>
            </button>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl bg-white/70 p-3 dark:bg-gray-900/50">
                <p className="text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Context</p>
                <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{wordDetails.contextLine}</p>
              </div>
              <div className="rounded-2xl bg-white/70 p-3 dark:bg-gray-900/50">
                <p className="text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Memory Tip</p>
                <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{wordDetails.memoryTip}</p>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <section className="relative">
        {!levelUnlocked && (
          <div className="absolute inset-0 z-20 flex items-center justify-center rounded-3xl bg-white/70 text-lg font-semibold text-gray-700 backdrop-blur-sm dark:bg-gray-950/70 dark:text-gray-100">
            Level Locked
          </div>
        )}

        {filteredWords.length === 0 ? (
          <motion.div
            initial={{ opacity: 0.7, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="card rounded-3xl p-10 text-center"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white"
            >
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 6h16" />
                <path d="M4 12h10" />
                <path d="M4 18h16" />
              </svg>
            </motion.div>
            <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white">No words in this filter</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Try another category or level to continue learning.</p>
          </motion.div>
        ) : (
          <motion.div layout className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredWords.map((word) => {
              const learned = Boolean(learnedWordIds[word.id]);
              const flipped = Boolean(flippedWordIds[word.id]);
              return (
                <motion.article
                  key={word.id}
                  layout
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.24 }}
                  className={`rounded-3xl border p-4 backdrop-blur-xl transition-all ${
                    learned
                      ? "border-emerald-300 bg-emerald-50/85 shadow-lg shadow-emerald-500/15 dark:border-emerald-700/60 dark:bg-emerald-900/20"
                      : "border-white/65 bg-white/75 shadow-soft dark:border-gray-700/70 dark:bg-gray-900/55"
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/35 dark:text-indigo-200">{word.category}</span>
                    <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-700 dark:bg-cyan-900/35 dark:text-cyan-200">+{word.xp} XP</span>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedWord(word);
                      toggleFlip(word.id);
                    }}
                    className="relative block h-44 w-full rounded-2xl"
                    style={{ perspective: "1000px" }}
                  >
                    <motion.div
                      animate={{ rotateY: flipped ? 180 : 0 }}
                      transition={{ duration: 0.32, ease: "easeInOut" }}
                      className="relative h-full w-full rounded-2xl"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      <div
                        className="absolute inset-0 flex items-center justify-center rounded-2xl border border-indigo-200/65 bg-gradient-to-br from-indigo-500/95 to-purple-500/95 p-4 text-center text-white"
                        style={{ backfaceVisibility: "hidden" }}
                      >
                        <p className="font-display text-2xl font-bold">{word.word}</p>
                      </div>
                      <div
                        className="absolute inset-0 flex items-center justify-center rounded-2xl border border-cyan-200/70 bg-gradient-to-br from-cyan-500/95 to-indigo-500/95 p-4 text-center text-white"
                        style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                      >
                        <p className="font-display text-2xl font-bold">{word.translations[preferredLanguage]}</p>
                      </div>
                    </motion.div>
                  </button>

                  <div className="mt-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Difficulty</p>
                    <div className="mt-1 h-2 rounded-full bg-gray-200 dark:bg-gray-700">
                      <div className={`h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 ${difficultyWidth[word.difficulty] || "w-1/2"}`} />
                    </div>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{word.difficulty}</p>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => void speak(word)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-300 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-700 transition hover:scale-[1.01] dark:border-cyan-700 dark:bg-cyan-900/20 dark:text-cyan-300"
                    >
                      <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.95)]" />
                      Pronounce
                    </button>
                    <button
                      onClick={() => void learnWord(word)}
                      disabled={learned || !levelUnlocked}
                      className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold text-white transition ${
                        learned
                          ? "bg-emerald-500"
                          : "bg-gradient-to-r from-indigo-500 to-purple-500 hover:scale-[1.01]"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      {learned ? "Learned" : "Learn"}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}
      </section>

      <AnimatePresence>
        {xpToast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.28, ease: "easeInOut" }}
            className="fixed bottom-24 right-5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-500 px-4 py-2 text-sm font-semibold text-white shadow-xl shadow-indigo-500/40"
          >
            +{xpToast.xp} XP for {xpToast.word}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Vocabulary;
