import { LearningCategory } from "../data/vocabularyData";

export const MAX_LEARNING_LEVEL = 5;

export const LEVEL_XP_REQUIREMENTS: Record<number, number> = {
  1: 0,
  2: 120,
  3: 280,
  4: 480,
  5: 720
};

export const getLevelRequirement = (level: number): number =>
  LEVEL_XP_REQUIREMENTS[Math.min(Math.max(level, 1), MAX_LEARNING_LEVEL)] || 0;

export const getCurrentLearningLevel = (totalXP: number): number => {
  for (let level = MAX_LEARNING_LEVEL; level >= 1; level -= 1) {
    if (totalXP >= getLevelRequirement(level)) return level;
  }
  return 1;
};

export const getNextLearningLevel = (currentLevel: number): number | null => {
  if (currentLevel >= MAX_LEARNING_LEVEL) return null;
  return currentLevel + 1;
};

export const getLevelProgress = (totalXP: number) => {
  const currentLevel = getCurrentLearningLevel(totalXP);
  const nextLevel = getNextLearningLevel(currentLevel);

  if (!nextLevel) {
    return {
      currentLevel,
      nextLevel: null,
      currentLevelMinXP: getLevelRequirement(currentLevel),
      nextLevelMinXP: null,
      currentXPInLevel: totalXP - getLevelRequirement(currentLevel),
      xpNeededForNextLevel: 0,
      progressPercent: 100
    };
  }

  const currentLevelMinXP = getLevelRequirement(currentLevel);
  const nextLevelMinXP = getLevelRequirement(nextLevel);
  const span = Math.max(nextLevelMinXP - currentLevelMinXP, 1);
  const currentXPInLevel = Math.max(totalXP - currentLevelMinXP, 0);
  const progressPercent = Math.min(100, Math.max(0, (currentXPInLevel / span) * 100));

  return {
    currentLevel,
    nextLevel,
    currentLevelMinXP,
    nextLevelMinXP,
    currentXPInLevel,
    xpNeededForNextLevel: Math.max(nextLevelMinXP - totalXP, 0),
    progressPercent
  };
};

export const isLevelUnlocked = (totalXP: number, level: number): boolean =>
  totalXP >= getLevelRequirement(level);

export const getUnlockedCategories = (
  categories: LearningCategory[],
  totalXP: number
): string[] => {
  const currentLevel = getCurrentLearningLevel(totalXP);
  return categories
    .filter((category) => category.words.some((word) => word.level <= currentLevel))
    .map((category) => category.category);
};
