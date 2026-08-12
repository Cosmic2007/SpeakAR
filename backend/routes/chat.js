const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "secretkey";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const CHAT_PROVIDER = String(process.env.CHAT_PROVIDER || "auto").toLowerCase();
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3:8b";
const STRICT_AI_TRANSLATION = String(process.env.STRICT_AI_TRANSLATION || "false").toLowerCase() === "true";
const OLLAMA_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS || 120000);
const OPENAI_TIMEOUT_MS = Number(process.env.OPENAI_TIMEOUT_MS || 30000);
const AI_UNAVAILABLE_MESSAGE =
  "AI provider unavailable. Using built-in tutor guidance until OPENAI_API_KEY is configured or Ollama is running.";

const conversationByUser = new Map();
const suggestedWordByUser = new Map();

const normalizeLanguage = (value) => String(value || "french").trim().toLowerCase();

const capitalizeWord = (value) => {
  const text = String(value || "").trim();
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

const stripGreetingPrefix = (value) => {
  const normalized = String(value || "").trim().toLowerCase();
  return normalized
    .replace(/^(hi|hello|hey|hii|yo|hola|bonjour|salut)\s+/, "")
    .trim();
};

const fallbackVocabulary = {
  french: [
    { word: "cependant", meaning: "however" },
    { word: "améliorer", meaning: "to improve" },
    { word: "essentiel", meaning: "essential" }
  ],
  spanish: [
    { word: "sin embargo", meaning: "however" },
    { word: "aprovechar", meaning: "to make use of" },
    { word: "esencial", meaning: "essential" }
  ],
  german: [
    { word: "allerdings", meaning: "however" },
    { word: "verbessern", meaning: "to improve" },
    { word: "wesentlich", meaning: "essential" }
  ],
  hindi: [
    { word: "lekin", meaning: "however" },
    { word: "sudharna", meaning: "to improve" },
    { word: "zaroori", meaning: "essential" }
  ],
  telugu: [
    { word: "kanee", meaning: "however" },
    { word: "meruguparachu", meaning: "to improve" },
    { word: "mukhyam", meaning: "essential" }
  ],
  malayalam: [
    { word: "pakse", meaning: "however" },
    { word: "mechappetuttuka", meaning: "to improve" },
    { word: "pradhanam", meaning: "essential" }
  ]
};

const localizedTopics = {
  french: {
    "daily life": "la vie quotidienne",
    travel: "les voyages",
    career: "la carrière",
    culture: "la culture"
  },
  spanish: {
    "daily life": "la vida diaria",
    travel: "los viajes",
    career: "la carrera profesional",
    culture: "la cultura"
  },
  german: {
    "daily life": "den Alltag",
    travel: "das Reisen",
    career: "die Karriere",
    culture: "die Kultur"
  }
};

const levelMode = (level) => {
  if (level <= 2) return "simple";
  if (level <= 4) return "medium";
  return "advanced";
};

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Missing auth token" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.id;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const parseJsonBlock = (raw) => {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf("{");
    const end = trimmed.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
};

const fetchWithTimeout = async (url, options, timeoutMs) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
};

