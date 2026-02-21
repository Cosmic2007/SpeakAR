import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { LeaderboardEntry } from '../../types';
import { apiUrl } from '../../lib/api';

const Leaderboard: React.FC = () => {
  const { user } = useApp();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadLeaderboard = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setEntries([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError('');
        const response = await fetch(apiUrl('/api/auth/leaderboard'), {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Failed to load leaderboard');
        }

        const data = await response.json();
        setEntries(Array.isArray(data.entries) ? data.entries : []);
      } catch {
        setError('Unable to load leaderboard right now.');
      } finally {
        setIsLoading(false);
      }
    };

    loadLeaderboard();
  }, []);

  const visibleEntries = useMemo(
    () => entries.slice(0, 10),
    [entries]
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-display font-bold text-gray-800 dark:text-white">Leaderboard</h1>
          <p className="text-gray-500 dark:text-gray-400">Loading rankings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-800 dark:text-white">Leaderboard</h1>
        <p className="text-gray-500 dark:text-gray-400">See how you rank against other learners</p>
      </div>

      {error && (
        <div className="card p-4 text-sm text-red-600 dark:text-red-400">{error}</div>
      )}

      {!error && visibleEntries.length === 0 && (
        <div className="card p-4 text-sm text-gray-600 dark:text-gray-300">
          No leaderboard data yet.
        </div>
      )}

      {!error && visibleEntries.length > 0 && (
        <>
          <div className="flex items-end justify-center gap-4 pb-8">
            {visibleEntries.slice(0, 3).map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex flex-col items-center ${index === 0 ? 'order-2' : index === 1 ? 'order-1' : 'order-3'}`}
              >
                <div className="relative">
                  {entry.avatar ? (
                    <img src={entry.avatar} alt={entry.name} className={`w-16 h-16 rounded-full object-cover border-4 ${index === 0 ? 'border-yellow-400 w-20 h-20' : index === 1 ? 'border-gray-300' : 'border-orange-400'}`} />
                  ) : (
                    <div className={`w-16 h-16 rounded-full border-4 bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-xl font-bold text-primary-600 dark:text-primary-300 ${index === 0 ? 'border-yellow-400 w-20 h-20' : index === 1 ? 'border-gray-300' : 'border-orange-400'}`}>
                      {entry.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className={`absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-gray-300' : 'bg-orange-400'} text-white`}>
                    {entry.rank}
                  </div>
                </div>
                <p className="mt-3 font-semibold text-gray-800 dark:text-white text-sm">{entry.name.split(' ')[0]}</p>
                <p className="text-xs text-gray-500">Lvl {entry.level}</p>
              </motion.div>
            ))}
          </div>

          <div className="space-y-3">
            {visibleEntries.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`card p-4 flex items-center gap-4 ${entry.isCurrentUser || entry.id === user?.id ? 'ring-2 ring-primary-500' : ''}`}
              >
                <div className={`w-8 text-center font-bold ${entry.rank <= 3 ? 'text-yellow-500' : 'text-gray-500'}`}>{entry.rank}</div>
                {entry.avatar ? (
                  <img src={entry.avatar} alt={entry.name} className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/50 flex items-center justify-center text-sm font-bold text-primary-600 dark:text-primary-300">
                    {entry.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-medium text-gray-800 dark:text-white">{entry.name}</p>
                  <p className="text-xs text-gray-500">Level {entry.level} • {entry.streak} day streak</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary-600 dark:text-primary-400">{entry.xp.toLocaleString()} XP</p>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Leaderboard;
