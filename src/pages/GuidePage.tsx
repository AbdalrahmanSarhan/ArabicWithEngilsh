import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, BookOpen, Clock, Eye, Star } from 'lucide-react';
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

const GuidePage: React.FC = () => {
  const { theme } = useTheme();
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [featuredArticles, setFeaturedArticles] = useState<ArticleResult[]>([]);
  const [allArticles, setAllArticles] = useState<ArticleResult[]>([]);
  const [searchResults, setSearchResults] = useState<ArticleResult[] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'الدليل الشامل لتعلم اللغة الإنجليزية | عربي مع إنجليزي';
    const fetchData = async () => {
      try {
        const [catRes, featRes, allRes] = await Promise.all([
          fetch('/api/article-categories'),
          fetch('/api/articles/featured'),
          fetch('/api/articles'),
        ]);
        if (catRes.ok) setCategories(await catRes.json());
        if (featRes.ok) setFeaturedArticles(await featRes.json());
        if (allRes.ok) setAllArticles(await allRes.json());
      } catch (err) {
        console.error('Error fetching guide data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => { document.title = 'عربي مع إنجليزي'; };
  }, []);

  const handleSearch = useCallback(async (q: string) => {
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults(null);
      return;
    }
    try {
      const res = await fetch(`/api/articles/search?q=${encodeURIComponent(q.trim())}`);
      if (res.ok) setSearchResults(await res.json());
    } catch (err) {
      console.error('Search error:', err);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => { if (searchQuery) handleSearch(searchQuery); }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, handleSearch]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const ArticleCard = ({ item, featured = false }: { item: ArticleResult; featured?: boolean }) => (
    <Link to={`/guide/${item.article.slug}`}>
      <motion.div
        whileHover={{ y: -4 }}
        className={`group rounded-2xl overflow-hidden border-2 transition-all duration-300 ${
          theme === 'dark'
            ? 'bg-gray-800 border-gray-700 hover:border-blue-500'
            : 'bg-white border-gray-200 hover:border-blue-400'
        } shadow-md hover:shadow-xl ${featured ? 'h-full' : ''}`}
      >
        {item.article.coverImage && (
          <div className={`relative overflow-hidden ${featured ? 'h-48' : 'h-40'}`}>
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
          <h3 className={`font-bold font-cairo mb-2 line-clamp-2 group-hover:text-blue-500 transition-colors ${featured ? 'text-lg' : 'text-base'} ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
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
  );

  const displayArticles = searchResults !== null ? searchResults : allArticles;

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className={`min-h-screen font-tajawal ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`} dir="rtl">
        <PublicNavbar />
        <main id="main-content">
          <section className="relative pt-24 pb-16 bg-gradient-to-br from-blue-600 to-indigo-700 overflow-hidden">
            <div className="absolute inset-0">
              <div className="absolute top-10 right-10 text-white/[0.05] text-8xl font-black rotate-12 select-none">ABC</div>
              <div className="absolute bottom-10 left-10 text-white/[0.05] text-6xl font-black -rotate-6 select-none">Guide</div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
            </div>
            <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-sm px-4 py-2 rounded-full mb-6 border border-white/20">
                  <BookOpen className="w-4 h-4" /> دليل تعلم اللغة الإنجليزية
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 font-cairo leading-tight">
                  دليلي الشامل لتعلم اللغة الإنجليزية
                </h1>
                <p className="text-white/80 text-lg sm:text-xl max-w-2xl mx-auto mb-8 leading-relaxed">
                  مقالات تعليمية شاملة تساعدك على إتقان اللغة الإنجليزية خطوة بخطوة
                </p>
                <div className="max-w-xl mx-auto relative">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="ابحث عن مقال..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pr-12 pl-4 py-4 rounded-2xl bg-white/95 backdrop-blur-sm text-gray-900 placeholder-gray-400 border-2 border-white/30 focus:border-white focus:outline-none text-base shadow-xl"
                  />
                </div>
              </motion.div>
            </div>
          </section>

          {categories.length > 0 && !searchResults && (
            <section className="py-6 border-b" style={{ borderColor: theme === 'dark' ? '#374151' : '#e5e7eb' }}>
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  <Link to="/guide" className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all border-2 ${theme === 'dark' ? 'bg-blue-600 text-white border-blue-500' : 'bg-blue-500 text-white border-blue-400'}`}>
                    الكل
                  </Link>
                  {categories.map((cat) => (
                    <Link key={cat.id} to={`/guide/category/${cat.slug}`} className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all border-2 hover:scale-105 ${theme === 'dark' ? 'bg-gray-800 text-gray-300 border-gray-700 hover:border-blue-500' : 'bg-white text-gray-700 border-gray-200 hover:border-blue-400'}`} style={{ borderColor: cat.color || undefined }}>
                      {cat.icon && <span className="ml-1">{cat.icon}</span>}
                      {cat.nameAr}
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className={`rounded-2xl p-6 animate-pulse ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                    <div className={`h-40 rounded-xl mb-4 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />
                    <div className={`h-4 rounded w-1/4 mb-3 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />
                    <div className={`h-5 rounded w-3/4 mb-2 ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />
                    <div className={`h-4 rounded w-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`} />
                  </div>
                ))}
              </div>
            ) : (
              <>
                {searchResults !== null && (
                  <div className="mb-6">
                    <h2 className={`text-xl font-bold font-cairo ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      نتائج البحث عن "{searchQuery}" ({searchResults.length} نتيجة)
                    </h2>
                  </div>
                )}

                {!searchResults && featuredArticles.length > 0 && (
                  <section className="mb-12">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                        <Star className="w-5 h-5 text-white" />
                      </div>
                      <h2 className={`text-2xl font-bold font-cairo ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        مقالات مميزة
                      </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {featuredArticles.map((item) => (
                        <ArticleCard key={item.article.id} item={item} featured />
                      ))}
                    </div>
                  </section>
                )}

                {displayArticles.length > 0 ? (
                  <section>
                    {!searchResults && (
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center">
                          <BookOpen className="w-5 h-5 text-white" />
                        </div>
                        <h2 className={`text-2xl font-bold font-cairo ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          جميع المقالات
                        </h2>
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {displayArticles.map((item) => (
                        <ArticleCard key={item.article.id} item={item} />
                      ))}
                    </div>
                  </section>
                ) : (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
                    <div className={`w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                      <BookOpen className={`w-12 h-12 ${theme === 'dark' ? 'text-gray-600' : 'text-gray-300'}`} />
                    </div>
                    <h3 className={`text-xl font-bold font-cairo mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {searchResults !== null ? 'لا توجد نتائج' : 'لا توجد مقالات حالياً'}
                    </h3>
                    <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      {searchResults !== null ? 'جرب البحث بكلمات مختلفة' : 'سيتم إضافة مقالات جديدة قريباً'}
                    </p>
                  </motion.div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default GuidePage;
