import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { t, i18n } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const heroBg = import.meta.env.VITE_LOGIN_BG_URL || 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1800&q=80';
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form);
      toast.success(i18n.language === 'am' ? 'እንኳን ደህና መጡ!' : 'Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || t('error'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const demos = {
      patient: { email: 'patient@antenatal.et', password: 'patient123456' },
      admin: { email: 'admin@antenatal.et', password: 'admin123456' },
      doctor: { email: 'doctor@antenatal.et', password: 'doctor123456' }
    };
    setForm(demos[role]);
  };

  return (
    <div
      className="min-h-screen relative flex flex-col overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(120deg, rgba(13, 18, 31, 0.78), rgba(161, 98, 7, 0.55)), url(${heroBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(245,158,11,0.25),transparent_35%),radial-gradient(circle_at_80%_70%,rgba(14,165,233,0.22),transparent_35%)]" />

      {/* Language toggle */}
      <div className="relative z-10 flex justify-end p-4">
        <button
          onClick={() => i18n.changeLanguage(i18n.language === 'am' ? 'en' : 'am')}
          className="bg-white/20 backdrop-blur-md text-white px-3 py-1 rounded-full text-sm font-medium border border-white/20"
        >
          {i18n.language === 'am' ? 'English' : 'አማርኛ'}
        </button>
      </div>

      {/* Hero */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pt-2 pb-8">
        <div className="text-center text-white mb-8 animate-fade-in max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-xs uppercase tracking-[0.18em] border border-white/20 mb-5">
            Maternal Care Ethiopia
          </span>
          <h1 className="text-4xl md:text-5xl font-display font-bold leading-tight">{t('appName')}</h1>
          <p className={`mt-3 opacity-90 text-base md:text-lg ${i18n.language === 'am' ? 'font-amharic' : ''}`}>
            {t('appSubtitle')}
          </p>
        </div>

        {/* Card */}
        <div className="w-full max-w-sm bg-white/96 dark:bg-gray-800/95 backdrop-blur-md rounded-3xl shadow-2xl p-6 animate-slide-up border border-white/30">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-1">{t('login')}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
            {i18n.language === 'am' ? 'ወደ መለያዎ ይግቡ' : 'Sign in to your account'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">{t('email')}</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-amber-100 dark:border-gray-600 bg-amber-50/70 dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-sm"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">{t('password')}</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-amber-100 dark:border-gray-600 bg-amber-50/70 dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all text-sm pr-10"
                  placeholder="••••••••"
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-600 via-orange-500 to-rose-500 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all disabled:opacity-60 shadow-lg shadow-orange-200"
            >
              {loading ? (
                <span className="flex gap-1">
                  {[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>)}
                </span>
              ) : (<><LogIn size={16} /> {t('login')}</>)}
            </button>
          </form>

          {/* Demo buttons */}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <p className="text-xs text-center text-gray-500 dark:text-gray-400 mb-2">Demo Login:</p>
            <div className="flex gap-2">
              {['patient', 'doctor', 'admin'].map(role => (
                <button key={role} onClick={() => fillDemo(role)}
                  className="flex-1 py-1.5 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-amber-50 dark:hover:bg-primary-900/30 text-gray-600 dark:text-gray-300 hover:text-amber-700 rounded-lg transition-colors capitalize font-medium">
                  {role}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
            {t('noAccount')}{' '}
            <Link to="/register" className="text-amber-700 font-semibold hover:underline">{t('registerHere')}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
