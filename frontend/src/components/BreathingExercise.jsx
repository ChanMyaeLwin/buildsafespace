import { useState, useEffect, useRef } from 'react';
import { db } from '../db';
import { SyncService } from '../services/SyncService';
import { useAuthStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { AchievementService } from '../services/AchievementService';
import { useTranslation } from 'react-i18next';

const PRESETS = [
  { label: '30s', seconds: 30 },
  { label: '1m', seconds: 60 },
  { label: '3m', seconds: 180 },
  { label: '5m', seconds: 300 },
];

const BREATHING_PATTERNS = [
  { nameKey: 'box_breathing', inhale: 4, hold1: 4, exhale: 4, hold2: 4, descKey: 'box_breathing_desc' },
  { nameKey: 'relaxation_478', inhale: 4, hold1: 7, exhale: 8, hold2: 0, descKey: 'relaxation_478_desc' },
  { nameKey: 'simple_breathing', inhale: 4, hold1: 0, exhale: 6, hold2: 0, descKey: 'simple_breathing_desc' },
];

export default function BreathingExercise() {
  const { t } = useTranslation();
  const [duration, setDuration] = useState(60);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState('Ready');
  const [phaseTime, setPhaseTime] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [selectedPattern, setSelectedPattern] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const startTimeRef = useRef(null);
  const audioContextRef = useRef(null);

  const pattern = BREATHING_PATTERNS[selectedPattern];

  useEffect(() => {
    setTimeLeft(duration);
  }, [duration]);

  // Main timer countdown
  useEffect(() => {
    if (!isActive || timeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          finishSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, timeLeft]);

  // Breathing cycle animation
  useEffect(() => {
    if (!isActive) {
      setPhase('Ready');
      setPhaseTime(0);
      return;
    }

    startTimeRef.current = Date.now();
    
    const updatePhase = () => {
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const cycleTime = pattern.inhale + pattern.hold1 + pattern.exhale + pattern.hold2;
      const cyclePosition = elapsed % cycleTime;

      let currentPhase = 'Inhale';
      let currentPhaseTime = 0;
      let timeInPhase = cyclePosition;

      if (timeInPhase < pattern.inhale) {
        currentPhase = 'Breathe In';
        currentPhaseTime = pattern.inhale - timeInPhase;
      } else if (timeInPhase < pattern.inhale + pattern.hold1) {
        currentPhase = pattern.hold1 > 0 ? 'Hold' : 'Breathe In';
        currentPhaseTime = pattern.inhale + pattern.hold1 - timeInPhase;
      } else if (timeInPhase < pattern.inhale + pattern.hold1 + pattern.exhale) {
        currentPhase = 'Breathe Out';
        currentPhaseTime = pattern.inhale + pattern.hold1 + pattern.exhale - timeInPhase;
      } else {
        currentPhase = pattern.hold2 > 0 ? 'Hold' : 'Breathe Out';
        currentPhaseTime = cycleTime - timeInPhase;
      }

      setPhase(currentPhase);
      setPhaseTime(Math.ceil(currentPhaseTime));

      // Play sound on phase change
      if (soundEnabled && Math.ceil(currentPhaseTime) === Math.floor(currentPhaseTime)) {
        playTone(currentPhase);
      }
    };

    const interval = setInterval(updatePhase, 100);
    updatePhase(); // Initial call

    return () => clearInterval(interval);
  }, [isActive, pattern, soundEnabled]);

  const playTone = (phase) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Different tones for different phases
    if (phase === 'Breathe In') {
      oscillator.frequency.value = 440; // A4
    } else if (phase === 'Breathe Out') {
      oscillator.frequency.value = 330; // E4
    } else {
      oscillator.frequency.value = 523; // C5
    }

    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
  };

  const finishSession = async () => {
    setIsActive(false);
    setCompleted(true);
    try {
      await SyncService.createItem(db.meditations, {
        user_id: user?.id,
        type: 'breathing',
        duration_seconds: duration,
        pattern: t(pattern.nameKey),
        completed_at: new Date().toISOString()
      });

      // Check achievements
      if (user) {
        await AchievementService.checkAchievements(user.id);
      }
    } catch (e) {
      console.error("Failed to save session", e);
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
    if (!isActive) {
      setTimeLeft(duration);
    }
  };

  const getCircleScale = () => {
    if (!isActive) return 1;
    if (phase === 'Breathe In') return 1.5;
    if (phase === 'Breathe Out') return 0.8;
    return phase === 'Hold' && phaseTime > 0 ? 1.5 : 1.2;
  };

  const getCircleColor = () => {
    if (phase === 'Breathe In') return 'from-blue-400 to-blue-600';
    if (phase === 'Breathe Out') return 'from-purple-400 to-purple-600';
    return 'from-indigo-400 to-indigo-600';
  };

  if (completed) {
    const minutes = Math.floor(duration / 60);
    const plural = duration >= 120 ? 's' : '';
    
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center p-6 animate-fade-in">
        <div className="text-6xl mb-4">✨</div>
        <h2 className="text-3xl font-bold mb-2 text-green-600">{t('well_done')}</h2>
        <p className="text-gray-600 mb-2">{t('completed_breathing', { minutes, plural })}</p>
        <p className="text-sm text-gray-500 mb-8">{t('pattern')}: {t(pattern.nameKey)}</p>
        <div className="flex gap-4">
          <button 
            onClick={() => {
              setCompleted(false);
              setTimeLeft(duration);
            }}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            {t('practice_again')}
          </button>
          <button 
            onClick={() => navigate('/meditation')}
            className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
          >
            {t('back_to_hub')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 bg-gradient-to-b from-blue-50 to-purple-50 overflow-x-hidden">
      <div className="max-w-2xl mx-auto flex flex-col items-center py-4">
        {/* Header */}
        <div className="w-full mb-6">
          <button onClick={() => navigate(-1)} className="text-gray-600 mb-3 flex items-center gap-1 hover:text-gray-800">
            ← {t('back')}
          </button>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-800">{t('breathing_exercise')}</h2>
          <p className="text-gray-600 text-sm mt-1">{t(pattern.descKey)}</p>
        </div>

        {/* Main breathing circle */}
        <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center my-6">
          {/* Outer glow ring */}
          <div 
            className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 opacity-30 blur-xl transition-all duration-1000 ease-in-out"
            style={{ 
              transform: `scale(${getCircleScale()})`,
            }}
          />
          
          {/* Main breathing circle */}
          <div 
            className={`relative w-48 h-48 sm:w-64 sm:h-64 rounded-full bg-gradient-to-br ${getCircleColor()} shadow-2xl flex flex-col items-center justify-center text-white transition-all duration-[${phase === 'Breathe In' ? '4000' : phase === 'Breathe Out' ? '6000' : '4000'}ms] ease-in-out`}
            style={{ 
              transform: `scale(${getCircleScale()})`,
            }}
          >
            {/* Phase instruction */}
            <div className="text-2xl sm:text-3xl font-bold mb-2">
              {phase === 'Ready' ? t('ready') : 
               phase === 'Breathe In' ? t('breathe_in') : 
               phase === 'Breathe Out' ? t('breathe_out') : 
               t('hold')}
            </div>
            
            {/* Phase countdown */}
            {isActive && phaseTime > 0 && (
              <div className="text-5xl sm:text-6xl font-bold opacity-90">{phaseTime}</div>
            )}
            
            {/* Ready state */}
            {!isActive && (
              <div className="text-base sm:text-lg opacity-80">{t('press_start')}</div>
            )}
          </div>

          {/* Breathing guide text */}
          {isActive && (
            <div className="absolute -bottom-8 sm:-bottom-12 text-center w-full px-4">
              <p className="text-xs sm:text-sm text-gray-600 animate-pulse">
                {phase === 'Breathe In' && t('fill_lungs')}
                {phase === 'Breathe Out' && t('release_tension')}
                {phase === 'Hold' && t('stay_calm')}
              </p>
            </div>
          )}
        </div>

        {/* Timer display */}
        <div className="text-4xl sm:text-5xl font-mono text-gray-800 my-6 font-bold">
          {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
        </div>

        {/* Pattern selector (only when not active) */}
        {!isActive && (
          <div className="w-full mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('breathing_pattern')}</label>
            <div className="grid grid-cols-1 gap-2">
              {BREATHING_PATTERNS.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedPattern(idx)}
                  className={`p-3 rounded-lg text-left transition ${
                    selectedPattern === idx 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'bg-white text-gray-700 border border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="font-semibold text-sm sm:text-base">{t(p.nameKey)}</div>
                  <div className={`text-xs ${selectedPattern === idx ? 'text-blue-100' : 'text-gray-500'}`}>
                    {t(p.descKey)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Duration selector (only when not active) */}
        {!isActive && (
          <div className="flex flex-wrap gap-2 sm:gap-3 mb-4 justify-center">
            {PRESETS.map(p => (
              <button
                key={p.label}
                onClick={() => { setDuration(p.seconds); setTimeLeft(p.seconds); }}
                className={`px-4 sm:px-5 py-2 rounded-lg font-medium transition text-sm sm:text-base ${
                  duration === p.seconds 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white text-blue-600 border border-blue-200 hover:bg-blue-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}

        {/* Sound toggle */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`w-12 h-6 rounded-full p-1 transition-colors ${
              soundEnabled ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          >
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
              soundEnabled ? 'translate-x-6' : ''
            }`} />
          </button>
          <span className="text-sm text-gray-600">{t('sound_cues')}</span>
        </div>

        {/* Start/Stop button */}
        <button
          onClick={toggleTimer}
          className={`w-full py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg shadow-lg transition transform active:scale-95 ${
            isActive 
              ? 'bg-red-500 text-white hover:bg-red-600' 
              : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
          }`}
        >
          {isActive ? t('stop') : t('start_breathing')}
        </button>

        {/* Tips */}
        {!isActive && (
          <div className="mt-6 w-full bg-white p-4 rounded-lg shadow border border-blue-100">
            <h3 className="font-semibold text-gray-800 mb-2">💡 {t('tips')}</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• {t('tip_1')}</li>
              <li>• {t('tip_2')}</li>
              <li>• {t('tip_3')}</li>
              <li>• {t('tip_4')}</li>
              <li>• {t('tip_5')}</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