const buildSystemPrompt = ({ level, language, topic, mode }) => {
  const lang = String(language || "Spanish").trim();
  const lowerLang = lang.toLowerCase();

  let exPhrase = "Un té más, por favor.";
  let exExp = "'Un té más' means one more tea, and 'por favor' means please in Spanish.";
  let exWord = "té";
  let exMeaning = "tea";
  let exFollowUp = "¿Quieres pedir un té de menta?";

  if (lowerLang.includes("french")) {
    exPhrase = "Un thé encore, s'il vous plaît.";
    exExp = "'Un thé' means a tea, and 's'il vous plaît' means please in French.";
    exWord = "thé";
    exMeaning = "tea";
    exFollowUp = "Voulez-vous aussi un thé à la menthe ?";
  } else if (lowerLang.includes("german")) {
    exPhrase = "Nocheinen Tee, bitte.";
    exExp = "'Nocheinen Tee' means one more tea, and 'bitte' means please in German.";
    exWord = "Tee";
    exMeaning = "tea";
    exFollowUp = "Möchten Sie einen Pfefferminztee?";
  } else if (lowerLang.includes("hindi")) {
    exPhrase = "एक और चाय, कृपया।";
    exExp = "'चाय' means tea, and 'कृपया' means please in Hindi.";
    exWord = "चाय";
    exMeaning = "tea";
    exFollowUp = "क्या आप पुदीना चाय लेंगे?";
  } else if (lowerLang.includes("italian")) {
    exPhrase = "Un altro tè, per favore.";
    exExp = "'Un altro tè' means one more tea, and 'per favore' means please in Italian.";
    exWord = "tè";
    exMeaning = "tea";
    exFollowUp = "Vuoi anche un tè alla menta?";
  }

  return `You are SpeakAR AI Tutor, an expert language tutor and conversation coach.

TARGET LANGUAGE TO TEACH: ${lang}
User Skill Level: ${level} (${mode})
Topic: ${topic}

CRITICAL RULES:
1. ALL output ("praise", "correction", "explanation", "newWord", "followUp") MUST BE STRICTLY IN THE TARGET LANGUAGE: **${lang}**!
2. NEVER respond in French or another language when the user selected ${lang}!
3. ALWAYS TRANSLATE ANY ENGLISH USER INPUT INTO **${lang}**:
   - Every English user message MUST be translated into natural ${lang} and returned in both "correction" and "praise"!
   - Never return null for "correction" when the user writes in English.
4. ACCURATELY TRANSLATE THE USER'S EXACT INTENT:
   - "one more tea" -> "Un té más, por favor." (Spanish)
   - "where is the nearest bus station" -> "¿Dónde está la estación de autobuses más cercana?" (Spanish)

EXAMPLE RESPONSE FORMAT (Target Language: ${lang}):
{
  "praise": "You can say: '${exPhrase}'",
  "correction": "${exPhrase}",
  "explanation": "${exExp}",
  "newWord": {
    "word": "${exWord}",
    "meaning": "${exMeaning}"
  },
  "followUp": "${exFollowUp}",
  "xpEarned": 10
}`;
};

const sanitizePayload = (payload, fallbackWord) => {
  const word = String(payload?.newWord?.word || fallbackWord.word).trim() || fallbackWord.word;
  const meaning = String(payload?.newWord?.meaning || fallbackWord.meaning).trim() || fallbackWord.meaning;

  const correctionRaw = payload?.correction;
  const explanationRaw = payload?.explanation;

  return {
    praise: String(payload?.praise || "Good effort.").trim() || "Good effort.",
    correction:
      correctionRaw === null || correctionRaw === undefined || String(correctionRaw).trim() === ""
        ? null
        : String(correctionRaw).trim(),
    explanation:
      explanationRaw === null || explanationRaw === undefined || String(explanationRaw).trim() === ""
        ? null
        : String(explanationRaw).trim(),
    newWord: { word, meaning },
    followUp: String(payload?.followUp || "Can you write one more sentence on this topic?").trim()
  };
};

const pickFallbackWord = (language, seed) => {
  const pool = fallbackVocabulary[language] || fallbackVocabulary.french;
  const hash = Array.from(String(seed || ""))
    .map((char) => char.charCodeAt(0))
    .reduce((acc, current) => acc + current, 0);
  return pool[hash % pool.length];
};

const localizeTopic = (topic, language) => {
  const perLanguage = localizedTopics[language];
  if (!perLanguage) return topic;
  return perLanguage[topic] || topic;
};

const buildFollowUp = (language, mode, topic) => {
  const targetTopic = localizeTopic(topic, language);
  const byLanguage = {
    french: {
      simple: `Peux-tu écrire une phrase courte sur ${targetTopic} ?`,
      medium: `Peux-tu expliquer ton avis sur ${targetTopic} avec un connecteur ?`,
      advanced: `Peux-tu défendre ton point de vue sur ${targetTopic} avec une phrase complexe ?`
    },
    spanish: {
      simple: `Puedes escribir una frase corta sobre ${targetTopic}?`,
      medium: `Puedes explicar tu opinión sobre ${targetTopic} con un conector?`,
      advanced: `Puedes defender tu punto de vista sobre ${targetTopic} con una frase compleja?`
    },
    german: {
      simple: `Kannst du einen kurzen Satz über ${targetTopic} schreiben?`,
      medium: `Kannst du deine Meinung zu ${targetTopic} mit einem Konnektor erklären?`,
      advanced: `Kannst du deine Sicht auf ${targetTopic} mit einem komplexen Satz verteidigen?`
    }
  };
  const defaultSet = byLanguage.french;
  const set = byLanguage[language] || defaultSet;
  return set[mode] || defaultSet.simple;
};

