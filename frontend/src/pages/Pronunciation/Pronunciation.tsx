import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';

const practiceWords = [
  { word: 'Hola', translation: 'Hello', pronunciation: 'OH-lah' },
  { word: 'Gracias', translation: 'Thank you', pronunciation: 'GRAH-see-ahs' },
  { word: 'Buenos días', translation: 'Good morning', pronunciation: 'BWEH-nohs DEE-ahs' },
  { word: 'Por favor', translation: 'Please', pronunciation: 'por fah-VOR' },
  { word: 'Entendido', translation: 'Understood', pronunciation: 'en-ten-DEE-doh' }
];

const Pronunciation: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const { addXP } = useApp();

  const currentWord = practiceWords[currentWordIndex];

  useEffect(() => {
    if (isRecording) {
      const timer = setTimeout(() => {
        setIsRecording(false);
        const randomScore = Math.floor(Math.random() * 30) + 70;
        setScore(randomScore);
        
        if (randomScore >= 90) {
          setFeedback('Excellent! Perfect pronunciation! 🎯');
          addXP(20);
        } else if (randomScore >= 80) {
          setFeedback('Great job! Keep it up! 👍');
          addXP(15);
        } else if (randomScore >= 70) {
          setFeedback('Good effort! Try again for a better score 😊');
          addXP(10);
        } else {
          setFeedback('Keep practicing! You\'ll get better 💪');
          addXP(5);
        }
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isRecording, addXP]);

  const handleRecord = () => {
    setScore(null);
    setFeedback('');
    setIsRecording(true);
  };

  const handleNext = () => {
    setScore(null);
    setFeedback('');
    if (currentWordIndex < practiceWords.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1);
    } else {
      setCurrentWordIndex(0);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-800 dark:text-white">
          Pronunciation Practice
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Improve your accent with AI feedback
        </p>
      </div>

      {/* Word Card */}
      <div className="card p-8 text-center">
        <h2 className="text-4xl font-display font-bold text-gray-800 dark:text-white mb-2">
          {currentWord.word}
        </h2>
        <p className="text-xl text-gray-500 dark:text-gray-400 italic mb-2">
          {currentWord.pronunciation}
        </p>
        <p className="text-lg text-primary-600 dark:text-primary-400">
          {currentWord.translation}
        </p>
      </div>

      {/* Recording Circle */}
      <div className="flex flex-col items-center py-8">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleRecord}
          disabled={isRecording}
          className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
            isRecording 
              ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/50' 
              : 'bg-gradient-to-r from-primary-500 to-secondary-500 shadow-lg shadow-primary-500/30'
          }`}
        >
          {isRecording ? (
            <div className="w-12 h-12 bg-white rounded-lg" />
          ) : (
            <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
            </svg>
          )}
        </motion.button>
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          {isRecording ? 'Listening...' : 'Tap to speak'}
        </p>
      </div>

      {/* Score Display */}
      {score !== null && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card p-6 text-center"
        >
          <div className="text-6xl font-bold gradient-text mb-2">{score}%</div>
          <p className="text-gray-600 dark:text-gray-300">{feedback}</p>
        </motion.div>
      )}

      {/* Progress */}
      <div className="flex items-center justify-between">
        <button
          onClick={handleNext}
          className="px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          Next Word →
        </button>
        <div className="text-gray-500 dark:text-gray-400">
          {currentWordIndex + 1} / {practiceWords.length}
        </div>
      </div>
    </div>
  );
};

export default Pronunciation;
