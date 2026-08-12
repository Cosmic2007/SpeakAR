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
  const [cardsMap, setCardsMap] = useState<Record<string, ARObjectData>>({});
  const [isLoadingCards, setIsLoadingCards] = useState<boolean>(false);
  const [isSavingProgress, setIsSavingProgress] = useState<boolean>(false);
  const [showDebugMode, setShowDebugMode] = useState<boolean>(false);
  const [popupInfo, setPopupInfo] = useState<{ show: boolean; name: string; xp: number }>({
    show: false,
    name: "",
    xp: 20
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const {
    detectionState,
    predictions,
    confirmedObjects,
    isLoadingModel,
    detectionError,
    debugStats
  } = useObjectDetection(videoRef, isStreaming);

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
    setCardsMap({});
  };

  const handleLanguageChange = (newLang: string) => {
    setTargetLang(newLang);
    if (setPreferredLanguage) {
      setPreferredLanguage(newLang as any);
    }
    setCardsMap({});
  };

  // Use confirmed objects for SpeakAR learning cards
  const displayObjects = confirmedObjects.length > 0 ? confirmedObjects : predictions;

  // Fetch vocabulary data for confirmed objects
  useEffect(() => {
    if (!isStreaming || displayObjects.length === 0) return;

    const uniqueClasses = Array.from(new Set(displayObjects.map((p) => p.className.toLowerCase())));
    const unfetched = uniqueClasses.filter((cls) => !cardsMap[cls]);

    if (unfetched.length > 0) {
      setIsLoadingCards(true);
      Promise.all(
        unfetched.map(async (cls) => {
          try {
            const card = await fetchARObjectData(cls, targetLang);
            return { cls, card };
          } catch {
            return null;
          }
        })
      ).then((results) => {
        setCardsMap((prev) => {
          const updated = { ...prev };
          results.forEach((res) => {
            if (res) {
              updated[res.cls] = res.card;
            }
          });
          return updated;
        });
        setIsLoadingCards(false);
      });
    }

    if (!selectedObjectClass && uniqueClasses.length > 0) {
      setSelectedObjectClass(uniqueClasses[0]);
    }
  }, [displayObjects, isStreaming, targetLang, cardsMap, selectedObjectClass]);

  const handleLearnObject = async (objectName: string, xpEarned: number) => {
    try {
      setIsSavingProgress(true);
      const result = await recordLearnedObject(objectName, targetLang, xpEarned);
      const earnedAmount = result.xpEarned ?? xpEarned;
      if (addXP && earnedAmount > 0) {
        await addXP(earnedAmount);
      }
      setPopupInfo({ show: true, name: objectName, xp: earnedAmount });
    } catch (err) {
      console.error("Error saving learning progress:", err);
    } finally {
      setIsSavingProgress(false);
    }
  };

  const detectedClasses = Array.from(new Set(displayObjects.map((p) => p.className.toLowerCase())));
  const activeCard = selectedObjectClass ? cardsMap[selectedObjectClass.toLowerCase()] : null;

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
              YOLO11l Vision Engine
            </span>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
            Point camera at everyday objects for 3-frame confirmed real-time translations
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowDebugMode(!showDebugMode)}
            className="px-3 py-1.5 text-xs font-bold rounded-xl border border-gray-700 bg-gray-900/80 text-gray-300 hover:text-white transition"
          >
            {showDebugMode ? "Hide Debug" : "Debug Mode"}
          </button>
          <LanguageSelector selectedLanguage={targetLang} onChangeLanguage={handleLanguageChange} />
        </div>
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
                  predictions={displayObjects}
                  selectedClass={selectedObjectClass}
                  onSelectObject={(cls) => setSelectedObjectClass(cls.toLowerCase())}
                  isLoadingModel={isLoadingModel}
                />

                {/* Development Debug Mode Overlay */}
                {showDebugMode && (
                  <div className="absolute top-4 right-4 z-30 p-3 rounded-2xl bg-gray-950/85 border border-indigo-500/40 backdrop-blur-md text-[11px] font-mono text-cyan-300 space-y-1 shadow-2xl">
                    <div className="font-bold text-indigo-300 border-b border-indigo-500/30 pb-1 mb-1">YOLO11l Debug Telemetry</div>
                    <div>Model: <span className="text-white font-bold">{debugStats.model}</span></div>
                    <div>FPS: <span className="text-emerald-400 font-bold">{debugStats.fps}</span></div>
                    <div>Inference: <span className="text-amber-300 font-bold">{debugStats.inferenceTimeMs} ms</span></div>
                    <div>Raw Detections: <span className="text-white font-bold">{debugStats.rawDetectionsCount}</span></div>
                    <div>Confirmed Objects: <span className="text-emerald-300 font-bold">{debugStats.confirmedObjectsCount}</span></div>
                    <div>State: <span className="text-cyan-400 font-bold uppercase">{detectionState}</span></div>
                  </div>
                )}
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-gray-950 via-gray-900 to-indigo-950">
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl shadow-xl shadow-indigo-500/30 mb-5 animate-pulse">
                  📷
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Ready for YOLO11l AR Learning</h3>
                <p className="text-sm text-gray-400 max-w-md mb-6">
                  Point your camera at bottles, chairs, books, laptops, phones, cups, or tables to detect and translate confirmed objects in {targetLang}.
                </p>
                <button
                  onClick={handleStartAR}
                  className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-500/40 hover:shadow-indigo-500/60 active:scale-95 transition"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Start Live AR Detection
                </button>
              </div>
            )}
          </div>

          {/* Camera Controls & Live Objects Pill Bar */}
          {isStreaming && (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-2xl glass border border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="flex h-3 w-3 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-semibold text-emerald-300">
                    Live YOLO11l Active ({detectedClasses.length} confirmed object{detectedClasses.length === 1 ? "" : "s"})
                  </span>
                </div>

                <button
                  onClick={handleStopAR}
                  className="flex items-center gap-1.5 rounded-xl bg-rose-500/20 border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/30 transition"
                >
                  Stop Camera
                </button>
              </div>

              {/* Detection Error Banner if any */}
              {detectionError && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                  ⚠️ {detectionError}
                </div>
              )}

              {/* Detected Objects Switcher Bar */}
              {detectedClasses.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto p-2 rounded-2xl bg-gray-900/60 border border-gray-800">
                  <span className="text-xs font-bold text-gray-400 px-2 shrink-0">Confirmed Objects:</span>
                  {detectedClasses.map((cls) => {
                    const isSelected = selectedObjectClass?.toLowerCase() === cls;
                    const card = cardsMap[cls];
                    return (
                      <button
                        key={cls}
                        onClick={() => setSelectedObjectClass(cls)}
                        className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition shrink-0 ${
                          isSelected
                            ? "bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/30"
                            : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                        }`}
                      >
                        <span className="capitalize">{cls}</span>
                        {card?.translation && (
                          <span className="text-[10px] opacity-80">({card.translation})</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right 5 Columns: Multi-Object Vocabulary Cards List */}
        <div className="lg:col-span-5 space-y-4">
          <AnimatePresence mode="wait">
            {isLoadingCards && Object.keys(cardsMap).length === 0 ? (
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
                <p className="text-sm font-semibold text-gray-300">Translating Confirmed Objects...</p>
              </motion.div>
            ) : activeCard ? (
              <div className="space-y-4">
                <VocabularyCard
                  key={activeCard.objectName}
                  data={activeCard}
                  onLearn={handleLearnObject}
                  isSaving={isSavingProgress}
                />

                {/* Secondary Detected Cards Preview */}
                {detectedClasses.length > 1 && (
                  <div className="p-4 rounded-3xl bg-gray-900/70 border border-gray-800 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                      Other Confirmed Objects ({detectedClasses.length - 1})
                    </h4>
                    <div className="space-y-2">
                      {detectedClasses
                        .filter((cls) => cls !== selectedObjectClass?.toLowerCase())
                        .map((cls) => {
                          const card = cardsMap[cls];
                          if (!card) return null;
                          return (
                            <div
                              key={cls}
                              onClick={() => setSelectedObjectClass(cls)}
                              className="flex items-center justify-between p-3 rounded-2xl bg-gray-950/60 border border-gray-800 hover:border-indigo-500/40 cursor-pointer transition"
                            >
                              <div>
                                <h5 className="text-sm font-bold text-white capitalize">{card.objectName}</h5>
                                <p className="text-xs text-cyan-300 font-semibold">{card.translation}</p>
                              </div>
                              <button className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-3 py-1.5 rounded-xl border border-indigo-500/20">
                                View Card
                              </button>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>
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
                <h4 className="font-semibold text-gray-200 mb-1">Point Camera at Everyday Objects</h4>
                <p className="text-xs text-gray-400">
                  YOLO11l will confirm objects across 3 frames and translate them into {targetLang}.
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