const buildFallbackCorrection = (language, message) => {
  const trimmed = String(message || "").trim();
  const normalized = trimmed.toLowerCase().replace(/[.!?]+$/, "");
  const patternText = stripGreetingPrefix(normalized);
  const iAmMatch = patternText.match(/^i am\s+([a-z][a-z'-]*)$/i);
  const myNameMatch = patternText.match(/^my name is\s+([a-z][a-z'-]*)$/i);
  const detectedName = iAmMatch?.[1] || myNameMatch?.[1];

  if (detectedName) {
    const name = capitalizeWord(detectedName);
    if (language === "french") {
      return {
        correction: `Je m'appelle ${name}.`,
        explanation: "En francais, on dit « Je m'appelle ... » pour se presenter."
      };
    }
    if (language === "spanish") {
      return {
        correction: `Me llamo ${name}.`,
        explanation: "En espanol, se usa « Me llamo ... » para presentarse."
      };
    }
    if (language === "german") {
      return {
        correction: `Ich heisse ${name}.`,
        explanation: "Im Deutschen sagt man « Ich heisse ... », um sich vorzustellen."
      };
    }
  }

  const iLikeMatch = patternText.match(/^i like\s+(.+)$/i);
  if (iLikeMatch) {
    const object = iLikeMatch[1].trim();
    if (language === "french") {
      return {
        correction: `J'aime ${object}.`,
        explanation: "Pour exprimer une preference en francais, utilise « J'aime ... »."
      };
    }
    if (language === "spanish") {
      return {
        correction: `Me gusta ${object}.`,
        explanation: "Para expresar gustos en espanol, usa « Me gusta ... »."
      };
    }
    if (language === "german") {
      return {
        correction: `Ich mag ${object}.`,
        explanation: "Im Deutschen druckt man Vorlieben mit « Ich mag ... » aus."
      };
    }
  }

  const iFromMatch = patternText.match(/^i am from\s+(.+)$/i);
  if (iFromMatch) {
    const place = iFromMatch[1].trim();
    if (language === "french") {
      return {
        correction: `Je viens de ${place}.`,
        explanation: "Pour indiquer l'origine, utilise « Je viens de ... »."
      };
    }
    if (language === "spanish") {
      return {
        correction: `Soy de ${place}.`,
        explanation: "Para indicar origen, usa « Soy de ... »."
      };
    }
    if (language === "german") {
      return {
        correction: `Ich komme aus ${place}.`,
        explanation: "Fur die Herkunft sagt man « Ich komme aus ... »."
      };
    }
  }

  const iLiveMatch = patternText.match(/^i live in\s+(.+)$/i);
  if (iLiveMatch) {
    const place = iLiveMatch[1].trim();
    if (language === "french") {
      return {
        correction: `J'habite a ${place}.`,
        explanation: "Pour le lieu de residence, utilise « J'habite a ... »."
      };
    }
    if (language === "spanish") {
      return {
        correction: `Vivo en ${place}.`,
        explanation: "Para hablar de donde vives, usa « Vivo en ... »."
      };
    }
    if (language === "german") {
      return {
        correction: `Ich wohne in ${place}.`,
        explanation: "Zum Wohnort sagt man « Ich wohne in ... »."
      };
    }
  }

  const iLearnMatch = patternText.match(/^i (want to )?learn\s+([a-z]+)$/i);
  if (iLearnMatch) {
    const target = iLearnMatch[2].trim();
    if (language === "french") {
      return {
        correction: `Je veux apprendre le ${target}.`,
        explanation: "Pour dire ton objectif, utilise « Je veux apprendre ... »."
      };
    }
    if (language === "spanish") {
      return {
        correction: `Quiero aprender ${target}.`,
        explanation: "Para expresar objetivo, usa « Quiero aprender ... »."
      };
    }
    if (language === "german") {
      return {
        correction: `Ich mochte ${target} lernen.`,
        explanation: "Im Deutschen sagt man « Ich mochte ... lernen »."
      };
    }
  }

  const iAmLearningMatch = patternText.match(/^i am learning\s+([a-z]+)$/i);
  if (iAmLearningMatch) {
    const target = iAmLearningMatch[1].trim();
    if (language === "french") {
      return {
        correction: `J'apprends le ${target}.`,
        explanation: "La phrase est traduite en francais naturel avec la structure « J'apprends ... »."
      };
    }
    if (language === "spanish") {
      return {
        correction: `Estoy aprendiendo ${target}.`,
        explanation: "La frase se traduce al espanol natural con « Estoy aprendiendo ... »."
      };
    }
    if (language === "german") {
      return {
        correction: `Ich lerne ${target}.`,
        explanation: "Der Satz wird als naturlicher deutscher Satz mit « Ich lerne ... » formuliert."
      };
    }
  }

  const iWantMatch = patternText.match(/^i want to\s+(.+)$/i);
  if (iWantMatch) {
    const action = iWantMatch[1].trim();
    if (language === "french") {
      return {
        correction: `Je veux ${action}.`,
        explanation: "La phrase est reformulee en francais avec « Je veux ... »."
      };
    }
    if (language === "spanish") {
      return {
        correction: `Quiero ${action}.`,
        explanation: "La frase se reformula en espanol con « Quiero ... »."
      };
    }
    if (language === "german") {
      return {
        correction: `Ich mochte ${action}.`,
        explanation: "Der Satz wird auf Deutsch mit « Ich mochte ... » ausgedruckt."
      };
    }
  }

  const capitalized = trimmed ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1) : trimmed;
  const punctuated = /[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`;
  const explanation =
    language === "french"
      ? "Ajoute une majuscule au debut et une ponctuation a la fin."
      : language === "spanish"
      ? "Agrega mayuscula al inicio y puntuacion al final."
      : "Beginne mit einem Grossbuchstaben und setze am Ende ein Satzzeichen.";

  return {
    correction: punctuated,
    explanation
  };
};

const normalizeSentence = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

const isLikelyEnglishInput = (value) => {
  const text = normalizeSentence(value);
  if (!text) return false;
  return /\b(i|my|am|learning|want|like|from|live|name|hello|hi)\b/.test(text);
};

const correctionNeedsTranslation = (language, original, correction) => {
  if (!correction) return true;
  const source = normalizeSentence(original);
  const fixed = normalizeSentence(correction);
  if (!source || !fixed) return true;
  if (source === fixed) return true;
  if (!isLikelyEnglishInput(original)) return false;

  if (language === "french") {
    if (/\b(i|my|am|learning|name|live|from)\b/.test(fixed)) return true;
  }
  if (language === "spanish") {
    if (/\b(i|my|am|learning|name|live|from)\b/.test(fixed)) return true;
  }
  if (language === "german") {
    if (/\b(i|my|am|learning|name|live|from)\b/.test(fixed)) return true;
  }
  return false;
};

const buildFallbackResponse = ({ message, language, level, topic }) => {
  const mode = levelMode(level);
  const word = pickFallbackWord(language, message);
  const hasEnding = /[.!?]$/.test(message.trim());
  const hasCapital = /^[A-ZÀ-ÖØ-Þ]/.test(message.trim());
  const hasGrammar = hasEnding && hasCapital && message.trim().split(/\s+/).filter(Boolean).length >= 4;
  const fallbackCorrection = buildFallbackCorrection(language, message);
  const praiseByLanguage = {
    french: "Tres bien, continue comme ca.",
    spanish: "Muy bien, sigue asi.",
    german: "Sehr gut, mach so weiter."
  };
  const defaultPraise = "Tres bien, continue comme ca.";

  return {
    praise: hasGrammar ? praiseByLanguage[language] || defaultPraise : "Bon effort, continue comme ca.",
    correction: hasGrammar ? null : fallbackCorrection.correction,
    explanation: hasGrammar ? null : fallbackCorrection.explanation,
    newWord: word,
    followUp: buildFollowUp(language, mode, topic)
  };
};

const fetchOpenAIReply = async ({ systemPrompt, history, message }) => {
  if (!OPENAI_API_KEY) return null;

  try {
    const response = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        temperature: 0.45,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          ...history,
          { role: "user", content: message }
        ]
      })
    }, OPENAI_TIMEOUT_MS);

    if (!response.ok) return null;
    const data = await response.json();
    return parseJsonBlock(data?.choices?.[0]?.message?.content || "");
  } catch {
    return null;
  }
};

let activeOllamaModel = OLLAMA_MODEL;

const getAvailableOllamaModel = async () => {
  try {
    const res = await fetchWithTimeout(`${OLLAMA_BASE_URL}/api/tags`, { method: "GET" }, 5000);
    if (res.ok) {
      const data = await res.json();
      const models = data?.models || [];
      if (models.length > 0) {
        const found = models.find((m) => m.name === OLLAMA_MODEL || m.model === OLLAMA_MODEL);
        if (found) return found.name || found.model;
        console.log(`Configured Ollama model '${OLLAMA_MODEL}' not found. Falling back to installed model '${models[0].name}'.`);
        return models[0].name || models[0].model;
      }
    }
  } catch (err) {
    console.warn("Could not fetch Ollama models list:", err.message);
  }
  return OLLAMA_MODEL;
};

const fetchOllamaReply = async ({ systemPrompt, history, message }) => {
  try {
    const targetModel = activeOllamaModel || OLLAMA_MODEL;
    const makePayload = (modelName) => JSON.stringify({
      model: modelName,
      stream: false,
      format: "json",
      keep_alive: "30m",
      options: {
        temperature: 0.3,
        num_predict: 250
      },
      messages: [
        { role: "system", content: systemPrompt },
        ...history,
        { role: "user", content: message }
      ]
    });

    let response = await fetchWithTimeout(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: makePayload(targetModel)
    }, OLLAMA_TIMEOUT_MS);

    if (!response.ok && response.status === 404) {
      const discoveredModel = await getAvailableOllamaModel();
      if (discoveredModel && discoveredModel !== targetModel) {
        activeOllamaModel = discoveredModel;
        response = await fetchWithTimeout(`${OLLAMA_BASE_URL}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: makePayload(discoveredModel)
        }, OLLAMA_TIMEOUT_MS);
      }
    }

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      console.error(`Ollama chat API returned HTTP ${response.status}:`, errText);
      return null;
    }

    const data = await response.json();
    return parseJsonBlock(data?.message?.content || "");
  } catch (error) {
    console.error("Ollama chat request failed:", error.message);
    return null;
  }
};

