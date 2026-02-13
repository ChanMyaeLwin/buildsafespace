import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SyncService } from '../services/SyncService';
import { db } from '../db';
import { getResponse } from '../services/ResponseLibrary';
import { useAuthStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { AchievementService } from '../services/AchievementService';

const EMOJIS = ['😢', '😡', '😐', '🙂', '😄'];
const TAGS = ['anxious', 'scared', 'tired', 'hopeful', 'stressed', 'calm'];

export default function MoodCheckIn() {
  const { t, i18n } = useTranslation();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Input, 2: Response
  const [moodData, setMoodData] = useState({
    emoji: '😐',
    score: 3,
    tags: [],
    note: ''
  });
  const [response, setResponse] = useState(null);

  const handleTagToggle = (tag) => {
    setMoodData(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) 
        ? prev.tags.filter(t => t !== tag)
        : [...prev.tags, tag]
    }));
  };

  const handleSubmit = async () => {
    // 1. Get Response
    const result = getResponse(moodData.score, moodData.emoji, moodData.tags, i18n.language);
    setResponse(result);

    // 2. Save to Dexie (SyncService)
    try {
      await SyncService.createItem(db.moods, {
        user_id: user?.id, // Might be null if guest, backend handles it or we filter on push
        emoji: moodData.emoji,
        score: moodData.score,
        tags: moodData.tags, // Array stored as is (Dexie handles it)
        note: moodData.note,
        occurred_at: new Date().toISOString()
      });
      
      // 3. Check for achievements
      if (user) {
        await AchievementService.checkAchievements(user.id);
      }
      
      // Trigger sync if online handled by Store/Service
      setStep(2);
    } catch (e) {
      console.error("Failed to save mood", e);
      alert("Failed to save. Please try again.");
    }
  };

  if (step === 2 && response) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center animate-fade-in">
        <div className={`p-8 rounded-xl shadow-lg max-w-md w-full ${response.type === 'crisis' ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200'} border`}>
          <div className="text-6xl mb-4">{moodData.emoji}</div>
          <h2 className="text-2xl font-bold mb-2">{response.title}</h2>
          <p className="text-gray-700 mb-6 text-lg">{response.body}</p>
          
          <button 
            onClick={() => navigate('/')}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            {response.action}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-lg shadow-md mt-4">
      <h2 className="text-2xl font-bold mb-6 text-center">{t('how_feeling')}</h2>
      
      {/* 1. Emoji Select */}
      <div className="flex justify-between mb-8 px-2">
        {EMOJIS.map(emoji => (
          <button
            key={emoji}
            onClick={() => setMoodData({...moodData, emoji})}
            className={`text-4xl p-2 rounded-full transition transform hover:scale-110 ${moodData.emoji === emoji ? 'bg-blue-100 ring-2 ring-blue-300' : ''}`}
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* 2. Intensity Slider */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">{t('intensity')} (1-5)</label>
        <input 
          type="range" 
          min="1" 
          max="5" 
          value={moodData.score} 
          onChange={(e) => setMoodData({...moodData, score: parseInt(e.target.value)})}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{t('low')}</span>
          <span>{t('high')}</span>
        </div>
      </div>

      {/* 3. Tags */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">{t('tags')}</label>
        <div className="flex flex-wrap gap-2">
          {TAGS.map(tag => (
            <button
              key={tag}
              onClick={() => handleTagToggle(tag)}
              className={`px-3 py-1 rounded-full text-sm border transition ${moodData.tags.includes(tag) ? 'bg-blue-600 text-white border-blue-600' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-blue-400'}`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Note */}
      <div className="mb-8">
         <textarea
           placeholder={t('add_note')}
           className="w-full border p-3 rounded-lg h-24 focus:ring-2 focus:ring-blue-500 outline-none"
           value={moodData.note}
           onChange={(e) => setMoodData({...moodData, note: e.target.value})}
         />
      </div>

      <button 
        onClick={handleSubmit}
        className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition shadow-lg transform active:scale-95"
      >
        {t('check_in')}
      </button>
    </div>
  );
}
