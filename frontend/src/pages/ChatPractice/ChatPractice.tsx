import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../../context/AppContext";
import { apiUrl } from "../../lib/api";
import { languageLabels } from "../../learning/vocabularyData";

type TopicMode = "daily life" | "travel" | "career" | "culture";

type TutorPayload = {
  praise: string;
  correction: string | null;
  explanation: string | null;
  newWord: {
    word: string;
    meaning: string;
  };
  followUp: string;
  xpEarned: number;
  mode?: string;
  provider?: string;
  usedFallback?: boolean;
  warning?: string | null;
};

type ChatItem =
  | {
      id: string;
      sender: "user";
      content: string;
      timestamp: Date;
    }
  | {
      id: string;
      sender: "bot";
      timestamp: Date;
      tutor: TutorPayload;
      original: string;
    };

const topics: TopicMode[] = ["daily life", "travel", "career", "culture"];

const getStarterTutor = (language: Language): TutorPayload => {
  const starters: Record<Language, TutorPayload> = {
    kannada: {
      praise: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ SpeakAR AI ತರಬೇತುದಾರ.",
      correction: null,
      explanation: null,
      newWord: { word: "ಸುಧಾರಣೆ", meaning: "improvement" },
      followUp: "ನಿಮ್ಮ ದಿನದ ಬಗ್ಗೆ ಒಂದು ಸಣ್ಣ ವಾಕ್ಯ ಬರೆಯಬಹುದೇ?",
      xpEarned: 0
    },
    telugu: {
      praise: "నమస్కారం! నేను మీ SpeakAR AI కోచ్‌ని.",
      correction: null,
      explanation: null,
      newWord: { word: "మెరుగుదల", meaning: "improvement" },
      followUp: "మీ రోజు గురించి ఒక చిన్న వాక్యం రాయగలరా?",
      xpEarned: 0
    },
    malayalam: {
      praise: "നമസ്കാരം! ഞാൻ നിങ്ങളുടെ SpeakAR AI കോച്ച് ആണ്.",
      correction: null,
      explanation: null,
      newWord: { word: "പുരോഗതി", meaning: "progress" },
      followUp: "നിങ്ങളുടെ ദിവസത്തെക്കുറിച്ച് ഒരു ചെറിയ വാചകം എഴുതാമോ?",
      xpEarned: 0
    },
    hindi: {
      praise: "नमस्ते! मैं आपका SpeakAR AI कोच हूँ।",
      correction: null,
      explanation: null,
      newWord: { word: "सुधार", meaning: "improvement" },
      followUp: "क्या आप अपने दिन के बारे में एक वाक्य लिख सकते हैं?",
      xpEarned: 0
    },
    spanish: {
      praise: "¡Hola! Soy tu tutor AI de SpeakAR.",
      correction: null,
      explanation: null,
      newWord: { word: "mejorar", meaning: "to improve" },
      followUp: "¿Puedes escribir una frase sobre tu día?",
      xpEarned: 0
    },
    german: {
      praise: "Hallo! Ich bin dein SpeakAR AI Coach.",
      correction: null,
      explanation: null,
      newWord: { word: "verbessern", meaning: "to improve" },
      followUp: "Kannst du einen Satz über deinen Tag schreiben?",
      xpEarned: 0
    },
    french: {
      praise: "Salut ! Je suis ton coach SpeakAR.",
      correction: null,
      explanation: null,
      newWord: { word: "progresser", meaning: "to improve" },
      followUp: "Peux-tu écrire une phrase sur ta journée ?",
      xpEarned: 0
    }
  };

  return starters[language] || starters.spanish;
};

const confettiParts = Array.from({ length: 16 }, (_, index) => ({
  id: index,
  left: 10 + ((index * 7) % 80),
  color: ["#6366f1", "#8b5cf6", "#22d3ee", "#10b981"][index % 4],
  delay: (index % 5) * 0.06
}));

