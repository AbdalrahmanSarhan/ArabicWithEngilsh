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
          <main className="pt-24 pb-16">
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
          <main className="pt-24 pb-16">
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
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
        <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-20 z-0" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="sketch-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.4"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sketch-grid)"/>
        </svg>

        <PublicNavbar />
        
        <main className="pt-24 pb-16 relative z-10">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6"
            >
              <nav className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-400">
                <Link to="/" className="hover:text-primary-500 transition-colors">الرئيسية</Link>
                <span>/</span>
                <span className="text-sketch-ink dark:text-white font-medium">{ebook.titleAr}</span>
              </nav>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-taped mb-8"
            >
              <div className={`p-6 sm:p-8 bg-gradient-to-br ${gradient} sketch-border-sm text-white relative overflow-hidden`}>
                <div className="absolute inset-0">
                  <div className="absolute top-2 right-2 text-white/10 text-5xl sm:text-6xl font-bold rotate-12 select-none">ABC</div>
                  <div className="absolute bottom-2 left-2 text-white/10 text-3xl sm:text-4xl font-bold -rotate-6 select-none">123</div>
                </div>
                <div className="flex items-start gap-4 sm:gap-6 relative z-10">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                    <IconComponent className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {ebook.isFeatured && (
                        <span className="inline-flex items-center gap-1 bg-white/25 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full font-bold">
                          <Star className="w-3 h-3" />
                          مميز
                        </span>
                      )}
                      <span className="inline-block bg-white/25 backdrop-blur-sm rounded-full px-3 py-1 text-xs text-white font-bold">
                        PDF مجاني
                      </span>
                      {ebook.pageCount && (
                        <span className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 text-xs text-white">
                          <FileText className="w-3 h-3" />
                          {ebook.pageCount}
                        </span>
                      )}
                    </div>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-cairo mb-2">
                      {ebook.titleAr}
                    </h1>
                    {ebook.titleEn && (
                      <p className="text-white/80 text-sm sm:text-base font-inter">
                        {ebook.titleEn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="flex flex-col lg:flex-row gap-6 sm:gap-8">
              <div className="lg:w-[45%]">
                {ebook.pdfPath && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card-taped mb-6"
                  >
                    <div className="p-4 sm:p-5 sketch-border-sm bg-white dark:bg-dark-800">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                          <FileText className="w-4 h-4 text-primary-500" />
                        </div>
                        <span className="text-sm font-bold text-sketch-ink dark:text-white font-cairo">
                          الصفحة الأولى من الكتاب
                        </span>
                      </div>
                      <div className="relative rounded-xl overflow-hidden shadow-lg border-2 border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700">
                        <PdfFirstPage pdfUrl={ebook.pdfPath} className="w-full" />
                        <div className="absolute bottom-0 left-0 right-0 h-24 sm:h-32 bg-gradient-to-t from-white dark:from-dark-700 via-white/80 dark:via-dark-700/80 to-transparent pointer-events-none" />
                        <div className="absolute bottom-3 sm:bottom-4 left-0 right-0 flex justify-center pointer-events-none">
                          <div className="bg-white/90 dark:bg-dark-700/90 backdrop-blur-sm rounded-full px-3 sm:px-4 py-1.5 sm:py-2 shadow-lg border border-gray-200 dark:border-dark-600 flex items-center gap-1.5 sm:gap-2">
                            <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary-500" />
                            <span className="text-[10px] sm:text-xs font-bold text-sketch-ink dark:text-white font-cairo">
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
                    className="card-taped mb-6"
                  >
                    <div className="p-5 sm:p-6 sketch-border-sm bg-white dark:bg-dark-800">
                      <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary-500" />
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
                    className="card-taped mb-6"
                  >
                    <div className="p-5 sm:p-6 sketch-border-sm bg-white dark:bg-dark-800">
                      <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-gold-500" />
                        محتوى الكتاب
                      </h2>
                      <div className="space-y-3">
                        {ebook.features.map((feature, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + index * 0.05 }}
                            className="flex items-start gap-3"
                          >
                            <div className="w-6 h-6 bg-success-100 dark:bg-success-900/30 sketch-border-sm flex items-center justify-center flex-shrink-0">
                              <Check className="w-4 h-4 text-success-600" />
                            </div>
                            <span className="text-sketch-pencil dark:text-gray-300 text-sm">{feature}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="lg:w-[55%]">
                {ebook.previewContent && ebook.previewContent.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="card-taped mb-6"
                  >
                    <div className="p-5 sm:p-6 sketch-border-sm bg-white dark:bg-dark-800">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center">
                          <Sparkles className="w-4 h-4 text-primary-500" />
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
                            className="rounded-xl border-2 border-gray-100 dark:border-dark-600 bg-white dark:bg-dark-700 p-3 hover:border-primary-200 dark:hover:border-primary-800 hover:shadow-sm transition-all"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex-1 min-w-0 flex items-center gap-2.5">
                                <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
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
                              <div className="flex items-center gap-1 flex-shrink-0 bg-primary-50 dark:bg-primary-900/30 rounded-lg px-2.5 py-1.5">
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
                  className="card-taped"
                >
                  <div className="p-6 sm:p-8 sketch-border-sm bg-gradient-to-br from-primary-50 to-blue-50 dark:from-dark-800 dark:to-dark-700 text-center">
                    <div className="w-14 h-14 mx-auto mb-3 bg-white dark:bg-dark-700 rounded-full flex items-center justify-center shadow-md border-2 border-primary-200 dark:border-primary-700">
                      <Download className="w-7 h-7 text-primary-500" />
                    </div>
                    <h3 className="font-bold text-lg text-sketch-ink dark:text-white font-cairo mb-1.5">
                      سجّل معنا لتحصل عليه مجاناً!
                    </h3>
                    <p className="text-sketch-pencil dark:text-gray-400 text-xs mb-4 leading-relaxed max-w-xs mx-auto">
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
