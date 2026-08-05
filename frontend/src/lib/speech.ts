import { Language, speechLanguageCodes } from "../learning/vocabularyData";
import { apiUrl } from "./api";

type SpeakResult =
  | { ok: true; voiceLang: string; provider: "backend" | "browser" }
  | { ok: false; reason: "unsupported" | "no_voice" | "failed"; message: string };

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const loadVoices = async (): Promise<SpeechSynthesisVoice[]> => {
  if (!("speechSynthesis" in window)) return [];

  let voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) return voices;

  await wait(250);
  voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) return voices;

  await wait(400);
  return window.speechSynthesis.getVoices();
};

const pickVoice = (
  voices: SpeechSynthesisVoice[],
  targetLangCode: string
): SpeechSynthesisVoice | null => {
  const exact = voices.find((voice) => voice.lang.toLowerCase() === targetLangCode.toLowerCase());
  if (exact) return exact;

  const langPrefix = targetLangCode.split("-")[0].toLowerCase();
  const prefixMatch = voices.find((voice) => voice.lang.toLowerCase().startsWith(`${langPrefix}-`));
  if (prefixMatch) return prefixMatch;

  return null;
};

export const speakInLanguage = async (text: string, language: Language): Promise<SpeakResult> => {
  try {
    const ttsResponse = await fetch(
      apiUrl(`/api/tts?language=${encodeURIComponent(language)}&text=${encodeURIComponent(text)}`)
    );

    if (ttsResponse.ok) {
      const ttsData = await ttsResponse.json();
      if (ttsData?.audioContent) {
        const audio = new Audio(`data:${ttsData.mimeType || "audio/mp3"};base64,${ttsData.audioContent}`);
        await audio.play();
        return { ok: true, voiceLang: speechLanguageCodes[language], provider: "backend" };
      }
    }
  } catch (_error) {
    // Continue to browser fallback when backend audio is not available.
  }

  if (!("speechSynthesis" in window)) {
    return { ok: false, reason: "unsupported", message: "Speech is not supported in this browser." };
  }

  try {
    const targetLangCode = speechLanguageCodes[language];
    const voices = await loadVoices();
    const selectedVoice = pickVoice(voices, targetLangCode);

    if (!selectedVoice) {
      return {
        ok: false,
        reason: "no_voice",
        message: `No installed voice found for ${targetLangCode}. Install that language voice in OS/browser settings.`
      };
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLangCode;
    utterance.voice = selectedVoice;
    utterance.rate = 0.9;
    utterance.pitch = 1;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    return { ok: true, voiceLang: selectedVoice.lang, provider: "browser" };
  } catch (_error) {
    return { ok: false, reason: "failed", message: "Failed to play pronunciation audio." };
  }
};
