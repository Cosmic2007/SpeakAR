import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "../context/AppContext";
import { useObjectDetection } from "../hooks/useObjectDetection";
import { ARCamera } from "../components/AR/ARCamera";
import { ObjectOverlay } from "../components/AR/ObjectOverlay";
import { VocabularyCard } from "../components/AR/VocabularyCard";
import { ProgressPopup } from "../components/AR/ProgressPopup";
import { LanguageSelector } from "../components/AR/LanguageSelector";
import { fetchARObjectData, recordLearnedObject, ARObjectData } from "../services/arApi";

export const ARLearning: React.FC = () => {
  const { user, preferredLanguage, setPreferredLanguage, addXP } = useApp();
  const [targetLang, setTargetLang] = useState<string>(preferredLanguage || "spanish");
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [selectedObjectClass, setSelectedObjectClass] = useState<string | null>(null);
  const [cardData, setCardData] = useState<ARObjectData | null>(null);
  const [isLoadingCard, setIsLoadingCard] = useState<boolean>(false);
  const [isSavingProgress, setIsSavingProgress] = useState<boolean>(false);
  const [popupInfo, setPopupInfo] = useState<{ show: boolean; name: string; xp: number }>({
    show: false,
    name: "",
    xp: 20
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const { predictions, isLoadingModel } = useObjectDetection(videoRef, isStreaming);

  // Sync preferred language from AppContext
  useEffect(() => {
    if (preferredLanguage) {
      setTargetLang(preferredLanguage);
    }
  }, [preferredLanguage]);

  const handleStartAR = () => {
    setIsStreaming(true);
  };

  const handleStopAR = () => {
    setIsStreaming(false);
    setSelectedObjectClass(null);
    setCardData(null);
  };

  const handleLanguageChange = (newLang: string) => {
    setTargetLang(newLang);
    if (setPreferredLanguage) {
      setPreferredLanguage(newLang as any);
    }
    // Re-fetch card data if object currently selected
    if (selectedObjectClass) {
      loadVocabularyCard(selectedObjectClass, newLang);
    }
  };

  const loadVocabularyCard = async (objectClass: string, lang: string) => {
    try {
      setIsLoadingCard(true);
      setSelectedObjectClass(objectClass);
      const data = await fetchARObjectData(objectClass, lang);
      setCardData(data);
    } catch (err) {
      console.error("Failed to load object data:", err);
    } finally {
      setIsLoadingCard(false);
    }
  };

  // Auto-select top confidence prediction if none selected yet
  useEffect(() => {
    if (predictions.length > 0 && !selectedObjectClass && !isLoadingCard) {
      const topPred = predictions[0];
      loadVocabularyCard(topPred.class, targetLang);
    }
  }, [predictions, selectedObjectClass, isLoadingCard, targetLang]);

  const handleLearnObject = async (objectName: string, xpEarned: number) => {
    try {
      setIsSavingProgress(true);
      await recordLearnedObject(objectName, targetLang, xpEarned);
      if (addXP) {
        await addXP(xpEarned);
      }
      setPopupInfo({ show: true, name: objectName, xp: xpEarned });
    } catch (err) {
      console.error("Error saving learning progress:", err);
    } finally {
      setIsSavingProgress(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Gamification Celebration Popup */}
      <ProgressPopup
        isOpen={popupInfo.show}
        objectName={popupInfo.name}
        xpEarned={popupInfo.xp}
        onClose={() => setPopupInfo({ show: false, name: "", xp: 20 })}
      />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-display font-bold text-gray-800 dark:text-white">AR Contextual Learning</h1>
            <span className="rounded-full bg-cyan-500/20 px-2.5 py-0.5 text-xs font-bold text-cyan-400 border border-cyan-500/30">
              Live Computer Vision
            </span>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Point your camera at everyday objects to learn real-time translations & vocabulary
          </p>
        </div>

        <LanguageSelector selectedLanguage={targetLang} onChangeLanguage={handleLanguageChange} />
      </div>

      {/* Main AR Display Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns: Camera Feed & Real-time Bounding Overlay */}
        <div className="lg:col-span-7 space-y-4">
          <div ref={containerRef} className="relative w-full aspect-video min-h-[380px] rounded-3xl overflow-hidden bg-gray-950 shadow-2xl border border-gray-800">
            {isStreaming ? (
              <>
                <ARCamera videoRef={videoRef} isStreaming={isStreaming} />
                <ObjectOverlay
                  containerRef={containerRef}
                  videoRef={videoRef}
                  predictions={predictions}
                  selectedClass={selectedObjectClass}
                  onSelectObject={(cls) => loadVocabularyCard(cls, targetLang)}
                  isLoadingModel={isLoadingModel}
                />
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-gray-950 via-gray-900 to-indigo-950">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl shadow-xl shadow-indigo-500/30 mb-5 animate-pulse">
                  📷
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Ready to Start AR Learning</h3>
                <p className="text-sm text-gray-400 max-w-md mb-6">
                  Point your smartphone or web camera at objects like bottles, chairs, books, laptops, or phones to learn instantly in {targetLang}.
                </p>
                <button
                  onClick={handleStartAR}
                  className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-500/40 hover:shadow-indigo-500/60 active:scale-95 transition"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Start AR Learning
                </button>
              </div>
            )}
          </div>

          {/* Camera Controls Bar */}
          {isStreaming && (
            <div className="flex items-center justify-between p-3 rounded-2xl glass border border-gray-800">
              <div className="flex items-center gap-2">
                <span className="flex h-3 w-3 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-semibold text-emerald-300">Live AI Vision Active</span>
              </div>

              <button
                onClick={handleStopAR}
                className="flex items-center gap-1.5 rounded-xl bg-rose-500/20 border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/30 transition"
              >
                Stop Camera
              </button>
            </div>
          )}
        </div>

        {/* Right 5 Columns: Vocabulary Information Card */}
        <div className="lg:col-span-5 space-y-4">
          <AnimatePresence mode="wait">
            {isLoadingCard ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass rounded-3xl p-8 text-center border border-gray-800"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-400 mx-auto mb-3 animate-spin">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-gray-300">Searching MongoDB Vocabulary Database...</p>
              </motion.div>
            ) : cardData ? (
              <VocabularyCard
                key={cardData.objectName}
                data={cardData}
                onLearn={handleLearnObject}
                isSaving={isSavingProgress}
              />
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass rounded-3xl p-8 text-center border border-gray-800"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 mx-auto mb-3">
                  🔍
                </div>
                <h4 className="font-semibold text-gray-200 mb-1">No Object Selected</h4>
                <p className="text-xs text-gray-400">
                  Click on any detected bounding box in the camera feed to open its vocabulary card.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default ARLearning;