const providerOrder = () => {
  if (CHAT_PROVIDER === "openai") return ["openai"];
  if (CHAT_PROVIDER === "ollama") return ["ollama"];
  return ["ollama", "openai"];
};

const computeSmartXP = ({ message, level, usedSuggestedWord }) => {
  const words = message.trim().split(/\s+/).filter(Boolean).length;
  const hasCapital = /^[A-ZÀ-ÖØ-Þ]/.test(message.trim());
  const hasPunctuation = /[.!?]$/.test(message.trim());
  const hasConnector = /\b(because|however|therefore|although|mais|parce que|cependant|donc|aber|weil)\b/i.test(message);

  const baseXP = 5;
  const grammarXP = hasCapital && hasPunctuation ? 10 : hasPunctuation || hasCapital ? 5 : 0;
  const vocabularyXP = usedSuggestedWord ? 15 : 0;
  const complexityXP = level >= 5 && words >= 9 && hasConnector ? 5 : 0;

  return baseXP + grammarXP + vocabularyXP + complexityXP;
};

router.post("/", authMiddleware, async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    const level = Number(req.body?.level);
    const language = normalizeLanguage(req.body?.language || "french");
    const topicRaw = String(req.body?.topic || "").trim();

    if (!message) {
      return res.status(400).json({ message: "message is required" });
    }

    if (!Number.isFinite(level) || level <= 0) {
      return res.status(400).json({ message: "level must be a positive number" });
    }

    const mode = levelMode(level);
    const priorTopic = conversationByUser.get(req.userId)?.topic || "daily life";
    const topic = topicRaw || priorTopic;
    const userHistory = conversationByUser.get(req.userId)?.messages || [];
    const history = userHistory.slice(-6);

    const systemPrompt = buildSystemPrompt({ level, language, topic, mode });
    const fallback = buildFallbackResponse({ message, language, level, topic });
    const fallbackWord = fallback.newWord;

    let parsed = null;
    let provider = "fallback";
    for (const providerName of providerOrder()) {
      parsed =
        providerName === "openai"
          ? await fetchOpenAIReply({ systemPrompt, history, message })
          : await fetchOllamaReply({ systemPrompt, history, message });
      if (parsed) {
        provider = providerName;
        break;
      }
    }

    const aiUnavailable = !parsed;
    const tutorData = parsed ? sanitizePayload(parsed, fallbackWord) : fallback;

    const previousWord = suggestedWordByUser.get(req.userId);
    const usedSuggestedWord =
      previousWord && message.toLowerCase().includes(String(previousWord).toLowerCase());
    const xpEarned = computeSmartXP({ message, level, usedSuggestedWord });

    suggestedWordByUser.set(req.userId, tutorData.newWord.word);

    const nextHistory = [
      ...history,
      { role: "user", content: message },
      {
        role: "assistant",
        content: `${tutorData.praise} ${tutorData.followUp}`
      }
    ].slice(-10);

    conversationByUser.set(req.userId, { topic, messages: nextHistory });

    return res.json({
      praise: tutorData.praise,
      correction: tutorData.correction,
      explanation: tutorData.explanation,
      newWord: tutorData.newWord,
      followUp: tutorData.followUp,
      xpEarned,
      mode,
      provider,
      usedFallback: aiUnavailable,
      warning: aiUnavailable && STRICT_AI_TRANSLATION ? AI_UNAVAILABLE_MESSAGE : null
    });
  } catch (error) {
    console.error("Chat route error:", error);
    return res.status(500).json({ message: "Failed to generate tutor response" });
  }
});

module.exports = router;
