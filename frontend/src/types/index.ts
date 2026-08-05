// User Types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  level: number;
  totalXP: number;
  currentXP: number;
  xpToNextLevel: number;
  streak: number;
  joinedDate: string;
  achievements: Achievement[];
  learningLanguage: string;
  nativeLanguage: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  xpReward: number;
}

// Vocabulary Types
export interface VocabularyWord {
  id: string;
  word: string;
  translation: string;
  pronunciation: string;
  definition: string;
  example: string;
  difficulty: 'easy' | 'medium' | 'hard';
  imageUrl?: string;
  audioUrl?: string;
}

export interface FlashcardDeck {
  id: string;
  title: string;
  description: string;
  wordCount: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

// Chat Types
export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  language?: string;
}

export interface ChatConversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  language: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

// Leaderboard Types
export interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  streak: number;
  isCurrentUser?: boolean;
}

// AR Mode Types
export interface ARWord {
  id: string;
  word: string;
  translation: string;
  pronunciation: string;
  category: string;
}

export interface ARAnalysisLanguageBlock {
  code: string;
  label: string;
  word: string;
  pronunciation: string;
  shortDescription: string;
  example: string;
}

export interface ARAnalysisResult {
  objectName: string;
  category: string;
  confidence: number;
  description: string;
  learningLanguage: ARAnalysisLanguageBlock;
  nativeLanguage: ARAnalysisLanguageBlock;
}

// Pronunciation Types
export interface PronunciationScore {
  accuracy: number;
  fluency: number;
  completeness: number;
  overall: number;
}

// Daily Challenge Types
export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  type: 'vocabulary' | 'pronunciation' | 'chat' | 'ar';
  completed: boolean;
  expiresAt: string;
}

// Settings Types
export interface AppSettings {
  darkMode: boolean;
  notifications: boolean;
  language: string;
  soundEffects: boolean;
  hapticFeedback: boolean;
}

// Onboarding Types
export interface OnboardingSlide {
  id: number;
  title: string;
  description: string;
  image: string;
  icon: string;
}
