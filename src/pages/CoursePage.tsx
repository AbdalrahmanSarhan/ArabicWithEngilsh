import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTrackContent } from '../hooks/useTrackContent';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, ArrowLeft, Check, AlertCircle, CheckCircle,
  Sparkles, BookOpen, Star, Clock, Users, Tag,
  MessageCircle, Target, Building, Briefcase,
  Compass, Baby, GraduationCap, Zap, Gift,
  DollarSign, Rocket, Crown, Calendar,
  Award, TrendingUp,
  Shield, Headphones, Video, BadgeCheck
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCurrency } from '../context/CurrencyContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { setPageSEO, cleanupSEO, getBaseUrl } from '../utils/seo';
import Breadcrumbs from '../components/ui/Breadcrumbs';
import { getSavedCoupon, applyCouponDiscount } from '../utils/couponStorage';

interface PricingPackage {
  planType: string;
  sessions: number;
  duration: number;
  priceUSD: number;
  priceJOD: number;
  originalPriceUSD?: number;
  originalPriceJOD?: number;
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
  pricingType?: string;
  sessionsPerMonth?: number | null;
  center?: {
    id: string;
    slug?: string | null;
    nameAr: string;
    nameEn?: string;
    logoUrl?: string | null;
    city?: string | null;
    country?: string | null;
    moneyModel?: string;
    isVerified?: boolean;
  } | null;
}

const iconMap: Record<string, any> = {
  BookOpen, MessageCircle, Target, Star, Building,
  GraduationCap, Zap, Sparkles, Compass, Baby, Briefcase, Gift,
};

