import { DataService } from '../services/DataService';
import { useAuthStore, useAppStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import PasscodeSetup from './PasscodeSetup';
import { NotificationService } from '../services/NotificationService';

export default function Settings() {
  const { logout, user } = useAuthStore();
  const { remindersEnabled, toggleReminders, language, setLanguage } = useAppStore();
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const [importStatus, setImportStatus] = useState('');
  const [showPasscodeSetup, setShowPasscodeSetup] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState({ hour: 20, minute: 0 });
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const notifEnabled = await NotificationService.isEnabled();
    setNotificationsEnabled(notifEnabled);
    
    const time = await NotificationService.getReminderSettings();
    setReminderTime(time);

    // Load dark mode preference
    const darkModeSetting = localStorage.getItem('darkMode') === 'true';
    setDarkMode(darkModeSetting);
    if (darkModeSetting) {
      document.documentElement.classList.add('dark');
    }
  };

  const handleEnableNotifications = async () => {
    const granted = await NotificationService.requestPermission();
    setNotificationsEnabled(granted);
    if (granted) {
      await NotificationService.setDailyReminder(reminderTime.hour, reminderTime.minute);
    }
  };

  const handleReminderTimeChange = async (hour, minute) => {
    setReminderTime({ hour, minute });
    if (notificationsEnabled) {
      await NotificationService.setDailyReminder(hour, minute);
    }
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', newMode);
    if (newMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleExport = async () => {
    await DataService.exportData();
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (confirm("Importing will merge data into your current database. Continue?")) {
        try {
            await DataService.importData(file);
            setImportStatus('Import successful!');
            setTimeout(() => setImportStatus(''), 3000);
        } catch (err) {
            setImportStatus('Import failed.');
        }
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const changeLanguage = (lng) => {
      setLanguage(lng);
      i18n.changeLanguage(lng);
  };

  if (showPasscodeSetup) {
      return <PasscodeSetup onComplete={() => setShowPasscodeSetup(false)} onClose={() => setShowPasscodeSetup(false)} />;
  }

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex items-center mb-6">
        <button onClick={() => navigate(-1)} className="mr-4 text-xl">←</button>
        <h2 className="text-2xl font-bold">Settings</h2>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div className="p-4 border-b">
            <h3 className="font-bold text-gray-700 mb-1">Preferences</h3>
        </div>
        
        <div className="p-4 border-b flex justify-between items-center">
            <span>Language</span>
            <div className="flex gap-2">
                <button 
                    onClick={() => changeLanguage('en')}
                    className={`px-3 py-1 rounded text-sm ${language === 'en' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
                >
                    English
                </button>
                <button 
                    onClick={() => changeLanguage('my')}
                    className={`px-3 py-1 rounded text-sm ${language === 'my' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}
                >
                    Myanmar
                </button>
            </div>
        </div>

        <div className="p-4 border-b flex justify-between items-center">
            <span>Dark Mode</span>
            <button 
                onClick={toggleDarkMode}
                className={`w-12 h-6 rounded-full p-1 transition-colors ${darkMode ? 'bg-blue-500' : 'bg-gray-300'}`}
            >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${darkMode ? 'translate-x-6' : ''}`} />
            </button>
        </div>

        <div className="p-4 border-b">
            <div className="flex justify-between items-center mb-3">
                <span>Push Notifications</span>
                <button 
                    onClick={handleEnableNotifications}
                    className={`w-12 h-6 rounded-full p-1 transition-colors ${notificationsEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
                >
                    <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${notificationsEnabled ? 'translate-x-6' : ''}`} />
                </button>
            </div>
            {notificationsEnabled && (
                <div className="mt-3 pl-4 border-l-2 border-blue-200">
                    <label className="block text-sm text-gray-600 mb-2">Daily Reminder Time</label>
                    <div className="flex gap-2 items-center">
                        <input 
                            type="number" 
                            min="0" 
                            max="23" 
                            value={reminderTime.hour}
                            onChange={(e) => handleReminderTimeChange(parseInt(e.target.value), reminderTime.minute)}
                            className="w-16 border rounded px-2 py-1 text-sm"
                        />
                        <span>:</span>
                        <input 
                            type="number" 
                            min="0" 
                            max="59" 
                            value={reminderTime.minute}
                            onChange={(e) => handleReminderTimeChange(reminderTime.hour, parseInt(e.target.value))}
                            className="w-16 border rounded px-2 py-1 text-sm"
                        />
                    </div>
                </div>
            )}
        </div>

        <div className="p-4">
             <button onClick={() => setShowPasscodeSetup(true)} className="text-blue-600 font-medium">
                 Manage Passcode
             </button>
        </div>
      </div>

      {user?.is_admin && (
          <div className="bg-white rounded-lg shadow overflow-hidden mb-6 border-l-4 border-purple-500">
              <div className="p-4 flex justify-between items-center">
                  <div>
                      <h3 className="font-bold text-gray-700">Admin Dashboard</h3>
                      <p className="text-xs text-gray-500">View app statistics</p>
                  </div>
                  <button onClick={() => navigate('/admin')} className="bg-purple-100 text-purple-700 px-4 py-2 rounded-lg text-sm font-bold">
                      Open
                  </button>
              </div>
          </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
        <div className="p-4 border-b">
            <h3 className="font-bold text-gray-700 mb-1">Account</h3>
            <p className="text-sm text-gray-500">{user?.email || 'Guest User'}</p>
        </div>
        
        {user?.is_guest && (
            <div className="p-4 bg-yellow-50 border-b border-yellow-100">
                <p className="text-sm text-yellow-800 mb-2">You are using a guest account. Link an email to prevent data loss.</p>
                <button onClick={() => navigate('/link-email')} className="text-sm font-bold text-yellow-900 underline">Link Email</button>
            </div>
        )}

        <div className="p-4">
            <button onClick={handleLogout} className="text-red-600 font-medium w-full text-left">Log Out</button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b">
            <h3 className="font-bold text-gray-700">Data Management</h3>
        </div>
        <div className="p-4 space-y-4">
            <div>
                <button onClick={handleExport} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 w-full">
                    Export Backup (JSON)
                </button>
                <p className="text-xs text-gray-500 mt-1">Download a copy of your moods, notes, and history.</p>
            </div>
            
            <div className="border-t pt-4">
                <label className="block bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 w-full text-center cursor-pointer">
                    Import Backup
                    <input type="file" accept=".json" onChange={handleImport} className="hidden" />
                </label>
                {importStatus && <p className={`text-xs mt-1 text-center ${importStatus.includes('failed') ? 'text-red-500' : 'text-green-500'}`}>{importStatus}</p>}
            </div>
        </div>
      </div>
      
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
      
      <div className="mt-8 text-center text-xs text-gray-400">
        Build Safe Space v1.0
      </div>
    </div>
  );
}
