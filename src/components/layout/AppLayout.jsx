import { Outlet, useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Home, Calendar, Pill, BookOpen, MapPin, MessageCircle, 
  Bell, User, AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useState, useEffect } from 'react';
import { notificationService } from '../../services/api';

export default function AppLayout() {
  const { t } = useTranslation();
  const location = useLocation();
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationService.getAll()
      .then(data => setUnreadCount(data.unreadCount || 0))
      .catch(() => {});
  }, [location.pathname]);

  const navItems = [
    { path: '/dashboard', icon: Home, label: t('home') },
    { path: '/appointments', icon: Calendar, label: t('appointments') },
    { path: '/medications', icon: Pill, label: t('medications') },
    { path: '/education', icon: BookOpen, label: t('education') },
    { path: '/map', icon: MapPin, label: t('map') },
    { path: '/chat', icon: MessageCircle, label: t('chat') },
  ];

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Mobile layout (unchanged behavior) */}
      <div className="lg:hidden min-h-screen flex flex-col">
        <header className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-30 safe-area-top">
          <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">🌸</span>
              <span className="font-display font-bold text-primary-700 dark:text-primary-400">MamaLine</span>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/symptoms" className="p-2 rounded-full bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors" title="Report Symptoms">
                <AlertTriangle size={18} />
              </Link>
              <Link to="/notifications" className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-300">
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>
              <Link to="/profile" className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <div className="w-7 h-7 bg-gradient-to-br from-primary-400 to-rose-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              </Link>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-lg mx-auto w-full pb-20 overflow-y-auto">
          <Outlet />
        </main>

        <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 z-30 safe-area-bottom">
          <div className="max-w-lg mx-auto px-2 py-1">
            <div className="flex items-center justify-around">
              {navItems.map(({ path, icon: Icon, label }) => (
                <Link
                  key={path}
                  to={path}
                  className={`flex flex-col items-center gap-0.5 px-2 py-2 rounded-xl transition-all duration-200 min-w-0 flex-1 ${
                    isActive(path)
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg transition-all ${
                    isActive(path) ? 'bg-primary-50 dark:bg-primary-900/30' : ''
                  }`}>
                    <Icon size={18} strokeWidth={isActive(path) ? 2.5 : 1.8} />
                  </div>
                  <span className={`text-[9px] font-medium leading-tight truncate max-w-full ${
                    user?.language === 'am' ? 'font-amharic text-[8px]' : ''
                  }`}>
                    {label}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </nav>
      </div>

      {/* Desktop layout (large screens) */}
      <div className="hidden lg:flex min-h-screen web-pro">
        <aside className="w-72 xl:w-80 bg-[#090f1f]/95 text-slate-100 border-r border-sky-200/10 p-6 sticky top-0 h-screen">
          <div className="flex items-center gap-3 mb-8">
            <span className="text-3xl">🌸</span>
            <div>
              <p className="web-pro-title text-2xl font-bold text-white">MamaLine</p>
              <p className="text-xs text-slate-300">Maternal care companion</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map(({ path, icon: Icon, label }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${
                  isActive(path)
                    ? 'bg-gradient-to-r from-sky-200 to-pink-200 text-slate-900'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-sky-100'
                }`}
              >
                <Icon size={19} />
                <span className={`font-medium ${user?.language === 'am' ? 'font-amharic' : ''}`}>{label}</span>
              </Link>
            ))}
          </nav>

          <div className="mt-6 pt-6 border-t border-slate-700 flex items-center justify-between">
            <Link to="/symptoms" className="flex items-center gap-2 px-3 py-2 rounded-xl text-red-200 bg-red-500/20 border border-red-300/30">
              <AlertTriangle size={16} />
              <span className="text-sm font-medium">SOS</span>
            </Link>
            <Link to="/notifications" className="relative p-2.5 rounded-xl hover:bg-slate-800 text-slate-200">
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </aside>

        <section className="flex-1 min-w-0">
          <header className="h-16 bg-[#0b1428]/85 backdrop-blur border-b border-sky-200/10 px-8 flex items-center justify-end sticky top-0 z-20">
            <Link to="/profile" className="flex items-center gap-3 hover:bg-white/10 rounded-2xl px-3 py-2 transition-colors">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-400 to-rose-400 rounded-full flex items-center justify-center text-white text-sm font-bold">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-100 max-w-[180px] truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-slate-300">{user?.email || ''}</p>
              </div>
            </Link>
          </header>

          <main className="p-6 xl:p-8 overflow-y-auto h-[calc(100vh-4rem)]">
            <div className="max-w-6xl mx-auto">
              <Outlet />
            </div>
          </main>
        </section>
      </div>
    </div>
  );
}
