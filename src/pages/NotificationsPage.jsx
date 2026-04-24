import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { notificationService } from '../services/api';
import { Bell, CheckCheck, AlertTriangle, Calendar, Pill, BookOpen, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

const TYPE_CONFIG = {
  anc_reminder:  { icon: Calendar, color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' },
  medication:    { icon: Pill, color: 'bg-green-100 dark:bg-green-900/30 text-green-600' },
  appointment:   { icon: Calendar, color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' },
  danger_alert:  { icon: AlertTriangle, color: 'bg-red-100 dark:bg-red-900/30 text-red-600' },
  weekly_update: { icon: Activity, color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-600' },
  educational:   { icon: BookOpen, color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600' },
  system:        { icon: Bell, color: 'bg-gray-100 dark:bg-gray-700 text-gray-600' },
};

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function NotificationsPage() {
  const { t, i18n } = useTranslation();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const isAmharic = i18n.language === 'am';

  useEffect(() => {
    notificationService.getAll()
      .then(d => { setNotifications(d.notifications || []); setUnreadCount(d.unreadCount || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success(isAmharic ? 'ሁሉም ተነብቧል' : 'All marked as read');
    } catch { toast.error('Failed'); }
  };

  const markRead = async (id) => {
    await notificationService.markRead(id).catch(() => {});
    setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  if (loading) return (
    <div className="p-4 space-y-3">
      {[1,2,3,4].map(i => <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />)}
    </div>
  );

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-xl font-bold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : ''}`}>{t('notifications')}</h1>
          {unreadCount > 0 && <p className="text-sm text-gray-500">{unreadCount} {isAmharic ? 'አልተነበቡም' : 'unread'}</p>}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-1.5 text-primary-600 text-sm font-medium">
            <CheckCheck size={16}/> {isAmharic ? 'ሁሉ ተነበቡ' : 'Mark all read'}
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-3">🔔</div>
          <p className={`text-gray-500 dark:text-gray-400 ${isAmharic ? 'font-amharic' : ''}`}>{t('noNotifications')}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => {
            const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.system;
            const IconComp = cfg.icon;
            const title = isAmharic && n.titleAmharic ? n.titleAmharic : n.title;
            const body = isAmharic && n.bodyAmharic ? n.bodyAmharic : n.body;
            return (
              <div key={n._id} onClick={() => !n.isRead && markRead(n._id)}
                className={`flex items-start gap-3 p-4 rounded-2xl border transition-all cursor-pointer ${n.isRead ? 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700' : 'bg-primary-50/50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-800 shadow-sm'}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
                  <IconComp size={16}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-semibold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : ''}`}>{title}</p>
                    {!n.isRead && <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0 mt-1"/>}
                  </div>
                  <p className={`text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed ${isAmharic ? 'font-amharic' : ''}`}>{body}</p>
                  <p className="text-[10px] text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
