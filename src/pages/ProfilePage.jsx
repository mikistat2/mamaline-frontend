import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { authService, userService } from '../services/api';
import { User, Moon, Sun, Globe, LogOut, ChevronRight, Star, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, pregnancy, logout, updateUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const [saving, setSaving] = useState(false);
  const isAmharic = i18n.language === 'am';

  const handleLanguageToggle = async () => {
    const newLang = i18n.language === 'am' ? 'en' : 'am';
    i18n.changeLanguage(newLang);
    try {
      await authService.updatePreferences({ language: newLang, darkMode: isDark });
      updateUser({ language: newLang });
    } catch {}
  };

  const handleThemeToggle = async () => {
    toggleTheme();
    try {
      await authService.updatePreferences({ language: i18n.language, darkMode: !isDark });
    } catch {}
  };

  const handleLogout = () => {
    if (confirm(isAmharic ? 'መውጣት ይፈልጋሉ?' : 'Are you sure you want to logout?')) {
      logout();
    }
  };

  const stats = [
    { label: isAmharic ? 'ሳምንታት' : 'Weeks', value: pregnancy ? `${pregnancy.gestationalAgeWeeks || 0}w` : '–' },
    { label: isAmharic ? 'ቀሪ ቀናት' : 'Days Left', value: pregnancy ? `${pregnancy.daysUntilEDD || 0}d` : '–' },
    { label: isAmharic ? 'ሦስተኛ ወር' : 'Trimester', value: pregnancy ? `T${pregnancy.trimester || 1}` : '–' },
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-primary-600 to-rose-500 rounded-2xl p-5 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-3xl font-bold">
            {user?.name?.charAt(0)?.toUpperCase() || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold truncate">{user?.name}</h1>
            <p className="text-white/70 text-sm truncate">{user?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full capitalize">{user?.role?.replace('_',' ')}</span>
              {user?.isPremium && <span className="text-xs bg-amber-400 text-amber-900 px-2 py-0.5 rounded-full flex items-center gap-0.5"><Star size={9}/> Premium</span>}
            </div>
          </div>
        </div>

        {/* Pregnancy stats */}
        {pregnancy && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {stats.map(s => (
              <div key={s.label} className="bg-white/20 backdrop-blur rounded-xl p-2 text-center">
                <p className="text-lg font-bold">{s.value}</p>
                <p className={`text-white/70 text-xs ${isAmharic ? 'font-amharic' : ''}`}>{s.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pregnancy Profile Link */}
      <Link to="/pregnancy-setup" className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm hover:border-primary-200 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-rose-50 dark:bg-rose-900/20 rounded-xl flex items-center justify-center">🤰</div>
          <div>
            <p className={`font-semibold text-gray-800 dark:text-white text-sm ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'የእርግዝና መገለጫ' : 'Pregnancy Profile'}</p>
            <p className={`text-xs text-gray-400 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ለማዘመን ጫኑ' : 'Tap to update'}</p>
          </div>
        </div>
        <ChevronRight size={16} className="text-gray-400"/>
      </Link>

      {/* Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
        {/* Language */}
        <button onClick={handleLanguageToggle} className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-center"><Globe size={16} className="text-blue-600"/></div>
            <div className="text-left">
              <p className="font-semibold text-gray-800 dark:text-white text-sm">{t('language')}</p>
              <p className="text-xs text-gray-400">{i18n.language === 'am' ? 'አማርኛ' : 'English'}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg px-2 py-1">
            <span className={`text-xs font-medium ${i18n.language === 'am' ? 'text-primary-600' : 'text-gray-400'}`}>አማ</span>
            <span className="text-gray-300">|</span>
            <span className={`text-xs font-medium ${i18n.language === 'en' ? 'text-primary-600' : 'text-gray-400'}`}>EN</span>
          </div>
        </button>

        {/* Dark Mode */}
        <button onClick={handleThemeToggle} className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
              {isDark ? <Moon size={16} className="text-indigo-500"/> : <Sun size={16} className="text-amber-500"/>}
            </div>
            <p className="font-semibold text-gray-800 dark:text-white text-sm">{isDark ? t('darkMode') : t('lightMode')}</p>
          </div>
          <div className={`w-11 h-6 rounded-full transition-colors ${isDark ? 'bg-primary-600' : 'bg-gray-200'} relative`}>
            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${isDark ? 'left-6' : 'left-1'} shadow-sm`}/>
          </div>
        </button>

        {/* Premium */}
        {!user?.isPremium && (
          <button className="w-full flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700 bg-amber-50 dark:bg-amber-900/20">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center"><Star size={16} className="text-amber-500"/></div>
              <div className="text-left">
                <p className="font-semibold text-amber-700 dark:text-amber-300 text-sm">{isAmharic ? 'ፕሪሚየም ያግኙ' : 'Upgrade to Premium'}</p>
                <p className="text-xs text-amber-600 dark:text-amber-400">{isAmharic ? 'ሁሉም ባህሪያት ይጠቀሙ' : 'Unlock all features'}</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-amber-500"/>
          </button>
        )}

        {/* Security */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="w-9 h-9 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center"><Shield size={16} className="text-green-600"/></div>
          <div>
            <p className="font-semibold text-gray-800 dark:text-white text-sm">{isAmharic ? 'ዳታ ደህንነት' : 'Data Security'}</p>
            <p className={`text-xs text-green-600 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ዳታዎ ተጠብቋል' : 'Your data is encrypted'}</p>
          </div>
        </div>
      </div>

      {/* App info */}
      <div className="text-center space-y-1">
        <p className="text-xs text-gray-400">MamaLine v1.0.0</p>
        <p className="text-xs text-gray-300">{isAmharic ? 'ማማላይን የእናቶች ጤና ስርዓት' : 'MamaLine Maternal Health Platform'}</p>
      </div>

      {/* Logout */}
      <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 py-3 rounded-2xl font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
        <LogOut size={16}/> {t('logout')}
      </button>

      <div className="h-4"/>
    </div>
  );
}
