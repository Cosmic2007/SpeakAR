import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AppSettings, DailyChallenge, ChatMessage } from '../types';
import { dailyChallenge, botResponses } from '../data/mockData';
import { apiUrl } from '../lib/api';
import { Language, supportedLanguages } from '../learning/vocabularyData';

interface AppContextType {
  // User state
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: boolean;
  
  // Onboarding
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (value: boolean) => void;
  
  // Settings
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => void;
  preferredLanguage: Language;
  setPreferredLanguage: (language: Language) => void;
  
  // XP and Level
  addXP: (amount: number) => Promise<void>;
  
  // Streak
  incrementStreak: () => void;
  
  // Daily Challenge
  dailyChallenge: DailyChallenge;
  completeChallenge: () => void;
  
  // Chat
  messages: ChatMessage[];
  addMessage: (content: string, sender: 'user' | 'bot') => void;
  clearMessages: () => void;
  
  // Loading
  isLoading: boolean;
}

const defaultSettings: AppSettings = {
  darkMode: false,
  notifications: true,
  language: 'es',
  soundEffects: true,
  hapticFeedback: true
};

const isLanguage = (value: string): value is Language =>
  supportedLanguages.includes(value as Language);

export const normalizePreferredLanguage = (value?: string | null): Language => {
  const normalized = String(value || '').trim().toLowerCase();
  if (isLanguage(normalized)) return normalized;

  const mapFromCodes: Record<string, Language> = {
    kn: 'kannada',
    kannada: 'kannada',
    te: 'telugu',
    telugu: 'telugu',
    ml: 'malayalam',
    malayalam: 'malayalam',
    hi: 'hindi',
    hindi: 'hindi',
    es: 'spanish',
    spanish: 'spanish',
    de: 'german',
    german: 'german',
    fr: 'french',
    french: 'french'
  };

  return mapFromCodes[normalized] || 'spanish';
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(false);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [preferredLanguage, setPreferredLanguageState] = useState<Language>('spanish');
  const [currentChallenge, setCurrentChallenge] = useState<DailyChallenge>(dailyChallenge);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: '¡Hola! Welcome to SpeakAR. I\'m your AI conversation partner. Let\'s practice together!',
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUserData = async () => {
      setIsLoading(true);
      // Check localStorage for onboarding
      const onboarding = localStorage.getItem('hasCompletedOnboarding');
      if (onboarding) {
        setHasCompletedOnboarding(JSON.parse(onboarding));
      }
      
      // Check localStorage for settings
      const savedSettings = localStorage.getItem('appSettings');
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }

      const savedPreferredLanguage = localStorage.getItem('preferredLanguage');
      if (savedPreferredLanguage) {
        setPreferredLanguageState(normalizePreferredLanguage(savedPreferredLanguage));
      }
      
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      if (token) {
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          setUserState(parsedUser);
          if (parsedUser?.learningLanguage) {
            const normalized = normalizePreferredLanguage(parsedUser.learningLanguage);
            setPreferredLanguageState(normalized);
            localStorage.setItem('preferredLanguage', normalized);
          }
        }

        try {
          const response = await fetch(apiUrl('/api/auth/profile'), {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });

          if (!response.ok) {
            throw new Error('Failed to load profile');
          }

          const data = await response.json();
          setUserState(data.user);
          localStorage.setItem('user', JSON.stringify(data.user));
          if (data.user?.learningLanguage) {
            const normalized = normalizePreferredLanguage(data.user.learningLanguage);
            setPreferredLanguageState(normalized);
            localStorage.setItem('preferredLanguage', normalized);
            setSettings(prev => ({ ...prev, language: data.user.learningLanguage }));
          }
        } catch {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUserState(null);
        }
      } else {
        localStorage.removeItem('user');
        setUserState(null);
      }
      
      setIsLoading(false);
    };
    
    loadUserData();
  }, []);

  // Apply dark mode class
  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  const setUser = (newUser: User | null) => {
    setUserState(newUser);
    if (newUser) {
      localStorage.setItem('user', JSON.stringify(newUser));
      if (newUser.learningLanguage) {
        const normalized = normalizePreferredLanguage(newUser.learningLanguage);
        setPreferredLanguageState(normalized);
        localStorage.setItem('preferredLanguage', normalized);
        setSettings(prev => {
          const updated = { ...prev, language: newUser.learningLanguage };
          localStorage.setItem('appSettings', JSON.stringify(updated));
          return updated;
        });
      }
    } else {
      localStorage.removeItem('user');
    }
  };

  const addXP = async (amount: number) => {
    if (!user) return;

    const newTotalXP = user.totalXP + amount;
    const newLevel = Math.floor(newTotalXP / 100) + 1;
    const newCurrentXP = newTotalXP % 100;
    const updatedUser = {
      ...user,
      level: newLevel,
      currentXP: newCurrentXP,
      xpToNextLevel: 100,
      totalXP: newTotalXP
    };

    setUserState(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(apiUrl('/api/auth/progress/xp'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ amount })
      });

      if (!response.ok) {
        throw new Error('Failed to persist XP');
      }

      const data = await response.json();
      if (data?.user) {
        setUserState(data.user);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
    } catch {
      // Keep optimistic local XP even if backend sync fails temporarily.
    }
  };

  const incrementStreak = () => {
    if (!user) return;
    
    const updatedUser = {
      ...user,
      streak: user.streak + 1
    };
    
    setUserState(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem('appSettings', JSON.stringify(updated));
    if (newSettings.language) {
      const normalized = normalizePreferredLanguage(newSettings.language);
      setPreferredLanguageState(normalized);
      localStorage.setItem('preferredLanguage', normalized);
    }
  };

  const setPreferredLanguage = (language: Language) => {
    const normalized = normalizePreferredLanguage(language);
    setPreferredLanguageState(normalized);
    localStorage.setItem('preferredLanguage', normalized);
  };

  const completeChallenge = () => {
    setCurrentChallenge({ ...currentChallenge, completed: true });
    addXP(currentChallenge.xpReward);
  };

  const addMessage = (content: string, sender: 'user' | 'bot') => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      content,
      sender,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, newMessage]);
    
    // If user sent message, generate bot response after delay
    if (sender === 'user') {
      setTimeout(() => {
        const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
        addMessage(randomResponse, 'bot');
      }, 1000 + Math.random() * 1000);
    }
  };

  const clearMessages = () => {
    setMessages([
      {
        id: '1',
        content: '¡Hola! Welcome to SpeakAR. I\'m your AI conversation partner. Let\'s practice together!',
        sender: 'bot',
        timestamp: new Date()
      }
    ]);
  };

  const value: AppContextType = {
    user,
    setUser,
    isAuthenticated: !!user,
    hasCompletedOnboarding,
    setHasCompletedOnboarding: (value: boolean) => {
      setHasCompletedOnboarding(value);
      localStorage.setItem('hasCompletedOnboarding', JSON.stringify(value));
    },
    settings,
    updateSettings,
    preferredLanguage,
    setPreferredLanguage,
    addXP,
    incrementStreak,
    dailyChallenge: currentChallenge,
    completeChallenge,
    messages,
    addMessage,
    clearMessages,
    isLoading
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
