import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { achievements, languages } from '../../data/mockData';

const Profile: React.FC = () => {
  const { user, setUser } = useApp();
  const navigate = useNavigate();

  if (!user) return null;

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  const progressPercentage = (user.currentXP / user.xpToNextLevel) * 100;
  const learningLanguage = languages.find((lang) => lang.code === user.learningLanguage?.toLowerCase());
  const nativeLanguage = languages.find((lang) => lang.code === user.nativeLanguage?.toLowerCase());
  const learningLanguageName = learningLanguage?.name || user.learningLanguage || 'Language';
  const nativeLanguageName = nativeLanguage?.name || user.nativeLanguage || 'Language';
  const learningLanguageFlag = learningLanguage?.flag || '🌐';
  const nativeLanguageFlag = nativeLanguage?.flag || '🌐';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-800 dark:text-white">Profile</h1>
          <p className="text-gray-500 dark:text-gray-400">Your learning progress</p>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign Out
        </button>
      </div>

      {/* Profile Header */}
      <div className="card p-6 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative inline-block">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="w-24 h-24 rounded-full object-cover border-4 border-primary-500" />
          ) : (
            <div className="w-24 h-24 rounded-full border-4 border-primary-500 bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-3xl font-bold text-primary-600 dark:text-primary-300">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="absolute bottom-0 right-0 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white font-bold border-2 border-white">
            {user.level}
          </div>
        </motion.div>
        <h2 className="mt-4 text-xl font-bold text-gray-800 dark:text-white">{user.name}</h2>
        <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
        
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600 dark:text-gray-400">Level {user.level}</span>
            <span className="text-gray-600 dark:text-gray-400">{user.currentXP}/{user.xpToNextLevel} XP</span>
          </div>
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-primary-500 to-secondary-500" initial={{ width: 0 }} animate={{ width: `${progressPercentage}%` }} transition={{ duration: 1 }} />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{user.totalXP}</p>
          <p className="text-xs text-gray-500">Total XP</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-orange-500">{user.streak} 🔥</p>
          <p className="text-xs text-gray-500">Day Streak</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-secondary-500">{user.achievements.length}</p>
          <p className="text-xs text-gray-500">Achievements</p>
        </div>
      </div>

      {/* Languages */}
      <div className="card p-4">
        <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Languages</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{learningLanguageFlag}</span>
              <div>
                <p className="font-medium text-gray-800 dark:text-white">{learningLanguageName}</p>
                <p className="text-xs text-gray-500">Learning</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full text-xs">B1 Intermediate</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{nativeLanguageFlag}</span>
              <div>
                <p className="font-medium text-gray-800 dark:text-white">{nativeLanguageName}</p>
                <p className="text-xs text-gray-500">Native</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div>
        <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Achievements</h3>
        <div className="grid grid-cols-4 gap-3">
          {achievements.slice(0, 8).map((achievement, index) => (
            <motion.div key={achievement.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }} className="aspect-square card p-3 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white mb-1">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">{achievement.title}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
