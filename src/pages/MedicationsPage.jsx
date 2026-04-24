import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { medicationService } from '../services/api';
import { Plus, Pill, Trash2, Clock, X } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORY_ICONS = { vitamin: '🌿', iron: '💊', folic_acid: '🟡', antibiotic: '💉', antimalaria: '🦟', other: '💊' };
const FREQ_LABELS = { once_daily: '1×/day', twice_daily: '2×/day', three_times: '3×/day', four_times: '4×/day', weekly: 'weekly', as_needed: 'as needed' };

export default function MedicationsPage() {
  const { t, i18n } = useTranslation();
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', nameAmharic: '', dosage: '', frequency: 'once_daily', times: ['08:00'], category: 'vitamin', startDate: '' });
  const isAmharic = i18n.language === 'am';

  useEffect(() => {
    medicationService.getAll().then(d => setMeds(d.medications || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const data = await medicationService.create(form);
      setMeds(prev => [data.medication, ...prev]);
      setShowAdd(false);
      setForm({ name: '', nameAmharic: '', dosage: '', frequency: 'once_daily', times: ['08:00'], category: 'vitamin', startDate: '' });
      toast.success(isAmharic ? 'መድኃኒት ታከለ!' : 'Medication added!');
    } catch { toast.error('Failed to add medication'); }
  };

  const handleDelete = async (id) => {
    if (!confirm(isAmharic ? 'ይሰርዙ?' : 'Delete this medication?')) return;
    try {
      await medicationService.delete(id);
      setMeds(prev => prev.filter(m => m._id !== id));
      toast.success(isAmharic ? 'ተሰርዟል' : 'Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const addTime = () => setForm(f => ({ ...f, times: [...f.times, '12:00'] }));
  const updateTime = (i, v) => setForm(f => ({ ...f, times: f.times.map((t, idx) => idx === i ? v : t) }));
  const removeTime = (i) => setForm(f => ({ ...f, times: f.times.filter((_, idx) => idx !== i) }));

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className={`text-xl font-bold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : ''}`}>{t('medications')}</h1>
        <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 bg-primary-600 text-white px-3 py-2 rounded-xl text-sm font-medium hover:bg-primary-700 transition-colors">
          <Plus size={16} /> {t('add')}
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse" />)}
        </div>
      ) : meds.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">💊</div>
          <p className={`text-gray-500 dark:text-gray-400 ${isAmharic ? 'font-amharic' : ''}`}>
            {isAmharic ? 'ምንም መድኃኒት አልታከለም' : 'No medications added yet'}
          </p>
          <button onClick={() => setShowAdd(true)} className="mt-3 text-primary-600 font-medium text-sm">{t('addMedication')}</button>
        </div>
      ) : (
        <div className="space-y-3">
          {meds.map(med => (
            <div key={med._id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-3">
              <div className="w-12 h-12 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                {CATEGORY_ICONS[med.category] || '💊'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-800 dark:text-white text-sm">{isAmharic && med.nameAmharic ? med.nameAmharic : med.name}</p>
                <p className="text-xs text-gray-400">{med.dosage} · {FREQ_LABELS[med.frequency]}</p>
                <div className="flex gap-1 mt-1">
                  {med.times?.map(time => (
                    <span key={time} className="inline-flex items-center gap-0.5 text-[10px] bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 px-1.5 py-0.5 rounded-md">
                      <Clock size={8} /> {time}
                    </span>
                  ))}
                </div>
              </div>
              <button onClick={() => handleDelete(med._id)} className="p-2 text-gray-300 hover:text-red-500 transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-t-3xl w-full max-w-lg mx-auto p-5 max-h-[85vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className={`font-bold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : ''}`}>{t('addMedication')}</h2>
              <button onClick={() => setShowAdd(false)} className="p-1 text-gray-400"><X size={20} /></button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{isAmharic ? 'የመድኃኒት ስም (እንግሊዝኛ)' : 'Medication Name'} *</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                  placeholder="e.g. Ferrous Sulfate" />
              </div>
              {isAmharic && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1 font-amharic">የአማርኛ ስም</label>
                  <input type="text" value={form.nameAmharic} onChange={e => setForm({...form, nameAmharic: e.target.value})}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400 font-amharic"
                    placeholder="ፌረስ ሰልፌት" />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('dosage')}</label>
                  <input type="text" value={form.dosage} onChange={e => setForm({...form, dosage: e.target.value})}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="200mg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('frequency')}</label>
                  <select value={form.frequency} onChange={e => setForm({...form, frequency: e.target.value})}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                    <option value="once_daily">{t('onceDaily')}</option>
                    <option value="twice_daily">{t('twiceDaily')}</option>
                    <option value="three_times">{t('threeTimes')}</option>
                    <option value="weekly">Weekly</option>
                    <option value="as_needed">As needed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                  {isAmharic ? 'ጊዜ' : 'Reminder Times'}
                </label>
                <div className="space-y-1">
                  {form.times.map((time, i) => (
                    <div key={i} className="flex gap-2">
                      <input type="time" value={time} onChange={e => updateTime(i, e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400" />
                      {form.times.length > 1 && (
                        <button type="button" onClick={() => removeTime(i)} className="text-red-400 hover:text-red-600"><X size={16} /></button>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addTime} className="mt-1 text-xs text-primary-600 font-medium">+ Add time</button>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Category</label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(CATEGORY_ICONS).map(([cat, icon]) => (
                    <button key={cat} type="button" onClick={() => setForm({...form, category: cat})}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-all ${form.category === cat ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}>
                      {icon} {cat.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">Start Date</label>
                <input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400" />
              </div>
              <button type="submit" className="w-full bg-gradient-to-r from-primary-600 to-rose-500 text-white py-3 rounded-xl font-semibold text-sm hover:opacity-90 active:scale-95 transition-all">
                {t('addMedication')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
