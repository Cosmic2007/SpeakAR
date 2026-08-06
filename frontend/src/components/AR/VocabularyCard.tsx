import React, { useState } from "react";
import { motion } from "framer-motion";
import { ARObjectData } from "../../services/arApi";

interface VocabularyCardProps {
  data: ARObjectData;
  onLearn: (objectName: string, xp: number) => void;
  isSaving?: boolean;
}

export const VocabularyCard: React.FC<VocabularyCardProps> = ({ data, onLearn, isSaving }) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const playPronunciation = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    setIsPlayingAudio(true);
    const utterance = new SpeechSynthesisUtterance(data.translation || data.objectName);
    
    // Map language target to speech synthesis code
    const langMap: Record<string, string> = {
      spanish: "es-ES",
      french: "fr-FR",
      german: "de-DE",
      italian: "it-IT",
      portuguese: "pt-PT",
      hindi: "hi-IN",
      telugu: "te-IN",
      kannada: "kn-IN",
      japanese: "ja-JP",
      korean: "ko-KR",
      chinese: "zh-CN",
      english: "en-US"
    };

    utterance.lang = langMap[data.targetLanguage?.toLowerCase()] || "es-ES";
    utterance.rate = 0.9;

    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="glass relative overflow-hidden rounded-3xl border border-indigo-500/30 p-5 shadow-2xl backdrop-blur-xl bg-gray-900/90"
    >
      {/* Background Accent Glow */}
      <div className="absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 blur-2xl pointer-events-none" />

      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300 border border-indigo-500/30">
            {data.category || "Object"}
          </span>
          <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-xs font-bold text-cyan-300 border border-cyan-500/30">
            Level {data.difficulty || "A1"}
          </span>
        </div>

        <div className="flex items-center gap-1.5 rounded-2xl bg-amber-500/20 px-3 py-1 border border-amber-500/30 shadow-inner">
          <span className="text-sm">⚡</span>
          <span className="text-xs font-bold text-amber-300">+{data.xp || 20} XP</span>
        </div>
      </div>

      {/* Main Vocabulary Block */}
      <div className="mb-4">
        <p className="text-xs uppercase tracking-wider text-gray-400">Detected Object</p>
        <div className="flex items-baseline gap-3">
          <h2 className="font-display text-2xl font-bold text-white">{data.objectName}</h2>
          {data.ipa && <span className="text-xs font-mono text-cyan-300/80">{data.ipa}</span>}
        </div>
      </div>

      {/* Target Translation Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-950/60 to-purple-950/60 p-4 border border-indigo-500/30 mb-4 shadow-md">
        <p className="text-xs uppercase tracking-wider text-indigo-300/80 mb-1">
          {data.targetLanguage ? data.targetLanguage.toUpperCase() : "TARGET"} TRANSLATION
        </p>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-2xl font-bold text-cyan-200">{data.translation}</h3>
          
          {/* Audio Pronunciation Button */}
          <button
            onClick={playPronunciation}
            disabled={isPlayingAudio}
            className={`flex h-11 w-11 items-center justify-center rounded-2xl transition shadow-lg ${
              isPlayingAudio
                ? "bg-cyan-500 text-gray-950 animate-pulse shadow-cyan-500/50"
                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/40"
            }`}
            title="Listen to Pronunciation"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            </svg>
          </button>
        </div>
        {data.pronunciation && (
          <p className="mt-1 text-xs text-gray-400">Pronunciation: <span className="text-indigo-200">{data.pronunciation}</span></p>
        )}
      </div>

      {/* Example Sentence */}
      {data.exampleSentence && (
        <div className="mb-5 rounded-2xl bg-gray-950/50 p-3.5 border border-gray-800">
          <p className="text-[11px] uppercase tracking-wider text-gray-400 mb-1">Example Usage</p>
          <p className="text-sm italic text-gray-200">"{data.exampleSentence}"</p>
        </div>
      )}

      {/* Action Button: I Learned This */}
      <button
        onClick={() => onLearn(data.objectName, data.xp || 20)}
        disabled={isSaving}
        className="w-full relative flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/35 hover:shadow-indigo-500/50 active:scale-[0.99] transition disabled:opacity-60"
      >
        {isSaving ? (
          <span className="flex items-center gap-2">
            <svg className="h-4 w-4 animate-spin text-white" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Saving Progress...
          </span>
        ) : (
          <>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
            I Learned This (+{data.xp || 20} XP)
          </>
        )}
      </button>
    </motion.div>
  );
};
