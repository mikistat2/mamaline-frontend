import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';

const SLIDES = [
  { icon: '🌸', titleEn: 'Welcome to MamaLine', titleAm: 'ወደ ማማላይን እንኳን ደህና መጡ', descEn: 'Your trusted companion for a healthy pregnancy journey.', descAm: 'ለጤናማ እርግዝና ጉዞ የሚያስፈልጎት ሁሉ ይገኛሉ።', bg: 'from-primary-600 to-rose-400' },
  { icon: '📅', titleEn: 'Track Your ANC Visits', titleAm: 'የቅድመ ወሊድ ምርመራዎን ይከታተሉ', descEn: 'Never miss a checkup. Get reminders based on your pregnancy stage.', descAm: 'ምንም ምርመራ አያመልጥዎ። በእርግዝና ደረጃዎ ላይ ተመስርቶ ማስታወሻ ይደርሰዎታል።', bg: 'from-teal-500 to-blue-500' },
  { icon: '🤖', titleEn: 'AI Health Assistant', titleAm: 'AI የጤና ረዳት', descEn: 'Ask health questions anytime in Amharic or English.', descAm: 'የጤና ጥያቄዎችዎን በአማርኛ ወይም በእንግሊዝኛ ያቅርቡ።', bg: 'from-purple-600 to-pink-500' },
  { icon: '🏥', titleEn: 'Find Nearby Hospitals', titleAm: 'ቅርብ ሆስፒታሎችን ያግኙ', descEn: 'Locate the nearest health facilities with directions and contact info.', descAm: 'ቅርብ ጤና ጣቢያዎችን በካርታ ያግኙ።', bg: 'from-amber-500 to-orange-500' },
];

export default function OnboardingPage() {
  const [slide, setSlide] = useState(0);
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';
  const current = SLIDES[slide];

  const next = () => {
    if (slide < SLIDES.length - 1) setSlide(s => s + 1);
    else navigate('/login');
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br ${current.bg} flex flex-col transition-all duration-500`}>
      <div className="flex justify-between p-4">
        <button onClick={() => i18n.changeLanguage(i18n.language === 'am' ? 'en' : 'am')} className="bg-white/20 text-white px-3 py-1 rounded-full text-sm">
          {isAmharic ? 'English' : 'አማርኛ'}
        </button>
        <button onClick={() => navigate('/login')} className="text-white/70 text-sm">{isAmharic ? 'ዝለል' : 'Skip'}</button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center text-white">
        <div className="text-8xl mb-6 animate-float">{current.icon}</div>
        <h1 className={`text-3xl font-bold mb-3 ${isAmharic ? 'font-amharic' : 'font-display'}`}>{isAmharic ? current.titleAm : current.titleEn}</h1>
        <p className={`text-lg text-white/80 leading-relaxed ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? current.descAm : current.descEn}</p>
      </div>
      <div className="p-8">
        <div className="flex justify-center gap-2 mb-6">
          {SLIDES.map((_, i) => <div key={i} className={`h-1.5 rounded-full transition-all ${i === slide ? 'w-8 bg-white' : 'w-2 bg-white/40'}`}/>)}
        </div>
        <button onClick={next} className="w-full bg-white text-gray-800 py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-white/90 active:scale-95 transition-all shadow-xl">
          {slide < SLIDES.length - 1 ? <><span className={isAmharic ? 'font-amharic' : ''}>{isAmharic ? 'ቀጣይ' : 'Next'}</span> <ChevronRight/></> : <span className={isAmharic ? 'font-amharic' : ''}>{isAmharic ? 'ጀምር' : 'Get Started'}</span>}
        </button>
      </div>
    </div>
  );
}
