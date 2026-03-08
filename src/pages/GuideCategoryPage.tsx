import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Eye, Star, ArrowRight, Tag, MessageCircle, Type, Headphones, PenTool, Lightbulb, Bookmark, GraduationCap, FileText, Globe, Mic, Search } from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = {
  BookOpen, MessageCircle, Type, Headphones, PenTool, Lightbulb, Bookmark, GraduationCap, FileText, Globe, Mic, Tag, Star, Search, Clock, Eye,
};
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import Breadcrumbs from '../components/ui/Breadcrumbs';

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

const GuideCategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { theme } = useTheme();
  const [articles, setArticles] = useState<ArticleResult[]>([]);
  const [category, setCategory] = useState<ArticleCategory | null>(null);
  const [allCategories, setAllCategories] = useState<ArticleCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!slug) { setError(true); setLoading(false); return; }
      try {
        const catRes = await fetch('/api/article-categories');
        if (catRes.ok) {
          const cats: ArticleCategory[] = await catRes.json();
          setAllCategories(cats);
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
      const base = getBaseUrl();
      const categoryUrl = `${base}/guide/category/${category.slug}`;
      const desc = category.descriptionAr || `مقالات ودروس في ${category.nameAr} — دليل شامل لتعلم الإنجليزية من عربي مع إنجليزي`;
      setPageSEO({
        title: `${category.nameAr} | الدليل الشامل | عربي مع إنجليزي`,
        description: desc,
        canonical: categoryUrl,
        keywords: [category.nameAr, category.nameEn, 'تعلم إنجليزي', 'دليل تعلم الإنجليزية'],
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: category.nameAr,
            description: desc,
            url: categoryUrl,
            inLanguage: 'ar',
            isPartOf: { '@type': 'WebSite', name: 'عربي مع إنجليزي', url: base },
            numberOfItems: articles.length,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: base },
              { '@type': 'ListItem', position: 2, name: 'الدليل الشامل', item: `${base}/guide` },
              { '@type': 'ListItem', position: 3, name: category.nameAr, item: categoryUrl },
            ],
          },
        ],
      });
    }
    return () => cleanupSEO();
  }, [category, articles.length]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal relative" dir="rtl">
        <div className="fixed inset-0 pointer-events-none z-0">
          <svg className="w-full h-full opacity-[0.07] dark:opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="cat-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#3498db"/>
              </pattern>
              <pattern id="cat-lines" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
                <line x1="0" y1="60" x2="60" y2="0" stroke="#3498db" strokeWidth="0.5" opacity="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#cat-dots)"/>
            <rect width="100%" height="100%" fill="url(#cat-lines)"/>
          </svg>
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-200/20 dark:bg-primary-900/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-200/20 dark:bg-blue-900/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>
        </div>

        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:right-4 focus:z-50 sketch-button focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2" aria-label="تخطي إلى المحتوى الرئيسي">
          تخطي إلى المحتوى الرئيسي
        </a>

        <PublicNavbar pageContext="guide" />

        <main id="main-content" className="relative z-10">
          <section
            className="relative pt-24 pb-12 overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${category?.color || '#3498db'}dd, ${category?.color || '#3498db'}99)` }}
            aria-labelledby="category-hero-title"
          >
            <div className="absolute inset-0 bg-black/20" />
            <div className="absolute inset-0">
              <svg className="w-full h-full opacity-[0.06]" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="hero-pattern" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
                    <circle cx="5" cy="5" r="1.5" fill="white"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#hero-pattern)"/>
              </svg>
              <div className="absolute top-10 right-10 text-white/[0.05] text-8xl font-black rotate-12 select-none">ABC</div>
              <div className="absolute bottom-10 left-10 text-white/[0.05] text-6xl font-black -rotate-6 select-none">Guide</div>
            </div>
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
                <Link
                  to="/guide"
                  className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 rounded-lg px-2 py-1"
                  aria-label="العودة إلى الدليل الشامل"
                >
                  <ArrowRight className="w-4 h-4" /> العودة للدليل الشامل
                </Link>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                {category?.icon && ICON_MAP[category.icon] && (() => { const IconComp = ICON_MAP[category.icon!]; return <IconComp className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 mb-3 text-white/90" />; })()}
                <h1 id="category-hero-title" className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-3 font-cairo">
                  {loading ? '...' : category?.nameAr || 'التصنيف غير موجود'}
                </h1>
                {category?.descriptionAr && (
                  <p className="text-white/80 text-lg max-w-2xl leading-relaxed">{category.descriptionAr}</p>
                )}
                {!loading && (
                  <div
                    className="mt-4 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white text-sm px-4 py-2 rounded-full border border-white/20"
                    aria-label={`عدد المقالات: ${articles.length}`}
                  >
                    <BookOpen className="w-4 h-4" /> {articles.length} مقال
                  </div>
                )}
              </motion.div>
            </div>
          </section>

          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Breadcrumbs items={[
              { label: 'الرئيسية', href: '/' },
              { label: 'الدليل الشامل', href: '/guide' },
              { label: category?.nameAr || '...' },
            ]} />
          </div>

          <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-10" aria-labelledby="articles-section-title">
            <h2 id="articles-section-title" className="sr-only">مقالات {category?.nameAr || 'التصنيف'}</h2>
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6" aria-label="جاري التحميل" role="status">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="rounded-2xl p-4 sm:p-5 animate-pulse border-2 border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]"
                    aria-hidden="true"
                  >
                    <div className="h-40 rounded-xl mb-4 bg-gray-200 dark:bg-dark-700" />
                    <div className="h-4 rounded w-1/4 mb-3 bg-gray-200 dark:bg-dark-700" />
                    <div className="h-5 rounded w-3/4 mb-2 bg-gray-200 dark:bg-dark-700" />
                    <div className="h-4 rounded w-full bg-gray-200 dark:bg-dark-700" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
                <div className="card-taped p-12 max-w-md mx-auto">
                  <div className="w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center border-2 border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]">
                    <Tag className="w-12 h-12 text-sketch-pencil dark:text-gray-400" />
                  </div>
                  <h3 className="text-xl font-bold font-cairo mb-2 text-sketch-ink dark:text-white">التصنيف غير موجود</h3>
                  <p className="text-sketch-pencil dark:text-gray-400 mb-6">لم يتم العثور على هذا التصنيف</p>
                  <Link to="/guide" aria-label="العودة إلى الدليل الشامل">
                    <motion.button
                      whileHover={{ x: -2, y: -2 }}
                      whileTap={{ x: 1, y: 1 }}
                      className="sketch-button focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2"
                    >
                      <ArrowRight className="w-5 h-5" />
                      <span>العودة للدليل</span>
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            ) : articles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
                {articles.map((item, idx) => (
                  <Link
                    key={item.article.id}
                    to={`/guide/${item.article.slug}`}
                    aria-label={`اقرأ مقال: ${item.article.titleAr}`}
                    className="focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 rounded-2xl"
                  >
                    <article>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        whileHover={{ y: -4 }}
                        className="group rounded-2xl overflow-hidden border-2 border-dark-800/20 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)] bg-white dark:bg-dark-800 transition-all duration-300 hover:shadow-[6px_6px_0px_0px_rgba(30,41,59,0.2)] dark:hover:shadow-[6px_6px_0px_0px_rgba(100,116,139,0.3)] h-full"
                      >
                        {item.article.coverImage && (
                          <div className="relative h-40 overflow-hidden">
                            <img
                              src={item.article.coverImage}
                              alt={`صورة غلاف مقال: ${item.article.titleAr}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            {item.article.isFeatured && (
                              <div className="absolute top-3 right-3 bg-amber-500 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1 font-bold sketch-border-sm">
                                <Star className="w-3 h-3" /> مميز
                              </div>
                            )}
                          </div>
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
                          <h3 className="font-bold font-cairo mb-2 line-clamp-2 group-hover:text-primary-500 transition-colors text-sketch-ink dark:text-white">
                            {item.article.titleAr}
                          </h3>
                          {item.article.excerptAr && (
                            <p className="text-sm line-clamp-2 mb-3 leading-relaxed text-sketch-pencil dark:text-gray-400">
                              {item.article.excerptAr}
                            </p>
                          )}
                          <div className="flex items-center gap-4 text-xs text-sketch-pencil dark:text-gray-400">
                            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {item.article.readingTimeMinutes} دقيقة</span>
                            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {item.article.views}</span>
                            {item.article.publishedAt && <span>{formatDate(item.article.publishedAt)}</span>}
                          </div>
                        </div>
                      </motion.div>
                    </article>
                  </Link>
                ))}
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-20">
                <div className="card-taped p-12 max-w-md mx-auto">
                  <div className="w-24 h-24 mx-auto mb-6 rounded-2xl flex items-center justify-center border-2 border-dark-800/20 dark:border-dark-600 bg-white dark:bg-dark-800 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]">
                    <BookOpen className="w-12 h-12 text-sketch-pencil dark:text-gray-400" />
                  </div>
                  <h3 className="text-xl font-bold font-cairo mb-2 text-sketch-ink dark:text-white">لا توجد مقالات في هذا التصنيف</h3>
                  <p className="text-sketch-pencil dark:text-gray-400 mb-6">سيتم إضافة مقالات جديدة قريباً</p>
                  <Link to="/guide" aria-label="العودة إلى الدليل الشامل">
                    <motion.button
                      whileHover={{ x: -2, y: -2 }}
                      whileTap={{ x: 1, y: 1 }}
                      className="sketch-button focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2"
                    >
                      <ArrowRight className="w-5 h-5" />
                      <span>العودة للدليل</span>
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            )}
          </section>

          {allCategories.filter(c => c.slug !== slug).length > 0 && (
            <section className="mt-12 mb-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="استكشف تصنيفات أخرى">
              <div className="flex items-center gap-2 sm:gap-3 mb-5">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gray-100 dark:bg-dark-700 flex items-center justify-center border-2 border-dark-800/10 dark:border-dark-600">
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-sketch-pencil dark:text-gray-400" />
                </div>
                <h2 className="text-base sm:text-xl font-bold font-cairo text-sketch-ink dark:text-white">استكشف تصنيفات أخرى</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {allCategories.filter(c => c.slug !== slug).map(cat => {
                  const IconComp = cat.icon ? ICON_MAP[cat.icon] : null;
                  return (
                    <Link key={cat.id} to={`/guide/category/${cat.slug}`}>
                      <motion.div
                        whileHover={{ y: -3 }}
                        className="bg-white dark:bg-dark-800 rounded-xl border-2 border-dark-800/15 dark:border-dark-600 p-4 text-center hover:border-primary-300 dark:hover:border-primary-700 transition-colors shadow-[3px_3px_0px_0px_rgba(30,41,59,0.08)]"
                      >
                        {IconComp && (
                          <div className="w-10 h-10 mx-auto mb-2 rounded-lg flex items-center justify-center" style={{ backgroundColor: (cat.color || '#3498db') + '15' }}>
                            <IconComp className="w-5 h-5" style={{ color: cat.color || '#3498db' }} />
                          </div>
                        )}
                        <p className="text-sm font-bold font-cairo text-sketch-ink dark:text-white">{cat.nameAr}</p>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </main>
        <PublicFooter />
      </div>
    </div>
  );
};

export default GuideCategoryPage;
