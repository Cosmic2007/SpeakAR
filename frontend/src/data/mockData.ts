import { User, Achievement, VocabularyWord, FlashcardDeck, LeaderboardEntry, OnboardingSlide, DailyChallenge, ARWord } from '../types';

export const onboardingSlides: OnboardingSlide[] = [
  {
    id: 1,
    title: 'Learn with AR',
    description: 'Point your camera at real-world objects and instantly see translations in augmented reality. Make learning immersive and fun!',
    image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=400&h=400&fit=crop',
    icon: 'camera'
  },
  {
    id: 2,
    title: 'AI-Powered Practice',
    description: 'Get instant feedback on your pronunciation with our advanced AI. Speak naturally and master any language.',
    image: 'https://images.unsplash.com/photo-1589254066213-a0c9dc853511?w=400&h=400&fit=crop',
    icon: 'microphone'
  },
  {
    id: 3,
    title: 'Gamified Learning',
    description: 'Earn XP, maintain streaks, climb leaderboards, and unlock achievements. Make language learning your daily habit!',
    image: 'https://images.unsplash.com/photo-1533227268428-f9ed0900fb3b?w=400&h=400&fit=crop',
    icon: 'trophy'
  }
];

export const mockUser: User = {
  id: '1',
  name: 'Alex Chen',
  email: 'alex@speakar.app',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=faces',
  level: 12,
  totalXP: 4850,
  currentXP: 350,
  xpToNextLevel: 500,
  streak: 15,
  joinedDate: '2024-01-15',
  learningLanguage: 'Spanish',
  nativeLanguage: 'English',
  achievements: [
    {
      id: '1',
      title: 'First Steps',
      description: 'Complete your first lesson',
      icon: 'star',
      xpReward: 50
    },
    {
      id: '2',
      title: 'Week Warrior',
      description: 'Maintain a 7-day streak',
      icon: 'flame',
      xpReward: 100
    },
    {
      id: '3',
      title: 'Vocabulary Master',
      description: 'Learn 100 words',
      icon: 'book',
      xpReward: 200
    }
  ]
};

export const achievements: Achievement[] = [
  { id: '1', title: 'First Steps', description: 'Complete your first lesson', icon: 'star', xpReward: 50 },
  { id: '2', title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: 'flame', xpReward: 100 },
  { id: '3', title: 'Vocabulary Master', description: 'Learn 100 words', icon: 'book', xpReward: 200 },
  { id: '4', title: 'Chatty Cathy', description: 'Have 50 conversations', icon: 'message', xpReward: 150 },
  { id: '5', title: 'AR Explorer', description: 'Use AR mode 25 times', icon: 'camera', xpReward: 175 },
  { id: '6', title: 'Pronunciation Pro', description: 'Score 90%+ 10 times', icon: 'microphone', xpReward: 250 },
  { id: '7', title: 'Month Master', description: 'Maintain a 30-day streak', icon: 'calendar', xpReward: 500 },
  { id: '8', title: 'Polyglot', description: 'Learn 3 different languages', icon: 'globe', xpReward: 1000 }
];

export const vocabularyDecks: FlashcardDeck[] = [
  {
    id: '1',
    title: 'Common Phrases',
    description: 'Essential everyday phrases for conversation',
    wordCount: 25,
    difficulty: 'easy',
    category: 'conversation'
  },
  {
    id: '2',
    title: 'Food & Dining',
    description: 'Vocabulary for restaurants and cooking',
    wordCount: 30,
    difficulty: 'easy',
    category: 'lifestyle'
  },
  {
    id: '3',
    title: 'Business Spanish',
    description: 'Professional vocabulary for the workplace',
    wordCount: 40,
    difficulty: 'medium',
    category: 'business'
  },
  {
    id: '4',
    title: 'Travel Essentials',
    description: 'Key phrases for traveling',
    wordCount: 35,
    difficulty: 'easy',
    category: 'travel'
  },
  {
    id: '5',
    title: 'Advanced Grammar',
    description: 'Complex grammatical structures',
    wordCount: 50,
    difficulty: 'hard',
    category: 'grammar'
  }
];

