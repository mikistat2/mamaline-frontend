import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { educationService } from '../services/api';
import { ArrowLeft, Clock, BookOpen } from 'lucide-react';
import { getBuiltinEducationArticles } from './pregnancyNotes';

export default function ArticlePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const isAmharic = i18n.language === 'am';

  useEffect(() => {
    const builtinArticle = getBuiltinEducationArticles().find(a => a._id === id);
    if (builtinArticle) {
      setArticle(builtinArticle);
      setLoading(false);
      return;
    }

    educationService
      .getById(id)
      .then(d => setArticle(d.article))
      .catch(() => navigate('/education'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-4"><div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4"/><div className="space-y-3">{[1,2,3,4].map(i=><div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"/>)}</div></div>;
  if (!article) return null;

  const title = isAmharic && article.titleAmharic ? article.titleAmharic : article.title;
  const content = isAmharic && article.contentAmharic ? article.contentAmharic : article.content;

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 transition-colors">
        <ArrowLeft size={18}/> {isAmharic ? 'ወደ ኋላ' : 'Back'}
      </button>
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700">
        <h1 className={`text-xl font-bold text-gray-800 dark:text-white mb-3 leading-tight ${isAmharic ? 'font-amharic' : 'font-display'}`}>{title}</h1>
        <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
          {article.readTime && <span className="flex items-center gap-1"><Clock size={12}/> {article.readTime} min read</span>}
          {article.author && <span className="flex items-center gap-1"><BookOpen size={12}/> {article.author}</span>}
          <span>{new Date(article.createdAt).toLocaleDateString()}</span>
        </div>
        <div className={`prose prose-sm dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line ${isAmharic ? 'font-amharic' : ''}`}>
          {content}
        </div>
      </div>
    </div>
  );
}
