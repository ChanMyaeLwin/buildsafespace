import { useState, useEffect } from 'react';
import { DataService } from '../services/DataService';
import { useAuthStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { AnalyticsService } from '../services/AnalyticsService';
import { AchievementService } from '../services/AchievementService';
import { ResourcesLibrary } from '../services/ResourcesLibrary';
import { useTranslation } from 'react-i18next';

export default function Dashboard() {
  const [stats, setStats] = useState({ latestMood: null, streak: 0 });
  const [insights, setInsights] = useState([]);
  const [recentAchievements, setRecentAchievements] = useState([]);
  const [dailyAffirmation, setDailyAffirmation] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    loadStats();
    loadInsights();
    loadAchievements();
    setDailyAffirmation(ResourcesLibrary.getDailyAffirmation());
  }, [user]);

  const loadStats = async () => {
    const data = await DataService.getStats();
    setStats(data);
    setLoading(false);
  };

  const loadInsights = async () => {
    if (!user) return;
    const insightsData = await AnalyticsService.getInsights(user.id);
    setInsights(insightsData.slice(0, 2)); // Show top 2 insights
  };

  const loadAchievements = async () => {
    if (!user) return;
    const recent = await AchievementService.getRecentAchievements(user.id, 3);
    setRecentAchievements(recent);
  };

  if (loading) return <div className="p-4">{t('loading')}</div>;

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-gray-800">{t('hi')}, {user?.name || 'Friend'}</h2>
           <p className="text-gray-500 text-sm">{t('welcome_message')}</p>
        </div>
        <button onClick={() => navigate('/settings')} className="text-2xl p-2 rounded-full hover:bg-gray-100">⚙️</button>
      </div>

      {/* Daily Affirmation */}
      {dailyAffirmation && (
        <div className="bg-gradient-to-r from-pink-400 to-purple-500 p-5 rounded-xl text-white shadow-lg text-center">
          <div className="text-2xl mb-2">💫</div>
          <p className="text-sm font-medium italic">"{dailyAffirmation}"</p>
        </div>
      )}

      {/* Recent Achievements */}
      {recentAchievements.length > 0 && (
        <div 
          onClick={() => navigate('/achievements')}
          className="bg-gradient-to-r from-yellow-400 to-orange-400 p-4 rounded-xl shadow-lg cursor-pointer hover:shadow-xl transition"
        >
          <div className="flex items-center gap-3 text-white">
            <div className="text-3xl">🏆</div>
            <div className="flex-1">
              <div className="font-bold text-sm">{t('new_achievement')}</div>
              <div className="text-xs opacity-90">{recentAchievements[0].title}</div>
            </div>
            <div className="text-xl">→</div>
          </div>
        </div>
      )}

      {/* Insights */}
      {insights.length > 0 && (
        <div className="space-y-2">
          {insights.map((insight, idx) => (
            <div 
              key={idx}
              className={`p-4 rounded-xl border ${
                insight.type === 'positive' ? 'bg-green-50 border-green-200' :
                insight.type === 'concern' ? 'bg-red-50 border-red-200' :
                insight.type === 'improvement' ? 'bg-blue-50 border-blue-200' :
                'bg-purple-50 border-purple-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">{insight.icon}</div>
                <div>
                  <h3 className="font-bold text-sm text-gray-800">{insight.title}</h3>
                  <p className="text-xs text-gray-600">{insight.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Streak & Today's Mood */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 flex flex-col items-center justify-center">
           <div className="text-3xl font-bold text-orange-600 mb-1">{stats.streak} 🔥</div>
           <div className="text-xs text-orange-800 font-medium">{t('day_streak')}</div>
        </div>
        
        <div 
            onClick={() => navigate('/mood-checkin')}
            className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-100 transition"
        >
           {stats.latestMood ? (
             <>
               <div className="text-3xl mb-1">{stats.latestMood.emoji}</div>
               <div className="text-xs text-blue-800 font-medium">{t('todays_mood')}</div>
             </>
           ) : (
             <>
               <div className="text-3xl mb-1">➕</div>
               <div className="text-xs text-blue-800 font-medium">{t('check_in')}</div>
             </>
           )}
        </div>
      </div>

      {/* Quick Tools */}
      <div>
        <h3 className="font-bold text-gray-700 mb-3">{t('quick_tools')}</h3>
        <div className="grid grid-cols-3 gap-3">
            <ToolCard 
                icon="🌬️" 
                label={t('breathe')} 
                color="bg-purple-50 text-purple-700" 
                onClick={() => navigate('/meditation/breathing')} 
            />
            <ToolCard 
                icon="📝" 
                label={t('journal')} 
                color="bg-yellow-50 text-yellow-700" 
                onClick={() => navigate('/notes')} 
            />
            <ToolCard 
                icon="🌳" 
                label={t('ground')} 
                color="bg-green-50 text-green-700" 
                onClick={() => navigate('/meditation/grounding')} 
            />
        </div>
      </div>

      {/* New Features Row */}
      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => navigate('/mood-trends')}
          className="bg-white p-4 rounded-xl shadow border hover:shadow-lg transition text-left"
        >
          <div className="text-2xl mb-2">📊</div>
          <div className="font-bold text-sm text-gray-800">{t('mood_trends')}</div>
          <div className="text-xs text-gray-500">{t('view_insights')}</div>
        </button>
        <button 
          onClick={() => navigate('/resources')}
          className="bg-white p-4 rounded-xl shadow border hover:shadow-lg transition text-left"
        >
          <div className="text-2xl mb-2">📚</div>
          <div className="font-bold text-sm text-gray-800">{t('resources')}</div>
          <div className="text-xs text-gray-500">{t('coping_tools')}</div>
        </button>
      </div>

      {/* Weekly Reflection */}
      <WeeklyReflectionCard />

      {/* Buy Me a Coffee */}
      <a 
        href="https://buymeacoffee.com/chanmyaelwin" 
        target="_blank" 
        rel="noopener noreferrer"
        className="block bg-gradient-to-r from-yellow-400 to-orange-400 p-4 rounded-xl shadow-lg hover:shadow-xl transition text-center"
      >
        <div className="flex items-center justify-center gap-3 text-white">
          <div className="text-3xl">☕</div>
          <div>
            <div className="font-bold text-sm">Support This App</div>
            <div className="text-xs opacity-90">Buy me a coffee</div>
          </div>
        </div>
      </a>

    </div>
  );
}

function ToolCard({ icon, label, color, onClick }) {
    return (
        <button onClick={onClick} className={`${color} p-4 rounded-xl flex flex-col items-center justify-center shadow-sm hover:shadow-md transition`}>
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-xs font-bold">{label}</div>
        </button>
    );
}

function WeeklyReflectionCard() {
    const { t } = useTranslation();
    const [summary, setSummary] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        DataService.getWeeklySummary().then(setSummary);
    }, []);

    if (!summary || summary.totalEntries === 0) return null;

    return (
        <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100 relative overflow-hidden">
            <div className="relative z-10">
                <h3 className="font-bold text-indigo-900 mb-2">{t('weekly_snapshot')}</h3>
                <div className="flex justify-between items-end">
                    <div className="text-sm text-indigo-700">
                        <p>{t('avg_mood')}: <span className="font-bold">{summary.avgScore}/5</span></p>
                        <p>{t('entries')}: <span className="font-bold">{summary.totalEntries}</span></p>
                        {summary.topTags.length > 0 && (
                            <p className="mt-1">{t('top_feelings')}: {summary.topTags.join(', ')}</p>
                        )}
                    </div>
                </div>
            </div>
            {/* Decor */}
            <div className="absolute -right-4 -bottom-4 text-9xl opacity-10">📊</div>
        </div>
    );
}
