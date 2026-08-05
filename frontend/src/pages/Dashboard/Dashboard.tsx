import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { quickActions } from "../../data/mockData";
import { getCurrentLevel, getDashboardLevel, getLevelProgress, isLevelUnlocked, levelsConfig } from "../../learning/levelsConfig";
import { getUnlockedCategories, languageLabels } from "../../learning/vocabularyData";

const Dashboard: React.FC = () => {
  const { user, preferredLanguage, dailyChallenge, completeChallenge } = useApp();
  const [animatedXP, setAnimatedXP] = useState(0);
  const [localStreak, setLocalStreak] = useState(0);

  if (!user) return null;

  useEffect(() => {
    const stored = Number(localStorage.getItem("localLearningStreak") || "0");
    setLocalStreak(Number.isFinite(stored) ? stored : 0);
  }, []);

  useEffect(() => {
    const target = user.totalXP;
    let current = animatedXP;
    let frame = 0;

    const tick = () => {
      const delta = target - current;
      if (Math.abs(delta) < 1) {
        setAnimatedXP(target);
        return;
      }
      current += delta * 0.18;
      setAnimatedXP(Math.round(current));
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [user.totalXP]);

  const learningLevel = getCurrentLevel(user.totalXP);
  const dashboardLevel = getDashboardLevel(user.totalXP);
  const progress = getLevelProgress(user.totalXP);
  const unlockedCategories = useMemo(
    () => getUnlockedCategories(user.totalXP, getCurrentLevel),
    [user.totalXP]
  );

  const onChallenge = () => {
    completeChallenge();
    const next = localStreak + 1;
    setLocalStreak(next);
    localStorage.setItem("localLearningStreak", String(next));
  };

  const levelRing = Math.min(100, Math.max(0, Math.round(progress.progressPercent)));

  return (
    <div className="space-y-5 pb-2">
      <section className="relative overflow-hidden rounded-[30px] border border-indigo-200/60 bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 p-6 text-white shadow-2xl shadow-indigo-500/25 dark:border-indigo-900/40">
        <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
        <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-cyan-300/30 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.25em] text-white/70">Dashboard</p>
            <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Welcome back, {user.name || "Learner"}</h1>
            <p className="mt-2 text-sm text-white/85 sm:text-base">
              Keep momentum today. You are learning {languageLabels[preferredLanguage]} at Level {learningLevel}.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-3 py-2 text-sm">
              <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_16px_rgba(34,211,238,1)]" />
              {dailyChallenge.completed ? "Daily challenge complete" : "Daily challenge ready"}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:w-auto sm:grid-cols-3">
            <div className="rounded-2xl border border-white/25 bg-white/12 p-3 backdrop-blur-md">
              <p className="text-xs text-white/70">Total XP</p>
              <p className="mt-1 text-2xl font-bold">{animatedXP}</p>
            </div>
            <div className="rounded-2xl border border-white/25 bg-white/12 p-3 backdrop-blur-md">
              <p className="text-xs text-white/70">Streak</p>
              <p className="mt-1 text-2xl font-bold">{localStreak}🔥</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/25 bg-white/12 p-3 backdrop-blur-md sm:col-span-1">
              <p className="text-xs text-white/70">Badge Level</p>
              <p className="mt-1 text-2xl font-bold">{dashboardLevel}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="card rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">XP Progress</p>
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">Level {learningLevel} Progress</h2>
            </div>
            <div className="relative h-20 w-20">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" className="fill-none stroke-gray-200 dark:stroke-gray-700" strokeWidth="10" />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="fill-none stroke-cyan-400"
                  strokeWidth="10"
                  strokeLinecap="round"
                  initial={{ strokeDasharray: 264, strokeDashoffset: 264 }}
                  animate={{ strokeDashoffset: 264 - (264 * levelRing) / 100 }}
                  transition={{ duration: 0.38, ease: "easeInOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-gray-900 dark:text-white">{levelRing}%</div>
            </div>
          </div>

          <div className="mt-4 h-3 rounded-full bg-gray-200 dark:bg-gray-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress.progressPercent}%` }}
              transition={{ duration: 0.38, ease: "easeInOut" }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500"
            />
          </div>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {progress.nextLevelXP ? `${progress.nextLevelXP} XP target` : "Max level reached"} • Need {progress.xpToNextLevel} XP
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {unlockedCategories.slice(0, 6).map((category) => (
              <span
                key={category}
                className="rounded-2xl border border-indigo-200/60 bg-indigo-50/80 px-3 py-2 text-center text-xs font-semibold text-indigo-700 dark:border-indigo-800/60 dark:bg-indigo-900/30 dark:text-indigo-200"
              >
                {category}
              </span>
            ))}
          </div>
        </div>

        <div className="card rounded-3xl p-5">
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Daily Challenge</p>
          <h2 className="mt-1 font-display text-xl font-bold text-gray-900 dark:text-white">{dailyChallenge.title}</h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">Earn +{dailyChallenge.xpReward} XP and extend your streak today.</p>
          <button
            onClick={onChallenge}
            className={`mt-4 w-full rounded-2xl px-4 py-3 text-sm font-semibold text-white transition ${
              dailyChallenge.completed
                ? "bg-emerald-500 shadow-lg shadow-emerald-500/30"
                : "bg-gradient-to-r from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/35 hover:scale-[1.01]"
            }`}
          >
            {dailyChallenge.completed ? "Completed" : "Start Challenge"}
          </button>
        </div>
      </section>

      <section className="card rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">Level Floors</h2>
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Locked previews</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {levelsConfig.map((item) => {
            const unlocked = isLevelUnlocked(user.totalXP, item.level);
            return (
              <motion.div
                key={item.level}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className={`rounded-2xl border p-3 ${
                  unlocked
                    ? "border-cyan-200 bg-cyan-50/70 dark:border-cyan-800/50 dark:bg-cyan-900/20"
                    : "border-gray-200 bg-gray-100/80 dark:border-gray-700 dark:bg-gray-900/65"
                }`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Level {item.level}</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      unlocked ? "bg-cyan-500 text-white" : "bg-gray-300 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                    }`}
                  >
                    {unlocked ? "Open" : "Locked"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{item.title}</p>
                <p className="mt-2 text-xs font-semibold text-gray-600 dark:text-gray-300">{item.minXP} - {item.maxXP} XP</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">Quick Actions</h2>
          <p className="text-xs uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">Jump in</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action, idx) => (
            <motion.div
              key={action.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.04 }}
            >
              <Link
                to={action.path}
                className="group flex min-h-28 flex-col justify-between rounded-3xl border border-white/60 bg-white/75 p-4 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/20 dark:border-gray-700/70 dark:bg-gray-900/55"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-sm font-bold text-white">
                  {action.title.charAt(0)}
                </span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{action.title}</p>
                  <p className="text-xs text-gray-500 transition group-hover:text-indigo-500 dark:text-gray-400">Open module</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

