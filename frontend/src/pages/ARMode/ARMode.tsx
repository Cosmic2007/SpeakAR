import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { arWords } from '../../data/mockData';

const ARMode: React.FC = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [detectedWord, setDetectedWord] = useState<typeof arWords[0] | null>(null);
  const { addXP } = useApp();

  useEffect(() => {
    if (isScanning) {
      const timer = setTimeout(() => {
        const randomWord = arWords[Math.floor(Math.random() * arWords.length)];
        setDetectedWord(randomWord);
        setIsScanning(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isScanning]);

  const handleStartScan = () => {
    setDetectedWord(null);
    setIsScanning(true);
  };

  const handlePractice = () => {
    if (detectedWord) {
      addXP(15);
    }
  };

  return (
    <div className="min-h-[calc(100vh-7rem)]">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-gray-800 dark:text-white">
          AR Mode
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Point camera at objects to translate
        </p>
      </div>

      {/* AR Camera View */}
      <div className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-gray-900 mb-6">
        {/* Camera Frame */}
        <div className="absolute inset-0 bg-gradient-to-b from-gray-800 to-gray-900">
          {/* Scanning Grid */}
          {isScanning && (
            <div className="absolute inset-0">
              <div className="absolute inset-0 border-2 border-primary-500/30 animate-pulse" />
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="border border-white/10" />
                ))}
              </div>
              {/* Scanning Line */}
              <motion.div
                className="absolute left-0 right-0 h-0.5 bg-primary-500"
                animate={{ top: ['20%', '80%', '20%'] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          )}

          {/* Corner Markers */}
          <div className="absolute inset-8">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary-500 rounded-tl-lg" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary-500 rounded-tr-lg" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary-500 rounded-bl-lg" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary-500 rounded-br-lg" />
          </div>
        </div>

        {/* Detected Word Overlay */}
        <AnimatePresence>
          {detectedWord && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute bottom-8 left-4 right-4"
            >
              <div className="bg-black/70 backdrop-blur-lg rounded-2xl p-6 text-center">
                <span className="text-sm text-gray-400 mb-2 block">{detectedWord.category}</span>
                <h2 className="text-4xl font-display font-bold text-white mb-2">
                  {detectedWord.word}
                </h2>
                <p className="text-2xl text-primary-400 mb-2">
                  {detectedWord.translation}
                </p>
                <p className="text-gray-400 italic">
                  {detectedWord.pronunciation}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top Controls */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
          <button className="w-10 h-10 rounded-full bg-black/50 backdrop-blur flex items-center justify-center text-white">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <div className="px-3 py-1 bg-black/50 backdrop-blur rounded-full text-white text-sm">
            🔴 Camera Active
          </div>
          <button className="w-10 h-10 rounded-full bg-black/50 backdrop-blur flex items-center justify-center text-white">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Action Button */}
      {detectedWord ? (
        <button
          onClick={handlePractice}
          className="w-full py-4 bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all"
        >
          Practice This Word (+15 XP)
        </button>
      ) : (
        <button
          onClick={handleStartScan}
          disabled={isScanning}
          className="w-full py-4 bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
        >
          {isScanning ? 'Scanning...' : 'Start Scanning'}
        </button>
      )}

      {/* Tips */}
      <div className="mt-6 card p-4">
        <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Tips</h3>
        <ul className="text-sm text-gray-500 dark:text-gray-400 space-y-2">
          <li>• Ensure good lighting for better detection</li>
          <li>• Point camera at everyday objects</li>
          <li>• Hold device steady for 2-3 seconds</li>
        </ul>
      </div>
    </div>
  );
};

export default ARMode;
