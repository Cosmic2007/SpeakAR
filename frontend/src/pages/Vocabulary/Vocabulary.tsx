import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { vocabularyWords, vocabularyDecks } from '../../data/mockData';

const Vocabulary: React.FC = () => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const { addXP } = useApp();

  const filteredWords = selectedDifficulty === 'all' 
    ? vocabularyWords 
    : vocabularyWords.filter(word => word.difficulty === selectedDifficulty);

  const currentWord = filteredWords[currentWordIndex];

  const handleNext = () => {
    setIsFlipped(false);
    if (currentWordIndex < filteredWords.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1);
    } else {
      setCurrentWordIndex(0);
    }
    addXP(5);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    if (currentWordIndex > 0) {
      setCurrentWordIndex(currentWordIndex - 1);
    } else {
      setCurrentWordIndex(filteredWords.length - 1);
    }
  };

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'medium': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'hard': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-800 dark:text-white">
          Vocabulary
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Master new words with flashcards
        </p>
      </div>

      {/* Difficulty Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {['all', 'easy', 'medium', 'hard'].map((diff) => (
          <button
            key={diff}
            onClick={() => {
              setSelectedDifficulty(diff);
              setCurrentWordIndex(0);
              setIsFlipped(false);
            }}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              selectedDifficulty === diff
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {diff.charAt(0).toUpperCase() + diff.slice(1)}
          </button>
        ))}
      </div>

      {/* Flashcard */}
      <div className="relative h-80">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentWord?.id}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 cursor-pointer"
            onClick={handleFlip}
          >
            <div className={`w-full h-full relative preserve-3d transition-transform duration-500 ${isFlipped ? 'rotate-y-180' : ''}`}>
              {/* Front */}
              <div className={`absolute inset-0 backface-hidden ${isFlipped ? 'hidden' : ''}`}>
                <div className="card w-full h-full flex flex-col items-center justify-center p-8">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium mb-4 ${getDifficultyColor(currentWord?.difficulty)}`}>
                    {currentWord?.difficulty}
                  </span>
                  <h2 className="text-4xl font-display font-bold text-gray-800 dark:text-white mb-2">
                    {currentWord?.word}
                  </h2>
                  <p className="text-xl text-gray-500 dark:text-gray-400 italic">
                    {currentWord?.pronunciation}
                  </p>
                  <p className="mt-6 text-sm text-gray-400">Tap to flip</p>
                </div>
              </div>

              {/* Back */}
              <div className={`absolute inset-0 backface-hidden rotate-y-180 ${isFlipped ? '' : 'hidden'}`}>
                <div className="card w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20">
                  <h2 className="text-3xl font-display font-bold gradient-text mb-4">
                    {currentWord?.translation}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-300 text-center mb-4">
                    {currentWord?.definition}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 italic">
                    "{currentWord?.example}"
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={handlePrev}
          className="p-4 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="text-gray-500 dark:text-gray-400">
          {currentWordIndex + 1} / {filteredWords.length}
        </div>

        <button
          onClick={handleNext}
          className="p-4 rounded-full bg-primary-500 text-white hover:bg-primary-600 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Decks */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Word Decks</h2>
        <div className="space-y-3">
          {vocabularyDecks.map((deck) => (
            <div key={deck.id} className="card p-4 flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-800 dark:text-white">{deck.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{deck.wordCount} words • {deck.difficulty}</p>
              </div>
              <button className="p-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Vocabulary;
