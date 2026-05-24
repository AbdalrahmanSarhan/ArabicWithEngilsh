import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  MessageCircle,
  BookOpen,
  Target,
  Star,
  Building,
  Clock,
  Users,
  ArrowLeft,
  Tag,
  DollarSign,
  Sparkles,
  GraduationCap,
  Award,
  Zap,
  Gift,
  Baby,
  CheckCircle2,
  Heart,
  Check,
  Flame,
  TrendingUp,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useCurrency } from "../context/CurrencyContext";
import { setPageSEO, setJsonLd, cleanupSEO, getBaseUrl } from "../utils/seo";
import PublicNavbar from "../components/layout/PublicNavbar";
import PublicFooter from "../components/layout/PublicFooter";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import { getSavedCoupon, applyCouponDiscount } from "../utils/couponStorage";

interface CourseService {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  descriptionAr: string;
  courseType: string;
  courseCategory?: string;
  level?: string;
  icon?: string;
  iconColor?: string;
  individualPrice: number;
  duoPrice?: number;
  groupPrice?: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  tags: string[];
  overview?: string;
  notes?: string;
  valueBreakdown?: string[];
  pricingType?: string;
  sessionsPerMonth?: number | null;
}

interface DynamicService {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  descriptionAr?: string;
  shortDescriptionAr?: string;
  serviceType?: string;
  category?: string;
  icon?: string;
  iconColor?: string;
  features?: string[];
  showPricing?: boolean;
  priceFrom?: number;
  priceTo?: number;
  currency?: string;
  ctaText?: string;
  ctaLink?: string;
  isFeatured?: boolean;
}

