import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { apiUrl } from '../../lib/api';
import { ARAnalysisResult } from '../../types';

const languageLabels: Record<string, string> = {
  en: 'English',
  english: 'English',
  es: 'Spanish',
  spanish: 'Spanish',
  fr: 'French',
  french: 'French',
  de: 'German',
  german: 'German',
  hi: 'Hindi',
  hindi: 'Hindi',
  te: 'Telugu',
  telugu: 'Telugu',
  kn: 'Kannada',
  kannada: 'Kannada',
  ml: 'Malayalam',
  malayalam: 'Malayalam'
};

const browserSpeechLang: Record<string, string> = {
  en: 'en-US',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  hi: 'hi-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN'
};

const normalizeLanguageCode = (value: string | undefined | null, fallback: string) => {
  const normalized = String(value || fallback).trim().toLowerCase();
  const aliases: Record<string, string> = {
    english: 'en',
    spanish: 'es',
    french: 'fr',
    german: 'de',
    hindi: 'hi',
    telugu: 'te',
    kannada: 'kn',
    malayalam: 'ml'
  };
  return aliases[normalized] || normalized || fallback;
};

const getLanguageLabel = (value: string | undefined | null, fallback: string) =>
  languageLabels[normalizeLanguageCode(value, fallback)] || String(value || fallback).toUpperCase();

