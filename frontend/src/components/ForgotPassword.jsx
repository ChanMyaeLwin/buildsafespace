import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('');
    setError('');
    
    // Note: This requires backend implementation of forgot-password logic
    // Usually Laravel Breeze/Jetstream provides this, but we are building manual API.
    // For now, we will stub the UI.
    try {
        // await axios.post('/forgot-password', { email });
        setStatus(t('reset_link_sent'));
    } catch (err) {
        setError(t('unable_to_process'));
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">{t('reset_password')}</h2>
        <p className="text-gray-600 mb-6 text-sm">{t('reset_password_desc')}</p>
        
        {status && <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{status}</div>}
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="email"
            placeholder={t('email')}
            className="border p-2 rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <button type="submit" className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 transition">
            {t('send_reset_link')}
          </button>
          
          <Link to="/login" className="text-center text-blue-600 text-sm hover:underline">
            {t('back_to_login')}
          </Link>
        </form>
      </div>
    </div>
  );
}
