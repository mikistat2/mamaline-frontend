import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { pregnancyService, appointmentService, medicationService } from '../services/api';
import { Calendar, Pill, AlertTriangle, Baby, Phone, ChevronRight, Activity } from 'lucide-react';
import { format, isToday, isTomorrow } from 'date-fns';

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const { user, pregnancy } = useAuth();
  const [weeklyInfo, setWeeklyInfo] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);

  const isAmharic = i18n.language === 'am';

  useEffect(() => {
    const load = async () => {
      try {
        const [weekData, aptData, medData] = await Promise.allSettled([
          pregnancyService.getWeeklyInfo(),
          appointmentService.getAll(),
          medicationService.getAll(),
        ]);
        if (weekData.status === 'fulfilled') setWeeklyInfo(weekData.value);
        if (aptData.status === 'fulfilled') setAppointments(aptData.value.appointments || []);
        if (medData.status === 'fulfilled') setMedications(medData.value.medications || []);
      } catch (e) {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  const upcomingApt = appointments.find(a => a.status === 'upcoming' && new Date(a.date) >= new Date());
  const activeMeds = medications.filter(m => m.isActive);

  const greet = () => {
    const h = new Date().getHours();
    if (isAmharic) {
      if (h < 12) return 'እንደምን አደሩ';
      if (h < 17) return 'እንደምን ዋሉ';
      return 'እንደምን ቆዩ';
    }
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getAptLabel = (date) => {
    const d = new Date(date);
    if (isToday(d)) return isAmharic ? 'ዛሬ' : 'Today';
    if (isTomorrow(d)) return isAmharic ? 'ነገ' : 'Tomorrow';
    return format(d, 'MMM d');
  };

  const trimesterColors = { 1: 'from-blue-400 to-teal-400', 2: 'from-amber-400 to-orange-400', 3: 'from-rose-400 to-primary-500' };
  const trimester = pregnancy?.trimester || weeklyInfo?.info?.trimester || 1;

  if (loading) {
    return (
      <div className="flex flex-col gap-4 p-4 animate-pulse">
        <div className="h-40 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
        <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
        <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 lg:space-y-5 animate-fade-in">
      {/* Greeting */}
      <div>
        <p className={`text-gray-500 dark:text-gray-400 text-sm ${isAmharic ? 'font-amharic' : ''}`}>{greet()},</p>
        <h1 className="text-2xl lg:text-3xl web-pro-title font-bold text-gray-800 dark:text-white truncate">
          {user?.name?.split(' ')[0]} 👋
        </h1>
      </div>

      {/* Pregnancy Card */}
      {pregnancy || weeklyInfo ? (
        <>
          <div className="lg:hidden rounded-3xl p-4 text-white shadow-xl border border-white/20 bg-[linear-gradient(145deg,#0f2d4e_0%,#3b2862_55%,#7b2d5a_100%)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className={`text-sky-100/85 text-sm ${isAmharic ? 'font-amharic' : ''}`}>
                  {isAmharic ? 'ያሉበት ሳምንት' : 'Current Week'}
                </p>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-4xl font-extrabold tracking-tight">
                    {weeklyInfo?.weeks || pregnancy?.gestationalAgeWeeks || '–'}
                  </span>
                  <span className="text-sm text-sky-100/80">{isAmharic ? 'ሳምንት' : 'weeks'}</span>
                </div>
                <p className="text-[11px] text-sky-100/70 mt-1">
                  {isAmharic ? `ሦስተኛ ወር: ${trimester}` : `Trimester ${trimester}`}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-2xl px-3 py-2 bg-white/12 border border-white/20">
                <span className="text-2xl">👶</span>
                <div className="text-right">
                  <p className="text-[11px] text-pink-100/80">{isAmharic ? 'እስከ ወሊድ' : 'Until EDD'}</p>
                  <p className="text-base font-bold leading-tight">
                    {weeklyInfo?.info?.daysUntilEDD || pregnancy?.daysUntilEDD || '–'}
                    <span className="text-[11px] font-medium text-pink-100/80 ml-1">{isAmharic ? 'ቀናት' : 'days'}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-black/15 border border-white/15 p-3">
              <div className="flex justify-between text-[11px] text-slate-100/80 mb-1.5">
                <span className={isAmharic ? 'font-amharic' : ''}>{isAmharic ? 'እርግዝና መጠን' : 'Pregnancy progress'}</span>
                <span className="font-semibold">{weeklyInfo?.info?.percentageComplete || 0}%</span>
              </div>
              <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-300 via-cyan-300 to-pink-300 transition-all duration-1000"
                  style={{ width: `${weeklyInfo?.info?.percentageComplete || 0}%` }}
                />
              </div>
            </div>

            {weeklyInfo?.weeklyData && (
              <div className="mt-3 rounded-2xl bg-white/10 border border-white/15 p-3">
                <p className="text-[11px] text-slate-100/75 mb-1">
                  {isAmharic ? 'ፅንሱ አሁን' : 'Baby is now'}
                </p>
                <p className="font-semibold text-sm">
                  🍊 {weeklyInfo.weeklyData.size} · {weeklyInfo.weeklyData.babyWeight}
                </p>
              </div>
            )}
          </div>

          <div className="hidden lg:block web-pro-card rounded-3xl p-6 xl:p-7">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className={`text-sky-200/90 text-sm ${isAmharic ? 'font-amharic' : ''}`}>
                  {isAmharic ? 'የእርግዝና አጠቃላይ ሁኔታ' : 'Pregnancy Overview'}
                </p>
                <h2 className={`mt-1 text-2xl font-semibold text-white ${isAmharic ? 'font-amharic' : 'web-pro-title'}`}>
                  {isAmharic ? 'ያሉበት ሳምንት' : 'Current Week'}
                </h2>
              </div>
              <div className="px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs text-slate-100">
                {isAmharic ? `ሦስተኛ ወር ${trimester}` : `Trimester ${trimester}`}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4">
              <div className="rounded-2xl border border-sky-200/20 bg-sky-300/10 p-4">
                <p className={`text-xs text-sky-100/80 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ሳምንት' : 'Week'}</p>
                <p className="text-4xl font-bold text-white mt-1">{weeklyInfo?.weeks || pregnancy?.gestationalAgeWeeks || '–'}</p>
              </div>
              <div className="rounded-2xl border border-pink-200/20 bg-pink-300/10 p-4">
                <p className={`text-xs text-pink-100/80 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'እስከ ወሊድ' : 'Until EDD'}</p>
                <p className="text-4xl font-bold text-white mt-1">{weeklyInfo?.info?.daysUntilEDD || pregnancy?.daysUntilEDD || '–'}</p>
                <p className="text-xs text-pink-100/75 mt-1">{isAmharic ? 'ቀናት' : 'days'}</p>
              </div>
              <div className="rounded-2xl border border-violet-200/20 bg-violet-300/10 p-4">
                <p className={`text-xs text-violet-100/80 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ፅንሱ አሁን' : 'Baby now'}</p>
                <p className="text-lg font-semibold text-white mt-1">
                  {weeklyInfo?.weeklyData ? `${weeklyInfo.weeklyData.size} · ${weeklyInfo.weeklyData.babyWeight}` : '—'}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex justify-between text-xs text-slate-200 mb-1.5">
                <span className={isAmharic ? 'font-amharic' : ''}>{isAmharic ? 'እርግዝና መጠን' : 'Pregnancy progress'}</span>
                <span>{weeklyInfo?.info?.percentageComplete || 0}%</span>
              </div>
              <div className="h-2.5 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-300 via-blue-300 to-pink-300 transition-all duration-1000"
                  style={{ width: `${weeklyInfo?.info?.percentageComplete || 0}%` }}
                />
              </div>
            </div>
          </div>
        </>
      ) : (
        <Link to="/pregnancy-setup" className="block bg-gradient-to-br from-primary-500 to-rose-400 rounded-2xl p-5 text-white shadow-lg hover:shadow-xl transition-shadow">
          <div className="flex items-center gap-3">
            <div className="text-4xl">🌸</div>
            <div>
              <p className={`font-bold text-lg ${isAmharic ? 'font-amharic' : ''}`}>
                {isAmharic ? 'የእርግዝና መገለጫ ጀምሩ' : 'Set up pregnancy profile'}
              </p>
              <p className="text-white/80 text-sm">
                {isAmharic ? 'ጤናዎን ለመከታተል ጀምሩ' : 'Start tracking your health'}
              </p>
            </div>
            <ChevronRight className="ml-auto" />
          </div>
        </Link>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-4">
        {[
          { icon: '📅', label: isAmharic ? 'ቀጠሮ' : 'Book', path: '/appointments', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 lg:web-status-card lg:web-status-appointments' },
          { icon: '💊', label: isAmharic ? 'መድኃኒት' : 'Meds', path: '/medications', color: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 lg:web-status-card lg:web-status-medications' },
          { icon: '🗺️', label: isAmharic ? 'ካርታ' : 'Map', path: '/map', color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 lg:web-status-card lg:web-status-map' },
          { icon: '🤖', label: isAmharic ? 'AI ምክር' : 'AI Chat', path: '/chat', color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 lg:web-status-card lg:web-status-chat' },
        ].map(({ icon, label, path, color }) => (
          <Link key={path} to={path}
            className={`${color} rounded-xl lg:rounded-2xl p-3 lg:p-4 flex flex-col items-center gap-1.5 hover:scale-105 active:scale-95 transition-transform shadow-sm`}>
            <span className="text-2xl">{icon}</span>
            <span className={`text-xs lg:text-sm font-semibold text-center leading-tight ${isAmharic ? 'font-amharic text-[10px]' : ''}`}>{label}</span>
          </Link>
        ))}
      </div>

      {/* SOS Button */}
      <button
        onClick={() => {
          if (confirm(isAmharic ? 'ድንገተኛ ጥሪ ማድረግ ይፈልጋሉ?' : 'Call emergency services?')) {
            window.location.href = 'tel:911';
          }
        }}
        className="w-full bg-red-500 hover:bg-red-600 active:bg-red-700 text-white rounded-2xl p-4 flex items-center justify-center gap-3 shadow-lg shadow-red-200 dark:shadow-red-900/30 transition-all active:scale-98 font-bold text-lg"
      >
        <Phone size={22} className="animate-pulse" />
        <span className={isAmharic ? 'font-amharic' : ''}>{isAmharic ? '🆘 ድንገተኛ ጥሪ' : '🆘 Emergency SOS'}</span>
      </button>

      {/* Next Appointment */}
      {upcomingApt && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 lg:p-5 shadow-sm border border-gray-100 dark:border-gray-700 lg:web-pro-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className={`font-bold text-gray-700 dark:text-gray-200 text-sm ${isAmharic ? 'font-amharic' : ''}`}>
              {t('nextVisit')}
            </h2>
            <Link to="/appointments" className="text-primary-600 text-xs font-medium">{t('viewAll')}</Link>
          </div>
          <div className="flex items-center gap-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl p-3">
            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
              <Calendar size={18} className="text-primary-600 dark:text-primary-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 dark:text-white text-sm truncate">{upcomingApt.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {getAptLabel(upcomingApt.date)} {upcomingApt.time && `· ${upcomingApt.time}`}
              </p>
            </div>
            <span className="text-xs bg-primary-600 text-white px-2 py-1 rounded-lg font-medium whitespace-nowrap">
              {getAptLabel(upcomingApt.date)}
            </span>
          </div>
        </div>
      )}

      {/* Medications Today */}
      {activeMeds.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 lg:p-5 shadow-sm border border-gray-100 dark:border-gray-700 lg:web-pro-card">
          <div className="flex items-center justify-between mb-3">
            <h2 className={`font-bold text-gray-700 dark:text-gray-200 text-sm ${isAmharic ? 'font-amharic' : ''}`}>
              {isAmharic ? 'ዛሬ መድኃኒቶች' : "Today's Medications"}
            </h2>
            <Link to="/medications" className="text-primary-600 text-xs font-medium">{t('viewAll')}</Link>
          </div>
          <div className="space-y-2">
            {activeMeds.slice(0, 3).map(med => (
              <div key={med._id} className="flex items-center gap-3 py-1">
                <div className="w-8 h-8 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <Pill size={14} className="text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{med.name}</p>
                  <p className="text-xs text-gray-400">{med.dosage} · {med.times?.join(', ')}</p>
                </div>
                <div className="flex gap-1">
                  {med.times?.map(time => (
                    <span key={time} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-500 px-1.5 py-0.5 rounded-md">{time}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Danger Signs Quick Access */}
      <Link to="/symptoms" className="block bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-2xl p-4 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-red-100 dark:bg-red-800 rounded-xl flex items-center justify-center">
            <AlertTriangle size={18} className="text-red-600 dark:text-red-400" />
          </div>
          <div>
            <p className={`font-semibold text-red-700 dark:text-red-300 text-sm ${isAmharic ? 'font-amharic' : ''}`}>
              {isAmharic ? 'ምልክቶች ሪፖርት' : 'Report Symptoms'}
            </p>
            <p className={`text-xs text-red-500 dark:text-red-400 ${isAmharic ? 'font-amharic' : ''}`}>
              {isAmharic ? 'አደጋ ምልክቶችን ሪፖርት ያድርጉ' : 'Report any danger signs immediately'}
            </p>
          </div>
          <ChevronRight className="ml-auto text-red-400" size={18} />
        </div>
      </Link>

      {/* Weekly tip from baby data */}
      {weeklyInfo?.weeklyData?.development && (
        <div className="bg-gradient-to-br from-teal-50 to-green-50 dark:from-teal-900/20 dark:to-green-900/20 border border-teal-100 dark:border-teal-800 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div>
              <p className={`font-bold text-teal-700 dark:text-teal-300 text-sm mb-1 ${isAmharic ? 'font-amharic' : ''}`}>
                {isAmharic ? 'የሳምንቱ ዜና' : 'This week\'s update'}
              </p>
              <p className="text-xs text-teal-600 dark:text-teal-400 leading-relaxed">
                {weeklyInfo.weeklyData.development}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Bottom padding */}
      <div className="h-2" />
    </div>
  );
}
