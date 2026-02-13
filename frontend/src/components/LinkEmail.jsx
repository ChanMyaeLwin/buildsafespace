import { useState } from 'react';
import { useAuthStore } from '../store';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function LinkEmail() {
  const { t } = useTranslation();
  const { user, linkEmail } = useAuthStore();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: '',
    password: '',
    password_confirmation: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!user?.is_guest) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl">{t('already_registered')}</h2>
        <button onClick={() => navigate('/')} className="mt-4 text-blue-600">{t('go_home')}</button>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await linkEmail(formData.name, formData.email, formData.password, formData.password_confirmation);
      setSuccess(t('account_upgraded'));
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || t('failed_link_email'));
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh]">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-2">{t('secure_account')}</h2>
        <p className="text-gray-600 mb-6 text-sm">{t('link_email_desc')}</p>
        
        {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>}
        {success && <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{success}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder={t('name')}
            className="border p-2 rounded"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
          
          <input
            type="email"
            placeholder={t('email')}
            className="border p-2 rounded"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            required
          />
          
          <input
            type="password"
            placeholder={t('create_password')}
            className="border p-2 rounded"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            required
          />

          <input
            type="password"
            placeholder={t('confirm_password')}
            className="border p-2 rounded"
            value={formData.password_confirmation}
            onChange={(e) => setFormData({...formData, password_confirmation: e.target.value})}
            required
          />

          <button type="submit" className="bg-green-600 text-white p-2 rounded hover:bg-green-700 transition">
            {t('save_account')}
          </button>
          
          <button type="button" onClick={() => navigate('/')} className="text-gray-500 text-sm hover:underline">
            {t('skip_for_now')}
          </button>
        </form>
      </div>
    </div>
  );
}
