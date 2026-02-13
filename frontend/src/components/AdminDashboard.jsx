import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('/api/admin/stats');
      setStats(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load stats. Are you an admin?');
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading admin data...</div>;
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center mb-8">
        <button onClick={() => navigate('/settings')} className="mr-4 text-xl">←</button>
        <h2 className="text-3xl font-bold text-gray-800">Admin Dashboard</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Users" value={stats.users} icon="👥" color="bg-blue-100 text-blue-800" />
        <StatCard title="Mood Check-ins" value={stats.moods} icon="🎭" color="bg-purple-100 text-purple-800" />
        <StatCard title="Meditations" value={stats.meditations} icon="🧘" color="bg-green-100 text-green-800" />
      </div>

      <div className="bg-white p-6 rounded-xl shadow-md">
        <h3 className="text-xl font-bold mb-4">Top Moods</h3>
        <div className="space-y-4">
          {stats.top_moods.map((mood, index) => (
            <div key={index} className="flex items-center">
              <div className="w-12 text-3xl text-center">{mood.emoji}</div>
              <div className="flex-grow ml-4">
                <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full" 
                    style={{ width: `${(mood.count / stats.moods) * 100}%` }}
                  />
                </div>
              </div>
              <div className="w-16 text-right font-bold text-gray-600">{mood.count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className={`p-6 rounded-xl ${color} flex items-center shadow-sm`}>
      <div className="text-4xl mr-4">{icon}</div>
      <div>
        <p className="text-sm font-bold opacity-70 uppercase">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
    </div>
  );
}
