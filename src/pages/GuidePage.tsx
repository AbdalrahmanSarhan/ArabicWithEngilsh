import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, BookOpen, Clock, Eye, Star, ArrowRight, Tag, MessageCircle, Type, Headphones, PenTool, Lightbulb, Bookmark, GraduationCap, FileText, Globe, Mic } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';

const ICON_MAP: Record<string, React.ElementType> = {
  BookOpen, MessageCircle, Type, Headphones, PenTool, Lightbulb, Bookmark, GraduationCap, FileText, Globe, Mic, Tag, Star, Search, Clock, Eye,
};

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
    level?: string;
  };
  category: ArticleCategory | null;
}

const levelLabels: Record<string, string> = {
  beginner: 'مبتدئ',
  elementary: 'أساسي',
  intermediate: 'متوسط',
  advanced: 'متقدم',
  all: 'جميع المستويات',
};

function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) { setCount(0); return; }
    let start = 0;
    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.round(eased * target);
      setCount(start);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return count;
}

const AnimatedStat = ({ icon: Icon, value, label, index }: { icon: React.ElementType; value: number; label: string; index: number }) => {
  const animatedValue = useCountUp(value);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.12, duration: 0.5 }}
      className="flex flex-col items-center gap-1 sm:gap-2 p-3 sm:p-5 rounded-xl sm:rounded-2xl border-2 border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]"
      aria-label={`${animatedValue} ${label}`}
    >
      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(52,152,219,0.2)]">
        <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
      </div>
      <span className="text-lg sm:text-2xl md:text-3xl font-bold font-cairo text-sketch-ink dark:text-white">{animatedValue.toLocaleString('ar-EG')}</span>
      <span className="text-[10px] sm:text-xs md:text-sm text-sketch-pencil dark:text-gray-400 font-bold text-center leading-tight">{label}</span>
    </motion.div>
  );
};

