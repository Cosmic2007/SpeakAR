import { useApp } from "../../context/AppContext";
import { languageLabels, supportedLanguages } from "../../learning/vocabularyData";

const LanguageSelector: React.FC = () => {
  const { preferredLanguage, setPreferredLanguage } = useApp();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="preferred-language" className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
        Language
      </label>
      <select
        id="preferred-language"
        value={preferredLanguage}
        onChange={(event) => setPreferredLanguage(event.target.value as typeof preferredLanguage)}
        className="rounded-xl border border-white/70 bg-white/80 px-3 py-2 text-sm font-medium text-gray-700 transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/35 dark:border-gray-700 dark:bg-gray-900/70 dark:text-gray-100"
      >
        {supportedLanguages.map((language) => (
          <option key={language} value={language}>
            {languageLabels[language]}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;
