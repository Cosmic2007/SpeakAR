const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const ttsCache = new Map();
const MAX_CACHE_ITEMS = 500;

const languageCodeByAppLanguage = {
  telugu: "te-IN",
  malayalam: "ml-IN",
  hindi: "hi-IN",
  spanish: "es-ES",
  german: "de-DE",
  french: "fr-FR"
};

const getCacheKey = (langCode, text) =>
  crypto.createHash("sha1").update(`${langCode}|${text}`).digest("hex");

const setCache = (key, value) => {
  if (ttsCache.size >= MAX_CACHE_ITEMS) {
    const firstKey = ttsCache.keys().next().value;
    if (firstKey) ttsCache.delete(firstKey);
  }
  ttsCache.set(key, value);
};

router.get("/tts", async (req, res) => {
  try {
    const rawText = String(req.query?.text || "").trim();
    const rawLanguage = String(req.query?.language || "").trim().toLowerCase();

    if (!rawText) {
      return res.status(400).json({ message: "text is required" });
    }
    if (rawText.length > 220) {
      return res.status(400).json({ message: "text is too long (max 220 chars)" });
    }

    const languageCode = languageCodeByAppLanguage[rawLanguage];
    if (!languageCode) {
      return res.status(400).json({ message: "unsupported language" });
    }

    const apiKey = process.env.GOOGLE_CLOUD_TTS_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        message: "TTS backend not configured. Set GOOGLE_CLOUD_TTS_API_KEY on server."
      });
    }

    const cacheKey = getCacheKey(languageCode, rawText);
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      return res.json({
        provider: "google-tts-cache",
        mimeType: "audio/mp3",
        audioContent: cached
      });
    }

    const endpoint = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        input: { text: rawText },
        voice: { languageCode },
        audioConfig: { audioEncoding: "MP3", speakingRate: 0.9 }
      })
    });

    if (!response.ok) {
      const body = await response.text();
      return res.status(502).json({ message: `TTS provider error: ${body}` });
    }

    const data = await response.json();
    if (!data?.audioContent) {
      return res.status(502).json({ message: "TTS provider returned no audioContent" });
    }

    setCache(cacheKey, data.audioContent);

    return res.json({
      provider: "google-tts",
      mimeType: "audio/mp3",
      audioContent: data.audioContent
    });
  } catch (error) {
    return res.status(500).json({ message: `TTS server error: ${error.message}` });
  }
});

module.exports = router;
