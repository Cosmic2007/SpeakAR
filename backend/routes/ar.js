const express = require("express");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const router = express.Router();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";
const OPENAI_MODEL = process.env.OPENAI_VISION_MODEL || process.env.OPENAI_MODEL || "gpt-4o-mini";
const OPENAI_TIMEOUT_MS = Number(process.env.OPENAI_TIMEOUT_MS || 30000);
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
const OLLAMA_VISION_MODEL = process.env.OLLAMA_VISION_MODEL || "";
const OLLAMA_TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS || 120000);

const languageNames = {
  en: "English",
  english: "English",
  es: "Spanish",
  spanish: "Spanish",
  fr: "French",
  french: "French",
  de: "German",
  german: "German",
  hi: "Hindi",
  hindi: "Hindi",
  te: "Telugu",
  telugu: "Telugu",
  kn: "Kannada",
  kannada: "Kannada",
  ml: "Malayalam",
  malayalam: "Malayalam"
};

const normalizeLanguageCode = (value, fallback) => {
  const normalized = String(value || fallback).trim().toLowerCase();
  if (!normalized) return fallback;

  const aliases = {
    english: "en",
    spanish: "es",
    french: "fr",
    german: "de",
    hindi: "hi",
    telugu: "te",
    kannada: "kn",
    malayalam: "ml"
  };

  return aliases[normalized] || normalized;
};

const getLanguageLabel = (code) => languageNames[String(code || "").trim().toLowerCase()] || String(code || "").toUpperCase();

const fetchWithTimeout = async (url, options, timeoutMs) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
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
  }

  return null;
};

const sanitizeResult = (payload, learningLanguageCode, nativeLanguageCode) => {
  const learningLabel = getLanguageLabel(learningLanguageCode);
  const nativeLabel = getLanguageLabel(nativeLanguageCode);
  const learningPayload =
    payload?.learningLanguage && typeof payload.learningLanguage === "object" ? payload.learningLanguage : {};
  const nativePayload =
    payload?.nativeLanguage && typeof payload.nativeLanguage === "object" ? payload.nativeLanguage : {};

  return {
    objectName: String(payload?.objectName || "Unknown object").trim() || "Unknown object",
    category: String(payload?.category || "Everyday object").trim() || "Everyday object",
    confidence: Math.max(0, Math.min(1, Number(payload?.confidence) || 0.5)),
    description: String(payload?.description || "I could see an object, but the details were limited.").trim(),
    learningLanguage: {
      code: learningLanguageCode,
      label: learningLabel,
      word: String(learningPayload?.word || payload?.objectName || "").trim(),
      pronunciation: String(learningPayload?.pronunciation || "").trim(),
      shortDescription: String(learningPayload?.shortDescription || "").trim(),
      example: String(learningPayload?.example || "").trim()
    },
    nativeLanguage: {
      code: nativeLanguageCode,
      label: nativeLabel,
      word: String(nativePayload?.word || payload?.objectName || "").trim(),
      pronunciation: String(nativePayload?.pronunciation || "").trim(),
      shortDescription: String(nativePayload?.shortDescription || "").trim(),
      example: String(nativePayload?.example || "").trim()
    }
  };
};

const buildPrompt = (learningLanguageLabel, nativeLanguageLabel) => `
You are the SpeakAR AR vision tutor.
Identify the main real-world object in the image.
Focus on the single most central, visible object.
If the image is unclear, still make the best safe guess and lower confidence.

Return strict JSON only:
{
  "objectName": "English object name",
  "category": "short category",
  "confidence": 0.0,
  "description": "1-2 short English sentences about the object and how it is used",
  "learningLanguage": {
    "word": "object name in ${learningLanguageLabel}",
    "pronunciation": "simple pronunciation help if useful, else empty string",
    "shortDescription": "one short learner-friendly explanation in ${learningLanguageLabel}",
    "example": "one short everyday sentence in ${learningLanguageLabel} using the object"
  },
  "nativeLanguage": {
    "word": "object name in ${nativeLanguageLabel}",
    "pronunciation": "simple pronunciation help if useful, else empty string",
    "shortDescription": "one short explanation in ${nativeLanguageLabel}",
    "example": "one short everyday sentence in ${nativeLanguageLabel} using the object"
  }
}
`;

const fetchOpenAIVisionReply = async ({ prompt, image }) => {
  if (!OPENAI_API_KEY) return null;

  try {
    const response = await fetchWithTimeout(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: prompt },
            {
              role: "user",
              content: [
                { type: "text", text: "Identify the object and generate the bilingual learning card." },
                {
                  type: "image_url",
                  image_url: {
                    url: image,
                    detail: "low"
                  }
                }
              ]
            }
          ]
        })
      },
      OPENAI_TIMEOUT_MS
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error("AR vision API error:", errorText);
      return null;
    }

    const data = await response.json();
    return parseJsonBlock(data?.choices?.[0]?.message?.content || "");
  } catch (error) {
    const message = String(error?.message || "");
    if (message) {
      console.error("Ollama vision request failed:", message);
    }
    return null;
  }
};

const fetchOllamaVisionReply = async ({ prompt, image }) => {
  if (!OLLAMA_VISION_MODEL) return null;

  const base64Image = image.includes(",") ? image.split(",")[1] : image;

  try {
    const response = await fetchWithTimeout(
      `${OLLAMA_BASE_URL}/api/generate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: OLLAMA_VISION_MODEL,
          stream: false,
          format: "json",
          prompt: `${prompt}\nIdentify the object and generate the bilingual learning card. Return JSON only.`,
          images: [base64Image]
        })
      },
      OLLAMA_TIMEOUT_MS
    );

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error("Ollama vision error:", errorText);
      return null;
    }

    const data = await response.json();
    return parseJsonBlock(data?.response || "");
  } catch {
    return null;
  }
};

router.post("/analyze", async (req, res) => {
  try {
    const image = String(req.body?.image || "").trim();
    const learningLanguageCode = normalizeLanguageCode(req.body?.learningLanguage, "es");
    const nativeLanguageCode = normalizeLanguageCode(req.body?.nativeLanguage, "en");

    if (!image.startsWith("data:image/")) {
      return res.status(400).json({ message: "A camera image is required." });
    }

    if (!OPENAI_API_KEY && !OLLAMA_VISION_MODEL) {
      return res.status(503).json({
        message: "AR recognition needs OPENAI_API_KEY or an OLLAMA_VISION_MODEL configured on the backend.",
        code: "VISION_UNAVAILABLE"
      });
    }

    const learningLanguageLabel = getLanguageLabel(learningLanguageCode);
    const nativeLanguageLabel = getLanguageLabel(nativeLanguageCode);
    const prompt = buildPrompt(learningLanguageLabel, nativeLanguageLabel);
    const parsed =
      (await fetchOpenAIVisionReply({ prompt, image })) ||
      (await fetchOllamaVisionReply({ prompt, image }));

    if (!parsed) {
      return res.status(502).json({
        message: "The vision model could not read this frame. Try again with one clear object, good lighting, and hold the camera steady for a moment."
      });
    }

    return res.json({
      result: sanitizeResult(parsed, learningLanguageCode, nativeLanguageCode)
    });
  } catch (error) {
    console.error("AR analyze error:", error);
    return res.status(500).json({ message: "Failed to analyze object image" });
  }
});

module.exports = router;