const speakText = (text: string, languageCode: string) => {
  if (!text || !('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = browserSpeechLang[normalizeLanguageCode(languageCode, 'en')] || normalizeLanguageCode(languageCode, 'en');
  utterance.rate = 0.92;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
};

const ARMode: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startRequestRef = useRef(0);
  const hasAwardedXPRef = useRef(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ARAnalysisResult | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [analysisError, setAnalysisError] = useState('');
  const { addXP, preferredLanguage, user } = useApp();

  const learningLanguageCode = useMemo(
    () => normalizeLanguageCode(user?.learningLanguage || preferredLanguage, 'es'),
    [preferredLanguage, user?.learningLanguage]
  );
  const nativeLanguageCode = useMemo(
    () => normalizeLanguageCode(user?.nativeLanguage || 'en', 'en'),
    [user?.nativeLanguage]
  );

  const startCamera = async () => {
    const requestId = startRequestRef.current + 1;
    startRequestRef.current = requestId;

    try {
      setIsStartingCamera(true);
      setCameraError('');
      setCameraReady(false);

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      if (requestId !== startRequestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        const video = videoRef.current;
        await new Promise<void>((resolve) => {
          const markReady = () => {
            video.removeEventListener('loadedmetadata', markReady);
            resolve();
          };

          video.addEventListener('loadedmetadata', markReady, { once: true });
          video.srcObject = stream;

          if (video.readyState >= 1) {
            markReady();
          }
        });

        try {
          await video.play();
        } catch (error) {
          const domError = error as DOMException;
          if (domError?.name !== 'AbortError') {
            throw error;
          }
        }
      }

      if (requestId === startRequestRef.current) {
        setCameraReady(true);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Camera access was denied.';
      setCameraError(`Unable to start the camera. ${message}`);
      setCameraReady(false);
    } finally {
      setIsStartingCamera(false);
    }
  };

  useEffect(() => {
    startCamera();

    return () => {
      startRequestRef.current += 1;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const captureFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      return null;
    }

    const maxDimension = 640;
    const scale = Math.min(1, maxDimension / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.72);
  };

  const handleAnalyze = async () => {
    const image = captureFrame();
    if (!image) {
      setAnalysisError('The camera frame is not ready yet. Please wait a moment and try again.');
      return;
    }

    try {
      setIsAnalyzing(true);
      setAnalysisError('');

      const token = localStorage.getItem('token');
      const response = await fetch(apiUrl('/api/ar/analyze'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          image,
          learningLanguage: learningLanguageCode,
          nativeLanguage: nativeLanguageCode
        })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.message || 'Object recognition failed.');
      }

      setAnalysis(data.result || null);

      if (!hasAwardedXPRef.current) {
        hasAwardedXPRef.current = true;
        await addXP(20);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Object recognition failed.';
      setAnalysisError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-7rem)] space-y-6">
      <div className="mb-2">
        <h1 className="text-2xl font-display font-bold text-gray-800 dark:text-white">AR Mode</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Use the camera to detect an object and learn it in {getLanguageLabel(learningLanguageCode, 'es')} and{' '}
          {getLanguageLabel(nativeLanguageCode, 'en')}.
        </p>
      </div>

      <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-slate-950 shadow-2xl">
        <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
        <canvas ref={canvasRef} className="hidden" />

        {!cameraReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/90 p-6 text-center">
            <div>
              <p className="font-semibold text-white">{isStartingCamera ? 'Starting camera...' : 'Camera not active'}</p>
              <p className="mt-2 text-sm text-slate-300">
                Allow camera permission so SpeakAR can capture the object in front of you.
              </p>
            </div>
          </div>
        )}

        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-6 rounded-[2rem] border border-white/20" />
          <div className="absolute inset-10">
            <div className="absolute left-0 top-0 h-10 w-10 rounded-tl-2xl border-l-4 border-t-4 border-cyan-400" />
            <div className="absolute right-0 top-0 h-10 w-10 rounded-tr-2xl border-r-4 border-t-4 border-cyan-400" />
            <div className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-2xl border-b-4 border-l-4 border-cyan-400" />
            <div className="absolute bottom-0 right-0 h-10 w-10 rounded-br-2xl border-b-4 border-r-4 border-cyan-400" />
          </div>

          {isAnalyzing && (
            <div className="absolute inset-0">
              <div className="absolute inset-0 bg-cyan-500/10 backdrop-blur-[1px]" />
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-4">
                {Array.from({ length: 12 }).map((_, index) => (
                  <div key={index} className="border border-white/10" />
                ))}
              </div>
              <motion.div
                className="absolute left-8 right-8 h-1 rounded-full bg-cyan-300 shadow-[0_0_30px_rgba(103,232,249,0.9)]"
                animate={{ top: ['18%', '78%', '18%'] }}
                transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          )}
        </div>

        <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
          <button
            type="button"
            onClick={startCamera}
            className="rounded-full bg-black/45 px-4 py-2 text-sm font-medium text-white backdrop-blur"
          >
            Restart Camera
          </button>
          <div className="rounded-full bg-black/45 px-4 py-2 text-sm text-white backdrop-blur">
            {cameraReady ? 'Camera live' : 'Camera waiting'}
          </div>
        </div>

        <AnimatePresence>
          {analysis && !isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 18 }}
              className="absolute bottom-4 left-4 right-4"
            >
              <div className="rounded-3xl bg-black/72 p-5 text-white backdrop-blur-xl">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-cyan-200">{analysis.category}</p>
                    <h2 className="mt-2 font-display text-3xl font-bold">{analysis.objectName}</h2>
                  </div>
                  <div className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-slate-100">
                    {Math.round(analysis.confidence * 100)}% match
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-200">{analysis.description}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!cameraReady || isAnalyzing}
          className="w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-4 font-semibold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-55"
        >
          {isAnalyzing ? 'Predicting object...' : 'Capture and Predict'}
        </button>
        <button
          type="button"
          onClick={() => {
            setAnalysis(null);
            setAnalysisError('');
          }}
          className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-4 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          Clear Result
        </button>
      </div>

      {cameraError && <div className="card border border-red-200 p-4 text-sm text-red-600 dark:border-red-900/50 dark:text-red-300">{cameraError}</div>}
      {analysisError && <div className="card border border-amber-200 p-4 text-sm text-amber-700 dark:border-amber-900/50 dark:text-amber-300">{analysisError}</div>}

      {analysis && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">
                  Learning Language
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-gray-900 dark:text-white">
                  {analysis.learningLanguage.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => speakText(analysis.learningLanguage.word, analysis.learningLanguage.code)}
                className="rounded-full bg-cyan-100 px-3 py-2 text-sm font-medium text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-200"
              >
                Speak
              </button>
            </div>
            <p className="mt-4 font-display text-4xl font-bold text-gray-900 dark:text-white">
              {analysis.learningLanguage.word}
            </p>
            {analysis.learningLanguage.pronunciation && (
              <p className="mt-1 text-sm italic text-gray-500 dark:text-gray-400">{analysis.learningLanguage.pronunciation}</p>
            )}
            <p className="mt-4 text-sm leading-6 text-gray-600 dark:text-gray-300">{analysis.learningLanguage.shortDescription}</p>
            <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {analysis.learningLanguage.example}
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">
                  Known Language
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-gray-900 dark:text-white">
                  {analysis.nativeLanguage.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => speakText(analysis.nativeLanguage.word, analysis.nativeLanguage.code)}
                className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                Speak
              </button>
            </div>
            <p className="mt-4 font-display text-4xl font-bold text-gray-900 dark:text-white">
              {analysis.nativeLanguage.word}
            </p>
            {analysis.nativeLanguage.pronunciation && (
              <p className="mt-1 text-sm italic text-gray-500 dark:text-gray-400">{analysis.nativeLanguage.pronunciation}</p>
            )}
            <p className="mt-4 text-sm leading-6 text-gray-600 dark:text-gray-300">{analysis.nativeLanguage.shortDescription}</p>
            <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {analysis.nativeLanguage.example}
            </div>
          </div>
        </div>
      )}

      <div className="card p-4">
        <h3 className="font-semibold text-gray-800 dark:text-white">Tips</h3>
        <ul className="mt-3 space-y-2 text-sm text-gray-500 dark:text-gray-400">
          <li>Place one main object near the center of the frame.</li>
          <li>Use good lighting and avoid strong blur for better prediction.</li>
          <li>The AR prediction route needs either `OPENAI_API_KEY` or `OLLAMA_VISION_MODEL` configured in `backend/.env`.</li>
        </ul>
      </div>
    </div>
  );
};

export default ARMode;
