import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'patient', language: 'am' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success(i18n.language === 'am' ? 'ምዝገባ ተሳክቷል!' : 'Registration successful!');
      navigate('/pregnancy-setup');
    } catch (err) {
      toast.error(err.message || t('error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-500 via-primary-500 to-rose-400 flex flex-col">
      <div className="flex justify-end p-4">
        <button onClick={() => i18n.changeLanguage(i18n.language === 'am' ? 'en' : 'am')}
          className="bg-white/20 backdrop-blur text-white px-3 py-1 rounded-full text-sm font-medium">
          {i18n.language === 'am' ? 'English' : 'አማርኛ'}
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-2 pb-8">
        <div className="text-center text-white mb-6 animate-fade-in">
          <div className="text-5xl mb-2">👶</div>
          <h1 className="text-3xl font-display font-bold">
            {i18n.language === 'am' ? 'ተመዝገቡ' : 'Create Account'}
          </h1>
          <p className={`mt-1 opacity-80 ${i18n.language === 'am' ? 'font-amharic' : ''}`}>
            {i18n.language === 'am' ? 'አዲስ መለያ ይፍጠሩ' : 'Join MamaLine today'}
          </p>
        </div>

        <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-6 animate-slide-up">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('name')}</label>
              <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400 transition-all"
                placeholder={i18n.language === 'am' ? 'ሙሉ ስምዎ' : 'Full name'} required />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('email')}</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400 transition-all"
                placeholder="you@example.com" required />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('phone')}</label>
              <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400 transition-all"
                placeholder="+251..." />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('password')}</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400 transition-all pr-10"
                  placeholder="••••••••" required minLength={6} />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('language')}</label>
              <div className="flex gap-2">
                {['am', 'en'].map(lang => (
                  <button key={lang} type="button" onClick={() => setForm({...form, language: lang})}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${form.language === lang ? 'bg-primary-600 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
                    {lang === 'am' ? 'አማርኛ' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                {i18n.language === 'am' ? 'ሚና' : 'I am a'}
              </label>
              <div className="flex gap-2">
                {[
                  { value: 'patient', label: i18n.language === 'am' ? 'ሕሙምኛ' : 'Patient', emoji: '🤰' },
                  { value: 'healthcare_worker', label: i18n.language === 'am' ? 'ሐኪም' : 'Doctor', emoji: '👩‍⚕️' }
                ].map(opt => (
                  <button key={opt.value} type="button" onClick={() => setForm({...form, role: opt.value})}
                    className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${form.role === opt.value ? 'bg-primary-600 text-white shadow-md' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
                    {opt.emoji} {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-primary-600 to-rose-500 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all disabled:opacity-60 shadow-lg shadow-primary-200 mt-2">
              {loading ? (
                <span className="flex gap-1">{[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>)}</span>
              ) : (<><UserPlus size={16} /> {t('register')}</>)}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
            {t('haveAccount')}{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:underline">{t('loginHere')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
