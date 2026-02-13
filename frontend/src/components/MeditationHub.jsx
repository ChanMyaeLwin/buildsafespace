import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { useLiveQuery } from 'dexie-react-hooks';
import { AnalyticsService } from '../services/AnalyticsService';
import { useAuthStore } from '../store';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export default function MeditationHub() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [meditationStats, setMeditationStats] = useState(null);
  
  // Fetch history
  const history = useLiveQuery(async () => {
    return await db.meditations.orderBy('completed_at').reverse().limit(5).toArray();
  });

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user]);

  const loadStats = async () => {
    const stats = await AnalyticsService.getMeditationStats(user.id);
    setMeditationStats(stats);
  };

  const formatDate = (isoString) => {
    return new Date(isoString).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t('meditation_hub')}</h2>
        <button onClick={() => navigate(-1)} className="text-gray-500">✕</button>
      </div>

      {/* Stats */}
      {meditationStats && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-purple-50 p-3 rounded-xl text-center border border-purple-100">
            <div className="text-2xl font-bold text-purple-600">{meditationStats.totalSessions}</div>
            <div className="text-xs text-purple-700">{t('sessions')}</div>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl text-center border border-blue-100">
            <div className="text-2xl font-bold text-blue-600">{meditationStats.totalMinutes}</div>
            <div className="text-xs text-blue-700">{t('minutes')}</div>
          </div>
          <div className="bg-orange-50 p-3 rounded-xl text-center border border-orange-100">
            <div className="text-2xl font-bold text-orange-600">{meditationStats.streak}</div>
            <div className="text-xs text-orange-700">{t('day_streak')}</div>
          </div>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div 
            onClick={() => navigate('/meditation/timer')}
            className="p-6 rounded-xl bg-purple-50 border border-purple-100 hover:shadow-md cursor-pointer transition flex flex-col items-center text-center"
        >
            <div className="text-5xl mb-4">⏱️</div>
            <h3 className="font-bold text-lg text-purple-800">{t('meditation_timer')}</h3>
            <p className="text-sm text-purple-600 mt-2">{t('meditation_timer_desc')}</p>
        </div>

        <div 
            onClick={() => navigate('/meditation/breathing')}
            className="p-6 rounded-xl bg-blue-50 border border-blue-100 hover:shadow-md cursor-pointer transition flex flex-col items-center text-center"
        >
            <div className="text-5xl mb-4">🌬️</div>
            <h3 className="font-bold text-lg text-blue-800">{t('breathing_exercise')}</h3>
            <p className="text-sm text-blue-600 mt-2">{t('breathing_desc')}</p>
        </div>

        <div 
            onClick={() => navigate('/meditation/grounding')}
            className="p-6 rounded-xl bg-green-50 border border-green-100 hover:shadow-md cursor-pointer transition flex flex-col items-center text-center"
        >
            <div className="text-5xl mb-4">🌳</div>
            <h3 className="font-bold text-lg text-green-800">{t('grounding_exercise')}</h3>
            <p className="text-sm text-green-600 mt-2">{t('grounding_desc')}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="font-bold text-gray-700 mb-4 border-b pb-2">{t('recent_sessions')}</h3>
        {!history || history.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-4">{t('no_sessions')}</p>
        ) : (
            <div className="space-y-3">
                {history.map(session => (
                    <div key={session.id} className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-2">
                            <span>
                              {session.type === 'breathing' ? '🌬️' : 
                               session.type === 'grounding' ? '🌳' : 
                               session.type === 'timer' ? '⏱️' : '🧘'}
                            </span>
                            <span className="capitalize font-medium">{session.type}</span>
                        </div>
                        <div className="text-gray-500">
                            {session.duration ? `${session.duration}${t('min')}` : 
                             session.duration_seconds ? `${session.duration_seconds}s` : 
                             t('completed')} • {formatDate(session.completed_at)}
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}
