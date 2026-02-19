import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Eye, Star, ArrowRight, Tag } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';

interface ArticleCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  descriptionAr?: string;
  icon?: string;
  color?: string;
}

interface ArticleResult {
  article: {
    id: string;
    titleAr: string;
    titleEn?: string;
    slug: string;
    excerptAr?: string;
    coverImage?: string;
    views: number;
    readingTimeMinutes: number;
    isFeatured: boolean;
    publishedAt?: string;
    categoryId?: string;
  };
  category: ArticleCategory | null;
}

const GuideCategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { theme } = useTheme();
  const [articles, setArticles] = useState<ArticleResult[]>([]);
  const [category, setCategory] = useState<ArticleCategory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!slug) { setError(true); setLoading(false); return; }
      try {
        const catRes = await fetch('/api/article-categories');
        if (catRes.ok) {
          const cats: ArticleCategory[] = await catRes.json();
          const found = cats.find(c => c.slug === slug);
          if (found) setCategory(found);
        }
        const artRes = await fetch(`/api/articles/category/${slug}`);
        if (artRes.ok) {
          setArticles(await artRes.json());
        } else if (artRes.status === 404) {
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching category data:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  useEffect(() => {
    if (category) {
      document.title = `${category.nameAr} | الدليل الشامل | عربي مع إنجليزي`;
    }
    return () => { document.title = 'عربي مع إنجليزي'; };
  }, [category]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className={`min-h-screen font-tajawal ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`} dir="rtl">
        <PublicNavbar />
        <main id="main-content">
          <section className="relative pt-24 pb-12 overflow-hidden" style={{ background: `linear-gradient(135deg, ${category?.color || '#3498db'}dd, ${category?.color || '#3498db'}99)` }}>
            <div className="absolute inset-0 bg-black/20" />
            <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
                <Link to="/guide" className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors text-sm">
                  <ArrowRight className="w-4 h-4" /> العودة للدليل الشامل
                </Link>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                {category?.icon && <span className="text-4xl mb-3 block">{category.icon}</span>}
                <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 font-cairo">
                  {loading ? '...' : category?.nameAr || 'التصنيف غير موجود'}
                </h1>
                {category?.descriptionAr && (
                  <p className="text-white/80 text-lg max-w-2xl leading-relaxed">{category.descriptionAr}</p>
                )}
                {!loading && (
                  <div className="mt-4 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-sm px-4 py-2 rounded-full border border-white/20">
                    <BookOpen className="w-4 h-4" /> {articles.length} مقال
                  </div>
                )}
              </motion.div>
            </div>
          </section>

          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className={`rounded-2xl p-6 animate-pulse ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                    <div className={`h-40 rounded-xl mb-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />
                    <div className={`h-5 rounded w-3/4 mb-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />
                    <div className={`h-4 rounded w-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />
                  </div>
                ))}
              </div>
            ) : error ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
                <div className={`w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <Tag className={`w-12 h-12 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`} />
                </div>
                <h3 className={`text-xl font-bold font-cairo mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>التصنيف غير موجود</h3>
                <p className={`mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>لم يتم العثور على هذا التصنيف</p>
                <Link to="/guide" className="inline-flex items-center gap-2 bg-blue-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 transition-colors">
                  <ArrowRight className="w-4 h-4" /> العودة للدليل
                </Link>
              </motion.div>
            ) : articles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((item, idx) => (
                  <Link key={item.article.id} to={`/guide/${item.article.slug}`}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ y: -4 }}
                      className={`group rounded-2xl overflow-hidden border-2 transition-all duration-300 shadow-md hover:shadow-xl ${
                        theme === 'dark'
                          ? 'bg-gray-800 border-gray-700 hover:border-blue-500'
                          : 'bg-white border-gray-200 hover:border-blue-400'
                      }`}
                    >
                      {item.article.coverImage && (
                        <div className="relative h-40 overflow-hidden">
                          <img src={item.article.coverImage} alt={item.article.titleAr} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          {item.article.isFeatured && (
                            <div className="absolute top-3 right-3 bg-amber-500 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1 font-bold">
                              <Star className="w-3 h-3" /> مميز
                            </div>
                          )}
                        </div>
                      )}
                      <div className="p-4 sm:p-5">
                        {item.category && (
                          <span className="inline-block text-xs px-2.5 py-1 rounded-full font-bold mb-3" style={{ backgroundColor: (item.category.color || '#3498db') + '20', color: item.category.color || '#3498db' }}>
                            {item.category.nameAr}
                          </span>
                        )}
                        <h3 className={`font-bold font-cairo mb-2 line-clamp-2 group-hover:text-blue-500 transition-colors ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {item.article.titleAr}
                        </h3>
                        {item.article.excerptAr && (
                          <p className={`text-sm line-clamp-2 mb-3 leading-relaxed ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                            {item.article.excerptAr}
                          </p>
                        )}
                        <div className={`flex items-center gap-4 text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.article.readingTimeMinutes} دقيقة</span>
                          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {item.article.views}</span>
                          {item.article.publishedAt && <span>{formatDate(item.article.publishedAt)}</span>}
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
                <div className={`w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                  <BookOpen className={`w-12 h-12 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`} />
                </div>
                <h3 className={`text-xl font-bold font-cairo mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>لا توجد مقالات في هذا التصنيف</h3>
                <p className={`mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>سيتم إضافة مقالات جديدة قريباً</p>
                <Link to="/guide" className="inline-flex items-center gap-2 bg-blue-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-600 transition-colors">
                  <ArrowRight className="w-4 h-4" /> العودة للدليل
                </Link>
              </motion.div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default GuideCategoryPage;
