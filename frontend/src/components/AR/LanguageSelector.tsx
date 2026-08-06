import React from "react";

export interface LanguageOption {
  code: string;
  name: string;
  flag: string;
}

export const supportedLanguagesList: LanguageOption[] = [
  { code: "english", name: "English", flag: "🇬🇧" },
  { code: "spanish", name: "Spanish", flag: "🇪🇸" },
  { code: "french", name: "French", flag: "🇫🇷" },
  { code: "german", name: "German", flag: "🇩🇪" },
  { code: "italian", name: "Italian", flag: "🇮🇹" },
  { code: "portuguese", name: "Portuguese", flag: "🇵🇹" },
  { code: "hindi", name: "Hindi", flag: "🇮🇳" },
  { code: "telugu", name: "Telugu", flag: "🇮🇳" },
  { code: "kannada", name: "Kannada", flag: "🇮🇳" },
  { code: "japanese", name: "Japanese", flag: "🇯🇵" },
  { code: "korean", name: "Korean", flag: "🇰🇷" },
  { code: "chinese", name: "Chinese (Mandarin)", flag: "🇨🇳" }
];

interface LanguageSelectorProps {
  selectedLanguage: string;
  onChangeLanguage: (code: string) => void;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ selectedLanguage, onChangeLanguage }) => {
  return (
    <div className="flex items-center gap-2">
      <label className="text-xs font-semibold text-gray-300 hidden sm:inline">Target Language:</label>
      <select
        value={selectedLanguage.toLowerCase()}
        onChange={(e) => onChangeLanguage(e.target.value)}
        className="rounded-2xl bg-gray-900/90 border border-gray-700/80 px-3 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-md focus:border-cyan-400 focus:outline-none transition cursor-pointer"
      >
        {supportedLanguagesList.map((lang) => (
          <option key={lang.code} value={lang.code} className="bg-gray-900 text-white">
            {lang.flag} {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
};
