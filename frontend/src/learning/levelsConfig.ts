export type Floor = 1 | 2 | 3 | 4 | 5;

export interface LevelConfig {
  level: Floor;
  title: string;
  minXP: number;
  maxXP: number;
}

export const levelsConfig: LevelConfig[] = [
  { level: 1, title: "Basic Survival", minXP: 0, maxXP: 100 },
  { level: 2, title: "Daily Conversation", minXP: 100, maxXP: 250 },
  { level: 3, title: "Situational", minXP: 250, maxXP: 500 },
  { level: 4, title: "Grammar & Sentences", minXP: 500, maxXP: 800 },
  { level: 5, title: "Advanced Communication", minXP: 800, maxXP: 1500 }
];

export const getCurrentLevel = (userXP: number): Floor => {
  if (userXP >= 800) return 5;
  if (userXP >= 500) return 4;
  if (userXP >= 250) return 3;
  if (userXP >= 100) return 2;
  return 1;
};

export const getDashboardLevel = (xp: number): Floor => {
  const computed = Math.floor(xp / 100);
  const capped = Math.max(1, Math.min(5, computed));
  return capped as Floor;
};

export const getNextLevelMinXP = (userXP: number): number | null => {
  const current = getCurrentLevel(userXP);
  const next = levelsConfig.find((item) => item.level === (current + 1));
  return next?.minXP ?? null;
};

export const isLevelUnlocked = (userXP: number, level: Floor): boolean =>
  userXP >= (levelsConfig.find((item) => item.level === level)?.minXP ?? 0);

export const getLevelProgress = (userXP: number) => {
  const level = getCurrentLevel(userXP);
  const current = levelsConfig.find((item) => item.level === level)!;
  const next = levelsConfig.find((item) => item.level === (level + 1));
  if (!next) {
    return {
      currentLevel: level,
      progressPercent: 100,
      xpInCurrentLevel: userXP - current.minXP,
      xpToNextLevel: 0,
      nextLevelXP: null as number | null
    };
  }

  const span = Math.max(next.minXP - current.minXP, 1);
  const xpInCurrentLevel = Math.max(userXP - current.minXP, 0);
  return {
    currentLevel: level,
    progressPercent: Math.min(100, Math.max(0, (xpInCurrentLevel / span) * 100)),
    xpInCurrentLevel,
    xpToNextLevel: Math.max(next.minXP - userXP, 0),
    nextLevelXP: next.minXP
  };
};
