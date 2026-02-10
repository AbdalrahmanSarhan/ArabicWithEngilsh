import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, ArrowLeft, Check, AlertCircle,
  Sparkles, BookOpen, Star, Clock, Users,
  MessageCircle, Target, Building, Briefcase,
  Compass, Baby, GraduationCap, Zap, Gift,
  DollarSign, Rocket, CheckCircle, Crown
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import PublicNavbar from '../components/layout/PublicNavbar';

interface PricingPackage {
  planType: string;
  sessions: number;
  duration: number;
  priceUSD: number;
  priceJOD: number;
}

interface CourseData {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  courseType: string;
  level?: string;
  icon?: string;
  iconColor?: string;
  individualPrice: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  isActive: boolean;
  tags?: string[];
  pricingPackages?: PricingPackage[];
  overview?: string;
  valueBreakdown?: string[];
  hasDiscount?: boolean;
  showOnWebsite?: boolean;
  originalIndividualPrice?: number;
  adjustmentType?: string;
  adjustmentPercent?: number;
  discountPercent?: number;
}

const iconMap: Record<string, any> = {
  BookOpen, MessageCircle, Target, Star, Building,
  GraduationCap, Zap, Sparkles, Compass, Baby, Briefcase, Gift,
};

const courseTypeGradients: Record<string, string> = {
  conversation: 'from-blue-500 to-blue-700',
  foundation: 'from-emerald-500 to-emerald-700',
  ielts: 'from-red-500 to-red-700',
  kids: 'from-amber-400 to-amber-600',
  embassy: 'from-purple-500 to-purple-700',
  exam: 'from-cyan-500 to-cyan-700',
  business: 'from-teal-500 to-teal-700',
  assessment: 'from-orange-500 to-orange-700',
};

