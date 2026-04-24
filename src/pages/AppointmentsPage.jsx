// AppointmentsPage.jsx
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { appointmentService } from '../services/api';
import { Plus, Calendar, Clock, MapPin, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function AppointmentsPage() {
  const { t, i18n } = useTranslation();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title: '', type: 'anc_visit', date: '', time: '', facility: { name: '', address: '', phone: '' }, doctor: '', notes: '' });
  const isAmharic = i18n.language === 'am';

  useEffect(() => {
    appointmentService.getAll().then(d => setAppointments(d.appointments || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const data = await appointmentService.create(form);
      setAppointments(prev => [...prev, data.appointment].sort((a, b) => new Date(a.date) - new Date(b.date)));
      setShowAdd(false);
      setForm({ title: '', type: 'anc_visit', date: '', time: '', facility: { name: '', address: '', phone: '' }, doctor: '', notes: '' });
      toast.success(isAmharic ? 'ቀጠሮ ታከለ!' : 'Appointment added!');
    } catch { toast.error('Failed to add appointment'); }
  };

  const handleDelete = async (id) => {
    if (!confirm(isAmharic ? 'ቀጠሮ ሰርዝ?' : 'Delete appointment?')) return;
    await appointmentService.delete(id);
    setAppointments(prev => prev.filter(a => a._id !== id));
  };

  const statusColors = { upcoming: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200', completed: 'bg-green-50 dark:bg-green-900/20 text-green-700', cancelled: 'bg-gray-50 dark:bg-gray-700 text-gray-500', missed: 'bg-red-50 dark:bg-red-900/20 text-red-600' };

  const upcoming = appointments.filter(a => a.status === 'upcoming' && new Date(a.date) >= new Date());
  const past = appointments.filter(a => a.status !== 'upcoming' || new Date(a.date) < new Date());

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className={`text-xl font-bold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : ''}`}>{t('appointments')}</h1>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 bg-primary-600 text-white px-3 py-2 rounded-xl text-sm font-medium">
          <Plus size={16} /> {t('add')}
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />)}</div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">{isAmharic ? 'ቀጣይ ቀጠሮዎች' : 'Upcoming'}</h2>
              <div className="space-y-3">
                {upcoming.map(apt => (
                  <AptCard key={apt._id} apt={apt} onDelete={handleDelete} isAmharic={isAmharic} statusColors={statusColors} />
                ))}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">{isAmharic ? 'ያለፉ ቀጠሮዎች' : 'Past'}</h2>
              <div className="space-y-3">
                {past.map(apt => (
                  <AptCard key={apt._id} apt={apt} onDelete={handleDelete} isAmharic={isAmharic} statusColors={statusColors} />
                ))}
              </div>
            </div>
          )}
          {appointments.length === 0 && (
            <div className="text-center py-12">
              <div className="text-5xl mb-3">📅</div>
              <p className={`text-gray-500 dark:text-gray-400 ${isAmharic ? 'font-amharic' : ''}`}>
                {isAmharic ? 'ምንም ቀጠሮ የለም' : 'No appointments yet'}
              </p>
            </div>
          )}
        </>
      )}

      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-t-3xl w-full max-w-lg mx-auto p-5 max-h-[80vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className={`font-bold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ቀጠሮ ጨምር' : 'Add Appointment'}</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 text-gray-400"><X size={20} /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder={isAmharic ? 'ቀጠሮ ርዕስ' : 'Appointment title'} />
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400" />
                <input type="time" value={form.time} onChange={e => setForm({...form, time: e.target.value})}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400" />
              </div>
              <input type="text" value={form.facility.name} onChange={e => setForm({...form, facility: {...form.facility, name: e.target.value}})}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder={isAmharic ? 'የጤና ጣቢያ ስም' : 'Facility name'} />
              <input type="text" value={form.doctor} onChange={e => setForm({...form, doctor: e.target.value})}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                placeholder={isAmharic ? 'የሐኪም ስም' : 'Doctor name'} />
              <button type="submit" className="w-full bg-gradient-to-r from-primary-600 to-rose-500 text-white py-3 rounded-xl font-semibold text-sm">
                {isAmharic ? 'ቀጠሮ ጨምር' : 'Add Appointment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function AptCard({ apt, onDelete, isAmharic, statusColors }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${statusColors[apt.status] || statusColors.upcoming}`}>
              {apt.status}
            </span>
          </div>
          <p className="font-semibold text-gray-800 dark:text-white text-sm">{apt.title}</p>
          <div className="space-y-0.5 mt-1">
            <p className="text-xs text-gray-500 flex items-center gap-1"><Calendar size={10} /> {new Date(apt.date).toLocaleDateString()} {apt.time && `· ${apt.time}`}</p>
            {apt.facility?.name && <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={10} /> {apt.facility.name}</p>}
            {apt.doctor && <p className="text-xs text-gray-500">👩‍⚕️ {apt.doctor}</p>}
          </div>
        </div>
        <button onClick={() => onDelete(apt._id)} className="p-1.5 text-gray-300 hover:text-red-500 transition-colors">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
