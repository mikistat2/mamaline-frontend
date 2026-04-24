import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { educationService } from '../services/api';
import { Clock, Search } from 'lucide-react';
import { getBuiltinEducationArticles } from './pregnancyNotes';

const CATEGORIES = [
  { id: '', icon: '📚', en: 'All', am: 'ሁሉም' },
  { id: 'nutrition', icon: '🥗', en: 'Nutrition', am: 'አመጋገብ' },
  { id: 'danger_signs', icon: '⚠️', en: 'Danger Signs', am: 'አደጋ ምልክቶች' },
  { id: 'exercise', icon: '🏃', en: 'Exercise', am: 'ልምምድ' },
  { id: 'mental_health', icon: '🧠', en: 'Mental Health', am: 'አዕምሮ ጤና' },
  { id: 'labor', icon: '👶', en: 'Labor', am: 'ወሊድ' },
];

const BUILTIN_EDUCATION_ARTICLES = getBuiltinEducationArticles();

const catColors = { nutrition: 'bg-green-50 text-green-700', danger_signs: 'bg-red-50 text-red-700', exercise: 'bg-blue-50 text-blue-700', mental_health: 'bg-purple-50 text-purple-700', labor: 'bg-pink-50 text-pink-700', general: 'bg-gray-100 text-gray-700' };

export default function EducationPage() {
  const { i18n } = useTranslation();
  const [articles, setArticles] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const isAmharic = i18n.language === 'am';

  useEffect(() => {
    educationService.getAll()
      .then(d => {
        const apiArticles = d.articles || [];
        const byId = new Map();

        [...BUILTIN_EDUCATION_ARTICLES, ...apiArticles].forEach(article => {
          byId.set(article._id, article);
        });

        const mergedArticles = Array.from(byId.values());
        setArticles(mergedArticles);
        setFiltered(mergedArticles);
      })
      .catch(() => {
        setArticles(BUILTIN_EDUCATION_ARTICLES);
        setFiltered(BUILTIN_EDUCATION_ARTICLES);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = articles;
    if (activeCategory) result = result.filter(a => a.category === activeCategory);
    if (search) result = result.filter(a => a.title.toLowerCase().includes(search.toLowerCase()) || (a.titleAmharic && a.titleAmharic.includes(search)));
    setFiltered(result);
  }, [activeCategory, search, articles]);

  return (
    <div className="p-4 space-y-4">
      <h1 className={`text-xl font-bold text-gray-800 dark:text-white ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ትምህርት' : 'Education'}</h1>
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder={isAmharic ? 'ፈልግ...' : 'Search articles...'}
          className={`w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-400 ${isAmharic ? 'font-amharic' : ''}`}/>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map(cat => (
          <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
            className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeCategory === cat.id ? 'bg-primary-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600'}`}>
            {cat.icon} <span className={isAmharic ? 'font-amharic' : ''}>{isAmharic ? cat.am : cat.en}</span>
          </button>
        ))}
      </div>
      {loading ? <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-28 bg-gray-200 dark:bg-gray-700 rounded-2xl animate-pulse"/>)}</div>
        : filtered.length === 0 ? <div className="text-center py-12"><div className="text-5xl mb-3">📖</div><p className={`text-gray-500 ${isAmharic ? 'font-amharic' : ''}`}>{isAmharic ? 'ምንም ጽሑፍ አልተገኘም' : 'No articles found'}</p></div>
        : (
          <div className="space-y-3">
            {filtered.map(article => {
              const title = isAmharic && article.titleAmharic ? article.titleAmharic : article.title;
              const catObj = CATEGORIES.find(c => c.id === article.category);
              return (
                <Link key={article._id} to={`/education/${article._id}`}
                  className="block bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${catColors[article.category] || catColors.general}`}>
                      {article.icon || catObj?.icon || '📄'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${catColors[article.category] || catColors.general}`}>
                        {catObj ? (isAmharic ? catObj.am : catObj.en) : article.category}
                      </span>
                      <h3 className={`font-semibold text-gray-800 dark:text-white text-sm mt-1 line-clamp-2 ${isAmharic ? 'font-amharic' : ''}`}>{title}</h3>
                      <div className="flex items-center gap-3 mt-1">
                        {article.readTime && <span className="flex items-center gap-1 text-xs text-gray-400"><Clock size={10}/> {article.readTime} min</span>}
                        {article.author && <span className="text-xs text-gray-400 truncate">{article.author}</span>}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
    </div>
  );
}
