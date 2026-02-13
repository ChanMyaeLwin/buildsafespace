import { BrowserRouter, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore, useAppStore } from './store';
import { useEffect } from 'react';
import Login from './components/Login';
import LinkEmail from './components/LinkEmail';
import ForgotPassword from './components/ForgotPassword';
import MoodCheckIn from './components/MoodCheckIn';
import Notes from './components/Notes';
import MeditationHub from './components/MeditationHub';
import BreathingExercise from './components/BreathingExercise';
import GroundingExercise from './components/GroundingExercise';
import MeditationTimer from './components/MeditationTimer';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import AdminDashboard from './components/AdminDashboard';
import MoodTrends from './components/MoodTrends';
import Resources from './components/Resources';
import Achievements from './components/Achievements';
import { NotificationService } from './services/NotificationService';

function Layout({ children }) {
  const { t, i18n } = useTranslation();
  const { isOnline } = useAppStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow p-4 flex justify-between items-center sticky top-0 z-50">
        <Link to="/" className="text-xl font-bold text-blue-600">Safe Space</Link>
        <div className="flex gap-4 items-center">
          {!isOnline && <span className="text-red-500 font-bold text-sm border border-red-500 px-2 rounded">{t('offline')}</span>}
          <div className="flex gap-2">
             <button onClick={() => changeLanguage('en')} className={`px-2 py-1 text-sm rounded ${i18n.language === 'en' ? 'bg-blue-100' : ''}`}>EN</button>
             <button onClick={() => changeLanguage('my')} className={`px-2 py-1 text-sm rounded ${i18n.language === 'my' ? 'bg-blue-100' : ''}`}>MY</button>
          </div>
          {isAuthenticated ? (
            <div className="flex gap-4 items-center">
                {user?.is_guest && (
                    <Link to="/link-email" className="text-sm bg-yellow-100 text-yellow-800 px-2 py-1 rounded hover:bg-yellow-200">
                        {t('link_email')}
                    </Link>
                )}
            </div>
          ) : (
            <Link to="/login" className="text-blue-600 font-medium">{t('login')}</Link>
          )}
        </div>
      </nav>
      <main className="p-4 max-w-4xl mx-auto">
        {children}
      </main>
    </div>
  );
}

function Home() {
    // Redirect to Dashboard if logged in, else show Landing
    const { isAuthenticated } = useAuthStore();
    return isAuthenticated ? <Dashboard /> : <Navigate to="/login" />;
}

function ProtectedRoute({ children, adminOnly = false }) {
    const { isAuthenticated, user } = useAuthStore();
    if (!isAuthenticated) return <Navigate to="/login" />;
    if (adminOnly && !user?.is_admin) return <Navigate to="/" />;
    return children;
}

export default function App() {
  const { checkAuth } = useAuthStore();
  
  useEffect(() => {
    checkAuth();
    // Start notification reminder check
    NotificationService.startReminderCheck();
  }, []);

  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/link-email" element={
              <ProtectedRoute>
                  <LinkEmail />
              </ProtectedRoute>
          } />
          <Route path="/mood-checkin" element={
              <ProtectedRoute>
                  <MoodCheckIn />
              </ProtectedRoute>
          } />
          <Route path="/notes" element={
              <ProtectedRoute>
                  <Notes />
              </ProtectedRoute>
          } />
          <Route path="/meditation" element={
              <ProtectedRoute>
                  <MeditationHub />
              </ProtectedRoute>
          } />
          <Route path="/meditation/breathing" element={
              <ProtectedRoute>
                  <BreathingExercise />
              </ProtectedRoute>
          } />
          <Route path="/meditation/grounding" element={
              <ProtectedRoute>
                  <GroundingExercise />
              </ProtectedRoute>
          } />
          <Route path="/meditation/timer" element={
              <ProtectedRoute>
                  <MeditationTimer />
              </ProtectedRoute>
          } />
          <Route path="/mood-trends" element={
              <ProtectedRoute>
                  <MoodTrends />
              </ProtectedRoute>
          } />
          <Route path="/resources" element={
              <ProtectedRoute>
                  <Resources />
              </ProtectedRoute>
          } />
          <Route path="/achievements" element={
              <ProtectedRoute>
                  <Achievements />
              </ProtectedRoute>
          } />
          <Route path="/settings" element={
              <ProtectedRoute>
                  <Settings />
              </ProtectedRoute>
          } />
          <Route path="/admin" element={
              <ProtectedRoute adminOnly>
                  <AdminDashboard />
              </ProtectedRoute>
          } />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
