import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { symptomService } from '../services/api';
import { AlertTriangle, CheckCircle, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

const SYMPTOMS_LIST = [
  { id: 'severe_headache', icon: '🤕', en: 'Severe Headache', am: 'ከፍተኛ ራስ ምታት', danger: true },
  { id: 'heavy_bleeding', icon: '🩸', en: 'Heavy Bleeding', am: 'ከፍተኛ የደም ፍሰት', danger: true },
  { id: 'severe_abdominal_pain', icon: '😣', en: 'Severe Abdominal Pain', am: 'ከፍተኛ የሆድ ህመም', danger: true },
  { id: 'blurred_vision', icon: '👁️', en: 'Blurred Vision', am: 'ዝየት ዕይታ', danger: true },
  { id: 'swelling_face_hands', icon: '🙈', en: 'Swelling of Face/Hands', am: 'ፊት እና እጆች ማበጥ', danger: true },
  { id: 'high_fever', icon: '🌡️', en: 'High Fever (>38°C)', am: 'ከፍተኛ ትኩሳት', danger: true },
  { id: 'reduced_fetal_movement', icon: '👶', en: 'Reduced Fetal Movement', am: 'የፅንስ እንቅስቃሴ መቀነስ', danger: true },
  { id: 'difficulty_breathing', icon: '😮‍💨', en: 'Difficulty Breathing', am: 'የትንፋሽ ችግር', danger: true },
  { id: 'convulsions', icon: '⚡', en: 'Convulsions/Seizures', am: 'መንቀጥቀጥ', danger: true },
  { id: 'nausea', icon: '🤢', en: 'Nausea/Vomiting', am: 'ማስታወክ', danger: false },
  { id: 'back_pain', icon: '🔴', en: 'Back Pain', am: 'የጀርባ ህመም', danger: false },
  { id: 'leg_cramps', icon: '🦵', en: 'Leg Cramps', am: 'የእግር ቁርጠት', danger: false },
  { id: 'heartburn', icon: '🔥', en: 'Heartburn', am: 'ጉሮሮ ማቃጠል', danger: false },
  { id: 'fatigue', icon: '😴', en: 'Extreme Fatigue', am: 'ከፍተኛ ድካም', danger: false },
  { id: 'burning_urination', icon: '💧', en: 'Painful Urination', am: 'ሽንት ማቃጠል', danger: false },
];

export default function SymptomsPage() {
  const { t, i18n } = useTranslation();
  const [selected, setSelected] = useState([]);
  const [severity, setSeverity] = useState({});
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const isAmharic = i18n.language === 'am';

  const toggle = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
    if (!severity[id]) setSeverity(prev => ({ ...prev, [id]: 'moderate' }));
  };

  const handleSubmit = async () => {
    if (selected.length === 0) { toast.error(isAmharic ? 'ቢያንስ አንድ ምልክት ይምረጡ' : 'Select at least one symptom'); return; }
    setLoading(true);
    try {
      const symptoms = selected.map(id => ({ name: id, severity: severity[id] || 'moderate' }));
      const data = await symptomService.report({ symptoms, notes });
      setResult(data.analysis);
      if (data.analysis.requiresEmergency) toast.error(isAmharic ? '⚠️ አስቸኳይ - ወዲያው ሆስፒታል ይሂዱ!' : '⚠️ EMERGENCY - Go to hospital!', { duration: 8000 });
      else if (data.analysis.requiresUrgentCare) toast.error(isAmharic ? 'አደጋ ምልክቶች ተገኝተዋል' : 'Danger signs detected', { duration: 6000 });
      else toast.success(isAmharic ? 'ሪፖርት ተልኳል' : 'Report submitted');
    } catch (err) { toast.error(err.message || 'Failed'); }
    finally { setLoading(false); }
  };

  const reset = () => { setSelected([]); setSeverity({}); setNotes(''); setResult(null); };

  if (result) {
    return (
      <div className="p-4 space-y-4 animate-fade-in">
        <div className={`rounded-2xl p-5 ${result.requiresEmergency ? 'bg-red-50 dark:bg-red-900/20 border-2 border-red-300' : result.requiresUrgentCare ? 'bg-orange-50 dark:bg-orange-900/20 border border-orange-200' : 'bg-green-50 dark:bg-green-900/20 border border-green-200'}`}>
          <div className="flex items-center gap-3 mb-3">
            {result.requiresEmergency || result.requiresUrgentCare
              ? <AlertTriangle size={28} className={`${result.requiresEmergency ? 'text-red-600 animate-pulse' : 'text-orange-500'}`} />
              : <CheckCircle size={28} className="text-green-600" />}
            <h2 className={`font-bold text-lg ${result.requiresEmergency ? 'text-red-700 dark:text-red-300' : result.requiresUrgentCare ? 'text-orange-700 dark:text-orange-300' : 'text-green-700 dark:text-green-300'} ${isAmharic ? 'font-amharic' : ''}`}>
              {result.requiresEmergency ? (isAmharic ? '⚠️ አስቸኳይ ሕክምና!' : '⚠️ Emergency Care Needed!')
                : result.requiresUrgentCare ? (isAmharic ? 'አደጋ ምልክቶች' : 'Danger Signs Detected')
                : (isAmharic ? 'ሪፖርት ተቀብሏል' : 'Report Submitted')}
            </h2>
          </div>
          {result.dangerSigns?.map(sign => (
            <div key={sign.name} className="bg-white dark:bg-gray-800 rounded-xl p-3 flex gap-2 mb-2">
              <AlertTriangle size={14} className="text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-gray-800 dark:text-white">{sign.name.replace(/_/g,' ')}</p>
                <p className="text-xs text-red-600 dark:text-red-400">{sign.action}</p>
              </div>
            </div>
          ))}
          {(result.requiresEmergency || result.requiresUrgentCare) && (
            <a href="tel:911" className="w-full flex items-center justify-center gap-2 bg-red-600 text-white py-3 rounded-xl font-bold mt-3 transition-colors">
              <Phone size={18} className="animate-pulse" /> {isAmharic ? 'አምቡላንስ ጥሩ - 911' : 'Call Emergency - 911'}
            </a>
          )}
        </div>
        <button onClick={reset} className="w-full border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 py-3 rounded-xl font-medium">
          {isAmharic ? 'ወደ ኋላ' : 'Report Another'}
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <h1 className={`text-xl font-bold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ምልክቶች ሪፖርት' : 'Report Symptoms'}</h1>
        <p className={`text-sm text-gray-500 mt-0.5 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ያሉዎትን ምልክቶች ይምረጡ' : 'Select all symptoms you are experiencing'}</p>
      </div>
      <div>
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle size={14} className="text-red-500" />
          <h2 className={`text-sm font-bold text-red-600 dark:text-red-400 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'አደጋ ምልክቶች' : 'Danger Signs'}</h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {SYMPTOMS_LIST.filter(s => s.danger).map(s => (
            <button key={s.id} onClick={() => toggle(s.id)}
              className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all ${selected.includes(s.id) ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800'}`}>
              <span className="text-xl flex-shrink-0">{s.icon}</span>
              <span className={`text-xs font-medium leading-tight ${selected.includes(s.id) ? 'text-red-700 dark:text-red-300' : 'text-gray-700 dark:text-gray-200'} ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? s.am : s.en}</span>
              {selected.includes(s.id) && <CheckCircle size={12} className="text-red-500 ml-auto flex-shrink-0" />}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h2 className={`text-sm font-bold text-gray-600 dark:text-gray-300 mb-2 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ሌሎች ምልክቶች' : 'Other Symptoms'}</h2>
        <div className="grid grid-cols-2 gap-2">
          {SYMPTOMS_LIST.filter(s => !s.danger).map(s => (
            <button key={s.id} onClick={() => toggle(s.id)}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all ${selected.includes(s.id) ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800'}`}>
              <span className="text-xl flex-shrink-0">{s.icon}</span>
              <span className={`text-xs font-medium leading-tight ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? s.am : s.en}</span>
              {selected.includes(s.id) && <CheckCircle size={12} className="text-primary-500 ml-auto flex-shrink-0" />}
            </button>
          ))}
        </div>
      </div>
      {selected.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
          <h3 className={`text-sm font-bold text-gray-700 dark:text-gray-200 mb-3 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ምን ያህል ከባድ ነው?' : 'Severity'}</h3>
          {selected.map(id => {
            const sym = SYMPTOMS_LIST.find(s => s.id === id);
            return (
              <div key={id} className="flex items-center gap-3 mb-2">
                <span className="text-sm flex-1 text-gray-600 dark:text-gray-300 truncate">{sym?.icon} {isAmharic ? sym?.am : sym?.en}</span>
                <div className="flex gap-1 flex-shrink-0">
                  {['mild','moderate','severe'].map(sev => (
                    <button key={sev} onClick={() => setSeverity(prev => ({ ...prev, [id]: sev }))}
                      className={`px-2 py-0.5 rounded-lg text-xs font-medium transition-all ${severity[id] === sev ? sev === 'severe' ? 'bg-red-500 text-white' : sev === 'moderate' ? 'bg-orange-400 text-white' : 'bg-yellow-400 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500'}`}>
                      {sev}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
        className={`w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none ${isAmharic ? 'font-amharic' : ''}`}
        placeholder={isAmharic ? 'ተጨማሪ ማብራሪያ...' : 'Additional notes...'} />
      <button onClick={handleSubmit} disabled={loading || selected.length === 0}
        className="w-full bg-gradient-to-r from-red-500 to-rose-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-red-200">
        {loading ? <span className="flex gap-1">{[0,1,2].map(i=><span key={i} className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>)}</span>
          : <><AlertTriangle size={16}/> {isAmharic ? 'ሪፖርት አድርግ' : 'Submit Report'}</>}
      </button>
    </div>
  );
}
