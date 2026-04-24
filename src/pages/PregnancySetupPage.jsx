import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { pregnancyService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { Baby, ChevronRight, ChevronLeft } from 'lucide-react';

const steps = ['basic', 'health', 'emergency'];

export default function PregnancySetupPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { updatePregnancy } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    lmp: '',
    motherName: '',
    age: '',
    bloodType: 'Unknown',
    weight: '',
    height: '',
    gravida: 1,
    para: 0,
    chronicConditions: [],
    allergies: [],
    previousComplications: [],
    emergencyContact: { name: '', phone: '', relationship: '' }
  });

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));
  const updateContact = (field, value) => setForm(prev => ({
    ...prev, emergencyContact: { ...prev.emergencyContact, [field]: value }
  }));

  const isAmharic = i18n.language === 'am';

  const handleSubmit = async () => {
    if (!form.lmp) { toast.error(isAmharic ? 'የወር አበባ ቀን ያስፈልጋል' : 'LMP date is required'); return; }
    setLoading(true);
    try {
      const data = await pregnancyService.createOrUpdate(form);
      updatePregnancy(data.pregnancy);
      toast.success(isAmharic ? 'የእርግዝና መገለጫ ተቀምጧል!' : 'Pregnancy profile saved!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || t('error'));
    } finally {
      setLoading(false);
    }
  };

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-primary-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-sm mx-auto pt-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">🤰</div>
          <h1 className={`text-2xl font-bold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : 'font-display'}`}>
            {isAmharic ? 'የእርግዝና መገለጫ' : 'Pregnancy Profile'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            {isAmharic ? 'ጤናዎን ለመከታተል ይረዳናል' : 'Help us track your health'}
          </p>
        </div>

        {/* Progress */}
        <div className="flex gap-2 mb-6">
          {steps.map((s, i) => (
            <div key={s} className={`flex-1 h-1.5 rounded-full transition-all ${i <= step ? 'bg-primary-500' : 'bg-gray-200 dark:bg-gray-600'}`} />
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-5">
          {/* Step 0: Basic */}
          {step === 0 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className={`font-bold text-gray-700 dark:text-gray-200 ${isAmharic ? 'font-amharic' : ''}`}>
                {isAmharic ? 'መሠረታዊ መረጃ' : 'Basic Information'}
              </h2>
              
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                  {isAmharic ? 'ሙሉ ስም' : 'Full Name'}
                </label>
                <input type="text" value={form.motherName} onChange={e => update('motherName', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                  placeholder={isAmharic ? 'ሙሉ ስምዎ' : 'Your full name'} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                  {t('lmp')} *
                </label>
                <input type="date" value={form.lmp} onChange={e => update('lmp', e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                  required />
                <p className="text-xs text-gray-400 mt-1">{isAmharic ? 'የመጨረሻ ወር አበባ ቀን' : 'First day of your last period'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('age')}</label>
                  <input type="number" value={form.age} onChange={e => update('age', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="25" min="15" max="55" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('bloodType')}</label>
                  <select value={form.bloodType} onChange={e => update('bloodType', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                    {bloodTypes.map(bt => <option key={bt}>{bt}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('weight')}</label>
                  <input type="number" value={form.weight} onChange={e => update('weight', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="60" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('height')}</label>
                  <input type="number" value={form.height} onChange={e => update('height', e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                    placeholder="160" />
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Health */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className={`font-bold text-gray-700 dark:text-gray-200 ${isAmharic ? 'font-amharic' : ''}`}>
                {isAmharic ? 'የጤና ታሪክ' : 'Health History'}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                    {isAmharic ? 'የእርግዝና ቁጥር' : 'Gravida (pregnancies)'}
                  </label>
                  <input type="number" value={form.gravida} onChange={e => update('gravida', parseInt(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                    min="1" max="20" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                    {isAmharic ? 'የወሊድ ቁጥር' : 'Para (births)'}
                  </label>
                  <input type="number" value={form.para} onChange={e => update('para', parseInt(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                    min="0" max="20" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">
                  {isAmharic ? 'ሥር የሰደዱ በሽታዎች' : 'Chronic Conditions'}
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Hypertension', 'Diabetes', 'Anemia', 'HIV/AIDS', 'Malaria', 'None'].map(c => (
                    <button key={c} type="button"
                      onClick={() => {
                        if (c === 'None') { update('chronicConditions', []); return; }
                        const curr = form.chronicConditions;
                        update('chronicConditions', curr.includes(c) ? curr.filter(x => x !== c) : [...curr, c]);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                        (c === 'None' && form.chronicConditions.length === 0) || form.chronicConditions.includes(c)
                          ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                      }`}>{c}</button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2">
                  {isAmharic ? 'አለርጂዎች' : 'Allergies'}
                </label>
                <input type="text" 
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); const v = e.target.value.trim(); if (v) { update('allergies', [...form.allergies, v]); e.target.value = ''; }}}}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                  placeholder={isAmharic ? 'ጻፉ Enter 누르다' : 'Type and press Enter'} />
                <div className="flex flex-wrap gap-1 mt-1">
                  {form.allergies.map(a => (
                    <span key={a} className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full text-xs flex items-center gap-1">
                      {a}
                      <button onClick={() => update('allergies', form.allergies.filter(x => x !== a))}>×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Emergency */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h2 className={`font-bold text-gray-700 dark:text-gray-200 ${isAmharic ? 'font-amharic' : ''}`}>
                {isAmharic ? 'ድንገተኛ አነጋጋሪ' : 'Emergency Contact'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {isAmharic ? 'ድንገተኛ ጊዜ ሊደወሉ የሚችሉ ሰው' : 'Someone we can contact in case of emergency'}
              </p>
              
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('name')}</label>
                <input type="text" value={form.emergencyContact.name} onChange={e => updateContact('name', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                  placeholder={isAmharic ? 'ሙሉ ስም' : 'Full name'} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">{t('phone')}</label>
                <input type="tel" value={form.emergencyContact.phone} onChange={e => updateContact('phone', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400"
                  placeholder="+251..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                  {isAmharic ? 'ዝምድና' : 'Relationship'}
                </label>
                <select value={form.emergencyContact.relationship} onChange={e => updateContact('relationship', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400">
                  <option value="">{isAmharic ? 'ይምረጡ' : 'Select'}</option>
                  <option value="Husband">{isAmharic ? 'ባል' : 'Husband'}</option>
                  <option value="Mother">{isAmharic ? 'እናት' : 'Mother'}</option>
                  <option value="Father">{isAmharic ? 'አባት' : 'Father'}</option>
                  <option value="Sister">{isAmharic ? 'እህት' : 'Sister'}</option>
                  <option value="Brother">{isAmharic ? 'ወንድም' : 'Brother'}</option>
                  <option value="Friend">{isAmharic ? 'ጓደኛ' : 'Friend'}</option>
                  <option value="Other">{isAmharic ? 'ሌላ' : 'Other'}</option>
                </select>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 text-sm font-medium hover:bg-gray-50 transition-colors">
                <ChevronLeft size={16} /> {t('back')}
              </button>
            )}
            {step < steps.length - 1 ? (
              <button onClick={() => setStep(s => s + 1)}
                className="flex-1 flex items-center justify-center gap-1 bg-gradient-to-r from-primary-600 to-rose-500 text-white py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary-200">
                {t('next')} <ChevronRight size={16} />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-primary-600 to-rose-500 text-white py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary-200 disabled:opacity-60">
                {loading ? <span className="flex gap-1">{[0,1,2].map(i => <span key={i} className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>)}</span> : <><Baby size={16}/> {t('save')}</>}
              </button>
            )}
          </div>
          
          {step < steps.length - 1 && (
            <button onClick={() => navigate('/dashboard')} className="w-full text-center text-xs text-gray-400 mt-3 hover:text-gray-600 transition-colors">
              {t('skip')} →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