const Services: React.FC = () => {
  const { theme } = useTheme();
  const { formatPrice } = useCurrency();
  const [services, setServices] = useState<CourseService[]>([]);
  const [dynamicServices, setDynamicServices] = useState<DynamicService[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedCoupon, setSavedCoupon] = useState<{
    code: string;
    discountType: string;
    discountValue: number;
    nameAr?: string;
  } | null>(null);

  useEffect(() => {
    const coupon = getSavedCoupon();
    if (coupon) setSavedCoupon(coupon);
    const handleChange = () => {
      const c = getSavedCoupon();
      setSavedCoupon(c);
    };
    window.addEventListener("coupon-changed", handleChange);
    return () => window.removeEventListener("coupon-changed", handleChange);
  }, []);

  const courseIconMap: Record<string, any> = {
    conversation: MessageCircle,
    foundation: BookOpen,
    ielts: Target,
    kids: Baby,
    embassy: Building,
    exam: Target,
    business: GraduationCap,
  };

  const courseColorMap: Record<string, string> = {
    conversation: "from-primary-500 to-primary-600",
    foundation: "from-primary-600 to-primary-700",
    ielts: "from-primary-500 to-primary-700",
    kids: "from-primary-400 to-primary-500",
    embassy: "from-primary-600 to-primary-800",
    exam: "from-primary-500 to-primary-600",
    business: "from-primary-500 to-primary-700",
  };

  const courseValueBreakdown: Record<string, string[]> = {
    foundation: [
      "جلسات مباشرة مع مدرب متخصص",
      "خطة دراسية مخصصة لمستواك",
      "متابعة أسبوعية عبر واتساب",
      "مواد تعليمية حصرية",
    ],
    conversation: [
      "جلسات محادثة تفاعلية",
      "تصحيح فوري للنطق والقواعد",
      "مواقف حياتية واقعية",
      "تقييم دوري لمستوى التقدم",
    ],
    ielts: [
      "استراتيجيات اختبار مجربة",
      "اختبارات تجريبية كاملة",
      "تصحيح مفصل للكتابة والمحادثة",
      "ضمان تحسين الدرجة",
    ],
    kids: [
      "أنشطة تفاعلية ممتعة",
      "محتوى مناسب للأعمار",
      "تقارير أسبوعية للأهل",
      "شهادات تشجيعية",
    ],
    embassy: [
      "تدريب على مقابلات السفارة",
      "نماذج أسئلة حقيقية",
      "جلسات محاكاة للمقابلة",
      "نصائح لزيادة فرص القبول",
    ],
  };

  const serviceIconMap: Record<string, any> = {
    MessageCircle,
    BookOpen,
    Target,
    Star,
    Building,
    GraduationCap,
    Sparkles,
    Zap,
  };

  useEffect(() => {
    const baseUrl = getBaseUrl();
    setPageSEO({
      title: "خدماتنا | عربي مع إنجليزي",
      description:
        "اكتشف خدماتنا التعليمية المتنوعة لتعلم اللغة الإنجليزية - كورسات فردية وجماعية ومحادثة",
      canonical: `${baseUrl}/services`,
      keywords: [
        "خدمات تعليمية",
        "كورسات إنجليزي",
        "دروس فردية",
        "دروس جماعية",
        "محادثة إنجليزي",
      ],
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "الرئيسية",
              item: baseUrl,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "خدماتنا",
              item: `${baseUrl}/services`,
            },
          ],
        },
      ],
    });
    return () => cleanupSEO();
  }, []);

  useEffect(() => {
    if (services.length === 0 && dynamicServices.length === 0) return;
    const baseUrl = getBaseUrl();
    const itemListElements = [
      ...services.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.nameAr,
        url: `${baseUrl}/courses/${s.slug}`,
      })),
      ...dynamicServices.map((s, i) => ({
        "@type": "ListItem",
        position: services.length + i + 1,
        name: s.nameAr,
        url: `${baseUrl}/services/${s.slug}`,
      })),
    ];
    setJsonLd(
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "خدماتنا التعليمية",
        url: `${baseUrl}/services`,
        numberOfItems: itemListElements.length,
        itemListElement: itemListElements,
      },
      "seo-jsonld-services-itemlist",
    );
  }, [services, dynamicServices]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [coursesRes, servicesRes] = await Promise.all([
          fetch("/api/courses/with-discounts"),
          fetch("/api/services/with-discounts"),
        ]);

        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          setServices(coursesData.filter((c: any) => c.isActive));
        }

        if (servicesRes.ok) {
          const servicesData = await servicesRes.json();
          setDynamicServices(servicesData);
        }
      } catch (error) {
        console.error("Error fetching services:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div
        className="min-h-screen bg-sketch-paper doodle-bg font-tajawal"
        dir="rtl"
      >
        <svg
          className="fixed inset-0 w-full h-full pointer-events-none opacity-20 z-0"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="sketch-grid"
              x="0"
              y="0"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.4" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sketch-grid)" />
        </svg>

        <PublicNavbar pageContext="default" />

        <main id="main-content" className="pt-20 sm:pt-24 pb-16 relative z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Breadcrumbs
              items={[
                { label: "الرئيسية", href: "/" },
                { label: "الخدمات والدورات" },
              ]}
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-10 sm:mb-14"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-base px-4 sm:px-6 py-2 mb-4"
              >
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-bold">خدماتنا التعليمية</span>
              </motion.div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo flex items-center justify-center gap-3 flex-wrap">
                <span className="sketch-highlight">دورات متخصصة</span> لتعلم
                الإنجليزية
                <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 text-primary-500" />
              </h1>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="w-24 sm:w-32 h-1 bg-gradient-to-r from-primary-400 via-gold-400 to-accent-400 mx-auto mb-4 rounded-full"
              />

              <p className="text-base sm:text-xl text-sketch-pencil dark:text-gray-300 max-w-2xl mx-auto">
                اختر الدورة المناسبة لك وابدأ رحلتك في تعلم اللغة الإنجليزية مع
                أفضل المدربين
              </p>
            </motion.div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="card-taped p-4 sm:p-5 animate-pulse">
                    <div className="h-12 w-12 bg-gray-200 dark:bg-dark-700 sketch-border-sm mb-3"></div>
                    <div className="h-5 bg-gray-200 dark:bg-dark-700 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-full mb-3"></div>
                    <div className="h-10 bg-gray-200 dark:bg-dark-700 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
                  {services.map((service, index) => {
                    const IconComponent =
                      (service.icon && serviceIconMap[service.icon]) ||
                      courseIconMap[service.courseType] ||
                      MessageCircle;
                    const colorClass =
                      courseColorMap[service.courseType] ||
                      "from-primary-500 to-primary-600";
                    const valueItems =
                      service.valueBreakdown &&
                      service.valueBreakdown.length > 0
                        ? service.valueBreakdown
                        : courseValueBreakdown[service.courseType] || [];

                    const s = service as any;
                    const platformPrice = service.individualPrice || 0;
                    const origPrice = s.originalIndividualPrice || 0;
                    const hasPlatformDiscount =
                      s.hasDiscount &&
                      s.showOnWebsite &&
                      origPrice > platformPrice;
                    const displayPrice = savedCoupon ? applyCouponDiscount(platformPrice, savedCoupon) : platformPrice;
                    const hasAnyDiscount = hasPlatformDiscount || (savedCoupon && displayPrice < platformPrice);
                    const showStrikethrough = (hasPlatformDiscount ? origPrice : platformPrice) > displayPrice;
                    const strikethroughPrice = hasPlatformDiscount ? origPrice : platformPrice;
                    const savings = showStrikethrough ? strikethroughPrice - displayPrice : 0;
                    const discountName = s.discountName || "";
                    const isFeaturedCourse = (service as any).isFeatured;

                    return (
                      <motion.article
                        key={service.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.08 }}
                        whileHover={{
                          y: -6,
                          boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
                        }}
                        className={`relative overflow-hidden bg-white dark:bg-dark-800 rounded-2xl border-2 ${isFeaturedCourse ? "border-primary-400 dark:border-primary-500 shadow-lg shadow-primary-100 dark:shadow-primary-900/20" : "border-gray-200 dark:border-dark-600 shadow-md"} group transition-all duration-300`}
                        style={{ display: "flex", flexDirection: "column" }}
                      >
                        {isFeaturedCourse && (
                          <div className="px-4 pt-4">
                            <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-amber-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-sm">
                              <Flame className="w-3 h-3" />
                              الأكثر طلباً
                            </span>
                          </div>
                        )}

                        <div className="p-4 sm:p-5 flex-1 flex flex-col">
                          <div className="flex items-start gap-3 mb-3">
                            <div
                              className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}
                            >
                              <IconComponent className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-lg font-bold text-sketch-ink dark:text-white font-cairo leading-tight">
                                {service.nameAr}
                              </h3>
                              {service.nameEn && (
                                <p
                                  className="text-[11px] text-sketch-pencil dark:text-gray-500 font-medium mt-0.5"
                                  lang="en"
                                  dir="ltr"
                                >
                                  {service.nameEn}
                                </p>
                              )}
                            </div>
                          </div>

                          <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-4 line-clamp-1">
                            {service.descriptionAr}
                          </p>

                          <div className="flex items-center gap-3 mb-4 text-xs text-sketch-pencil dark:text-gray-400">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-primary-500" />
                              <span className="font-medium">
                                {service.sessionDurationMinutes} دقيقة
                              </span>
                            </div>
                            <div className="w-px h-3 bg-gray-300 dark:bg-dark-600" />
                            <div className="flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-primary-500" />
                              <span className="font-medium">
                                {service.sessionsPerPackage} جلسة
                              </span>
                            </div>
                          </div>

                          {valueItems.length > 0 && (
                            <div className="space-y-2 mb-4 flex-grow">
                              {valueItems
                                .slice(0, 3)
                                .map((item: string, idx: number) => (
                                  <div
                                    key={idx}
                                    className="flex items-center gap-2"
                                  >
                                    <div className="w-4 h-4 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center flex-shrink-0">
                                      <Check className="w-2.5 h-2.5 text-success-600 dark:text-success-400" />
                                    </div>
                                    <span className="text-xs text-sketch-ink dark:text-gray-300 truncate">
                                      {item}
                                    </span>
                                  </div>
                                ))}
                            </div>
                          )}

                          <div className="flex-grow" />

                          <div className="pt-4 border-t border-gray-100 dark:border-dark-600 mt-auto space-y-3">
                            <div>
                              <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-black font-cairo text-primary-600 dark:text-primary-400">
                                  {formatPrice(displayPrice)}
                                </span>
                                {service.pricingType !== 'one-time' && (
                                  <span className="text-xs text-sketch-pencil dark:text-gray-400 font-medium">/شهرياً</span>
                                )}
                                {showStrikethrough && (
                                  <span className="text-sm text-gray-400 line-through font-cairo">
                                    {formatPrice(strikethroughPrice)}
                                  </span>
                                )}
                              </div>
                              {savings > 0 && (
                                <p className="text-xs font-bold text-success-600 dark:text-success-400 mt-1">
                                  أنت توفر {formatPrice(savings)}
                                </p>
                              )}
                            </div>

                            {savedCoupon ? (
                              <div className="flex items-center gap-2 bg-success-50 dark:bg-success-900/20 rounded-lg px-3 py-2">
                                <Tag className="w-3.5 h-3.5 text-success-600 dark:text-success-400 flex-shrink-0" />
                                <span className="text-[11px] font-bold text-success-700 dark:text-success-300">
                                  كوبون {savedCoupon.code} مُفعّل
                                </span>
                              </div>
                            ) : hasPlatformDiscount ? (
                              <div className="flex items-center gap-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg px-3 py-2">
                                <Sparkles className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                                <span className="text-[11px] font-bold text-primary-700 dark:text-primary-300">
                                  {discountName
                                    ? `${discountName} مُفعّل`
                                    : "تم تطبيق الخصم تلقائياً"}
                                </span>
                              </div>
                            ) : null}

                            <div className="flex gap-2">
                              <Link
                                to={`/register?course=${service.slug}`}
                                className="flex-1"
                              >
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-bold text-sm py-2.5 rounded-xl transition-all shadow-md shadow-primary-200 dark:shadow-primary-900/30"
                                >
                                  احجز مكانك
                                </motion.button>
                              </Link>
                              <Link to={`/courses/${service.slug}`}>
                                <motion.button
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.98 }}
                                  className="border-2 border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-500 text-sketch-pencil dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 font-medium text-sm py-2.5 px-4 rounded-xl transition-all flex items-center gap-1"
                                >
                                  <span>التفاصيل</span>
                                  <ArrowLeft className="w-3.5 h-3.5" />
                                </motion.button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>

                {services
                  .filter((s) => s.isFeatured && s.overview)
                  .map((service, index) => {
                    const objectives = service.overview
                      ? service.overview.split("|")
                      : [];
                    const IconComponent =
                      courseIconMap[service.courseType] || MessageCircle;
                    const colorClass =
                      courseColorMap[service.courseType] ||
                      "from-primary-500 to-primary-600";

                    return (
                      <motion.div
                        key={`featured-${service.id}`}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="mt-8 sm:mt-10"
                      >
                        <div className="relative sketch-card overflow-hidden bg-gradient-to-br from-primary-50/90 via-white to-gold-50/60 dark:from-dark-800 dark:via-dark-800 dark:to-dark-700 border-primary-300 dark:border-dark-600">
                          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary-400 via-gold-400 to-accent-400"></div>

                          <div className="relative z-10 p-5 sm:p-8">
                            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 mb-6">
                              <div
                                className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center flex-shrink-0 shadow-lg`}
                              >
                                <IconComponent className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h3 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white font-cairo">
                                    {service.nameAr}
                                  </h3>
                                  {service.nameEn && (
                                    <p
                                      className="text-xs text-sketch-pencil dark:text-gray-400 font-medium"
                                      lang="en"
                                      dir="ltr"
                                    >
                                      {service.nameEn}
                                    </p>
                                  )}
                                </div>
                                <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-300 leading-relaxed max-w-3xl">
                                  {service.descriptionAr}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 mt-3">
                                  <div className="flex items-center gap-1.5 bg-primary-50 dark:bg-primary-900/30 rounded-lg px-3 py-1.5 text-sm">
                                    <Clock className="w-4 h-4 text-primary-500" />
                                    <span className="text-sketch-ink dark:text-white font-medium">
                                      {service.sessionsPerPackage} جلسة
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 bg-primary-50 dark:bg-primary-900/30 rounded-lg px-3 py-1.5 text-sm">
                                    <Users className="w-4 h-4 text-primary-500" />
                                    <span className="text-sketch-ink dark:text-white font-medium">
                                      {service.sessionDurationMinutes} دقيقة
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mb-6">
                              {objectives.length > 0 && (
                                <div className="bg-white/80 dark:bg-dark-700/80 sketch-border-sm p-4 sm:p-5">
                                  <div className="flex items-center gap-2 mb-3">
                                    <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/40 sketch-border-sm flex items-center justify-center">
                                      <Target className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                                    </div>
                                    <h4 className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white font-cairo">
                                      أهداف الدورة
                                    </h4>
                                  </div>
                                  <div className="space-y-2">
                                    {objectives.map((obj, idx) => (
                                      <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, x: 10 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: 0.3 + idx * 0.05 }}
                                        className="flex items-start gap-2"
                                      >
                                        <CheckCircle2 className="w-3.5 h-3.5 text-primary-500 mt-0.5 flex-shrink-0" />
                                        <span className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">
                                          {obj}
                                        </span>
                                      </motion.div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {service.tags && service.tags.length > 0 && (
                                <div className="bg-white/80 dark:bg-dark-700/80 sketch-border-sm p-4 sm:p-5">
                                  <div className="flex items-center gap-2 mb-3">
                                    <div className="w-8 h-8 bg-gold-100 dark:bg-gold-900/40 sketch-border-sm flex items-center justify-center">
                                      <Star className="w-4 h-4 text-gold-600 dark:text-gold-400" />
                                    </div>
                                    <h4 className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white font-cairo">
                                      مميزات الدورة
                                    </h4>
                                  </div>
                                  <div className="space-y-2">
                                    {service.tags.map((tag, idx) => (
                                      <motion.div
                                        key={idx}
                                        initial={{ opacity: 0, x: 10 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{
                                          delay: 0.35 + idx * 0.05,
                                        }}
                                        className="flex items-start gap-2"
                                      >
                                        <Sparkles className="w-3.5 h-3.5 text-gold-500 mt-0.5 flex-shrink-0" />
                                        <span className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">
                                          {tag}
                                        </span>
                                      </motion.div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {service.valueBreakdown &&
                                service.valueBreakdown.length > 0 && (
                                  <div className="bg-white/80 dark:bg-dark-700/80 sketch-border-sm p-4 sm:p-5">
                                    <div className="flex items-center gap-2 mb-3">
                                      <div className="w-8 h-8 bg-success-100 dark:bg-success-900/40 sketch-border-sm flex items-center justify-center">
                                        <Gift className="w-4 h-4 text-success-600 dark:text-success-400" />
                                      </div>
                                      <h4 className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white font-cairo">
                                        ماذا ستحصل عليه
                                      </h4>
                                    </div>
                                    <div className="space-y-2">
                                      {service.valueBreakdown.map(
                                        (item, idx) => (
                                          <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: 10 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                            transition={{
                                              delay: 0.4 + idx * 0.05,
                                            }}
                                            className="flex items-start gap-2"
                                          >
                                            <Heart className="w-3.5 h-3.5 text-success-500 mt-0.5 flex-shrink-0" />
                                            <span className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">
                                              {item}
                                            </span>
                                          </motion.div>
                                        ),
                                      )}
                                    </div>
                                  </div>
                                )}
                            </div>

                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t-2 border-dashed border-primary-200 dark:border-dark-600">
                              {(() => {
                                const s2 = service as any;
                                const fp = service.individualPrice || 0;
                                const op = s2.originalIndividualPrice || 0;
                                const hd =
                                  s2.hasDiscount && s2.showOnWebsite && op > fp;
                                const dp = savedCoupon ? applyCouponDiscount(fp, savedCoupon) : fp;
                                const stPrice = hd ? op : fp;
                                const showSt = stPrice > dp;
                                const sv = showSt ? stPrice - dp : 0;
                                const dn = s2.discountName || "";
                                return (
                                  <div className="flex flex-col gap-1.5">
                                    <div className="flex items-baseline gap-2">
                                      {service.pricingType !== 'one-time' && (
                                        <span className="text-xs text-sketch-pencil dark:text-gray-400">
                                          شهرياً
                                        </span>
                                      )}
                                      <span className="text-3xl sm:text-4xl font-black font-cairo text-primary-600 dark:text-primary-400">
                                        {formatPrice(dp)}
                                      </span>
                                      {showSt && (
                                        <span className="text-sm text-gray-400 line-through font-cairo">
                                          {formatPrice(stPrice)}
                                        </span>
                                      )}
                                    </div>
                                    {sv > 0 && (
                                      <p className="text-sm font-bold text-success-600 dark:text-success-400">
                                        أنت توفر {formatPrice(sv)}
                                      </p>
                                    )}
                                    {savedCoupon ? (
                                      <div className="flex items-center gap-2 bg-success-50 dark:bg-success-900/20 rounded-lg px-3 py-1.5">
                                        <Tag className="w-3.5 h-3.5 text-success-600 flex-shrink-0" />
                                        <span className="text-xs font-bold text-success-700 dark:text-success-300">
                                          كوبون {savedCoupon.code} مُفعّل
                                        </span>
                                      </div>
                                    ) : hd ? (
                                      <div className="flex items-center gap-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg px-3 py-1.5">
                                        <Sparkles className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                                        <span className="text-xs font-bold text-primary-700 dark:text-primary-300">
                                          {dn
                                            ? `${dn} مُفعّل`
                                            : "تم تطبيق الخصم تلقائياً"}
                                        </span>
                                      </div>
                                    ) : null}
                                  </div>
                                );
                              })()}
                              <div className="flex gap-3">
                                <Link to={`/register?course=${service.slug}`}>
                                  <motion.button
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-bold text-sm py-3 px-6 sm:px-8 rounded-xl shadow-md"
                                  >
                                    احجز مكانك
                                  </motion.button>
                                </Link>
                                <Link to={`/courses/${service.slug}`}>
                                  <motion.button
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                    className="border-2 border-gray-200 dark:border-dark-600 hover:border-primary-300 text-sketch-pencil dark:text-gray-400 hover:text-primary-600 font-medium text-sm py-3 px-5 rounded-xl flex items-center gap-1 transition-all"
                                  >
                                    <span>التفاصيل</span>
                                    <ArrowLeft className="w-4 h-4" />
                                  </motion.button>
                                </Link>
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
              </div>
            )}

            {!loading &&
              services.length === 0 &&
              dynamicServices.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-16"
                >
                  <div className="sketch-card p-8 sm:p-12 lg:p-16 bg-gradient-to-br from-primary-50/80 to-gold-50/80 dark:from-dark-800 dark:to-dark-700 border-primary-300 dark:border-dark-600 max-w-2xl mx-auto">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-6 bg-gradient-to-br from-primary-100 to-gold-100 dark:from-primary-900/30 dark:to-gold-900/30 sketch-border-sm flex items-center justify-center">
                      <GraduationCap className="w-10 h-10 sm:w-12 sm:h-12 text-primary-600 dark:text-primary-400" />
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                      نحن نعد الخدمات
                    </h2>

                    <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-300 mb-4 max-w-lg mx-auto">
                      يسعدنا إخبارك أن فريقنا يعمل حالياً على إطلاق خدمات
                      تعليمية متميزة ومتخصصة لك
                    </p>

                    <p className="text-sm sm:text-base text-sketch-pencil dark:text-gray-400 mb-8 max-w-lg mx-auto">
                      كن من أول المخبرين بإطلاق الخدمات الجديدة. تواصل معنا أو
                      سجل الآن لتحصل على أفضل العروض!
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                      <Link to="/register">
                        <motion.button
                          whileHover={{ x: -2, y: -2 }}
                          whileTap={{ x: 1, y: 1 }}
                          className="sketch-button text-sm sm:text-base py-3 px-6 sm:px-8"
                        >
                          <span>سجل الآن</span>
                          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                        </motion.button>
                      </Link>

                      <Link to="/contact">
                        <motion.button
                          whileHover={{ x: 2, y: -2 }}
                          whileTap={{ x: -1, y: 1 }}
                          className="sketch-button-outline text-sm sm:text-base py-3 px-6 sm:px-8"
                        >
                          <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                          <span>تواصل معنا</span>
                        </motion.button>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}

            {/* Dynamic Services Section */}
            {!loading && dynamicServices.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-12"
              >
                <div className="text-center mb-8">
                  <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white font-cairo mb-2">
                    خدمات إضافية
                  </h2>
                  <p className="text-sketch-pencil dark:text-gray-400">
                    اكتشف المزيد من خدماتنا المتميزة
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6">
                  {dynamicServices.map((service, index) => {
                    const IconComponent =
                      service.icon && serviceIconMap[service.icon]
                        ? serviceIconMap[service.icon]
                        : Sparkles;

                    return (
                      <motion.div
                        key={service.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.08 }}
                        whileHover={{
                          y: -6,
                          boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
                        }}
                        className={`relative overflow-hidden bg-white dark:bg-dark-800 rounded-2xl border-2 ${service.isFeatured ? "border-primary-400 dark:border-primary-500" : "border-gray-200 dark:border-dark-600"} shadow-md group transition-all duration-300`}
                        style={{ display: "flex", flexDirection: "column" }}
                      >
                        {service.isFeatured && (
                          <div className="px-4 pt-4">
                            <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-400 to-amber-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-full shadow-sm">
                              <Flame className="w-3 h-3" />
                              مميز
                            </span>
                          </div>
                        )}
                        <Link
                          to={`/services/${service.slug}`}
                          className="flex-1 flex flex-col"
                        >
                          <div className="p-4 sm:p-5 flex-1 flex flex-col">
                            <div className="flex items-start gap-3 mb-3">
                              <div
                                className={`w-12 h-12 rounded-xl ${service.iconColor || "bg-gradient-to-br from-primary-500 to-primary-600 text-white"} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}
                              >
                                <IconComponent className="w-6 h-6" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-bold text-sketch-ink dark:text-white font-cairo leading-tight">
                                  {service.nameAr}
                                </h3>
                                {service.category && (
                                  <span className="inline-block text-[10px] bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-md px-2 py-0.5 mt-1">
                                    {service.category}
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-4 line-clamp-1">
                              {service.shortDescriptionAr ||
                                service.descriptionAr}
                            </p>

                            {service.features &&
                              service.features.length > 0 && (
                                <div className="space-y-2 mb-4 flex-grow">
                                  {service.features
                                    .slice(0, 3)
                                    .map((feature, idx) => (
                                      <div
                                        key={idx}
                                        className="flex items-center gap-2"
                                      >
                                        <div className="w-4 h-4 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center flex-shrink-0">
                                          <Check className="w-2.5 h-2.5 text-success-600 dark:text-success-400" />
                                        </div>
                                        <span className="text-xs text-sketch-ink dark:text-gray-300 truncate">
                                          {feature}
                                        </span>
                                      </div>
                                    ))}
                                </div>
                              )}

                            <div className="pt-3 border-t border-gray-100 dark:border-dark-600 mt-auto">
                              <div className="flex items-center justify-between">
                                {service.showPricing && service.priceFrom ? (
                                  <div>
                                    {(() => {
                                      const s = service as any;
                                      const origFrom = s.originalPriceFrom || 0;
                                      const currFrom = service.priceFrom || 0;
                                      const hasDiscount =
                                        s.hasDiscount &&
                                        s.showOnWebsite &&
                                        origFrom > currFrom;
                                      return (
                                        <div className="flex items-baseline gap-2">
                                          <span className="text-xl font-black font-cairo text-sketch-ink dark:text-white">
                                            {formatPrice(currFrom)}
                                          </span>
                                          {hasDiscount && (
                                            <span className="text-xs text-gray-400 line-through">
                                              {formatPrice(origFrom)}
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })()}
                                  </div>
                                ) : (
                                  <span className="text-sm text-primary-500 dark:text-primary-400 font-medium">
                                    اعرف المزيد
                                  </span>
                                )}

                                <motion.span
                                  whileHover={{ scale: 1.02 }}
                                  className="border-2 border-gray-200 dark:border-dark-600 hover:border-primary-300 text-sketch-pencil dark:text-gray-400 font-medium text-xs py-2 px-4 rounded-xl inline-flex items-center gap-1 transition-all"
                                >
                                  <span>التفاصيل</span>
                                  <ArrowLeft className="w-3 h-3" />
                                </motion.span>
                              </div>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-12 sm:mt-16"
            >
              <div className="sketch-card p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-gold-50 to-primary-50 dark:from-dark-800 dark:to-dark-700 border-gold-400 max-w-4xl mx-auto relative overflow-hidden">
                <div className="absolute top-2 right-2 sm:top-4 sm:right-4 opacity-20">
                  <Gift className="w-10 h-10 sm:w-14 sm:h-14 text-gold-500" />
                </div>
                <div className="absolute bottom-2 left-2 sm:bottom-4 sm:left-4 opacity-20">
                  <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-primary-500" />
                </div>

                <div className="text-center relative z-10">
                  <div className="inline-flex items-center gap-2 bg-gold-100 dark:bg-gold-900/30 text-gold-700 dark:text-gold-400 sketch-border-sm border-gold-400 px-4 py-1.5 text-sm font-bold mb-4">
                    <Award className="w-4 h-4" />
                    عرض الإطلاق
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center justify-center gap-3">
                    عرض الإطلاق: خصم 40% على جميع الدورات!
                    <Target className="w-7 h-7 text-accent-500" />
                  </h2>

                  <p className="text-sketch-pencil dark:text-gray-400 mb-6 text-sm sm:text-base max-w-xl mx-auto">
                    احتفالاً بانطلاق المنصة، احصل على خصم 40% على جميع الدورات.
                    الكود مطبق تلقائياً!
                  </p>

                  <div className="inline-block bg-white dark:bg-dark-700 sketch-border-sm border-gold-400 px-4 sm:px-6 py-2 mb-6">
                    <span className="text-lg sm:text-xl font-bold text-gold-600 dark:text-gold-400 font-mono tracking-wider">
                      PRELAUNCH40
                    </span>
                  </div>

                  <div>
                    <Link to="/register">
                      <motion.button
                        whileHover={{ x: -3, y: -3 }}
                        whileTap={{ x: 2, y: 2 }}
                        className="sketch-button text-base sm:text-lg py-3 sm:py-4 px-6 sm:px-10"
                      >
                        <Sparkles className="w-5 h-5" />
                        <span>سجل الآن واحصل على الخصم</span>
                        <ArrowLeft className="w-5 h-5" />
                      </motion.button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </main>

        <PublicFooter />
      </div>
    </div>
  );
};

export default Services;
