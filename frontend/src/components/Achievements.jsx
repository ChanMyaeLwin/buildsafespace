import { useState, useEffect } from 'react';
import { useAuthStore } from '../store';
import { AchievementService } from '../services/AchievementService';
import { useNavigate } from 'react-router-dom';

export default function Achievements() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAchievements();
  }, [user]);

  const loadAchievements = async () => {
    if (!user) return;
    
    const [achievementsData, statsData] = await Promise.all([
      AchievementService.getAllAchievements(user.id),
      AchievementService.getUserStats(user.id)
    ]);
    
    setAchievements(achievementsData);
    setStats(statsData);
    setLoading(false);
  };

  if (loading) {
    return <div className="p-4 text-center">Loading achievements...</div>;
  }

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const progress = ((unlockedCount / achievements.length) * 100).toFixed(0);

  return (
    <div className="p-4 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4 text-xl">←</button>
        <h2 className="text-2xl font-bold">Achievements</h2>
      </div>

      {/* Progress Overview */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 rounded-xl text-white shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-3xl font-bold">{unlockedCount}/{achievements.length}</h3>
            <p className="text-purple-100 text-sm">Achievements Unlocked</p>
          </div>
          <div className="text-5xl">🏆</div>
        </div>
        <div className="w-full bg-purple-300 rounded-full h-3">
          <div 
            className="bg-white h-3 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-purple-100 text-xs mt-2">{progress}% Complete</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-xl shadow border text-center">
            <div className="text-3xl font-bold text-blue-600">{stats.streak}</div>
            <div className="text-xs text-gray-600">Day Streak 🔥</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow border text-center">
            <div className="text-3xl font-bold text-green-600">{stats.totalMoods}</div>
            <div className="text-xs text-gray-600">Check-ins 📊</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow border text-center">
            <div className="text-3xl font-bold text-purple-600">{stats.totalMeditations}</div>
            <div className="text-xs text-gray-600">Meditations 🧘</div>
          </div>
          <div className="bg-white p-4 rounded-xl shadow border text-center">
            <div className="text-3xl font-bold text-yellow-600">{stats.totalNotes}</div>
            <div className="text-xs text-gray-600">Journal Entries 📝</div>
          </div>
        </div>
      )}

      {/* Achievements List */}
      <div className="space-y-3">
        <h3 className="font-bold text-gray-700">All Achievements</h3>
        {achievements.map((achievement) => (
          <div 
            key={achievement.id}
            className={`p-4 rounded-xl border transition ${
              achievement.unlocked 
                ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 shadow' 
                : 'bg-gray-50 border-gray-200 opacity-60'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`text-4xl ${achievement.unlocked ? '' : 'grayscale opacity-40'}`}>
                {achievement.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-gray-800">{achievement.title}</h4>
                  {achievement.unlocked && <span className="text-xs bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full font-bold">✓ UNLOCKED</span>}
                </div>
                <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
                {achievement.unlocked && achievement.unlockedAt && (
                  <p className="text-xs text-gray-500 mt-2">
                    Unlocked on {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