const ChatPractice: React.FC = () => {
  const { user, preferredLanguage, addXP } = useApp();
  const starterTutor = useMemo(() => getStarterTutor(preferredLanguage), [preferredLanguage]);
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [errorText, setErrorText] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<TopicMode>("daily life");
  const [displayedXP, setDisplayedXP] = useState(user?.totalXP || 0);
  const [confettiKey, setConfettiKey] = useState<string | null>(null);

  useEffect(() => {
    setMessages([
      {
        id: "starter",
        sender: "bot",
        timestamp: new Date(),
        tutor: starterTutor,
        original: ""
      }
    ]);
  }, [starterTutor]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const level = user?.level || 1;
  const currentXP = user?.currentXP || 0;
  const xpToNextLevel = user?.xpToNextLevel || 100;
  const progressPercent = Math.max(0, Math.min(100, Math.round((currentXP / Math.max(1, xpToNextLevel)) * 100)));

  const levelLabel = useMemo(() => {
    if (level <= 2) return "Beginner";
    if (level <= 4) return "Intermediate";
    return "Advanced";
  }, [level]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  useEffect(() => {
    const target = user?.totalXP || 0;
    let current = displayedXP;
    let frame = 0;
    const animate = () => {
      const delta = target - current;
      if (Math.abs(delta) < 1) {
        setDisplayedXP(target);
        return;
      }
      current += delta * 0.18;
      setDisplayedXP(Math.round(current));
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [user?.totalXP]);

  const parsePayload = (raw: unknown): TutorPayload => {
    const data = (raw || {}) as Record<string, unknown>;
    const newWordObj = (data.newWord || {}) as Record<string, unknown>;
    return {
      praise: String(data.praise || "Good effort."),
      correction: data.correction ? String(data.correction) : null,
      explanation: data.explanation ? String(data.explanation) : null,
      newWord: {
        word: String(newWordObj.word || "mot"),
        meaning: String(newWordObj.meaning || "word")
      },
      followUp: String(data.followUp || "Can you try one more sentence?"),
      xpEarned: Number.isFinite(Number(data.xpEarned)) ? Number(data.xpEarned) : 5,
      mode: data.mode ? String(data.mode) : undefined,
      provider: data.provider ? String(data.provider) : undefined,
      usedFallback: Boolean(data.usedFallback),
      warning: data.warning ? String(data.warning) : null
    };
  };

  const clearChat = () => {
    setMessages([
      {
        id: "starter",
        sender: "bot",
        timestamp: new Date(),
        tutor: starterTutor,
        original: ""
      }
    ]);
    setErrorText("");
    setInputMessage("");
    setIsThinking(false);
    setConfettiKey(null);
  };

  const handleSend = async () => {
    const text = inputMessage.trim();
    if (!text || isSubmitting) return;

    const userMessage: ChatItem = {
      id: `user-${Date.now()}`,
      sender: "user",
      content: text,
      timestamp: new Date()
    };

    setErrorText("");
    setInputMessage("");
    setMessages((prev) => [...prev, userMessage]);
    setIsSubmitting(true);
    setIsThinking(true);
    let timer: ReturnType<typeof setTimeout> | null = null;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Missing auth token. Please log in again.");
      }

      const controller = new AbortController();
      timer = setTimeout(() => controller.abort(), 50000);
      const response = await fetch(apiUrl("/api/chat"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          level,
          language: preferredLanguage,
          topic: selectedTopic
        })
      });
      if (timer) clearTimeout(timer);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(String((errorData as { message?: string }).message || "Failed to get tutor response"));
      }

      const payload = parsePayload(await response.json());
      if (payload.warning) {
        setErrorText(payload.warning);
      }
      await addXP(payload.xpEarned);

      await new Promise((resolve) => setTimeout(resolve, 800));

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          timestamp: new Date(),
          tutor: payload,
          original: text
        }
      ]);

      if (payload.xpEarned > 20) {
        setConfettiKey(String(Date.now()));
        setTimeout(() => setConfettiKey(null), 1400);
      }
    } catch (error) {
      const text =
        error instanceof Error && error.name === "AbortError"
          ? "Tutor response timed out. Try a shorter message."
          : error instanceof Error
          ? error.message
          : "Something went wrong.";
      setErrorText(text);
    } finally {
      if (timer) clearTimeout(timer);
      setIsThinking(false);
      setIsSubmitting(false);
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  return (
    <div className="relative flex h-[calc(100vh-8rem)] flex-col">
      <AnimatePresence>
        {confettiKey && (
          <div className="pointer-events-none absolute inset-x-0 top-8 z-30 h-28">
            {confettiParts.map((part) => (
              <motion.span
                key={`${confettiKey}-${part.id}`}
                className="absolute h-2 w-2 rounded-full"
                style={{ left: `${part.left}%`, backgroundColor: part.color }}
                initial={{ y: 0, opacity: 0, scale: 0.8 }}
                animate={{ y: [0, 80], opacity: [0, 1, 0], scale: [0.8, 1, 0.9] }}
                transition={{ duration: 1.1, delay: part.delay, ease: "easeOut" }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      <div className="mb-3 rounded-3xl border border-white/60 bg-white/75 p-4 shadow-soft dark:border-gray-700/70 dark:bg-gray-900/55">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 px-3 py-1 text-xs font-semibold text-white">
            Level {level} • {levelLabel}
          </span>
          <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300">
            {languageLabels[preferredLanguage]}
          </span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
            XP {displayedXP}
          </span>
        </div>
        <div className="mt-3 h-2.5 rounded-full bg-gray-200 dark:bg-gray-800">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500"
          />
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {topics.map((topic) => (
          <button
            key={topic}
            onClick={() => setSelectedTopic(topic)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              selectedTopic === topic
                ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/30"
                : "border border-gray-200 bg-white/75 text-gray-600 dark:border-gray-700 dark:bg-gray-900/55 dark:text-gray-300"
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      {errorText && (
        <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900/40 dark:bg-rose-900/20 dark:text-rose-300">
          {errorText}
        </div>
      )}

      <div className="card flex-1 space-y-4 overflow-y-auto rounded-3xl p-4">
        {messages.map((message) =>
          message.sender === "user" ? (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-end"
            >
              <div className="max-w-[82%] rounded-2xl rounded-br-md bg-gradient-to-r from-indigo-500 to-purple-500 p-3 text-white">
                <p className="text-sm leading-relaxed">{message.content}</p>
                <span className="mt-1 block text-[11px] text-indigo-100">
                  {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.article
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative max-w-[90%] rounded-2xl rounded-bl-md border border-gray-200 bg-white p-4 shadow-soft dark:border-gray-700 dark:bg-gray-900"
            >
              {message.tutor.xpEarned > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.9 }}
                  animate={{ opacity: 1, y: -2, scale: 1 }}
                  className="absolute -top-3 right-3 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg"
                >
                  +{message.tutor.xpEarned} XP
                </motion.div>
              )}
              <div className="space-y-3">
                <section>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Praise</p>
                  <p className="mt-1 text-sm text-gray-800 dark:text-gray-100">{message.tutor.praise}</p>
                </section>

                {message.tutor.correction && (
                  <section className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 dark:border-rose-900/40 dark:bg-rose-900/20">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rose-700 dark:text-rose-300">Correction</p>
                    {message.original && (
                      <p className="mt-1 text-xs text-rose-700 dark:text-rose-300">
                        <span className="font-semibold">Original:</span> {message.original}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                      <span className="font-semibold">Correct:</span> {message.tutor.correction}
                    </p>
                    {message.tutor.explanation && (
                      <p className="mt-1 text-xs text-gray-700 dark:text-gray-200">{message.tutor.explanation}</p>
                    )}
                  </section>
                )}

                <section className="rounded-xl border border-cyan-200 bg-cyan-50 p-2.5 dark:border-cyan-900/40 dark:bg-cyan-900/20">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-300">New Word</p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="rounded-lg bg-white px-2 py-1 text-sm font-bold text-cyan-700 shadow-[0_0_14px_rgba(34,211,238,0.7)] dark:bg-gray-900 dark:text-cyan-300">
                      {message.tutor.newWord.word}
                    </span>
                    <span className="text-xs text-cyan-800 dark:text-cyan-200">{message.tutor.newWord.meaning}</span>
                  </div>
                </section>

                <section>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">Follow-up</p>
                  <p className="mt-1 text-sm text-gray-800 dark:text-gray-100">{message.tutor.followUp}</p>
                </section>
              </div>
              <span className="mt-2 block text-[11px] text-gray-400">
                {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </motion.article>
          )
        )}

        {isThinking && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-[72%] rounded-2xl rounded-bl-md border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">AI is thinking...</p>
            <div className="mt-1 inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gray-400" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gray-400 [animation-delay:120ms]" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gray-400 [animation-delay:240ms]" />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="mt-3 flex items-center gap-3">
        <input
          type="text"
          value={inputMessage}
          onChange={(event) => setInputMessage(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Write in your target language..."
          className="input flex-1"
          disabled={isSubmitting}
        />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => void handleSend()}
          disabled={!inputMessage.trim() || isSubmitting}
          className="btn-primary h-12 px-4"
        >
          Send
        </motion.button>
      </div>

      <button
        onClick={clearChat}
        className="mt-2 text-left text-xs font-semibold text-gray-500 underline decoration-dotted hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      >
        Clear conversation
      </button>
    </div>
  );
};

export default ChatPractice;
