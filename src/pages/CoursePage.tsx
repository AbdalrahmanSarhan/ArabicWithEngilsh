import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight, ArrowLeft, Check, AlertCircle,
  Sparkles, BookOpen, Star, Clock, Users,
  MessageCircle, Target, Building, Briefcase,
  Compass, Baby, GraduationCap, Zap, Gift,
  DollarSign, Rocket, CheckCircle, Crown,
  Award, TrendingUp, Play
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

const courseThemes: Record<string, {
  gradient: string;
  gradientFull: string;
  accent: string;
  accentBg: string;
  accentBorder: string;
  accentLight: string;
  ring: string;
  badge: string;
  iconBg: string;
}> = {
  conversation: {
    gradient: 'from-blue-600 via-blue-500 to-indigo-500',
    gradientFull: 'from-blue-600 to-indigo-600',
    accent: 'text-blue-600 dark:text-blue-400',
    accentBg: 'bg-blue-50 dark:bg-blue-950/30',
    accentBorder: 'border-blue-200 dark:border-blue-800',
    accentLight: 'from-blue-50/80 to-indigo-50/50 dark:from-blue-950/20 dark:to-indigo-950/10',
    ring: 'ring-blue-500/20',
    badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    iconBg: 'from-blue-500 to-indigo-500',
  },
  foundation: {
    gradient: 'from-emerald-600 via-emerald-500 to-teal-500',
    gradientFull: 'from-emerald-600 to-teal-600',
    accent: 'text-emerald-600 dark:text-emerald-400',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/30',
    accentBorder: 'border-emerald-200 dark:border-emerald-800',
    accentLight: 'from-emerald-50/80 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/10',
    ring: 'ring-emerald-500/20',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    iconBg: 'from-emerald-500 to-teal-500',
  },
  ielts: {
    gradient: 'from-red-600 via-red-500 to-rose-500',
    gradientFull: 'from-red-600 to-rose-600',
    accent: 'text-red-600 dark:text-red-400',
    accentBg: 'bg-red-50 dark:bg-red-950/30',
    accentBorder: 'border-red-200 dark:border-red-800',
    accentLight: 'from-red-50/80 to-rose-50/50 dark:from-red-950/20 dark:to-rose-950/10',
    ring: 'ring-red-500/20',
    badge: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    iconBg: 'from-red-500 to-rose-500',
  },
  kids: {
    gradient: 'from-amber-500 via-amber-400 to-yellow-400',
    gradientFull: 'from-amber-500 to-yellow-500',
    accent: 'text-amber-600 dark:text-amber-400',
    accentBg: 'bg-amber-50 dark:bg-amber-950/30',
    accentBorder: 'border-amber-200 dark:border-amber-800',
    accentLight: 'from-amber-50/80 to-yellow-50/50 dark:from-amber-950/20 dark:to-yellow-950/10',
    ring: 'ring-amber-500/20',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    iconBg: 'from-amber-400 to-yellow-400',
  },
  embassy: {
    gradient: 'from-purple-600 via-purple-500 to-violet-500',
    gradientFull: 'from-purple-600 to-violet-600',
    accent: 'text-purple-600 dark:text-purple-400',
    accentBg: 'bg-purple-50 dark:bg-purple-950/30',
    accentBorder: 'border-purple-200 dark:border-purple-800',
    accentLight: 'from-purple-50/80 to-violet-50/50 dark:from-purple-950/20 dark:to-violet-950/10',
    ring: 'ring-purple-500/20',
    badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300',
    iconBg: 'from-purple-500 to-violet-500',
  },
  exam: {
    gradient: 'from-cyan-600 via-cyan-500 to-sky-500',
    gradientFull: 'from-cyan-600 to-sky-600',
    accent: 'text-cyan-600 dark:text-cyan-400',
    accentBg: 'bg-cyan-50 dark:bg-cyan-950/30',
    accentBorder: 'border-cyan-200 dark:border-cyan-800',
    accentLight: 'from-cyan-50/80 to-sky-50/50 dark:from-cyan-950/20 dark:to-sky-950/10',
    ring: 'ring-cyan-500/20',
    badge: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300',
    iconBg: 'from-cyan-500 to-sky-500',
  },
  business: {
    gradient: 'from-teal-600 via-teal-500 to-emerald-500',
    gradientFull: 'from-teal-600 to-emerald-600',
    accent: 'text-teal-600 dark:text-teal-400',
    accentBg: 'bg-teal-50 dark:bg-teal-950/30',
    accentBorder: 'border-teal-200 dark:border-teal-800',
    accentLight: 'from-teal-50/80 to-emerald-50/50 dark:from-teal-950/20 dark:to-emerald-950/10',
    ring: 'ring-teal-500/20',
    badge: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
    iconBg: 'from-teal-500 to-emerald-500',
  },
  assessment: {
    gradient: 'from-orange-600 via-orange-500 to-amber-500',
    gradientFull: 'from-orange-600 to-amber-600',
    accent: 'text-orange-600 dark:text-orange-400',
    accentBg: 'bg-orange-50 dark:bg-orange-950/30',
    accentBorder: 'border-orange-200 dark:border-orange-800',
    accentLight: 'from-orange-50/80 to-amber-50/50 dark:from-orange-950/20 dark:to-amber-950/10',
    ring: 'ring-orange-500/20',
    badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
    iconBg: 'from-orange-500 to-amber-500',
  },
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
  const [activePlan, setActivePlan] = useState<string>('');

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

          const packages = data.pricingPackages || [];
          const planTypes = [...new Set(packages.map((p: PricingPackage) => p.planType))];
          if (planTypes.length > 0) setActivePlan(planTypes[0] as string);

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
  const ct = course ? (courseThemes[course.courseType] || courseThemes.conversation) : courseThemes.conversation;

  if (loading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-white dark:bg-dark-900 font-tajawal" dir="rtl">
          <PublicNavbar />
          <main className="pt-24 pb-16">
            <div className="max-w-6xl mx-auto px-4">
              <div className="animate-pulse space-y-6">
                <div className="h-72 bg-gray-100 dark:bg-dark-800 rounded-3xl"></div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 h-64 bg-gray-100 dark:bg-dark-800 rounded-2xl"></div>
                  <div className="h-64 bg-gray-100 dark:bg-dark-800 rounded-2xl"></div>
                </div>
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
        <div className="min-h-screen bg-white dark:bg-dark-900 font-tajawal" dir="rtl">
          <PublicNavbar />
          <main className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-12"
              >
                <div className="w-24 h-24 mx-auto mb-6 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-12 h-12 text-red-400" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 font-cairo">
                  404 - الصفحة غير موجودة
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mb-8">
                  {error || 'الدورة التي تبحث عنها غير موجودة أو تم إيقافها'}
                </p>
                <Link to="/">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex items-center gap-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-xl font-bold text-sm"
                  >
                    <ArrowRight className="w-4 h-4" />
                    العودة للرئيسية
                  </motion.button>
                </Link>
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
      <div className="min-h-screen bg-gray-50 dark:bg-dark-900 font-tajawal relative overflow-hidden" dir="rtl">
        <PublicNavbar />

        <div className={`relative bg-gradient-to-br ${ct.gradient} overflow-hidden`}>
          <div className="absolute inset-0">
            <div className="absolute inset-0 opacity-[0.08]">
              <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="hero-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/>
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#hero-grid)"/>
              </svg>
            </div>
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/[0.07] rounded-full blur-3xl"></div>
            <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-black/[0.08] rounded-full blur-3xl"></div>
            <div className="absolute top-10 right-10 w-20 h-20 border border-white/10 rounded-2xl rotate-12"></div>
            <div className="absolute bottom-10 left-20 w-14 h-14 border border-white/10 rounded-xl -rotate-12"></div>
          </div>

          <div className="relative z-10 pt-28 sm:pt-32 pb-16 sm:pb-20 px-4 sm:px-6">
            <div className="max-w-6xl mx-auto">
              <motion.nav
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 text-sm text-white/60 mb-8"
              >
                <Link to="/" className="hover:text-white/90 transition-colors flex items-center gap-1">
                  <ArrowRight className="w-3.5 h-3.5" />
                  الرئيسية
                </Link>
                <span className="text-white/30">/</span>
                <span className="text-white/90 font-medium">{course.nameAr}</span>
              </motion.nav>

              <div className="flex flex-col lg:flex-row items-start gap-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex-1"
                >
                  <div className="flex flex-wrap items-center gap-2 mb-5">
                    <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full font-bold border border-white/20">
                      <Clock className="w-3.5 h-3.5" />
                      {course.sessionDurationMinutes} دقيقة / جلسة
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md rounded-full px-3 py-1.5 text-xs text-white/90 border border-white/10">
                      <Play className="w-3 h-3" />
                      أونلاين عبر Zoom
                    </span>
                    {course.hasDiscount && course.showOnWebsite && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", delay: 0.3 }}
                        className="inline-flex items-center gap-1.5 bg-yellow-400/25 backdrop-blur-md rounded-full px-3 py-1.5 text-xs text-white font-bold border border-yellow-300/30"
                      >
                        <Sparkles className="w-3 h-3" />
                        {course.adjustmentType === 'markup' ? 'سعر خاص' : `خصم ${course.discountPercent || course.adjustmentPercent}%`}
                      </motion.span>
                    )}
                  </div>

                  <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-cairo mb-3 text-white leading-tight">
                    {course.nameAr}
                  </h1>
                  {course.nameEn && (
                    <p className="text-white/50 text-base sm:text-lg font-inter tracking-wider mb-6">
                      {course.nameEn}
                    </p>
                  )}
                  {course.descriptionAr && (
                    <p className="text-white/75 text-sm sm:text-base leading-relaxed max-w-2xl">
                      {course.descriptionAr}
                    </p>
                  )}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.8, rotate: -15 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  transition={{ type: "spring", damping: 12, delay: 0.2 }}
                  className="hidden lg:flex w-32 h-32 bg-white/15 backdrop-blur-md rounded-3xl items-center justify-center shadow-2xl border border-white/20"
                >
                  <IconComponent className="w-16 h-16 text-white drop-shadow-lg" />
                </motion.div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-gray-50 dark:from-dark-900 to-transparent"></div>
        </div>

        <main className="relative z-10 -mt-2">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-8">
              <div className="lg:col-span-7 space-y-6">

                {course.overview && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-dark-700"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${ct.iconBg} flex items-center justify-center shadow-lg`}>
                        <Sparkles className="w-5 h-5 text-white" />
                      </div>
                      <h2 className="text-lg font-black text-gray-900 dark:text-white font-cairo">نظرة عامة</h2>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line text-[15px]">
                      {course.overview}
                    </p>
                  </motion.div>
                )}

                {course.tags && course.tags.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-dark-700"
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg">
                        <CheckCircle className="w-5 h-5 text-white" />
                      </div>
                      <h2 className="text-lg font-black text-gray-900 dark:text-white font-cairo">ماذا ستتعلم؟</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {course.tags.map((tag, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 + index * 0.04 }}
                          className="flex items-start gap-3 group"
                        >
                          <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-green-200 dark:group-hover:bg-green-900/50 transition-colors">
                            <Check className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
                          </div>
                          <span className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{tag}</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {course.valueBreakdown && course.valueBreakdown.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-dark-700"
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
                        <Gift className="w-5 h-5 text-white" />
                      </div>
                      <h2 className="text-lg font-black text-gray-900 dark:text-white font-cairo">القيمة المضافة</h2>
                    </div>
                    <div className="space-y-3">
                      {course.valueBreakdown.map((item, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.2 + index * 0.04 }}
                          className={`flex items-start gap-3 ${ct.accentBg} rounded-xl p-3 border ${ct.accentBorder} hover:shadow-sm transition-shadow`}
                        >
                          <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${ct.iconBg} flex items-center justify-center flex-shrink-0`}>
                            <Star className="w-3.5 h-3.5 text-white" />
                          </div>
                          <span className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{item}</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-dark-700"
                >
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-lg">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-lg font-black text-gray-900 dark:text-white font-cairo">لماذا نحن؟</h2>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { icon: GraduationCap, label: 'مدربين معتمدين', sub: 'خبرة +5 سنوات' },
                      { icon: Users, label: 'جلسات تفاعلية', sub: 'عبر Zoom' },
                      { icon: TrendingUp, label: 'تقدم ملموس', sub: 'نتائج مضمونة' },
                      { icon: MessageCircle, label: 'دعم مستمر', sub: 'متابعة شخصية' },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 + i * 0.05 }}
                        className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4 text-center group hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors"
                      >
                        <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-white dark:bg-dark-800 shadow-sm flex items-center justify-center group-hover:shadow-md transition-shadow">
                          <item.icon className={`w-5 h-5 ${ct.accent}`} />
                        </div>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{item.label}</p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{item.sub}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                {packages.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-700 overflow-hidden sticky top-28"
                  >
                    <div className={`p-4 bg-gradient-to-r ${ct.gradientFull} text-white`}>
                      <div className="flex items-center justify-center gap-2">
                        <DollarSign className="w-5 h-5" />
                        <span className="text-lg font-black font-cairo">الأسعار والباقات</span>
                      </div>
                    </div>

                    <div className="p-5">
                      {planTypes.length > 1 && (
                        <div className="flex bg-gray-100 dark:bg-dark-700 rounded-xl p-1 mb-5">
                          {planTypes.map((planType) => {
                            const planInfo = planTypeLabels[planType] || { label: planType, icon: Users, desc: '' };
                            return (
                              <button
                                key={planType}
                                onClick={() => setActivePlan(planType)}
                                className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                                  activePlan === planType
                                    ? `bg-white dark:bg-dark-600 shadow-sm ${ct.accent}`
                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700'
                                }`}
                              >
                                <planInfo.icon className="w-3.5 h-3.5" />
                                {planInfo.label}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {planTypes.length <= 1 && planTypes.length > 0 && (
                        <div className="flex items-center justify-center gap-2 mb-4 text-sm text-gray-500 dark:text-gray-400">
                          <Users className={`w-4 h-4 ${ct.accent}`} />
                          <span className="font-bold">{planTypeLabels[planTypes[0]]?.label || planTypes[0]}</span>
                          {planTypeLabels[planTypes[0]]?.desc && (
                            <span>— {planTypeLabels[planTypes[0]].desc}</span>
                          )}
                        </div>
                      )}

                      <div className="space-y-3">
                        {packages
                          .filter(p => planTypes.length <= 1 || p.planType === activePlan)
                          .map((pkg, idx, arr) => {
                            const isBest = idx === 1 && arr.length >= 3;
                            return (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 + idx * 0.06 }}
                                className={`relative rounded-xl p-4 border-2 transition-all ${
                                  isBest
                                    ? `${ct.accentBorder} ${ct.accentBg} ring-2 ${ct.ring}`
                                    : 'border-gray-100 dark:border-dark-600 hover:border-gray-200 dark:hover:border-dark-500'
                                }`}
                              >
                                {isBest && (
                                  <div className={`absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r ${ct.gradientFull} text-white text-[10px] px-3 py-1 rounded-full font-bold flex items-center gap-1 shadow-lg`}>
                                    <Crown className="w-3 h-3" />
                                    الأكثر طلباً
                                  </div>
                                )}

                                <div className="flex items-center justify-between">
                                  <div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">
                                      {pkg.sessions} جلسة × {pkg.duration} دقيقة
                                    </div>
                                    <div className="flex items-baseline gap-1">
                                      <span className="text-2xl font-black text-gray-900 dark:text-white font-cairo">
                                        {pkg.priceUSD}
                                      </span>
                                      <span className="text-sm text-gray-400 font-bold">$</span>
                                    </div>
                                    <div className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                                      {pkg.priceJOD} دينار أردني
                                    </div>
                                  </div>
                                  <div className={`${ct.badge} rounded-xl px-3 py-1.5 text-xs font-black`}>
                                    {Math.round(pkg.priceUSD / pkg.sessions)}$ / جلسة
                                  </div>
                                </div>
                              </motion.div>
                            );
                        })}
                      </div>

                      <div className="mt-6 space-y-3">
                        <Link to="/register" className="block">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`w-full bg-gradient-to-r ${ct.gradientFull} text-white py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-shadow`}
                          >
                            <Rocket className="w-4 h-4" />
                            سجّل الآن
                            <ArrowLeft className="w-4 h-4" />
                          </motion.button>
                        </Link>
                        <Link to="/contact" className="block">
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
                          >
                            <MessageCircle className="w-4 h-4" />
                            استفسر قبل التسجيل
                          </motion.button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                )}

                {packages.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className={`bg-gradient-to-br ${ct.accentLight} rounded-2xl p-6 border ${ct.accentBorder} text-center`}
                  >
                    <div className={`w-16 h-16 mx-auto mb-4 bg-white dark:bg-dark-700 rounded-2xl flex items-center justify-center shadow-lg`}>
                      <Rocket className={`w-8 h-8 ${ct.accent}`} />
                    </div>
                    <h3 className="font-black text-xl text-gray-900 dark:text-white font-cairo mb-2">
                      ابدأ رحلتك!
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-5 leading-relaxed">
                      سجّل الآن وانضم لمئات الطلاب الذين حققوا أهدافهم
                    </p>
                    <div className="space-y-3">
                      <Link to="/register" className="block">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`w-full bg-gradient-to-r ${ct.gradientFull} text-white py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-lg`}
                        >
                          <Rocket className="w-4 h-4" />
                          سجّل الآن
                          <ArrowLeft className="w-4 h-4" />
                        </motion.button>
                      </Link>
                      <Link to="/contact" className="block">
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="w-full bg-white dark:bg-dark-700 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-shadow"
                        >
                          <MessageCircle className="w-4 h-4" />
                          تواصل معنا
                        </motion.button>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </main>

        <footer className="py-8 border-t border-gray-200 dark:border-dark-700 relative z-10 bg-white dark:bg-dark-800">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm text-gray-400 dark:text-gray-500">
              2026 عربي مع إنجليزي. جميع الحقوق محفوظة.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default CoursePage;
