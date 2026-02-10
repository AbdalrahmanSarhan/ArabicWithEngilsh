import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, ArrowLeft, Check, AlertCircle,
  Sparkles, BookOpen, Star, Clock, Users,
  MessageCircle, Target, Building, Briefcase,
  Compass, Baby, GraduationCap, Zap, Gift,
  DollarSign, Rocket, CheckCircle, Crown,
  Award, TrendingUp,
  Shield, Headphones, Video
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

const courseAccents: Record<string, { from: string; to: string; text: string; bg: string; border: string; soft: string; badge: string }> = {
  conversation: { from: '#3498db', to: '#2e86c1', text: 'text-primary-500', bg: 'bg-primary-50 dark:bg-primary-900/20', border: 'border-primary-200 dark:border-primary-800', soft: 'from-primary-50 to-blue-50 dark:from-primary-900/15 dark:to-blue-900/10', badge: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300' },
  foundation: { from: '#27ae60', to: '#1e8449', text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20', border: 'border-emerald-200 dark:border-emerald-800', soft: 'from-emerald-50 to-green-50 dark:from-emerald-900/15 dark:to-green-900/10', badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' },
  ielts: { from: '#e74c3c', to: '#c0392b', text: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', soft: 'from-red-50 to-rose-50 dark:from-red-900/15 dark:to-rose-900/10', badge: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
  kids: { from: '#f39c12', to: '#d68910', text: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', soft: 'from-amber-50 to-yellow-50 dark:from-amber-900/15 dark:to-yellow-900/10', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' },
  embassy: { from: '#8e44ad', to: '#6c3483', text: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-900/20', border: 'border-purple-200 dark:border-purple-800', soft: 'from-purple-50 to-violet-50 dark:from-purple-900/15 dark:to-violet-900/10', badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' },
  exam: { from: '#2980b9', to: '#1a5276', text: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-50 dark:bg-cyan-900/20', border: 'border-cyan-200 dark:border-cyan-800', soft: 'from-cyan-50 to-sky-50 dark:from-cyan-900/15 dark:to-sky-900/10', badge: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300' },
  business: { from: '#16a085', to: '#0e6655', text: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-900/20', border: 'border-teal-200 dark:border-teal-800', soft: 'from-teal-50 to-emerald-50 dark:from-teal-900/15 dark:to-emerald-900/10', badge: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300' },
  assessment: { from: '#e67e22', to: '#ca6f1e', text: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-900/20', border: 'border-orange-200 dark:border-orange-800', soft: 'from-orange-50 to-amber-50 dark:from-orange-900/15 dark:to-amber-900/10', badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' },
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
  const accent = course ? (courseAccents[course.courseType] || courseAccents.conversation) : courseAccents.conversation;

  if (loading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <PublicNavbar />
          <main className="pt-24 pb-16">
            <div className="max-w-6xl mx-auto px-4">
              <div className="animate-pulse space-y-6">
                <div className="h-64 sketch-card rounded-[24px]"></div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 space-y-4">
                    <div className="h-48 sketch-card rounded-[20px]"></div>
                    <div className="h-48 sketch-card rounded-[20px]"></div>
                  </div>
                  <div className="lg:col-span-5 h-80 sketch-card rounded-[20px]"></div>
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
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <PublicNavbar />
          <main className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-taped p-12"
              >
                <div className="w-20 h-20 mx-auto mb-6 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center">
                  <AlertCircle className="w-10 h-10 text-red-400" />
                </div>
                <h1 className="text-2xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                  الصفحة غير موجودة
                </h1>
                <p className="text-sketch-pencil dark:text-gray-400 mb-8 text-sm">
                  {error || 'الدورة التي تبحث عنها غير موجودة أو تم إيقافها'}
                </p>
                <Link to="/">
                  <motion.button
                    whileHover={{ y: -2 }}
                    whileTap={{ y: 1 }}
                    className="sketch-button"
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

  const stats = [
    { icon: Clock, label: `${course.sessionDurationMinutes} دقيقة`, sub: 'مدة الجلسة' },
    { icon: Video, label: 'Zoom', sub: 'أونلاين مباشر' },
    { icon: Headphones, label: 'تسجيل', sub: 'إعادة المشاهدة' },
    { icon: Shield, label: 'شهادة', sub: 'عند الإكمال' },
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
        <PublicNavbar />

        <main className="pt-24 pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">

            <motion.nav
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-400 mb-6"
            >
              <Link to="/" className="hover:text-primary-500 transition-colors flex items-center gap-1">
                <ArrowRight className="w-3.5 h-3.5" />
                الرئيسية
              </Link>
              <span className="text-sketch-pencil/40">/</span>
              <span className="text-sketch-ink dark:text-white font-medium">{course.nameAr}</span>
            </motion.nav>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden rounded-[24px] mb-8"
              style={{ background: `linear-gradient(135deg, ${accent.from} 0%, ${accent.to} 100%)` }}
            >
              <div className="absolute inset-0 overflow-hidden">
                <svg className="absolute w-full h-full opacity-[0.06]" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <pattern id="course-hex" x="0" y="0" width="56" height="100" patternUnits="userSpaceOnUse" patternTransform="scale(1.2)">
                      <path d="M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 100" fill="none" stroke="white" strokeWidth="1"/>
                      <path d="M28 0L28 34L0 50L0 84L28 100L56 84L56 50L28 34" fill="none" stroke="white" strokeWidth="0.5"/>
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#course-hex)"/>
                </svg>
                <div className="absolute -top-20 -left-20 w-80 h-80 bg-white/[0.05] rounded-full blur-3xl"></div>
                <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-black/[0.06] rounded-full blur-3xl"></div>
              </div>

              <div className="relative z-10 p-6 sm:p-8 lg:p-10">
                <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      {course.hasDiscount && course.showOnWebsite && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", delay: 0.3 }}
                          className="inline-flex items-center gap-1.5 bg-yellow-400/25 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs text-white font-bold border border-yellow-300/25"
                        >
                          <Sparkles className="w-3 h-3" />
                          {course.adjustmentType === 'markup' ? 'سعر خاص' : `خصم ${course.discountPercent || course.adjustmentPercent}%`}
                        </motion.span>
                      )}
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-cairo mb-2 text-white leading-tight drop-shadow-sm">
                      {course.nameAr}
                    </h1>
                    {course.nameEn && (
                      <p className="text-white/45 text-sm sm:text-base font-inter tracking-wider mb-5 font-medium">
                        {course.nameEn}
                      </p>
                    )}
                    {course.descriptionAr && (
                      <p className="text-white/80 text-sm sm:text-[15px] leading-[1.8] max-w-xl">
                        {course.descriptionAr}
                      </p>
                    )}
                  </div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.7, rotate: -20 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ type: "spring", damping: 12, delay: 0.15 }}
                    className="hidden lg:flex flex-shrink-0"
                  >
                    <div className="w-28 h-28 bg-white/15 backdrop-blur-sm rounded-[20px] flex items-center justify-center shadow-2xl border border-white/20 rotate-3">
                      <IconComponent className="w-14 h-14 text-white drop-shadow-md" />
                    </div>
                  </motion.div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-7"
                >
                  {stats.map((stat, i) => (
                    <div key={i} className="bg-white/[0.12] backdrop-blur-sm rounded-2xl px-4 py-3 border border-white/[0.08] text-center">
                      <stat.icon className="w-5 h-5 text-white/70 mx-auto mb-1.5" />
                      <p className="text-white font-bold text-sm font-cairo">{stat.label}</p>
                      <p className="text-white/50 text-[11px] font-medium">{stat.sub}</p>
                    </div>
                  ))}
                </motion.div>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

              <div className="lg:col-span-7 space-y-5">

                {course.overview && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="sketch-card p-5 sm:p-6"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-9 h-9 rounded-xl ${accent.bg} flex items-center justify-center`}>
                        <Sparkles className={`w-4.5 h-4.5 ${accent.text}`} />
                      </div>
                      <h2 className="text-base font-bold text-sketch-ink dark:text-white font-cairo">نظرة عامة</h2>
                    </div>
                    <p className="text-sketch-pencil dark:text-gray-300 leading-[1.9] whitespace-pre-line text-[14px]">
                      {course.overview}
                    </p>
                  </motion.div>
                )}

                {course.tags && course.tags.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="sketch-card p-5 sm:p-6"
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-9 h-9 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
                        <CheckCircle className="w-4.5 h-4.5 text-green-500" />
                      </div>
                      <h2 className="text-base font-bold text-sketch-ink dark:text-white font-cairo">ماذا ستتعلم؟</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5">
                      {course.tags.map((tag, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 + index * 0.035 }}
                          className="flex items-start gap-3 group hover:bg-green-50/40 dark:hover:bg-green-900/10 rounded-xl p-2 -mx-2 transition-colors"
                        >
                          <div className="w-5.5 h-5.5 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-sketch-pencil dark:text-gray-300 text-[13.5px] leading-relaxed">{tag}</span>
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
                    className="sketch-card p-5 sm:p-6"
                  >
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                        <Gift className="w-4.5 h-4.5 text-amber-500" />
                      </div>
                      <h2 className="text-base font-bold text-sketch-ink dark:text-white font-cairo">ماذا ستحصل عليه؟</h2>
                    </div>
                    <div className="space-y-2.5">
                      {course.valueBreakdown.map((item, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.2 + index * 0.035 }}
                          className={`flex items-start gap-3 ${accent.bg} rounded-xl p-3 border ${accent.border}`}
                        >
                          <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `linear-gradient(135deg, ${accent.from}, ${accent.to})` }}>
                            <Star className="w-3 h-3 text-white" />
                          </div>
                          <span className="text-sketch-pencil dark:text-gray-300 text-[13.5px] leading-relaxed">{item}</span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 }}
                  className="sketch-card p-5 sm:p-6"
                >
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center">
                      <Award className="w-4.5 h-4.5 text-violet-500" />
                    </div>
                    <h2 className="text-base font-bold text-sketch-ink dark:text-white font-cairo">لماذا عربي مع إنجليزي؟</h2>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { icon: GraduationCap, label: 'مدربين معتمدين', sub: 'خبرة +5 سنوات', color: 'text-primary-500' },
                      { icon: Users, label: 'جلسات تفاعلية', sub: 'ممارسة حقيقية', color: 'text-emerald-500' },
                      { icon: TrendingUp, label: 'نتائج ملموسة', sub: 'تقدم مضمون', color: 'text-amber-500' },
                      { icon: MessageCircle, label: 'متابعة شخصية', sub: 'دعم مستمر', color: 'text-violet-500' },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + i * 0.05 }}
                        className="card-taped p-4 text-center hover:border-primary-200 dark:hover:border-primary-800 transition-colors"
                      >
                        <div className={`w-10 h-10 mx-auto mb-2.5 rounded-xl bg-gray-50 dark:bg-dark-700 flex items-center justify-center ${item.color}`}>
                          <item.icon className="w-5 h-5" />
                        </div>
                        <p className="text-[13px] font-bold text-sketch-ink dark:text-white leading-snug">{item.label}</p>
                        <p className="text-[11px] text-sketch-pencil dark:text-gray-400 mt-0.5">{item.sub}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>

              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-28 space-y-5">
                  {packages.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 }}
                      className="sketch-card overflow-hidden"
                    >
                      <div className="px-5 py-4 border-b border-gray-100 dark:border-dark-700" style={{ background: `linear-gradient(135deg, ${accent.from}08, ${accent.to}05)` }}>
                        <div className="flex items-center justify-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${accent.from}, ${accent.to})` }}>
                            <DollarSign className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-base font-bold text-sketch-ink dark:text-white font-cairo">
                            الأسعار والباقات
                          </span>
                        </div>
                      </div>

                      <div className="p-5">
                        {planTypes.length > 1 && (
                          <div className="flex bg-gray-50 dark:bg-dark-700 rounded-2xl p-1 mb-5 border border-gray-100 dark:border-dark-600">
                            {planTypes.map((planType) => {
                              const planInfo = planTypeLabels[planType] || { label: planType, icon: Users, desc: '' };
                              return (
                                <button
                                  key={planType}
                                  onClick={() => setActivePlan(planType)}
                                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                                    activePlan === planType
                                      ? 'bg-white dark:bg-dark-600 shadow-sm text-sketch-ink dark:text-white'
                                      : 'text-sketch-pencil dark:text-gray-400 hover:text-sketch-ink dark:hover:text-gray-300'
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
                          <div className="flex items-center justify-center gap-2 mb-4 text-sm">
                            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${accent.from}20, ${accent.to}15)` }}>
                              <Users className={`w-3.5 h-3.5 ${accent.text}`} />
                            </div>
                            <span className="font-bold text-sketch-ink dark:text-white">{planTypeLabels[planTypes[0]]?.label || planTypes[0]}</span>
                            {planTypeLabels[planTypes[0]]?.desc && (
                              <span className="text-sketch-pencil dark:text-gray-400 text-xs">— {planTypeLabels[planTypes[0]].desc}</span>
                            )}
                          </div>
                        )}

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activePlan}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-3"
                          >
                            {packages
                              .filter(p => planTypes.length <= 1 || p.planType === activePlan)
                              .map((pkg, idx, arr) => {
                                const isBest = idx === 1 && arr.length >= 3;
                                return (
                                  <motion.div
                                    key={`${activePlan}-${idx}`}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.06 }}
                                    whileHover={{ scale: 1.01 }}
                                    className={`relative rounded-2xl p-4 border-2 transition-all cursor-default ${
                                      isBest
                                        ? `${accent.border} ${accent.bg} shadow-md`
                                        : 'border-gray-100 dark:border-dark-600 hover:border-gray-200 dark:hover:border-dark-500 bg-white dark:bg-dark-800'
                                    }`}
                                  >
                                    {isBest && (
                                      <div
                                        className="absolute -top-3 left-1/2 -translate-x-1/2 text-white text-[10px] px-3 py-1 rounded-full font-bold flex items-center gap-1 shadow-md"
                                        style={{ background: `linear-gradient(135deg, ${accent.from}, ${accent.to})` }}
                                      >
                                        <Crown className="w-3 h-3" />
                                        الأكثر طلباً
                                      </div>
                                    )}

                                    <div className="flex items-center justify-between">
                                      <div>
                                        <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">
                                          {pkg.sessions} جلسة × {pkg.duration} دقيقة
                                        </div>
                                        <div className="flex items-baseline gap-1">
                                          <span className="text-2xl font-black text-sketch-ink dark:text-white font-cairo">
                                            {pkg.priceUSD}
                                          </span>
                                          <span className="text-sm text-sketch-pencil font-bold">$</span>
                                        </div>
                                        <div className="text-[11px] text-sketch-pencil dark:text-gray-500 mt-0.5">
                                          {pkg.priceJOD} دينار أردني
                                        </div>
                                      </div>
                                      <div className={`${accent.badge} rounded-xl px-3 py-1.5 text-xs font-bold`}>
                                        {Math.round(pkg.priceUSD / pkg.sessions)}$ / جلسة
                                      </div>
                                    </div>
                                  </motion.div>
                                );
                            })}
                          </motion.div>
                        </AnimatePresence>

                        <div className="mt-6 space-y-2.5">
                          <Link to="/register" className="block">
                            <motion.button
                              whileHover={{ y: -2 }}
                              whileTap={{ y: 1 }}
                              className="sketch-button w-full justify-center text-sm py-3.5"
                            >
                              <Rocket className="w-4 h-4" />
                              سجّل الآن
                              <ArrowLeft className="w-4 h-4" />
                            </motion.button>
                          </Link>
                          <Link to="/contact" className="block">
                            <motion.button
                              whileHover={{ y: -1 }}
                              whileTap={{ y: 1 }}
                              className="sketch-button-secondary w-full justify-center text-sm py-3"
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
                      transition={{ delay: 0.15 }}
                      className={`sketch-card-primary p-6 text-center bg-gradient-to-br ${accent.soft}`}
                    >
                      <div className="w-14 h-14 mx-auto mb-4 bg-white dark:bg-dark-700 rounded-2xl flex items-center justify-center shadow-md">
                        <Rocket className={`w-7 h-7 ${accent.text}`} />
                      </div>
                      <h3 className="font-bold text-lg text-sketch-ink dark:text-white font-cairo mb-2">
                        ابدأ رحلتك!
                      </h3>
                      <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-5 leading-relaxed">
                        سجّل الآن وانضم لمئات الطلاب الذين حققوا أهدافهم
                      </p>
                      <div className="space-y-2.5">
                        <Link to="/register" className="block">
                          <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ y: 1 }}
                            className="sketch-button w-full justify-center text-sm py-3.5"
                          >
                            <Rocket className="w-4 h-4" />
                            سجّل الآن
                            <ArrowLeft className="w-4 h-4" />
                          </motion.button>
                        </Link>
                        <Link to="/contact" className="block">
                          <motion.button
                            whileHover={{ y: -1 }}
                            whileTap={{ y: 1 }}
                            className="sketch-button-secondary w-full justify-center text-sm py-3"
                          >
                            <MessageCircle className="w-4 h-4" />
                            تواصل معنا
                          </motion.button>
                        </Link>
                      </div>
                    </motion.div>
                  )}

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="card-taped p-5 text-center"
                  >
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <div className="flex -space-x-2 rtl:space-x-reverse">
                        {[0,1,2].map(i => (
                          <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 border-2 border-white dark:border-dark-800 flex items-center justify-center">
                            <Users className="w-3.5 h-3.5 text-white" />
                          </div>
                        ))}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-sketch-ink dark:text-white">+500 طالب</p>
                        <p className="text-[11px] text-sketch-pencil dark:text-gray-400">التحقوا بدوراتنا</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                      ))}
                      <span className="text-xs text-sketch-pencil dark:text-gray-400 mr-1.5 font-bold">4.9/5</span>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="py-8 border-t border-gray-200/60 dark:border-dark-700 relative z-10">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm text-sketch-pencil dark:text-gray-500">
              2026 عربي مع إنجليزي. جميع الحقوق محفوظة.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default CoursePage;
