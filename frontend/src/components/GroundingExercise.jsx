import { useState } from 'react';
import { db } from '../db';
import { SyncService } from '../services/SyncService';
import { useAuthStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const STEPS = [
  { count: 5, labelKey: "things_see", icon: "👀", color: "bg-red-100 text-red-800" },
  { count: 4, labelKey: "things_touch", icon: "✋", color: "bg-orange-100 text-orange-800" },
  { count: 3, labelKey: "things_hear", icon: "👂", color: "bg-yellow-100 text-yellow-800" },
  { count: 2, labelKey: "things_smell", icon: "👃", color: "bg-green-100 text-green-800" },
  { count: 1, labelKey: "thing_taste", icon: "👅", color: "bg-blue-100 text-blue-800" },
];

export default function GroundingExercise() {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const handleNext = async () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      await finishSession();
    }
  };

  const finishSession = async () => {
    setCompleted(true);
    try {
        await SyncService.createItem(db.meditations, {
            user_id: user?.id,
            type: 'grounding',
            duration_seconds: 0, // Not timed
            completed_at: new Date().toISOString()
        });
    } catch (e) {
        console.error("Failed to save session", e);
    }
  };

  if (completed) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 animate-fade-in">
            <h2 className="text-3xl font-bold mb-4 text-green-600">{t('you_are_here')}</h2>
            <p className="text-gray-600 mb-8">{t('grounding_complete')}</p>
            <button 
                onClick={() => navigate('/meditation')}
                className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold shadow-lg"
            >
                {t('done')}
            </button>
        </div>
    );
  }

  const step = STEPS[currentStep];

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-6 max-w-md mx-auto">
      <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
        <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-500" 
            style={{ width: `${((currentStep) / STEPS.length) * 100}%` }}
        />
      </div>

      <div className={`text-6xl mb-6 p-6 rounded-full ${step.color} shadow-lg transition-all duration-500 transform hover:scale-110`}>
        {step.icon}
      </div>

      <h2 className="text-4xl font-bold mb-2 text-gray-800">{step.count}</h2>
      <h3 className="text-xl font-medium text-gray-600 mb-8">{t(step.labelKey)}</h3>

      <p className="text-gray-500 mb-8 text-center text-sm">
        {t('take_time')}
      </p>

      <button
        onClick={handleNext}
        className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold text-lg shadow-md hover:bg-blue-700 transition"
      >
        {t('next')}
      </button>
    </div>
  );
}