export const vocabularyWords: VocabularyWord[] = [
  {
    id: '1',
    word: 'Hola',
    translation: 'Hello',
    pronunciation: 'OH-lah',
    definition: 'A greeting used when meeting someone',
    example: '¡Hola! ¿Cómo estás?',
    difficulty: 'easy'
  },
  {
    id: '2',
    word: 'Gracias',
    translation: 'Thank you',
    pronunciation: 'GRAH-see-ahs',
    definition: 'An expression of gratitude',
    example: 'Muchas gracias por tu ayuda.',
    difficulty: 'easy'
  },
  {
    id: '3',
    word: 'Por favor',
    translation: 'Please',
    pronunciation: 'por fah-VOR',
    definition: 'A polite request',
    example: '¿Puedes ayudarme, por favor?',
    difficulty: 'easy'
  },
  {
    id: '4',
    word: 'Buenos días',
    translation: 'Good morning',
    pronunciation: 'BWEH-nohs DEE-ahs',
    definition: 'A greeting used in the morning',
    example: '¡Buenos días! ¿Cómo dormiste?',
    difficulty: 'easy'
  },
  {
    id: '5',
    word: 'Buenas noches',
    translation: 'Good night',
    pronunciation: 'BWEH-nahs NOH-chehs',
    definition: 'A greeting or farewell used at night',
    example: 'Buenas noches, hasta mañana.',
    difficulty: 'easy'
  },
  {
    id: '6',
    word: 'Lo siento',
    translation: 'I\'m sorry',
    pronunciation: 'loh see-EHN-toh',
    definition: 'An expression of apology',
    example: 'Lo siento, llegué tarde.',
    difficulty: 'medium'
  },
  {
    id: '7',
    word: 'Entendido',
    translation: 'Understood',
    pronunciation: 'en-ten-DEE-doh',
    definition: 'Acknowledgment of understanding',
    example: 'Sí, estoy entendido.',
    difficulty: 'medium'
  },
  {
    id: '8',
    word: 'Increíble',
    translation: 'Incredible',
    pronunciation: 'in-kreh-EE-bleh',
    definition: 'Something amazing or wonderful',
    example: '¡Es una historia increíble!',
    difficulty: 'medium'
  }
];

export const leaderboardData: LeaderboardEntry[] = [
  { id: '1', rank: 1, name: 'Maria Garcia', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces', level: 25, xp: 12500, streak: 45 },
  { id: '2', rank: 2, name: 'James Wilson', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces', level: 23, xp: 11200, streak: 38 },
  { id: '3', rank: 3, name: 'Sophie Martin', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=faces', level: 22, xp: 10800, streak: 42 },
  { id: '4', rank: 4, name: 'Alex Chen', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=faces', level: 12, xp: 4850, streak: 15, isCurrentUser: true },
  { id: '5', rank: 5, name: 'Emma Johnson', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=faces', level: 18, xp: 8900, streak: 28 },
  { id: '6', rank: 6, name: 'Lucas Brown', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces', level: 15, xp: 7200, streak: 21 },
  { id: '7', rank: 7, name: 'Olivia Davis', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces', level: 14, xp: 6800, streak: 19 },
  { id: '8', rank: 8, name: 'Noah Miller', avatar: 'https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=100&h=100&fit=crop&crop=faces', level: 13, xp: 5400, streak: 12 },
  { id: '9', rank: 9, name: 'Ava Taylor', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop&crop=faces', level: 11, xp: 4200, streak: 8 },
  { id: '10', rank: 10, name: 'Liam Anderson', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop&crop=faces', level: 10, xp: 3800, streak: 6 }
];

export const dailyChallenge: DailyChallenge = {
  id: '1',
  title: 'Master 10 New Words',
  description: 'Learn 10 new vocabulary words from the Common Phrases deck',
  xpReward: 50,
  type: 'vocabulary',
  completed: false,
  expiresAt: '2024-12-31T23:59:59'
};

export const arWords: ARWord[] = [
  { id: '1', word: 'Casa', translation: 'House', pronunciation: 'KAH-sah', category: 'Buildings' },
  { id: '2', word: 'Árbol', translation: 'Tree', pronunciation: 'AR-bol', category: 'Nature' },
  { id: '3', word: 'Libro', translation: 'Book', pronunciation: 'LEE-bro', category: 'Objects' },
  { id: '4', word: 'Perro', translation: 'Dog', pronunciation: 'PEH-rro', category: 'Animals' },
  { id: '5', word: 'Agua', translation: 'Water', pronunciation: 'AH-gwah', category: 'Nature' },
  { id: '6', word: 'Coche', translation: 'Car', pronunciation: 'KOH-cheh', category: 'Transport' },
  { id: '7', word: 'Comida', translation: 'Food', pronunciation: 'koh-MEE-dah', category: 'Food' },
  { id: '8', word: 'Calle', translation: 'Street', pronunciation: 'KAH-yeh', category: 'Places' }
];

export const botResponses: string[] = [
  "That's interesting! Tell me more about that.",
  "¡Muy bien! You're making great progress.",
  "I understand. Would you like to practice more?",
  "Excellent pronunciation! Keep it up!",
  "Can you try saying that again?",
  "Perfect! You're getting the hang of it.",
  "¡Excelente! That's correct!",
  "Good effort! Let's try another one.",
  "I notice you're improving every day!",
  "Would you like to learn more phrases like this?"
];

export const quickActions = [
  { id: '1', title: 'Vocabulary', icon: 'book', color: 'bg-blue-500', path: '/vocabulary' },
  { id: '2', title: 'Exercises', icon: 'book', color: 'bg-indigo-500', path: '/practice' },
  { id: '3', title: 'AR Mode', icon: 'camera', color: 'bg-purple-500', path: '/ar-mode' },
  { id: '4', title: 'Pronunciation', icon: 'microphone', color: 'bg-green-500', path: '/pronunciation' },
  { id: '5', title: 'Chat Practice', icon: 'message', color: 'bg-orange-500', path: '/chat' }
];

export const languages = [
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', flag: '🇮🇳' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'kn', name: 'Kannada', flag: '🇮🇳' },
  { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
  { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
  { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
  { code: 'ko', name: 'Korean', flag: '🇰🇷' }
];
