import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import { SyncService } from '../services/SyncService';
import { db } from '../db';
import { AchievementService } from '../services/AchievementService';
import { useTranslation } from 'react-i18next';

const AMBIENT_SOUNDS = [
  { id: 'none', nameKey: 'none', icon: '🔇' },
  { id: 'rain', nameKey: 'rain', icon: '🌧️' },
  { id: 'ocean', nameKey: 'ocean', icon: '🌊' },
  { id: 'forest', nameKey: 'forest', icon: '🌲' },
  { id: 'fire', nameKey: 'fire', icon: '🔥' }
];

const DURATIONS = [5, 10, 15, 20, 30];

export default function MeditationTimer() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [duration, setDuration] = useState(10);
  const [selectedSound, setSelectedSound] = useState('none');
  const [isActive, setIsActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(duration * 60);
  const [isComplete, setIsComplete] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    setTimeLeft(duration * 60);
  }, [duration]);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeLeft]);

  const handleComplete = async () => {
    setIsActive(false);
    setIsComplete(true);

    // Play completion sound
    try {
      const audio = new Audio('/notification.mp3');
      audio.play().catch(() => {});
    } catch (e) {}

    // Save meditation session
    await SyncService.createItem(db.meditations, {
      user_id: user?.id,
      type: 'timer',
      duration: duration,
      ambient_sound: selectedSound,
      completed_at: new Date().toISOString()
    });

    // Check achievements
    if (user) {
      await AchievementService.checkAchievements(user.id);
    }
  };

  const handleStart = () => {
    setIsActive(true);
    setIsComplete(false);
  };

  const handlePause = () => {
    setIsActive(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(duration * 60);
    setIsComplete(false);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;

  if (isComplete) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center">
        <div className="bg-green-50 p-8 rounded-xl shadow-lg max-w-md w-full border border-green-200">
          <div className="text-6xl mb-4">✨</div>
          <h2 className="text-2xl font-bold mb-2 text-green-800">{t('session_complete')}</h2>
          <p className="text-gray-700 mb-6">
            {t('meditated_for', { duration })}
          </p>
          <div className="space-y-3">
            <button 
              onClick={handleReset}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition"
            >
              {t('meditate_again')}
            </button>
            <button 
              onClick={() => navigate('/meditation')}
              className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition"
            >
              {t('back_to_hub')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4 text-xl">←</button>
        <h2 className="text-2xl font-bold">{t('meditation_timer')}</h2>
      </div>

      {/* Timer Display */}
      <div className="bg-gradient-to-br from-purple-500 to-blue-500 p-8 rounded-xl shadow-lg text-white text-center relative overflow-hidden">
        {/* Progress Ring */}
        <svg className="absolute inset-0 w-full h-full" style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="8"
          />
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke="white"
            strokeWidth="8"
            strokeDasharray={`${progress * 2.83} 283`}
            strokeLinecap="round"
            className="transition-all duration-1000"
          />
        </svg>

        <div className="relative z-10">
          <div className="text-7xl font-bold mb-2">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
          <div className="text-purple-100 text-sm">
            {isActive ? t('meditating') : t('ready_to_begin')}
          </div>
        </div>
      </div>

      {/* Controls */}
      {!isActive && timeLeft === duration * 60 && (
        <div className="space-y-4">
          {/* Duration Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('duration')}</label>
            <div className="flex gap-2 flex-wrap">
              {DURATIONS.map(dur => (
                <button
                  key={dur}
                  onClick={() => setDuration(dur)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    duration === dur 
                      ? 'bg-purple-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {dur} {t('min')}
                </button>
              ))}
            </div>
          </div>

          {/* Ambient Sound Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('ambient_sound')}</label>
            <div className="grid grid-cols-3 gap-2">
              {AMBIENT_SOUNDS.map(sound => (
                <button
                  key={sound.id}
                  onClick={() => setSelectedSound(sound.id)}
                  className={`p-3 rounded-lg text-center transition ${
                    selectedSound === sound.id 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <div className="text-2xl mb-1">{sound.icon}</div>
                  <div className="text-xs font-medium">{t(sound.nameKey)}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        {!isActive && timeLeft === duration * 60 ? (
          <button 
            onClick={handleStart}
            className="flex-1 py-4 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700 transition shadow-lg"
          >
            {t('start_meditation')}
          </button>
        ) : (
          <>
            <button 
              onClick={isActive ? handlePause : handleStart}
              className="flex-1 py-4 bg-purple-600 text-white rounded-lg font-bold text-lg hover:bg-purple-700 transition shadow-lg"
            >
              {isActive ? t('pause') : t('resume')}
            </button>
            <button 
              onClick={handleReset}
              className="px-6 py-4 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300 transition"
            >
              {t('reset')}
            </button>
          </>
        )}
      </div>

      {/* Tips */}
      <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
        <h3 className="font-bold text-blue-900 mb-2">💡 {t('meditation_tips')}</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• {t('tip_meditation_1')}</li>
          <li>• {t('tip_meditation_2')}</li>
          <li>• {t('tip_meditation_3')}</li>
          <li>• {t('tip_meditation_4')}</li>
          <li>• {t('tip_meditation_5')}</li>
        </ul>
      </div>
    </div>
  );
}