const blueAccent = { from: '#3498db', to: '#2e86c1', text: 'text-primary-500', bg: 'bg-primary-50 dark:bg-primary-900/20', border: 'border-primary-200 dark:border-primary-800', soft: 'from-primary-50 to-blue-50 dark:from-primary-900/15 dark:to-blue-900/10', badge: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300' };

const courseAccents: Record<string, { from: string; to: string; text: string; bg: string; border: string; soft: string; badge: string }> = {
  conversation: blueAccent,
  foundation: blueAccent,
  ielts: blueAccent,
  kids: blueAccent,
  embassy: blueAccent,
  exam: blueAccent,
  business: blueAccent,
  assessment: blueAccent,
};

const planTypeLabels: Record<string, { label: string; icon: any; desc: string }> = {
  individual: { label: 'فردي', icon: Users, desc: 'جلسة خاصة مع المدرّب' },
  duo: { label: 'ثنائي', icon: Users, desc: 'مع صديق واحد' },
  group: { label: 'مجموعة', icon: Users, desc: 'مجموعة 3-5 أشخاص' },
};

const CoursePage: React.FC = () => {
  const { formatPrice } = useCurrency();
  const { slug } = useParams<{ slug: string }>();
  const { theme } = useTheme();
  const [course, setCourse] = useState<CourseData | null>(null);
  const trackArgs = useMemo(() => course ? { type: 'course' as const, id: course.id, slug: course.slug, title: course.nameAr } : null, [course]);
  useTrackContent(trackArgs);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePlan, setActivePlan] = useState<string>('');
  const [savedCoupon, setSavedCoupon] = useState<{code: string; discountType: string; discountValue: number; nameAr?: string} | null>(null);

  useEffect(() => {
    const coupon = getSavedCoupon();
    if (coupon) setSavedCoupon(coupon);
    const handleChange = () => setSavedCoupon(getSavedCoupon());
    window.addEventListener('coupon-changed', handleChange);
    return () => window.removeEventListener('coupon-changed', handleChange);
  }, []);

  useEffect(() => {
    const fetchCourse = async () => {
      if (!slug) {
        setError('الدورة غير موجودة');
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/courses/slug/${slug}/with-discounts`);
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

          const baseUrl = getBaseUrl();
          const courseJsonLd: Record<string, any>[] = [
            {
              '@context': 'https://schema.org',
              '@type': 'Course',
              name: data.nameAr,
              description: data.descriptionAr || `تعلم الإنجليزية مع دورة ${data.nameAr}`,
              provider: {
                '@type': 'Organization',
                name: 'عربي مع إنجليزي',
                url: baseUrl,
              },
              url: `${baseUrl}/courses/${slug}`,
              inLanguage: 'ar',
              ...(data.nameEn ? { alternateName: data.nameEn } : {}),
              ...(data.individualPrice ? {
                offers: {
                  '@type': 'Offer',
                  price: data.adminPrice || data.individualPrice,
                  priceCurrency: 'USD',
                  availability: 'https://schema.org/InStock',
                  url: `${baseUrl}/register?course=${data.courseType}`,
                },
              } : {}),
              ...(data.tags && data.tags.length > 0 ? {
                syllabusSections: data.tags.map((tag: string) => ({
                  '@type': 'Syllabus',
                  name: tag,
                })),
              } : {}),
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'الرئيسية',
                  item: baseUrl,
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: data.nameAr,
                  item: `${baseUrl}/courses/${slug}`,
                },
              ],
            },
          ];
          setPageSEO({
            title: `${data.nameAr} | عربي مع إنجليزي`,
            description: data.descriptionAr || `تعلم الإنجليزية مع دورة ${data.nameAr} - عربي مع إنجليزي`,
            canonical: `${baseUrl}/courses/${slug}`,
            keywords: [`تعلم الإنجليزية`, data.nameAr, data.nameEn || '', `دورات إنجليزي`, `عربي مع إنجليزي`].filter(Boolean),
            ogType: 'website',
            jsonLd: courseJsonLd,
          });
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
      cleanupSEO();
      const robots = document.querySelector('meta[name="robots"]');
      if (robots) robots.remove();
    };
  }, [slug]);

  const IconComponent = course?.icon && iconMap[course.icon] ? iconMap[course.icon] : BookOpen;
  const accent = course ? (courseAccents[course.courseType] || courseAccents.conversation) : courseAccents.conversation;

  if (loading) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
          <PublicNavbar pageContext="course" />
          <main id="main-content" className="pt-24 pb-16">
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
          <PublicNavbar pageContext="course" />
          <main id="main-content" className="pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-taped p-12"
              >
                <div className="w-20 h-20 mx-auto mb-6 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center">
                  <AlertCircle className="w-10 h-10 text-red-400" />
                </div>
                <h2 className="text-2xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                  الصفحة غير موجودة
                </h2>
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

  const sessionsCount = course.sessionsPerMonth || course.sessionsPerPackage || 0;
  const stats = [
    ...(sessionsCount > 0 ? [{ icon: Calendar, label: `${sessionsCount} جلسة`, sub: course.pricingType === 'one-time' ? 'إجمالي الجلسات' : 'شهرياً' }] : []),
    { icon: Clock, label: `${course.sessionDurationMinutes} دقيقة`, sub: 'مدة الجلسة' },
    { icon: Video, label: 'Zoom', sub: 'أونلاين مباشر' },
    { icon: Headphones, label: 'تسجيل', sub: 'إعادة المشاهدة' },
    { icon: Shield, label: 'شهادة', sub: 'عند الإكمال' },
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
        <PublicNavbar pageContext="course" />

        <main id="main-content" className="pt-24 pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">

            <Breadcrumbs items={[
              { label: 'الرئيسية', href: '/' },
              { label: 'الدورات', href: '/services' },
              { label: course.nameAr },
            ]} />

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
                      {(() => {
                        const origPrice = course.originalIndividualPrice || 0;
                        const currentPrice = course.individualPrice || 0;
                        const hasDiscount = course.hasDiscount && course.showOnWebsite && origPrice > currentPrice;
                        const pctDiff = hasDiscount && origPrice > 0 ? Math.round((1 - currentPrice / origPrice) * 100) : 0;
                        return (
                          <>
                            {savedCoupon ? (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", delay: 0.3 }}
                                className="inline-flex items-center gap-1.5 bg-green-400/25 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs text-white font-bold border border-green-300/25"
                              >
                                <Tag className="w-3 h-3" />
                                كوبون {savedCoupon.code} مُفعّل
                              </motion.span>
                            ) : hasDiscount ? (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", delay: 0.3 }}
                                className="inline-flex items-center gap-1.5 bg-yellow-400/25 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs text-white font-bold border border-yellow-300/25"
                              >
                                <Sparkles className="w-3 h-3" />
                                {course.discountName ? `${course.discountName} مُفعّل` : 'تم تطبيق الخصم تلقائياً'}
                              </motion.span>
                            ) : null}
                          </>
                        );
                      })()}
                    </div>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-cairo mb-2 text-white leading-tight drop-shadow-sm">
                      {course.nameAr}
                    </h1>
                    {course.nameEn && (
                      <p className="text-white/45 text-sm sm:text-base font-inter tracking-wider mb-5 font-medium" lang="en">
                        {course.nameEn}
                      </p>
                    )}
                    {course.descriptionAr && (
                      <p className="text-white/80 text-sm sm:text-[15px] leading-[1.8] max-w-xl">
                        {course.descriptionAr}
                      </p>
                    )}
                    {course.center?.slug && (
                      <Link to={`/centers/${course.center.slug}`} className="inline-flex items-center gap-2 mt-5 bg-white/15 hover:bg-white/25 backdrop-blur-sm rounded-full pl-4 pr-2 py-1.5 border border-white/20 transition-colors w-fit">
                        {course.center.logoUrl ? (
                          <img src={course.center.logoUrl} alt="" className="w-6 h-6 rounded-full object-cover" />
                        ) : (
                          <Building className="w-4 h-4 text-white" />
                        )}
                        <span className="text-xs text-white/90 font-medium">{course.center.nameAr}</span>
                        {course.center.isVerified && <BadgeCheck className="w-4 h-4 text-blue-200" />}
                      </Link>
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
                  className={`grid gap-3 mt-7 ${stats.length > 4 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}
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
                      <h2 className="text-base font-bold text-sketch-ink dark:text-white font-cairo">
                        {course.overview.includes('|') ? 'أهداف الدورة' : 'نظرة عامة'}
                      </h2>
                    </div>
                    {course.overview.includes('|') ? (
                      <ul className="space-y-2">
                        {course.overview.split('|').filter(Boolean).map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sketch-pencil dark:text-gray-300 text-[14px]">
                            <CheckCircle className={`w-4 h-4 ${accent.text} mt-0.5 flex-shrink-0`} />
                            <span className="leading-[1.9]">{item.trim()}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sketch-pencil dark:text-gray-300 leading-[1.9] whitespace-pre-line text-[14px]">
                        {course.overview}
                      </p>
                    )}
                  </motion.div>
                )}

                {course.tags && course.tags.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="sketch-card p-6 sm:p-8"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-md">
                        <BookOpen className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white font-cairo">ماذا ستتعلم؟</h2>
                        <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 mt-0.5">محتوى الدورة التعليمي</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {course.tags.map((tag, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.15 + index * 0.04 }}
                          className="flex items-start gap-3 group bg-primary-50/50 dark:bg-primary-900/10 hover:bg-primary-100/70 dark:hover:bg-primary-900/20 rounded-xl p-3.5 sketch-border-sm border-primary-100 dark:border-primary-800/30 transition-colors"
                        >
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-sm">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-sketch-ink dark:text-gray-200 text-sm sm:text-base leading-relaxed font-medium">{tag}</span>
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
                      <div className="w-9 h-9 rounded-xl bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center">
                        <Gift className="w-4.5 h-4.5 text-primary-500" />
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
                      { icon: Users, label: 'جلسات تفاعلية', sub: 'ممارسة حقيقية', color: 'text-primary-500' },
                      { icon: TrendingUp, label: 'نتائج ملموسة', sub: 'تقدم مضمون', color: 'text-primary-500' },
                      { icon: MessageCircle, label: 'متابعة شخصية', sub: 'دعم مستمر', color: 'text-primary-500' },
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
                            {course.pricingType === 'one-time' ? 'السعر' : 'الأسعار والباقات'}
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

                                    {(() => {
                                      const pkgDisplayPrice = savedCoupon ? applyCouponDiscount(pkg.priceUSD, savedCoupon) : pkg.priceUSD;
                                      const pkgOrigPrice = (course.showOnWebsite !== false && pkg.originalPriceUSD) ? pkg.originalPriceUSD : pkg.priceUSD;
                                      const hasAnyDiscount = pkgOrigPrice > pkgDisplayPrice;
                                      const strikethroughPrice = pkgOrigPrice > pkg.priceUSD ? pkgOrigPrice : (savedCoupon && pkgDisplayPrice < pkg.priceUSD ? pkg.priceUSD : 0);
                                      const totalSavings = hasAnyDiscount ? pkgOrigPrice - pkgDisplayPrice : 0;
                                      return (
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <div className="flex items-center gap-2 mb-1.5">
                                              <span className="inline-flex items-center gap-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-xs font-bold px-2 py-0.5 rounded-lg">
                                                <Calendar className="w-3 h-3" />
                                                {pkg.sessions} جلسة
                                              </span>
                                              <span className="text-xs text-sketch-pencil dark:text-gray-400">
                                                × {pkg.duration} دقيقة
                                              </span>
                                            </div>
                                            <div className="flex items-baseline gap-1.5">
                                              {strikethroughPrice > 0 && (
                                                <span className="text-xs text-gray-400 line-through font-cairo">{formatPrice(strikethroughPrice)}</span>
                                              )}
                                              <span className="text-2xl font-black text-sketch-ink dark:text-white font-cairo">
                                                {formatPrice(pkgDisplayPrice)}
                                              </span>
                                            </div>
                                            {totalSavings > 0 && (
                                              <div className="text-[10px] font-bold text-success-600 dark:text-success-400 mt-1">
                                                أنت توفر {formatPrice(totalSavings)}
                                              </div>
                                            )}
                                          </div>
                                          <div className={`${accent.badge} rounded-xl px-3 py-1.5 text-xs font-bold`}>
                                            {formatPrice(Math.round(pkgDisplayPrice / pkg.sessions))} / جلسة
                                          </div>
                                        </div>
                                      );
                                    })()}
                                  </motion.div>
                                );
                            })}
                          </motion.div>
                        </AnimatePresence>

                        <div className="mt-5 p-3 sketch-border-sm border-success-200 dark:border-success-800 bg-success-50/60 dark:bg-success-900/15">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-success-400 to-emerald-500 flex items-center justify-center flex-shrink-0">
                              <Shield className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-success-700 dark:text-success-400">ضمان استرجاع 100% خلال 7 أيام</p>
                              <p className="text-[10px] text-sketch-pencil dark:text-gray-500 leading-relaxed mt-0.5">غير راضٍ؟ استرجع أموالك بالكامل (قبل إكمال 3 جلسات).</p>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 space-y-2.5">
                          <Link to={`/register?course=${course?.courseType || ''}`} className="block">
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
                        <Link to={`/register?course=${course?.courseType || ''}`} className="block">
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

        <PublicFooter />
      </div>
    </div>
  );
};

export default CoursePage;