const courseTypeAccents: Record<string, { bg: string; text: string; border: string; light: string }> = {
  conversation: { bg: 'bg-blue-50 dark:bg-blue-900/20', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800', light: 'from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/10' },
  foundation: { bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800', light: 'from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/10' },
  ielts: { bg: 'bg-red-50 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400', border: 'border-red-200 dark:border-red-800', light: 'from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/10' },
  kids: { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800', light: 'from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/10' },
  embassy: { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800', light: 'from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/10' },
  exam: { bg: 'bg-cyan-50 dark:bg-cyan-900/20', text: 'text-cyan-600 dark:text-cyan-400', border: 'border-cyan-200 dark:border-cyan-800', light: 'from-cyan-50 to-sky-50 dark:from-cyan-900/20 dark:to-sky-900/10' },
  business: { bg: 'bg-teal-50 dark:bg-teal-900/20', text: 'text-teal-600 dark:text-teal-400', border: 'border-teal-200 dark:border-teal-800', light: 'from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/10' },
  assessment: { bg: 'bg-orange-50 dark:bg-orange-900/20', text: 'text-orange-600 dark:text-orange-400', border: 'border-orange-200 dark:border-orange-800', light: 'from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/10' },
};

const planTypeLabels: Record<string, { label: string; icon: any; desc: string }> = {
  individual: { label: 'فردي', icon: Users, desc: 'جلسة خاصة مع المدرّب' },
  duo: { label: 'ثنائي', icon: Users, desc: 'مع صديق واحد' },
  group: { label: 'مجموعة', icon: Users, desc: 'مجموعة 3-5 أشخاص' },
};

const CoursePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { theme } = useTheme();
  const [course, setCourse] = useState<CourseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!slug) {
        setError('الدورة غير موجودة');
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/courses/slug/${slug}`);
        if (res.ok) {
          const data = await res.json();
          if (!data.isActive) {
            setError('هذه الدورة غير متاحة حالياً');
            let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement;
            if (!robots) {
              robots = document.createElement('meta');
              robots.name = 'robots';
              document.head.appendChild(robots);
            }
            robots.content = 'noindex, nofollow';
            setLoading(false);
            return;
          }
          setCourse(data);

          document.title = `${data.nameAr} | عربي مع إنجليزي`;

          let metaDescription = document.querySelector('meta[name="description"]') as HTMLMetaElement;
          if (!metaDescription) {
            metaDescription = document.createElement('meta');
            metaDescription.name = 'description';
            document.head.appendChild(metaDescription);
          }
          metaDescription.content = data.descriptionAr || `تعلم الإنجليزية مع دورة ${data.nameAr} - عربي مع إنجليزي`;

          let metaKeywords = document.querySelector('meta[name="keywords"]') as HTMLMetaElement;
          if (!metaKeywords) {
            metaKeywords = document.createElement('meta');
            metaKeywords.name = 'keywords';
            document.head.appendChild(metaKeywords);
          }
          metaKeywords.content = `تعلم الإنجليزية, ${data.nameAr}, ${data.nameEn || ''}, دورات إنجليزي, عربي مع إنجليزي`;

          let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
          if (!canonical) {
            canonical = document.createElement('link');
            canonical.rel = 'canonical';
            document.head.appendChild(canonical);
          }
          canonical.href = `${window.location.origin}/courses/${slug}`;
        } else if (res.status === 404) {
          setError('الدورة غير موجودة');
          let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement;
          if (!robots) {
            robots = document.createElement('meta');
            robots.name = 'robots';
            document.head.appendChild(robots);
          }
          robots.content = 'noindex, nofollow';
        } else {
          setError('حدث خطأ في تحميل الدورة');
        }
      } catch (err) {
        console.error('Error fetching course:', err);
        setError('حدث خطأ في تحميل الدورة');
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();

    return () => {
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

  const IconComponent = course?.icon && iconMap[course.icon] ? iconMap[course.icon] : BookOpen;
  const gradient = course ? (courseTypeGradients[course.courseType] || 'from-primary-500 to-primary-700') : 'from-primary-500 to-primary-700';
  const accent = course ? (courseTypeAccents[course.courseType] || courseTypeAccents.conversation) : courseTypeAccents.conversation;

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

  if (error || !course) {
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
                  {error || 'الدورة التي تبحث عنها غير موجودة أو تم إيقافها'}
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

  const packages = course.pricingPackages || [];
  const planTypes = [...new Set(packages.map(p => p.planType))];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal relative" dir="rtl">
        <div className="fixed inset-0 pointer-events-none z-0">
          <svg className="w-full h-full opacity-[0.07] dark:opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="course-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1" fill="#3498db"/>
              </pattern>
              <pattern id="course-lines" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
                <line x1="0" y1="60" x2="60" y2="0" stroke="#3498db" strokeWidth="0.5" opacity="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#course-dots)"/>
            <rect width="100%" height="100%" fill="url(#course-lines)"/>
          </svg>
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary-200/20 dark:bg-primary-900/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-200/20 dark:bg-blue-900/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4"></div>
        </div>

        <PublicNavbar />

        <main className="pt-24 pb-16 relative z-10">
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
                <span className="text-sketch-ink dark:text-white font-medium">{course.nameAr}</span>
              </nav>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 rounded-2xl overflow-hidden border-2 border-dark-800/20 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.15)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.2)]"
            >
              <div className={`p-6 sm:p-8 lg:p-10 bg-gradient-to-br ${gradient} text-white relative overflow-hidden`}>
                <div className="absolute inset-0">
                  <div className="absolute top-4 right-4 text-white/[0.06] text-6xl sm:text-8xl font-black rotate-12 select-none tracking-wider">EN</div>
                  <div className="absolute bottom-4 left-4 text-white/[0.06] text-4xl sm:text-5xl font-black -rotate-6 select-none font-cairo">ع</div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-2xl"></div>
                </div>
                <div className="flex items-start gap-4 sm:gap-6 relative z-10">
                  <motion.div
                    initial={{ scale: 0.8, rotate: -10 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", damping: 15 }}
                    className="w-16 h-16 sm:w-20 sm:h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center flex-shrink-0 shadow-xl border border-white/20"
                  >
                    <IconComponent className="w-8 h-8 sm:w-10 sm:h-10 drop-shadow-md" style={{ color: course.iconColor || '#FFFFFF' }} />
                  </motion.div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <span className="inline-flex items-center gap-1 bg-white/25 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full font-bold border border-white/20">
                        <Clock className="w-3 h-3" />
                        {course.sessionDurationMinutes} دقيقة / جلسة
                      </span>
                      <span className="inline-flex items-center gap-1 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1 text-xs text-white/90 border border-white/10">
                        <Users className="w-3 h-3" />
                        أونلاين عبر Zoom
                      </span>
                      {course.hasDiscount && course.showOnWebsite && (
                        <span className="inline-flex items-center gap-1 bg-yellow-400/30 backdrop-blur-sm rounded-full px-3 py-1 text-xs text-white font-bold border border-yellow-300/30">
                          <Sparkles className="w-3 h-3" />
                          {course.adjustmentType === 'markup' ? 'سعر خاص' : `خصم ${course.discountPercent || course.adjustmentPercent}%`}
                        </span>
                      )}
                    </div>
                    <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold font-cairo mb-2 drop-shadow-sm">
                      {course.nameAr}
                    </h1>
                    {course.nameEn && (
                      <p className="text-white/75 text-sm sm:text-base font-inter tracking-wide">
                        {course.nameEn}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="flex flex-col lg:flex-row gap-5 sm:gap-6">
              <div className="lg:w-[45%] space-y-5">
                {course.descriptionAr && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="rounded-2xl overflow-hidden border-2 border-dark-800/15 dark:border-dark-600 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.1)] bg-white dark:bg-dark-800"
                  >
                    <div className="p-5 sm:p-6">
                      <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${accent.light} flex items-center justify-center`}>
                          <BookOpen className={`w-4 h-4 ${accent.text}`} />
                        </div>
                        عن الدورة
                      </h2>
                      <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed whitespace-pre-line text-sm">
                        {course.descriptionAr}
                      </p>
                    </div>
                  </motion.div>
                )}

                {course.overview && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="rounded-2xl overflow-hidden border-2 border-dark-800/15 dark:border-dark-600 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.1)] bg-white dark:bg-dark-800"
                  >
                    <div className="p-5 sm:p-6">
                      <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/30 flex items-center justify-center">
                          <Sparkles className="w-4 h-4 text-blue-500" />
                        </div>
                        نظرة عامة
                      </h2>
                      <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed whitespace-pre-line text-sm">
                        {course.overview}
                      </p>
                    </div>
                  </motion.div>
                )}

                {course.tags && course.tags.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="rounded-2xl overflow-hidden border-2 border-dark-800/15 dark:border-dark-600 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.1)] bg-white dark:bg-dark-800"
                  >
                    <div className="p-5 sm:p-6">
                      <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/40 dark:to-emerald-900/30 flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        </div>
                        ماذا ستتعلم؟
                      </h2>
                      <div className="space-y-2.5">
                        {course.tags.map((tag, index) => (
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
                            <span className="text-sketch-pencil dark:text-gray-300 text-sm leading-relaxed">{tag}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {course.valueBreakdown && course.valueBreakdown.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="rounded-2xl overflow-hidden border-2 border-dark-800/15 dark:border-dark-600 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.1)] bg-white dark:bg-dark-800"
                  >
                    <div className="p-5 sm:p-6">
                      <h2 className="text-lg font-bold text-sketch-ink dark:text-white mb-4 font-cairo flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-100 to-yellow-100 dark:from-amber-900/40 dark:to-yellow-900/30 flex items-center justify-center">
                          <Gift className="w-4 h-4 text-amber-500" />
                        </div>
                        القيمة المضافة
                      </h2>
                      <div className="space-y-2.5">
                        {course.valueBreakdown.map((item, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.25 + index * 0.05 }}
                            className={`flex items-start gap-3 ${accent.bg} rounded-xl p-2.5 border ${accent.border}`}
                          >
                            <div className={`w-6 h-6 ${accent.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                              <Star className={`w-3.5 h-3.5 ${accent.text}`} />
                            </div>
                            <span className="text-sketch-pencil dark:text-gray-300 text-sm">{item}</span>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="lg:w-[55%] space-y-5">
                {packages.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="rounded-2xl overflow-hidden border-2 border-dark-800/15 dark:border-dark-600 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.1)] bg-white dark:bg-dark-800"
                  >
                    <div className="p-5 sm:p-6">
                      <div className="flex items-center gap-2 mb-5">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-100 to-blue-100 dark:from-primary-900/40 dark:to-blue-900/30 flex items-center justify-center">
                          <DollarSign className="w-4 h-4 text-primary-500" />
                        </div>
                        <span className="text-lg font-bold text-sketch-ink dark:text-white font-cairo">
                          الأسعار والباقات
                        </span>
                      </div>

                      <div className="space-y-6">
                        {planTypes.map((planType) => {
                          const planPackages = packages.filter(p => p.planType === planType);
                          const planInfo = planTypeLabels[planType] || { label: planType, icon: Users, desc: '' };

                          return (
                            <div key={planType}>
                              {planTypes.length > 1 && (
                                <div className="flex items-center gap-2 mb-3">
                                  <div className={`w-7 h-7 rounded-lg ${accent.bg} flex items-center justify-center`}>
                                    <planInfo.icon className={`w-3.5 h-3.5 ${accent.text}`} />
                                  </div>
                                  <div>
                                    <span className={`text-sm font-bold ${accent.text}`}>
                                      {planInfo.label}
                                    </span>
                                    {planInfo.desc && (
                                      <span className="text-xs text-sketch-pencil dark:text-gray-500 mr-2">
                                        — {planInfo.desc}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                              <div className={`grid gap-3 ${planPackages.length === 1 ? 'grid-cols-1' : planPackages.length === 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-3'}`}>
                                {planPackages.map((pkg, idx) => {
                                  const isBest = idx === 1 && planPackages.length >= 3;
                                  return (
                                    <motion.div
                                      key={idx}
                                      initial={{ opacity: 0, y: 15 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: 0.3 + idx * 0.08 }}
                                      whileHover={{ y: -4, scale: 1.02 }}
                                      className={`rounded-xl p-4 text-center relative overflow-hidden border-2 transition-all cursor-default ${
                                        isBest
                                          ? `${accent.border} bg-gradient-to-b ${accent.light} shadow-md`
                                          : 'border-gray-200 dark:border-dark-600 bg-gray-50/50 dark:bg-dark-700 hover:border-gray-300 dark:hover:border-dark-500'
                                      }`}
                                    >
                                      {isBest && (
                                        <div className={`absolute top-0 left-0 right-0 bg-gradient-to-r ${gradient} text-white text-[10px] py-1 font-bold flex items-center justify-center gap-1`}>
                                          <Crown className="w-3 h-3" />
                                          الأكثر طلباً
                                        </div>
                                      )}
                                      <div className={`${isBest ? 'mt-5' : 'mt-1'}`}>
                                        <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-2 font-medium">
                                          {pkg.sessions} جلسة × {pkg.duration} دقيقة
                                        </div>
                                        <div className="flex items-baseline justify-center gap-1 mb-1">
                                          <span className="text-3xl sm:text-4xl font-bold text-sketch-ink dark:text-white font-cairo">
                                            {pkg.priceUSD}
                                          </span>
                                          <span className="text-sm text-sketch-pencil font-medium">$</span>
                                        </div>
                                        <div className="text-[11px] text-sketch-pencil dark:text-gray-500 mb-2">
                                          {pkg.priceJOD} دينار أردني
                                        </div>
                                        <div className={`text-xs font-bold ${accent.text} ${accent.bg} rounded-full px-3 py-1 inline-block`}>
                                          {Math.round(pkg.priceUSD / pkg.sessions)}$ / جلسة
                                        </div>
                                      </div>
                                    </motion.div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className={`rounded-2xl overflow-hidden border-2 ${accent.border} shadow-[3px_3px_0px_0px_rgba(59,130,246,0.15)]`}
                >
                  <div className={`p-6 sm:p-8 bg-gradient-to-br ${accent.light} text-center relative overflow-hidden`}>
                    <div className="absolute inset-0 opacity-[0.03]">
                      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <pattern id="cta-pattern-course" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                            <circle cx="10" cy="10" r="1" fill="#3498db"/>
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#cta-pattern-course)"/>
                      </svg>
                    </div>
                    <div className="relative z-10">
                      <div className={`w-16 h-16 mx-auto mb-4 bg-white dark:bg-dark-700 rounded-2xl flex items-center justify-center shadow-lg border-2 ${accent.border}`}>
                        <Rocket className={`w-8 h-8 ${accent.text}`} />
                      </div>
                      <h3 className="font-bold text-xl text-sketch-ink dark:text-white font-cairo mb-2">
                        ابدأ رحلتك في تعلم الإنجليزية!
                      </h3>
                      <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-5 leading-relaxed max-w-sm mx-auto">
                        سجّل الآن وانضم لمئات الطلاب الذين حققوا أهدافهم معنا
                      </p>
                      <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Link to="/register">
                          <motion.button
                            whileHover={{ x: -3, y: -3 }}
                            whileTap={{ x: 2, y: 2 }}
                            className="sketch-button text-sm py-3 px-8 justify-center inline-flex items-center gap-2 shadow-lg"
                          >
                            <Rocket className="w-4 h-4" />
                            <span>سجّل الآن</span>
                            <ArrowLeft className="w-4 h-4" />
                          </motion.button>
                        </Link>
                        <Link to="/contact">
                          <motion.button
                            whileHover={{ x: -2, y: -2 }}
                            whileTap={{ x: 1, y: 1 }}
                            className="sketch-button-secondary text-sm py-3 px-6 justify-center inline-flex items-center gap-2"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>تواصل معنا</span>
                          </motion.button>
                        </Link>
                      </div>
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

export default CoursePage;
