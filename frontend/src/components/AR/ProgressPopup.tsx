import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ProgressPopupProps {
  isOpen: boolean;
  objectName: string;
  xpEarned: number;
  onClose: () => void;
}

export const ProgressPopup: React.FC<ProgressPopupProps> = ({ isOpen, objectName, xpEarned, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: -20 }}
          transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
          className="fixed top-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
        >
          <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 p-4 text-white shadow-2xl shadow-emerald-500/40 border border-white/20 backdrop-blur-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-xl font-bold">
              🎉
            </div>
            <div>
              <p className="text-xs uppercase font-semibold text-emerald-100">Vocabulary Mastered!</p>
              <h4 className="font-display font-bold text-base text-white">Learned "{objectName}"</h4>
            </div>
            <div className="ml-2 rounded-xl bg-white/25 px-3 py-1 text-sm font-extrabold shadow-inner">
              +{xpEarned} XP
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