const GuidePage: React.FC = () => {
  const { theme } = useTheme();
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [featuredArticles, setFeaturedArticles] = useState<ArticleResult[]>([]);
  const [allArticles, setAllArticles] = useState<ArticleResult[]>([]);
  const [searchResults, setSearchResults] = useState<ArticleResult[] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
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

    const base = getBaseUrl();
    setPageSEO({
      title: 'الدليل الشامل لتعلم الإنجليزية | عربي مع إنجليزي',
      description: 'دليلك الشامل لتعلم اللغة الإنجليزية — مقالات تعليمية، نصائح عملية، قواعد، محادثة، ومفردات. محتوى عربي متخصص لكل المستويات.',
      canonical: `${base}/guide`,
      keywords: ['دليل تعلم الإنجليزية', 'مقالات إنجليزي', 'نصائح تعلم الإنجليزية', 'قواعد إنجليزي', 'محادثة إنجليزية', 'مفردات إنجليزية'],
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'الدليل الشامل لتعلم الإنجليزية',
          description: 'مجموعة مقالات ودروس تعليمية لتعلم اللغة الإنجليزية للعرب',
          url: `${base}/guide`,
          inLanguage: 'ar',
          isPartOf: { '@type': 'WebSite', name: 'عربي مع إنجليزي', url: base },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'مقالات الدليل الشامل',
          url: `${base}/guide`,
          numberOfItems: 0,
          itemListElement: [],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'الرئيسية',
              item: base,
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'الدليل الشامل',
              item: `${base}/guide`,
            },
          ],
        },
      ],
    });

    return () => cleanupSEO();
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

  const stats = [
    { icon: BookOpen, value: allArticles.length, label: 'مقال تعليمي' },
    { icon: Tag, value: categories.length, label: 'تصنيف' },
    { icon: Clock, value: allArticles.length > 0 ? Math.round(allArticles.reduce((acc, a) => acc + a.article.readingTimeMinutes, 0) / allArticles.length) : 0, label: 'دقيقة متوسط القراءة' },
    { icon: Eye, value: allArticles.reduce((acc, a) => acc + a.article.views, 0), label: 'مشاهدة' },
  ];

  const ArticleCard = ({ item, featured = false }: { item: ArticleResult; featured?: boolean }) => (
    <Link to={`/guide/${item.article.slug}`} aria-label={`اقرأ مقال: ${item.article.titleAr}`}>
      <article>
        <motion.div
          whileHover={{ y: -4 }}
          className={`group rounded-2xl overflow-hidden border-2 border-dark-800/20 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)] bg-white dark:bg-dark-800 transition-all duration-300 hover:shadow-[6px_6px_0px_0px_rgba(52,152,219,0.2)] ${featured ? 'h-full' : ''}`}
        >
          {item.article.coverImage ? (
            <div className={`relative overflow-hidden ${featured ? 'h-48' : 'h-40'}`}>
              <img
                src={item.article.coverImage}
                alt={`صورة غلاف مقال: ${item.article.titleAr}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              {item.article.isFeatured && (
                <div className="absolute top-3 right-3 bg-amber-500 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1 font-bold">
                  <Star className="w-3 h-3" /> مميز
                </div>
              )}
            </div>
          ) : (
            <div className="h-3 bg-gradient-to-l from-primary-400 to-primary-600 rounded-t-2xl" />
          )}
          <div className="p-4 sm:p-5">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              {item.category && (
                <span
                  className="inline-block text-xs px-2.5 py-1 rounded-full font-bold"
                  style={{
                    backgroundColor: (item.category.color || '#3498db') + '20',
                    color: item.category.color || '#3498db',
                  }}
                >
                  {item.category.nameAr}
                </span>
              )}
              {item.article.level && item.article.level !== 'all' && (
                <span className="inline-block text-[10px] px-2 py-0.5 rounded-full font-bold border border-gray-200 dark:border-dark-600 text-sketch-pencil dark:text-gray-400">
                  {levelLabels[item.article.level] || item.article.level}
                </span>
              )}
            </div>
            <h3 className={`font-bold font-cairo mb-2 line-clamp-2 group-hover:text-primary-500 transition-colors ${featured ? 'text-lg' : 'text-base'} text-sketch-ink dark:text-white`}>
              {item.article.titleAr}
            </h3>
            {item.article.excerptAr && (
              <p className="text-sm line-clamp-2 mb-3 leading-relaxed text-sketch-pencil dark:text-gray-400">
                {item.article.excerptAr}
              </p>
            )}
            <div className="flex items-center gap-4 text-xs text-sketch-pencil dark:text-gray-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {item.article.readingTimeMinutes} دقيقة
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> {item.article.views}
              </span>
              {item.article.publishedAt && <span>{formatDate(item.article.publishedAt)}</span>}
            </div>
            <div className="mt-3 pt-3 border-t border-dark-800/10 dark:border-dark-600">
              <span className="text-primary-500 text-sm font-bold group-hover:underline flex items-center gap-1">
                اقرأ المزيد <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              </span>
            </div>
          </div>
        </motion.div>
      </article>
    </Link>
  );

  const filteredByLevel = selectedLevel
    ? allArticles.filter(item => item.article.level === selectedLevel || item.article.level === 'all')
    : allArticles;
  const displayArticles = searchResults !== null ? searchResults : filteredByLevel;

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal relative" dir="rtl">
        <div className="fixed inset-0 pointer-events-none z-0">
          <svg className="w-full h-full opacity-[0.07] dark:opacity-[0.04]">
            <defs>
              <pattern id="guide-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#3498db"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#guide-dots)"/>
          </svg>
        </div>

        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:right-4 focus:z-50 sketch-button focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2" aria-label="تخطي إلى المحتوى الرئيسي">
          تخطي إلى المحتوى الرئيسي
        </a>

        <PublicNavbar pageContext="guide" />

        <main id="main-content" className="relative z-10">
          <section className="relative pt-20 sm:pt-24 pb-10 sm:pb-16 bg-gradient-to-br from-primary-600 to-primary-800 overflow-hidden" aria-labelledby="guide-hero-title">
            <div className="absolute inset-0">
              <div className="absolute top-10 right-10 text-white/[0.05] text-6xl sm:text-8xl font-black rotate-12 select-none hidden sm:block">ABC</div>
              <div className="absolute bottom-10 left-10 text-white/[0.05] text-4xl sm:text-6xl font-black -rotate-6 select-none hidden sm:block">Guide</div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 sm:w-96 h-64 sm:h-96 bg-white/5 rounded-full blur-3xl" />
            </div>
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2 rounded-full mb-4 sm:mb-6 border border-white/20">
                  <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> دليل تعلم اللغة الإنجليزية
                </div>
                <h1 id="guide-hero-title" className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 font-cairo leading-tight px-2 sm:px-0">
                  دليلي الشامل لتعلم اللغة الإنجليزية
                </h1>
                <p className="text-white/80 text-sm sm:text-lg md:text-xl max-w-2xl mx-auto mb-6 sm:mb-8 leading-relaxed px-4 sm:px-0">
                  مقالات تعليمية شاملة تساعدك على إتقان اللغة الإنجليزية خطوة بخطوة
                </p>
                <div className="max-w-xl mx-auto relative px-2 sm:px-0">
                  <label htmlFor="guide-search" className="sr-only">ابحث عن مقال في الدليل</label>
                  <Search className="absolute right-6 sm:right-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400 pointer-events-none" />
                  <input
                    id="guide-search"
                    type="text"
                    placeholder="ابحث عن مقال..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="ابحث عن مقال في الدليل"
                    className="w-full pr-10 sm:pr-12 pl-4 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-white/95 backdrop-blur-sm text-gray-900 placeholder-gray-400 border-2 border-white/30 focus:border-white focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 text-sm sm:text-base shadow-xl"
                  />
                </div>
              </motion.div>
            </div>
          </section>

          {!loading && !searchResults && (allArticles.length > 0 || categories.length > 0) && (
            <section className="py-5 sm:py-8 border-b-2 border-dark-800/10 dark:border-dark-600" aria-label="إحصائيات الدليل">
              <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
                  {stats.map((stat, index) => (
                    <AnimatedStat key={stat.label} icon={stat.icon} value={stat.value} label={stat.label} index={index} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {categories.length > 0 && !searchResults && (
            <nav aria-label="أقسام المقالات" className="py-4 sm:py-6 border-b-2 border-dark-800/10 dark:border-dark-600">
              <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
                <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-2 scroll-snap-x scrollbar-hide lg:flex-wrap">
                  <Link
                    to="/guide"
                    className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all sketch-button focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2"
                    aria-label="عرض جميع المقالات"
                  >
                    الكل
                  </Link>
                  {categories.map((cat) => {
                    const IconComp = cat.icon ? ICON_MAP[cat.icon] : null;
                    return (
                      <Link
                        key={cat.id}
                        to={`/guide/category/${cat.slug}`}
                        className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all border-2 border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-ink dark:text-white hover:border-primary-400 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2"
                        style={{ borderColor: cat.color || undefined }}
                        aria-label={`عرض مقالات قسم ${cat.nameAr}`}
                        title={cat.descriptionAr || cat.nameAr}
                      >
                        {IconComp && <IconComp className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" style={{ color: cat.color || undefined }} />}
                        {cat.nameAr}
                      </Link>
                    );
                  })}
                </div>
              </div>
            </nav>
          )}

          {!loading && !searchResults && allArticles.length > 0 && (
            <div className="py-3 border-b-2 border-dark-800/10 dark:border-dark-600">
              <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
                <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto pb-1 scrollbar-hide">
                  <span className="text-xs text-sketch-pencil dark:text-gray-500 flex-shrink-0 flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5" /> المستوى:
                  </span>
                  <button
                    onClick={() => setSelectedLevel('')}
                    className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold transition-all border-2 ${!selectedLevel ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-pencil dark:text-gray-400 hover:border-primary-300'}`}
                  >
                    الكل
                  </button>
                  {['beginner', 'elementary', 'intermediate', 'advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setSelectedLevel(selectedLevel === lvl ? '' : lvl)}
                      className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-bold transition-all border-2 ${selectedLevel === lvl ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 text-sketch-pencil dark:text-gray-400 hover:border-primary-300'}`}
                    >
                      {levelLabels[lvl]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="rounded-2xl p-4 sm:p-5 animate-pulse border-2 border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]" aria-hidden="true">
                    <div className="h-40 rounded-xl mb-4 bg-gray-200 dark:bg-dark-700" />
                    <div className="h-4 rounded w-1/4 mb-3 bg-gray-200 dark:bg-dark-700" />
                    <div className="h-5 rounded w-3/4 mb-2 bg-gray-200 dark:bg-dark-700" />
                    <div className="h-4 rounded w-full bg-gray-200 dark:bg-dark-700" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                {searchResults !== null && (
                  <div className="mb-6">
                    <h2 className="text-xl font-bold font-cairo text-sketch-ink dark:text-white">
                      نتائج البحث عن "{searchQuery}" ({searchResults.length} نتيجة)
                    </h2>
                  </div>
                )}

                {!searchResults && featuredArticles.length > 0 && (() => {
                  const filteredFeatured = selectedLevel
                    ? featuredArticles.filter(item => item.article.level === selectedLevel || item.article.level === 'all')
                    : featuredArticles;
                  return filteredFeatured.length > 0 ? (
                    <section className="mb-12" aria-labelledby="featured-articles-title">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(245,158,11,0.2)]">
                          <Star className="w-5 h-5 text-white" />
                        </div>
                        <h2 id="featured-articles-title" className="text-2xl font-bold font-cairo text-sketch-ink dark:text-white">
                          مقالات مميزة
                        </h2>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
                        {filteredFeatured.map((item) => (
                          <ArticleCard key={item.article.id} item={item} featured />
                        ))}
                      </div>
                    </section>
                  ) : null;
                })()}

                {displayArticles.length > 0 ? (
                  <section aria-labelledby="all-articles-title">
                    {!searchResults && (
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-[3px_3px_0px_0px_rgba(52,152,219,0.2)]">
                          <BookOpen className="w-5 h-5 text-white" />
                        </div>
                        <h2 id="all-articles-title" className="text-2xl font-bold font-cairo text-sketch-ink dark:text-white">
                          جميع المقالات
                        </h2>
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
                      {displayArticles.map((item) => (
                        <ArticleCard key={item.article.id} item={item} />
                      ))}
                    </div>
                  </section>
                ) : (
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center border-2 border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]">
                      <BookOpen className="w-12 h-12 text-sketch-pencil dark:text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold font-cairo mb-2 text-sketch-ink dark:text-white">
                      {searchResults !== null ? 'لا توجد نتائج' : 'لا توجد مقالات حالياً'}
                    </h3>
                    <p className="text-sketch-pencil dark:text-gray-400 mb-6">
                      {searchResults !== null
                        ? 'جرب البحث بكلمات مختلفة'
                        : 'سيتم إضافة مقالات تعليمية جديدة قريباً، تابعنا للحصول على أحدث المحتويات!'}
                    </p>
                    <Link to="/" aria-label="العودة إلى الصفحة الرئيسية">
                      <motion.button
                        whileHover={{ x: -2, y: -2 }}
                        whileTap={{ x: 1, y: 1 }}
                        className="sketch-button focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2"
                      >
                        <ArrowRight className="w-5 h-5" />
                        <span>العودة للرئيسية</span>
                      </motion.button>
                    </Link>
                  </motion.div>
                )}

                {!searchResults && (
                  <section className="mt-16 mb-8" aria-label="دعوة للتسجيل">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl border-2 border-primary-500/20 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] p-8 sm:p-10 text-center text-white relative overflow-hidden"
                    >
                      <div className="absolute inset-0 opacity-10">
                        <svg className="w-full h-full" aria-hidden="true">
                          <defs>
                            <pattern id="cta-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                              <circle cx="2" cy="2" r="1.5" fill="white"/>
                            </pattern>
                          </defs>
                          <rect width="100%" height="100%" fill="url(#cta-dots)"/>
                        </svg>
                      </div>
                      <div className="relative z-10">
                        <h2 className="text-2xl sm:text-3xl font-bold font-cairo mb-4">ابدأ رحلة تعلم الإنجليزية اليوم</h2>
                        <p className="text-white/80 max-w-xl mx-auto mb-6 leading-relaxed">
                          سجّل الآن واحصل على محتوى تعليمي حصري ومتابعة شخصية لتحقيق أهدافك
                        </p>
                        <Link to="/register" aria-label="سجّل مجاناً في المنصة">
                          <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            className="bg-white text-primary-700 px-8 py-3 rounded-xl font-bold font-cairo hover:bg-gray-50 transition-colors shadow-lg"
                          >
                            سجّل مجاناً
                          </motion.button>
                        </Link>
                      </div>
                    </motion.div>
                  </section>
                )}
              </>
            )}
          </div>
        </main>
        <PublicFooter />
      </div>
    </div>
  );
};

export default GuidePage;
