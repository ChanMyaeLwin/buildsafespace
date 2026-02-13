import { useState } from 'react';
import { useAuthStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Login() {
  const { login, guestLogin, register } = useAuthStore();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegistering) {
        await register(formData.name, formData.email, formData.password, formData.password_confirmation);
      } else {
        await login(formData.email, formData.password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  const handleGuest = async () => {
    try {
      await guestLogin();
      navigate('/');
    } catch (err) {
      setError('Guest login failed');
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {isRegistering ? t('register') : t('login')}
        </h2>
        
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {isRegistering && (
            <input
              type="text"
              name="name"
              autoComplete="name"
              placeholder={t('name')}
              className="border p-2 rounded"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          )}
          
          <input
            type="email"
            name="email"
            autoComplete="email"
            placeholder={t('email')}
            className="border p-2 rounded"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />
          
          <input
            type="password"
            name="password"
            autoComplete={isRegistering ? "new-password" : "current-password"}
            placeholder={t('password')}
            className="border p-2 rounded"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            required
          />

          {isRegistering && (
            <input
              type="password"
              name="password_confirmation"
              autoComplete="new-password"
              placeholder={t('confirm_password')}
              className="border p-2 rounded"
              value={formData.password_confirmation}
              onChange={(e) => setFormData({...formData, password_confirmation: e.target.value})}
              required
            />
          )}

          <button type="submit" className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition">
            {isRegistering ? t('register') : t('login')}
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-2">
           <button 
             onClick={() => setIsRegistering(!isRegistering)}
             className="text-blue-600 hover:underline text-sm text-center"
           >
             {isRegistering ? t('already_have_account') : t('need_account_register')}
           </button>

           <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">{t('or')}</span>
              <div className="flex-grow border-t border-gray-300"></div>
           </div>

           <button 
             onClick={handleGuest}
             className="bg-gray-200 text-gray-800 p-2 rounded hover:bg-gray-300 transition"
           >
             {t('continue_as_guest')}
           </button>
           
           {!isRegistering && (
             <button onClick={() => navigate('/forgot-password')} className="text-gray-500 text-sm text-center mt-2 hover:underline">
               {t('forgot_password')}
             </button>
           )}
        </div>
      </div>
    </div>
  );
}
