import { apiUrl } from "../lib/api";

export interface ARObjectData {
  objectName: string;
  category: string;
  targetLanguage: string;
  translation: string;
  ipa: string;
  pronunciation: string;
  difficulty: string;
  xp: number;
  exampleSentence: string;
  audioFile?: string;
  imageLabel?: string;
  confidenceThreshold?: number;
  boundingBoxColor?: string;
}

export const fetchARObjectData = async (
  objectName: string,
  targetLanguage: string = "spanish"
): Promise<ARObjectData> => {
  const token = localStorage.getItem("token");
  const cleanName = encodeURIComponent(objectName.trim());
  const cleanLang = encodeURIComponent(targetLanguage.trim());

  const response = await fetch(apiUrl(`/api/ar/${cleanName}?targetLanguage=${cleanLang}`), {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch AR object data for '${objectName}'`);
  }

  const result = await response.json();
  return result.data;
};

export const recordLearnedObject = async (
  objectName: string,
  targetLanguage: string,
  xpEarned: number = 20
): Promise<{ success: boolean; xpEarned: number }> => {
  const token = localStorage.getItem("token");
  const response = await fetch(apiUrl("/api/ar/learn"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify({
      objectName,
      targetLanguage,
      xpEarned
    })
  });

  if (!response.ok) {
    throw new Error("Failed to record learned AR object");
  }

  return await response.json();
};
