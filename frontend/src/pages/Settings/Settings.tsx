import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { apiUrl } from '../../lib/api';

type LanguageOption = {
  code: string;
  name: string;
};

const fallbackLanguages: LanguageOption[] = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'French' },
  { code: 'kn', name: 'Kannada' },
  { code: 'hi', name: 'Hindi' },
  { code: 'te', name: 'Telugu' }
];

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { settings, updateSettings, user, setUser, setPreferredLanguage } = useApp();
  const [username, setUsername] = useState('');
  const [learningLanguage, setLearningLanguage] = useState('es');
  const [nativeLanguage, setNativeLanguage] = useState('en');
  const [languages, setLanguages] = useState<LanguageOption[]>(fallbackLanguages);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (!user) return;
    setUsername(user.name || '');
    setLearningLanguage(user.learningLanguage || 'es');
    setNativeLanguage(user.nativeLanguage || 'en');
  }, [user]);

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await fetch(apiUrl('/api/languages'));
        if (!response.ok) {
          return;
        }

        const data = await response.json();
        if (!Array.isArray(data?.languages)) {
          return;
        }

        const nextLanguages = data.languages
          .map((lang: { code?: string; name?: string }) => ({
            code: String(lang.code || '').toLowerCase().trim(),
            name: String(lang.name || '').trim()
          }))
          .filter((lang: LanguageOption) => lang.code && lang.name);

        if (nextLanguages.length > 0) {
          const merged = [...fallbackLanguages];
          for (const lang of nextLanguages) {
            if (!merged.find((item) => item.code === lang.code)) {
              merged.push(lang);
            }
          }
          setLanguages(merged);
        }
      } catch {
        // Keep fallback list if request fails.
      }
    };

    fetchLanguages();
  }, []);

  const saveProfile = async () => {
    if (!user) return;
    const trimmedName = username.trim();
    if (trimmedName.length < 2) {
      setProfileError('Name must be at least 2 characters.');
      setProfileMessage('');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      setProfileError('You are not signed in.');
      setProfileMessage('');
      return;
    }

    try {
      setSavingProfile(true);
      setProfileError('');
      setProfileMessage('');

      const response = await fetch(apiUrl('/api/auth/profile'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          username: trimmedName,
          learningLanguage,
          nativeLanguage
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to update profile');
      }

      const data = await response.json();
      setUser(data.user);
      setPreferredLanguage((data.user.learningLanguage || learningLanguage) as any);
      updateSettings({ language: data.user.learningLanguage || learningLanguage });
      setProfileMessage('Profile updated successfully.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update profile';
      setProfileError(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const signOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-800 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400">Customize your app experience</p>
      </div>

      <div className="card p-4">
        <h2 className="font-semibold text-gray-800 dark:text-white mb-4">Profile Details</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="input"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Learning Language
            </label>
            <select
              value={learningLanguage}
              onChange={(e) => setLearningLanguage(e.target.value)}
              className="input"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Native Language
            </label>
            <select
              value={nativeLanguage}
              onChange={(e) => setNativeLanguage(e.target.value)}
              className="input"
            >
              {languages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={saveProfile}
            disabled={savingProfile}
            className="w-full py-3 bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold rounded-xl disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>

          {profileMessage && (
            <p className="text-sm text-green-600 dark:text-green-400">{profileMessage}</p>
          )}
          {profileError && (
            <p className="text-sm text-red-600 dark:text-red-400">{profileError}</p>
          )}
        </div>
      </div>

      <div className="card p-4">
        <h2 className="font-semibold text-gray-800 dark:text-white mb-4">Appearance</h2>

        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
          <div>
            <p className="font-medium text-gray-800 dark:text-white">Dark Mode</p>
            <p className="text-sm text-gray-500">Switch between light and dark theme</p>
          </div>
          <button
            onClick={() => updateSettings({ darkMode: !settings.darkMode })}
            className={`w-14 h-8 rounded-full transition-colors ${settings.darkMode ? 'bg-primary-500' : 'bg-gray-300'}`}
          >
            <div className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${settings.darkMode ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      <div className="card p-4">
        <h2 className="font-semibold text-gray-800 dark:text-white mb-4">Notifications</h2>

        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
          <div>
            <p className="font-medium text-gray-800 dark:text-white">Push Notifications</p>
            <p className="text-sm text-gray-500">Receive daily reminders and updates</p>
          </div>
          <button
            onClick={() => updateSettings({ notifications: !settings.notifications })}
            className={`w-14 h-8 rounded-full transition-colors ${settings.notifications ? 'bg-primary-500' : 'bg-gray-300'}`}
          >
            <div className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${settings.notifications ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
          <div>
            <p className="font-medium text-gray-800 dark:text-white">Sound Effects</p>
            <p className="text-sm text-gray-500">Play sounds for achievements and feedback</p>
          </div>
          <button
            onClick={() => updateSettings({ soundEffects: !settings.soundEffects })}
            className={`w-14 h-8 rounded-full transition-colors ${settings.soundEffects ? 'bg-primary-500' : 'bg-gray-300'}`}
          >
            <div className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${settings.soundEffects ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between py-3">
          <div>
            <p className="font-medium text-gray-800 dark:text-white">Haptic Feedback</p>
            <p className="text-sm text-gray-500">Vibration feedback on interactions</p>
          </div>
          <button
            onClick={() => updateSettings({ hapticFeedback: !settings.hapticFeedback })}
            className={`w-14 h-8 rounded-full transition-colors ${settings.hapticFeedback ? 'bg-primary-500' : 'bg-gray-300'}`}
          >
            <div className={`w-6 h-6 bg-white rounded-full shadow transform transition-transform ${settings.hapticFeedback ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      <div className="card p-4">
        <h2 className="font-semibold text-gray-800 dark:text-white mb-4">Account</h2>

        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-left"
        >
          <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
            <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-gray-800 dark:text-white">Sign Out</p>
            <p className="text-sm text-gray-500">Sign out of your account</p>
          </div>
        </button>
      </div>

      <div className="text-center py-4">
        <p className="text-sm text-gray-500 dark:text-gray-400">SpeakAR v1.0.0</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Made with ❤️ for language learners</p>
      </div>
    </div>
  );
};

export default Settings;
