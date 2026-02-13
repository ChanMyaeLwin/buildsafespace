import { useState, useEffect } from 'react';
import { useAuthStore } from '../store';
import { AnalyticsService } from '../services/AnalyticsService';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function MoodTrends() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState(30);
  const [trends, setTrends] = useState([]);
  const [distribution, setDistribution] = useState([]);
  const [tags, setTags] = useState([]);
  const [insights, setInsights] = useState([]);
  const [weeklyComparison, setWeeklyComparison] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [timeRange, user]);

  const loadData = async () => {
    if (!user) return;
    
    setLoading(true);
    const [trendsData, distData, tagsData, insightsData, weeklyData] = await Promise.all([
      AnalyticsService.getMoodTrends(user.id, timeRange),
      AnalyticsService.getMoodDistribution(user.id, timeRange),
      AnalyticsService.getTagFrequency(user.id, timeRange),
      AnalyticsService.getInsights(user.id),
      AnalyticsService.getWeeklyComparison(user.id)
    ]);
    
    setTrends(trendsData);
    setDistribution(distData);
    setTags(tagsData);
    setInsights(insightsData);
    setWeeklyComparison(weeklyData);
    setLoading(false);
  };

  if (loading) {
    return <div className="p-4 text-center">{t('loading_analytics')}</div>;
  }

  return (
    <div className="p-4 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <button onClick={() => navigate(-1)} className="mr-4 text-xl">←</button>
          <h2 className="text-2xl font-bold">{t('mood_trends')}</h2>
        </div>
        
        {/* Time Range Selector */}
        <select 
          value={timeRange} 
          onChange={(e) => setTimeRange(Number(e.target.value))}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value={7}>{t('last_7_days')}</option>
          <option value={30}>{t('last_30_days')}</option>
          <option value={90}>{t('last_90_days')}</option>
        </select>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="space-y-3">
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
                <div className="text-3xl">{insight.icon}</div>
                <div>
                  <h3 className="font-bold text-gray-800">{insight.title}</h3>
                  <p className="text-sm text-gray-600">{insight.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Weekly Comparison */}
      {weeklyComparison && (
        <div className="bg-white p-5 rounded-xl shadow border">
          <h3 className="font-bold text-gray-800 mb-4">{t('weekly_comparison')}</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{weeklyComparison.thisWeek.avg}</div>
              <div className="text-xs text-gray-600">{t('this_week')}</div>
              <div className="text-xs text-gray-500">{weeklyComparison.thisWeek.count} {t('entries')}</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-600">{weeklyComparison.lastWeek.avg}</div>
              <div className="text-xs text-gray-600">{t('last_week')}</div>
              <div className="text-xs text-gray-500">{weeklyComparison.lastWeek.count} {t('entries')}</div>
            </div>
          </div>
          {weeklyComparison.change !== 0 && (
            <div className={`mt-3 text-center text-sm font-medium ${weeklyComparison.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {weeklyComparison.change > 0 ? '↑' : '↓'} {Math.abs(weeklyComparison.change).toFixed(1)} {t('from_last_week')}
            </div>
          )}
        </div>
      )}

      {/* Mood Distribution */}
      <div className="bg-white p-5 rounded-xl shadow border">
        <h3 className="font-bold text-gray-800 mb-4">{t('mood_distribution')}</h3>
        {distribution.length > 0 ? (
          <div className="space-y-3">
            {distribution.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="text-3xl">{item.emoji}</div>
                <div className="flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{item.count} {t('times')}</span>
                    <span className="text-sm text-gray-500">{item.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">{t('no_mood_data')}</p>
        )}
      </div>

      {/* Top Feelings */}
      {tags.length > 0 && (
        <div className="bg-white p-5 rounded-xl shadow border">
          <h3 className="font-bold text-gray-800 mb-4">{t('top_feelings_title')}</h3>
          <div className="flex flex-wrap gap-2">
            {tags.slice(0, 10).map((tag, idx) => (
              <div 
                key={idx}
                className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
              >
                #{tag.tag} <span className="text-purple-500">({tag.count})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trend Chart (Simple Bar Chart) */}
      <div className="bg-white p-5 rounded-xl shadow border">
        <h3 className="font-bold text-gray-800 mb-4">{t('daily_average')}</h3>
        {trends.length > 0 ? (
          <div className="space-y-2">
            {trends.slice(-14).map((day, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="text-xs text-gray-500 w-20 text-right">
                  {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-6 relative overflow-hidden">
                      <div 
                        className={`h-6 rounded-full transition-all ${
                          day.avgScore >= 4 ? 'bg-green-500' :
                          day.avgScore >= 3 ? 'bg-blue-500' :
                          day.avgScore >= 2 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${(day.avgScore / 5) * 100}%` }}
                      />
                    </div>
                    <div className="text-sm font-bold w-8">{day.avgScore.toFixed(1)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">{t('no_trend_data')}</p>
        )}
      </div>
    </div>
  );
}
