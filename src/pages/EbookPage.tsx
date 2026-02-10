import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, ArrowRight, Check, Download,
  Sparkles, BookOpen, FileText, Star, AlertCircle,
  GraduationCap, Plane, ShoppingBag, UtensilsCrossed,
  Building, Gift, Lock, CheckCircle
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import PdfFirstPage from '../components/PdfFirstPage';
import SpeakButton from '../components/SpeakButton';
import { useTextToSpeech } from '../hooks/useTextToSpeech';

interface EbookPreviewPhrase {
  en: string;
  ar: string;
  tip?: string;
}

interface Ebook {
  id: string;
  slug: string;
  titleAr: string;
  titleEn?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  shortDescriptionAr?: string;
  seoTitleAr?: string;
  seoTitleEn?: string;
  seoDescriptionAr?: string;
  seoDescriptionEn?: string;
  seoKeywords?: string[];
  canonicalUrl?: string;
  icon?: string;
  iconColor?: string;
  bgGradient?: string;
  accentColor?: string;
  pdfPath?: string;
  pageCount?: string;
  previewContent?: EbookPreviewPhrase[];
  features?: string[];
  ctaText?: string;
  ctaLink?: string;
  isActive: boolean;
  isFeatured?: boolean;
}

const iconMap: Record<string, any> = {
  BookOpen,
  GraduationCap,
  Plane,
  ShoppingBag,
  UtensilsCrossed,
  Building,
  Star,
  Sparkles,
  FileText,
  Gift,
};

const EbookPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { theme } = useTheme();
  const [ebook, setEbook] = useState<Ebook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { speak, stop, speaking } = useTextToSpeech();

  useEffect(() => {
    const fetchEbook = async () => {
      if (!slug) {
        setError('الكتاب غير موجود');
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/ebooks/slug/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setEbook(data);
          
          document.title = data.seoTitleAr || data.titleAr || 'عربي مع إنجليزي';
          
          let metaDescription = document.querySelector('meta[name="description"]') as HTMLMetaElement;
          if (!metaDescription) {
            metaDescription = document.createElement('meta');
            metaDescription.name = 'description';
            document.head.appendChild(metaDescription);
          }
          metaDescription.content = data.seoDescriptionAr || data.shortDescriptionAr || data.descriptionAr || '';
          
          if (data.seoKeywords && data.seoKeywords.length > 0) {
            let metaKeywords = document.querySelector('meta[name="keywords"]') as HTMLMetaElement;
            if (!metaKeywords) {
              metaKeywords = document.createElement('meta');
              metaKeywords.name = 'keywords';
              document.head.appendChild(metaKeywords);
            }
            metaKeywords.content = data.seoKeywords.join(', ');
          }
          
          let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
          if (!canonical) {
            canonical = document.createElement('link');
            canonical.rel = 'canonical';
            document.head.appendChild(canonical);
          }
          canonical.href = data.canonicalUrl || `${window.location.origin}/ebooks/${slug}`;
        } else if (res.status === 404) {
          setError('الكتاب غير موجود');
          let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement;
          if (!robots) {
            robots = document.createElement('meta');
            robots.name = 'robots';
            document.head.appendChild(robots);
          }
          robots.content = 'noindex, nofollow';
        } else {
          setError('حدث خطأ في تحميل الكتاب');
        }
      } catch (err) {
        console.error('Error fetching ebook:', err);
        setError('حدث خطأ في تحميل الكتاب');
      } finally {
        setLoading(false);
      }
    };

    fetchEbook();

    return () => {
      stop();
      document.title = 'عربي مع إنجليزي';
      const robots = document.querySelector('meta[name="robots"]');
      if (robots) robots.remove();
      const keywords = document.querySelector('meta[name="keywords"]');
      if (keywords) keywords.remove();
      const description = document.querySelector('meta[name="description"]');
      if (description) (description as HTMLMetaElement).content = '';
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.remove();
    };
  }, [slug]);

  const IconComponent = ebook?.icon && iconMap[ebook.icon] ? iconMap[ebook.icon] : BookOpen;
  const gradient = ebook?.bgGradient || 'from-blue-500 to-indigo-600';

  if (loading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <PublicNavbar />
          <main id="main-content" className="pt-24 pb-16">
            <div className="max-w-5xl mx-auto px-4">
              <div className="card-taped p-8 animate-pulse">
                <div className="h-16 w-16 bg-gray-200 dark:bg-dark-700 rounded-lg mb-4"></div>
                <div className="h-8 bg-gray-200 dark:bg-dark-700 rounded w-1/2 mb-4"></div>
                <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-3/4"></div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (error || !ebook) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <PublicNavbar />
          <main id="main-content" className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-taped p-12"
              >
                <div className="w-24 h-24 mx-auto mb-6 bg-red-100 dark:bg-red-900/30 sketch-border-sm flex items-center justify-center">
                  <AlertCircle className="w-12 h-12 text-red-500" />
                </div>
                <h1 className="text-3xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                  404 - الصفحة غير موجودة
                </h1>
                <p className="text-sketch-pencil dark:text-gray-400 mb-8">
                  {error || 'الكتاب الذي تبحث عنه غير موجود أو تم إيقافه'}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/">
                    <motion.button
                      whileHover={{ x: -2, y: -2 }}
                      whileTap={{ x: 1, y: 1 }}
                      className="sketch-button"
                    >
                      <ArrowRight className="w-5 h-5" />
                      <span>العودة للرئيسية</span>
                    </motion.button>
                  </Link>
                </div>
              </motion.div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal relative" dir="rtl">
        <div className="fixed inset-0 pointer-events-none z-0">
          <svg className="w-full h-full opacity-[0.07] dark:opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="ebook-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#3498db"/>
              </pattern>
              <pattern id="ebook-lines" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
                <line x1="0" y1="60" x2="60" y2="0" stroke="#3498db" strokeWidth="0.5" opacity="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#ebook-dots)"/>
            <rect width="100%" height="100%" fill="url(#ebook-lines)"/>
          </svg>
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-200/20 dark:bg-primary-900/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-200/20 dark:bg-blue-900/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>
        </div>

        <PublicNavbar />
        
        <main id="main-content" className="pt-24 pb-16 relative z-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5"
            >
              <nav className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-400">
                <Link to="/" className="hover:text-primary-500 transition-colors flex items-center gap-1">
                  <ArrowRight className="w-3.5 h-3.5" />
                  الرئيسية
                </Link>
                <span>/</span>
                <span className="text-sketch-ink dark:text-white font-medium">{ebook.titleAr}</span>
              </nav>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 rounded-2xl overflow-hidden border-2 border-dark-800/20 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]"
            >
              <div className={`p-6 sm:p-8 lg:p-10 bg-gradient-to-br ${gradient} text-white relative overflow-hidden`}>
                <div className="absolute inset-0">
                  <div className="absolute top-4 right-4 text-white/[0.06] text-6xl sm:text-8xl font-black rotate-12 select-none tracking-wider">ABC</div>
                  <div className="absolute bottom-4 left-4 text-white/[0.06] text-4xl sm:text-5xl font-black -rotate-6 select-none">PDF</div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-2xl"></div>
                </div>
                <div className="flex items-start gap-4 sm:gap-6 relative z-10">
                  <motion.div 
                    initial={{ scale: 0.8, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", damping: 15 }}
                    className="w-16 h-16 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0 shadow-xl border border-white/20"
                  >
                    <IconComponent className="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-md" style={{ color: ebook.iconColor || '#FFFFFF' }} />
                  </motion.div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      {ebook.isFeatured && (
                        <span className="inline-flex items-center gap-1 bg-white/25 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full font-bold border border-white/20">
                          <Star className="w-3 h-3" />
                          مميز
                        </span>
                      )}
                      <span className="inline-block bg-white/25 backdrop-blur-sm rounded-full px-3 py-1 text-xs text-white font-bold border border-white/20">
                        PDF مجاني
                      </span>
                      {ebook.pageCount && (
                        <span className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1 text-xs text-white/90 border border-white/10">
                          <FileText className="w-3 h-3" />
                          {ebook.pageCount}
                        </span>
                      )}
                    </div>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-cairo mb-2 drop-shadow-sm">
                      {ebook.titleAr}
                    </h1>
                    {ebook.titleEn && (
                      <p className="text-white/75 text-sm sm:text-base font-inter tracking-wide">
                        {ebook.titleEn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="flex flex-col lg:flex-row gap-5 sm:gap-6">
              <div className="lg:w-[45%] space-y-5">
                {ebook.pdfPath && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="rounded-2xl overflow-hidden border-2 border-dark-800/15 dark:border-dark-600 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.1)] bg-white dark:bg-dark-800"
                  >
                    <div className="p-4 sm:p-5">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-100 to-blue-100 dark:from-primary-900/40 dark:to-blue-900/30 flex items-center justify-center">
                          <FileText className="w-4 h-4 text-primary-500" />
                        </div>
                        <span className="text-sm font-bold text-sketch-ink dark:text-white font-cairo">
                          الصفحة الأولى من الكتاب
                        </span>
                      </div>
                      <div className="relative rounded-xl overflow-hidden shadow-lg border-2 border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700">
                        <PdfFirstPage pdfUrl={ebook.pdfPath} className="w-full" />
                        <div className="absolute bottom-0 left-0 right-0 h-28 sm:h-36 bg-gradient-to-t from-white dark:from-dark-700 via-white/90 dark:via-dark-700/90 to-transparent pointer-events-none" />
                        <div className="absolute bottom-4 sm:bottom-5 left-0 right-0 flex justify-center pointer-events-none">
                          <div className="bg-white/95 dark:bg-dark-700/95 backdrop-blur-md rounded-xl px-4 py-2 shadow-lg border-2 border-gray-200 dark:border-dark-600 flex items-center gap-2">
                            <Lock className="w-4 h-4 text-primary-500" />
                            <span className="text-xs font-bold text-sketch-ink dark:text-white font-cairo">
                              باقي الصفحات للمسجلين فقط
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {ebook.descriptionAr && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="rounded-2xl overflow-hidden border-2 border-dark-800/15 dark:border-dark-600 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.1)] bg-white dark:bg-dark-800"
                  >
                    <div className="p-5 sm:p-6">
                      <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/30 flex items-center justify-center">
                          <BookOpen className="w-4 h-4 text-primary-500" />
                        </div>
                        عن الكتاب
                      </h2>
                      <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed whitespace-pre-line text-sm">
                        {ebook.descriptionAr}
                      </p>
                    </div>
                  </motion.div>
                )}

                {ebook.features && ebook.features.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="rounded-2xl overflow-hidden border-2 border-dark-800/15 dark:border-dark-600 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.1)] bg-white dark:bg-dark-800"
                  >
                    <div className="p-5 sm:p-6">
                      <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-100 to-yellow-100 dark:from-amber-900/40 dark:to-yellow-900/30 flex items-center justify-center">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                        </div>
                        محتوى الكتاب
                      </h2>
                      <div className="space-y-2.5">
                        {ebook.features.map((feature, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + index * 0.05 }}
                            className="flex items-start gap-3 bg-green-50/50 dark:bg-green-900/10 rounded-xl p-2.5 border border-green-100 dark:border-green-900/20"
                          >
                            <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                              <Check className="w-3.5 h-3.5 text-green-600" />
                            </div>
                            <span className="text-sketch-pencil dark:text-gray-300 text-sm">{feature}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="lg:w-[55%] space-y-5">
                {ebook.previewContent && ebook.previewContent.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="rounded-2xl overflow-hidden border-2 border-dark-800/15 dark:border-dark-600 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.1)] bg-white dark:bg-dark-800"
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/40 dark:to-pink-900/30 flex items-center justify-center">
                          <Sparkles className="w-4 h-4 text-purple-500" />
                        </div>
                        <span className="text-sm font-bold text-sketch-ink dark:text-white font-cairo">
                          نماذج من محتوى الكتاب
                        </span>
                      </div>

                      <div className="space-y-2">
                        {ebook.previewContent.map((item, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: 15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + idx * 0.06 }}
                            className="rounded-xl border border-gray-100 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-700 p-3 hover:border-primary-200 dark:hover:border-primary-800 hover:shadow-sm hover:bg-white dark:hover:bg-dark-600 transition-all"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex-1 min-w-0 flex items-center gap-2.5">
                                <div className="w-6 h-6 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                                  <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-cairo font-bold text-sketch-ink dark:text-white text-sm leading-snug truncate">
                                    {item.ar}
                                  </p>
                                  {item.tip && (
                                    <p className="text-[10px] text-sketch-pencil dark:text-gray-500 leading-tight truncate">
                                      {item.tip}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5 flex-shrink-0 bg-primary-50 dark:bg-primary-900/30 rounded-xl px-2.5 py-1.5 border border-primary-100 dark:border-primary-800">
                                <SpeakButton
                                  text={item.en}
                                  speaking={speaking}
                                  onSpeak={speak}
                                  id={`ebook-page-${slug}-${idx}`}
                                  size="xs"
                                  className="!w-6 !h-6"
                                />
                                <span className="text-primary-700 dark:text-primary-300 font-semibold text-xs whitespace-nowrap" dir="ltr">
                                  {item.en}
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="rounded-2xl overflow-hidden border-2 border-primary-200 dark:border-primary-800 shadow-[3px_3px_0px_0px_rgba(59,130,246,0.15)]"
                >
                  <div className="p-6 sm:p-8 bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-50 dark:from-dark-800 dark:via-dark-750 dark:to-dark-700 text-center relative overflow-hidden">
                    <div className="absolute inset-0 opacity-[0.03]">
                      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <pattern id="cta-pattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                            <circle cx="10" cy="10" r="1" fill="#3498db"/>
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#cta-pattern)"/>
                      </svg>
                    </div>
                    <div className="relative z-10">
                      <div className="w-16 h-16 mx-auto mb-4 bg-white dark:bg-dark-700 rounded-2xl flex items-center justify-center shadow-lg border-2 border-primary-200 dark:border-primary-700">
                        <Download className="w-8 h-8 text-primary-500" />
                      </div>
                      <h3 className="font-bold text-xl text-sketch-ink dark:text-white font-cairo mb-2">
                        سجّل معنا لتحصل عليه مجاناً!
                      </h3>
                      <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-5 leading-relaxed max-w-sm mx-auto">
                        سجّل الآن واحصل على الكتاب كاملاً مجاناً مع محتوى تعليمي حصري إضافي
                      </p>
                      <Link to={ebook.ctaLink || '/register'}>
                        <motion.button
                          whileHover={{ x: -3, y: -3 }}
                          whileTap={{ x: 2, y: 2 }}
                          className="sketch-button text-sm py-3 px-8 mx-auto justify-center inline-flex items-center gap-2 shadow-lg"
                        >
                          <Download className="w-4 h-4" />
                          <span>{ebook.ctaText || 'سجّل الآن واحصل على الكتاب'}</span>
                          <ArrowLeft className="w-4 h-4" />
                        </motion.button>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </main>

        <footer className="py-8 border-t-2 border-dashed border-sketch-border dark:border-dark-700 relative z-10">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm text-sketch-pencil dark:text-gray-400">
              2026 عربي مع إنجليزي. جميع الحقوق محفوظة.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default EbookPage;
