import React, { useState, useEffect, useMemo, useCallback } from "react";
import { setPageSEO, cleanupSEO, getBaseUrl } from "../utils/seo";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import LazySection from "../components/LazySection";
import { MARKETPLACE_CATEGORIES } from "@shared/models/categories";
import { getCategoryIcon } from "../utils/categoryIcons";
import {
  BookOpen,
  MessageCircle,
  Zap,
  ChevronLeft,
  Star,
  Users,
  GraduationCap,
  CheckCircle,
  Sparkles,
  Clock,
  Headphones,
  Gift,
  Heart,
  Target,
  ChevronDown,
  ChevronUp,
  Rocket,
  Building,
  Building2,
  BadgeCheck,
  ArrowLeft,
  Briefcase,
  Trophy,
  ClipboardList,
  TrendingUp,
  Compass,
  Baby,
  X,
  Check,
  Plane,
  UtensilsCrossed,
  ShoppingCart,
  Stethoscope,
  Hotel,
  Eye,
  FileText,
  Tag,
  Flame,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useCurrency } from "../context/CurrencyContext";
import PublicNavbar from "../components/layout/PublicNavbar";
import InteractivePreviews from "../components/InteractivePreviews";
import FreeEbooks from "../components/FreeEbooks";
import QuickRegisterModal from "../components/QuickRegisterModal";
import { getSavedCoupon, applyCouponDiscount } from '../utils/couponStorage';

interface PricingPackage {
  planType: string;
  sessions: number;
  duration: number;
  priceUSD: number;
  priceJOD: number;
}

interface CourseService {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  descriptionAr: string;
  descriptionEn?: string;
  courseType: string;
  courseCategory?: string;
  level?: string;
  icon?: string;
  iconColor?: string;
  individualPrice: number;
  sessionsPerPackage: number;
  sessionDurationMinutes: number;
  tags: string[];
  overview?: string;
  valueBreakdown?: string[];
  pricingPackages?: PricingPackage[];
  hasDiscount?: boolean;
  showOnWebsite?: boolean;
  originalIndividualPrice?: number;
  adjustmentType?: string;
  adjustmentPercent?: number;
  discountPercent?: number;
  discountName?: string;
}

interface ShowcaseTrainer {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  headline?: string | null;
  avatarUrl?: string | null;
  brandColor?: string | null;
  isVerified?: boolean;
  isFeatured?: boolean;
  isNew?: boolean;
  rating?: number | null;
  ratingCount?: number | null;
  priceRange?: { min: number; max: number } | null;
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

const Welcome: React.FC = () => {
  const { theme } = useTheme();
  const { formatPrice } = useCurrency();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [services, setServices] = useState<CourseService[]>([]);
  const [dynamicServices, setDynamicServices] = useState<DynamicService[]>([]);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [activeServiceTab, setActiveServiceTab] = useState<'courses' | 'services'>('courses');
  const [comparisonItems, setComparisonItems] = useState<{id: string; ours: string; theirs: string; sortOrder: number}[]>([]);
  const [realLifeSituations, setRealLifeSituations] = useState<{id: string; emoji: string; icon: string; title: string; phrase: string; desc: string; link: string; color: string; sortOrder: number}[]>([]);
  const [featuredArticles, setFeaturedArticles] = useState<any[]>([]);
  const [newTrainers, setNewTrainers] = useState<ShowcaseTrainer[]>([]);
  const [showQuickRegister, setShowQuickRegister] = useState(false);
  const [savedCoupon, setSavedCoupon] = useState<{code: string; discountType: string; discountValue: number; nameAr?: string} | null>(null);

  useEffect(() => {
    const handleChange = () => {
      const coupon = getSavedCoupon();
      setSavedCoupon(coupon);
    };
    handleChange();
    window.addEventListener('coupon-changed', handleChange);
    return () => window.removeEventListener('coupon-changed', handleChange);
  }, []);

  const situationIconMap: Record<string, any> = {
    Plane, Briefcase, UtensilsCrossed, ShoppingCart, Stethoscope, Hotel,
    BookOpen, GraduationCap, Target, Star, Heart, MessageCircle, Zap, Sparkles, Compass, Baby, Building,
    Globe: BookOpen, MapPin: Target, Coffee: BookOpen, Car: BookOpen,
    HomeIcon: BookOpen, Phone: MessageCircle, Music: BookOpen, Camera: BookOpen,
    Headphones, Laptop: BookOpen, Mic: MessageCircle,
  };

  const serviceIconMap: Record<string, any> = {
    MessageCircle,
    BookOpen,
    Target,
    Star,
    Building,
    GraduationCap,
    Zap,
    Sparkles,
    Compass,
    Baby,
    Briefcase,
  };

  const courseIconMap: Record<string, any> = {
    conversation: MessageCircle,
    foundation: BookOpen,
    ielts: Target,
    kids: Baby,
    embassy: Building,
    exam: Target,
    business: Briefcase,
    assessment: Compass,
  };

  const courseColorMap: Record<string, string> = {
    conversation: "from-primary-500 to-primary-600",
    foundation: "from-primary-600 to-primary-700",
    ielts: "from-primary-500 to-primary-700",
    kids: "from-primary-400 to-primary-500",
    embassy: "from-primary-600 to-primary-700",
    exam: "from-primary-500 to-primary-600",
    business: "from-primary-500 to-primary-700",
    assessment: "from-primary-500 to-primary-600",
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
    business: [
      "مصطلحات الأعمال المتخصصة",
      "كتابة الإيميلات الرسمية",
      "مهارات العروض التقديمية",
      "التفاوض والاجتماعات",
    ],
    exam: [
      "تقنيات الامتحان الفعالة",
      "بنوك أسئلة متنوعة",
      "مراجعة شاملة للمنهج",
      "جلسات مراجعة قبل الاختبار",
    ],
  };

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [coursesRes, servicesRes, comparisonsRes, situationsRes, articlesRes, trainersRes] = await Promise.all([
          fetch("/api/courses/with-discounts"),
          fetch("/api/services"),
          fetch("/api/welcome/comparisons"),
          fetch("/api/welcome/situations"),
          fetch("/api/articles/featured"),
          fetch("/api/trainers/showcase"),
        ]);
        
        if (coursesRes.ok) {
          const data = await coursesRes.json();
          setServices(data.filter((c: any) => c.isActive));
        }
        
        if (servicesRes.ok) {
          const data = await servicesRes.json();
          setDynamicServices(data.slice(0, 3));
        }

        if (comparisonsRes.ok) {
          setComparisonItems(await comparisonsRes.json());
        }

        if (situationsRes.ok) {
          setRealLifeSituations(await situationsRes.json());
        }

        if (articlesRes.ok) {
          const data = await articlesRes.json();
          setFeaturedArticles(data.slice(0, 3));
        }

        if (trainersRes.ok) {
          const data = await trainersRes.json();
          if (Array.isArray(data)) setNewTrainers(data);
        }
      } catch (error) {
        console.error("Error fetching services:", error);
      }
    };
    fetchAll();

    const base = getBaseUrl();
    setPageSEO({
      title: 'عربي مع إنجليزي | تعلم الإنجليزية بطريقة عربية',
      description: 'منصة عربي مع إنجليزي - تعلّم الإنجليزية للعمل والسفر والحياة اليومية مع مدربين متخصصين. دورات محادثة، تأسيس، IELTS، وأكثر. ابدأ رحلتك الآن!',
      canonical: `${base}/`,
      keywords: ['تعلم إنجليزي', 'دورات إنجليزي أونلاين', 'تعلم الإنجليزية للمبتدئين', 'كورسات إنجليزي', 'محادثة إنجليزية', 'IELTS', 'تعلم إنجليزي بالعربي'],
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'EducationalOrganization',
          name: 'عربي مع إنجليزي',
          url: base,
          logo: `${base}/ازرق.svg`,
          description: 'منصة تعليمية متكاملة لتعلم الإنجليزية للعرب',
          sameAs: [],
        },
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'عربي مع إنجليزي',
          url: base,
          inLanguage: 'ar',
          potentialAction: {
            '@type': 'SearchAction',
            target: `${base}/guide?q={search_term_string}`,
            'query-input': 'required name=search_term_string',
          },
        },
      ],
    });

    return () => cleanupSEO();
  }, []);

  const features = useMemo(() => [
    { icon: BookOpen, title: "دروس مركزة وفعّالة", color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30" },
    { icon: MessageCircle, title: "محادثات حقيقية", color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30" },
    { icon: Trophy, title: "شهادات معترف بها", color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30" },
    { icon: Zap, title: "نتائج مضمونة", color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30" },
  ], []);

  const learningGoals = useMemo(() => [
    { title: "التطور الوظيفي", desc: "اجتاز المقابلات بثقة", icon: Briefcase, color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30", link: "/services/career-development" },
    { title: "الدراسة في الخارج", desc: "حقق حلم القبول الجامعي", icon: GraduationCap, color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30", link: "/services/study-abroad-goal" },
    { title: "التطوير الشخصي", desc: "طور مهاراتك وثقتك", icon: Star, color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30", link: "/services/personal-development" },
    { title: "السفر والهجرة", desc: "تواصل بثقة حول العالم", icon: TrendingUp, color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30", link: "/services/travel-immigration" },
  ], []);

  const earlyBirdBenefits = useMemo(() => [
    "تعلم بأحدث الأساليب المدعومة بالذكاء الاصطناعي",
    "إمكانية استرجاع المبلغ خلال 7 أيام",
    "عضوية مميزة لمدة سنة كاملة",
    "خصومات حصرية تصل إلى 40% على الباقات",
    "أولوية الحجز مع أفضل المدربين",
    "جلسة تعارف مع المدرب",
    'شارة "رائد" المميزة على ملفك الشخصي',
    "دعم فني أولوي على مدار الساعة",
  ], []);

  const trustSignals = useMemo(() => [
    { 
      icon: Gift, 
      title: "ضمان استرجاع 100%",
      desc: "استرجع أموالك خلال 7 أيام (قبل إكمال 3 جلسات)",
      color: "primary"
    },
    { 
      icon: Headphones, 
      title: "دعم فني على مدار الساعة",
      desc: "متاح 7 أيام في الأسبوع",
      color: "primary"
    },
    { 
      icon: CheckCircle, 
      title: "خصوصيتك محمية 100%",
      desc: "بياناتك آمنة ومشفرة",
      color: "primary"
    },
  ], []);

  const faqs = useMemo(() => [
    {
      q: "هل المنصة الرقمية متاحة الآن؟",
      a: "نعم، المنصة منطلقة ومتاحة الآن بالكامل! يمكنك التسجيل والوصول الفوري إلى الدورات والدروس التفاعلية والمحتوى التعليمي، إضافة إلى الجلسات المباشرة مع مدربينا المحترفين. المسجلون في عرض الإطلاق يحصلون على مميزات حصرية وخصومات خاصة.",
    },
    {
      q: "كيف تتم الدروس حالياً؟",
      a: "تجمع تجربتك بين دروس تفاعلية ذاتية داخل المنصة (فيديو وصوت ونصوص واختبارات) وجلسات مباشرة (Live) مع المدرب عبر Zoom أو Google Meet عند الحاجة. ستحصل على مواد تعليمية مصممة خصيصاً لمستواك وأهدافك.",
    },
    {
      q: "ما الذي يميزكم عن المنصات الأخرى؟",
      a: "تميزنا يكمن في جودة مدربينا ومنهجنا المخصص. نحن لا نقدم لك تطبيقاً جامداً فقط، بل نوفر لك مدرباً وخبيراً لغوياً يرافقك خطوة بخطوة داخل منصة متكاملة. هذا المزيج بين التقنية واللمسة البشرية هو ما يضمن تحقيق نتائج حقيقية وسريعة.",
    },
    {
      q: "هل يمكنني تجربة الخدمة؟",
      a: "بالتأكيد! عند التسجيل في أحد دوراتنا، ستحصل على جلسة استشارية مع أحد خبرائنا لتقييم مستواك ومناقشة أهدافك، وتصميم خطة تعلم مخصصة لك.",
    },
    {
      q: "هل أحصل على شهادة؟",
      a: 'نعم، بعد إكمال كل مستوى بنجاح، ستحصل على شهادة معتمدة من أكاديمية "عربي مع إنجليزي".',
    },
  ], []);

  const howToStart = useMemo(() => [
    {
      num: 1,
      title: "تواصل معنا وحدد أهدافك",
      desc: "املأ نموذج الاهتمام على موقعنا أو تواصل معنا مباشرة. أخبرنا عن مستواك الحالي، وما الذي تطمح لتحقيقه.",
      time: "5 دقائق",
      icon: MessageCircle,
      color: "text-primary-500",
      bgColor: "bg-primary-100 dark:bg-primary-900/30",
      numBg: "bg-primary-500",
    },
    {
      num: 2,
      title: "احصل على استشارة شخصية",
      desc: "سيقوم أحد خبرائنا بالتواصل معك لجدولة جلسة استشارية. خلال هذه الجلسة، سنقوم بتقييم دقيق لمستواك ونصمم لك خطة تعلم مخصصة.",
      time: "30 دقيقة",
      icon: Users,
      color: "text-primary-500",
      bgColor: "bg-primary-100 dark:bg-primary-900/30",
      numBg: "bg-primary-500",
    },
    {
      num: 3,
      title: "ابدأ دروسك التفاعلية المباشرة",
      desc: "ابدأ فوراً في حضور جلساتك المباشرة مع مدربك المخصص. استمتع بمرونة كاملة في تحديد المواعيد وابدأ في تحقيق تقدم ملموس.",
      time: "حسب جدولك",
      icon: Rocket,
      color: "text-primary-500",
      bgColor: "bg-primary-100 dark:bg-primary-900/30",
      numBg: "bg-primary-500",
    },
  ], []);

  const handleFaqToggle = useCallback((i: number) => {
    setOpenFaq((prev) => (prev === i ? null : i));
  }, []);

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div
        className="min-h-screen bg-sketch-paper doodle-bg font-tajawal"
        dir="rtl"
      >
        <PublicNavbar />

        <main id="main-content">
        <section data-section="hero" className="pt-24 sm:pt-36 pb-12 sm:pb-24 px-4 sm:px-6 relative z-10 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-20 right-[10%] w-80 h-80 bg-primary-400/5 rounded-full blur-3xl" />
            <div className="absolute bottom-10 left-[15%] w-96 h-96 bg-primary-300/5 rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-200/3 rounded-full blur-3xl" />
          </div>
          <div className="max-w-7xl mx-auto relative">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center mb-10 sm:mb-16"
            >
              <motion.div
                initial={{ opacity: 0, y: -15, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.15, type: "spring" }}
                className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5 mb-6 sm:mb-8"
              >
                <Gift className="w-4 h-4" />
                <span className="font-semibold">عضوية مميزة + خصومات تصل الى 40% + هدايا قيمة</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-sketch-ink dark:text-white leading-[1.2] mb-5 sm:mb-7 font-cairo max-w-4xl mx-auto"
              >
                <span className="sketch-highlight">تعلم الانجليزية</span>
                <br />
                <span className="bg-gradient-to-l from-primary-500 to-primary-700 bg-clip-text text-transparent">مع منصتنا التعليمية المتكاملة</span>
              </motion.h1>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="w-16 sm:w-24 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 mb-5 sm:mb-7 rounded-full mx-auto"
              />

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                className="text-base sm:text-xl text-sketch-pencil dark:text-gray-300 leading-relaxed max-w-2xl mx-auto mb-8 sm:mb-10"
              >
                نعلّمك كيف تتحدث الإنجليزية للعمل، السفر، والمواقف اليومية،
                <span className="font-bold text-primary-500"> بدون ترجمة حرفية، وبدون خوف من الخطأ.</span>
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5"
              >
                <motion.button
                  onClick={() => setShowQuickRegister(true)}
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="sketch-button text-sm sm:text-lg py-3.5 sm:py-4 px-8 sm:px-12 justify-center"
                >
                  <Rocket className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>سجّل في 30 ثانية</span>
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>
                <Link to="/discover">
                  <motion.button
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="sketch-button-secondary text-sm sm:text-lg py-3.5 sm:py-4 px-8 sm:px-12 justify-center"
                  >
                    <Compass className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>اكتشف مسارك</span>
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </motion.button>
                </Link>
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-xs text-sketch-pencil dark:text-gray-400 mt-3 text-center"
              >
                تسجيل مجاني — بدون بطاقة ائتمان
              </motion.p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="max-w-3xl mx-auto"
            >
              <div className="sketch-card p-5 sm:p-8 lg:p-10 bg-white/80 dark:bg-dark-800/80 backdrop-blur-sm">
                <div className="text-center mb-5 sm:mb-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: "spring" }}
                    className="w-14 h-14 sm:w-18 sm:h-18 mx-auto mb-3 sm:mb-4 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/40 dark:to-primary-800/30 rounded-2xl flex items-center justify-center"
                  >
                    <GraduationCap className="w-7 h-7 sm:w-9 sm:h-9 text-primary-500" />
                  </motion.div>
                  <h3 className="text-lg sm:text-2xl font-bold text-sketch-ink dark:text-white">
                    هدفك من التعلم؟
                  </h3>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                  {learningGoals.map((goal, i) => (
                    <Link key={i} to={goal.link}>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.55 + i * 0.08 }}
                        whileHover={{ y: -4, scale: 1.03 }}
                        className="sketch-card p-4 sm:p-5 text-center cursor-pointer group h-full border-transparent hover:border-primary-200 dark:hover:border-primary-800"
                      >
                        <div className={`w-11 h-11 sm:w-13 sm:h-13 mx-auto mb-2.5 sm:mb-3 ${goal.bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                          <goal.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${goal.color}`} />
                        </div>
                        <p className="font-bold text-xs sm:text-sm text-sketch-ink dark:text-white mb-0.5 sm:mb-1">
                          {goal.title}
                        </p>
                        <p className="text-[10px] sm:text-xs text-sketch-pencil dark:text-gray-400 leading-snug">
                          {goal.desc}
                        </p>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        <section data-section="why-us" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-6 sm:mb-8"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 sm:mb-4 font-cairo flex items-center justify-center gap-3">
                <span className="sketch-highlight">لماذا نحن مختلفون؟</span>
                <Target className="w-8 h-8 text-primary-500" />
              </h2>
              <p className="text-base sm:text-xl text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto mb-5 sm:mb-6">
                نقدم لك تجربة تعليمية فريدة مع نتائج حقيقية ومضمونة
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                {features.map((feature, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="inline-flex items-center gap-1.5 sm:gap-2 bg-white dark:bg-dark-800 sketch-border-sm px-3 sm:px-4 py-2 sm:py-2.5"
                  >
                    <div className={`w-7 h-7 sm:w-8 sm:h-8 ${feature.bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <feature.icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${feature.color}`} />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-sketch-ink dark:text-white">{feature.title}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {comparisonItems.length > 0 && (
              <>
                <div className="sketch-card overflow-hidden">
                  <div className="grid grid-cols-2">
                    <div className="bg-green-50 dark:bg-green-900/20 px-4 sm:px-6 py-3 sm:py-4 border-b-2 border-l-2 border-dark-800/15 dark:border-dark-600">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 bg-green-500 rounded-lg flex items-center justify-center">
                          <Check className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        </div>
                        <span className="font-bold text-sm sm:text-lg text-green-700 dark:text-green-400 font-cairo">طريقتنا</span>
                      </div>
                    </div>
                    <div className="bg-red-50 dark:bg-red-900/20 px-4 sm:px-6 py-3 sm:py-4 border-b-2 border-dark-800/15 dark:border-dark-600">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 bg-red-500 rounded-lg flex items-center justify-center">
                          <X className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                        </div>
                        <span className="font-bold text-sm sm:text-lg text-red-700 dark:text-red-400 font-cairo">الطريقة التقليدية</span>
                      </div>
                    </div>
                  </div>

                  {comparisonItems.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: 10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.08 }}
                      className="grid grid-cols-2"
                    >
                      <div className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-6 py-3 sm:py-4 border-b-2 border-l-2 border-dark-800/10 dark:border-dark-600 bg-green-50/50 dark:bg-green-900/10 ${index === comparisonItems.length - 1 ? 'border-b-0' : ''}`}>
                        <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 flex-shrink-0" />
                        <span className="text-xs sm:text-sm font-medium text-green-800 dark:text-green-300">{item.ours}</span>
                      </div>
                      <div className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-6 py-3 sm:py-4 border-b-2 border-dark-800/10 dark:border-dark-600 bg-red-50/30 dark:bg-red-900/5 ${index === comparisonItems.length - 1 ? 'border-b-0' : ''}`}>
                        <X className="w-4 h-4 sm:w-5 sm:h-5 text-red-400 flex-shrink-0" />
                        <span className="text-xs sm:text-sm text-red-700/80 dark:text-red-400/80 line-through decoration-red-300/50">{item.theirs}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-center mt-6 sm:mt-8"
                >
                  <Link to="/register">
                    <motion.button
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="sketch-button text-sm sm:text-base py-3 px-6 sm:px-8"
                    >
                      <Rocket className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>ابدأ بالطريقة الصحيحة</span>
                      <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    </motion.button>
                  </Link>
                </motion.div>
              </>
            )}
          </div>
        </section>

        <LazySection minHeight="400px">
        <div data-section="previews">
          <InteractivePreviews />
        </div>

        {(services.length > 0 || dynamicServices.length > 0) && (
          <section
            data-section="services"
            className="py-10 sm:py-20 px-3 sm:px-4 relative z-10"
            aria-labelledby="services-heading"
          >
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-8 sm:mb-10"
              >
                <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 sketch-border-sm text-xs sm:text-sm font-bold px-5 py-2 mb-5">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>تعليم متكامل</span>
                </div>
                <h2 id="services-heading" className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center justify-center gap-3 flex-wrap">
                  <span className="sketch-highlight">خدماتنا التعليمية</span>
                  <BookOpen className="w-8 h-8 text-primary-500" aria-hidden="true" />
                </h2>
                <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto mb-6">
                  اختر ما يناسبك وابدأ رحلتك في تعلم اللغة الإنجليزية
                </p>

                {services.length > 0 && dynamicServices.length > 0 && (
                  <div className="flex items-center justify-center gap-2 sm:gap-3">
                    <button
                      onClick={() => setActiveServiceTab('courses')}
                      className={`inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-bold sketch-border-sm transition-all ${
                        activeServiceTab === 'courses'
                          ? 'bg-primary-500 text-white border-primary-600'
                          : 'bg-white dark:bg-dark-800 text-sketch-pencil dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-700'
                      }`}
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>الدورات</span>
                    </button>
                    <button
                      onClick={() => setActiveServiceTab('services')}
                      className={`inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2.5 sm:py-3 text-sm sm:text-base font-bold sketch-border-sm transition-all ${
                        activeServiceTab === 'services'
                          ? 'bg-primary-500 text-white border-primary-600'
                          : 'bg-white dark:bg-dark-800 text-sketch-pencil dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-700'
                      }`}
                    >
                      <Zap className="w-4 h-4" />
                      <span>خدمات أخرى</span>
                    </button>
                  </div>
                )}
              </motion.div>

              <AnimatePresence mode="wait">
                {activeServiceTab === 'courses' && services.length > 0 && (
                  <motion.div
                    key="courses"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div id="courses-grid" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6 mb-8" role="list">
                      {(showAllCourses ? services : services.slice(0, 3)).map((service, index) => {
                        const IconComponent =
                          (service.icon && serviceIconMap[service.icon]) || courseIconMap[service.courseType] || MessageCircle;
                        const colorClass =
                          courseColorMap[service.courseType] || "from-primary-500 to-primary-600";
                        const valueItems = service.valueBreakdown && service.valueBreakdown.length > 0 
                          ? service.valueBreakdown 
                          : courseValueBreakdown[service.courseType] || [];

                        const s = service as any;
                        const platformPrice = service.individualPrice || 0;
                        const origPrice = s.originalIndividualPrice || 0;
                        const hasPlatformDiscount = s.hasDiscount && s.showOnWebsite && origPrice > platformPrice;
                        const displayPrice = savedCoupon ? applyCouponDiscount(platformPrice, savedCoupon) : platformPrice;
                        const strikethroughPrice = hasPlatformDiscount ? origPrice : platformPrice;
                        const showStrikethrough = strikethroughPrice > displayPrice;
                        const savings = showStrikethrough ? strikethroughPrice - displayPrice : 0;
                        const discountName = s.discountName || '';
                        const isFeaturedCourse = s.isFeatured;

                        return (
                          <motion.article
                            key={service.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.08 }}
                            whileHover={{ y: -6, boxShadow: '0 12px 40px rgba(0,0,0,0.12)' }}
                            className={`relative overflow-hidden bg-white dark:bg-dark-800 rounded-2xl border-2 ${isFeaturedCourse ? 'border-primary-400 dark:border-primary-500 shadow-lg shadow-primary-100 dark:shadow-primary-900/20' : 'border-gray-200 dark:border-dark-600 shadow-md'} group transition-all duration-300`}
                            style={{ display: 'flex', flexDirection: 'column' }}
                            role="listitem"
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
                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                                  <IconComponent className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="text-lg font-bold text-sketch-ink dark:text-white font-cairo leading-tight">
                                    {service.nameAr}
                                  </h3>
                                  {service.nameEn && (
                                    <p className="text-[11px] text-sketch-pencil dark:text-gray-500 font-medium mt-0.5" lang="en" dir="ltr">
                                      {service.nameEn}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-4 line-clamp-1">{service.descriptionAr}</p>

                              {s.center?.slug && (
                                <Link to={`/centers/${s.center.slug}`} className="inline-flex items-center gap-1.5 mb-3 -mt-1 group/center w-fit">
                                  {s.center.logoUrl ? (
                                    <img src={s.center.logoUrl} alt="" className="w-5 h-5 rounded-md object-cover border border-gray-200 dark:border-dark-600" />
                                  ) : (
                                    <Building2 className="w-4 h-4 text-primary-400" />
                                  )}
                                  <span className="text-[11px] font-medium text-sketch-pencil dark:text-gray-400 group-hover/center:text-primary-600 dark:group-hover/center:text-primary-400 transition-colors">{s.center.nameAr}</span>
                                  {s.center.isVerified && <BadgeCheck className="w-3.5 h-3.5 text-blue-500" />}
                                </Link>
                              )}

                              <div className="flex items-center gap-3 mb-4 text-xs text-sketch-pencil dark:text-gray-400">
                                <div className="flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-primary-500" />
                                  <span className="font-medium">{service.sessionDurationMinutes} دقيقة</span>
                                </div>
                                <div className="w-px h-3 bg-gray-300 dark:bg-dark-600" />
                                <div className="flex items-center gap-1.5">
                                  <BookOpen className="w-3.5 h-3.5 text-primary-500" />
                                  <span className="font-medium">{service.sessionsPerPackage} جلسة</span>
                                </div>
                              </div>

                              {valueItems.length > 0 && (
                                <div className="space-y-2 mb-4 flex-grow">
                                  {valueItems.slice(0, 3).map((item: string, idx: number) => (
                                    <div key={idx} className="flex items-center gap-2">
                                      <div className="w-4 h-4 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center flex-shrink-0">
                                        <Check className="w-2.5 h-2.5 text-success-600 dark:text-success-400" />
                                      </div>
                                      <span className="text-xs text-sketch-ink dark:text-gray-300 truncate">{item}</span>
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
                                    {showStrikethrough && (
                                      <span className="text-sm text-gray-400 line-through font-cairo">{formatPrice(strikethroughPrice)}</span>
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
                                      {discountName ? `${discountName} مُفعّل` : 'تم تطبيق الخصم تلقائياً'}
                                    </span>
                                  </div>
                                ) : null}

                                <div className="flex gap-2">
                                  <Link to={`/register?course=${service.slug}`} className="flex-1">
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                      className="w-full bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-bold text-sm py-2.5 rounded-xl transition-all shadow-md shadow-primary-200 dark:shadow-primary-900/30">
                                      احجز مكانك
                                    </motion.button>
                                  </Link>
                                  <Link to={`/courses/${service.slug}`}>
                                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                      className="border-2 border-gray-200 dark:border-dark-600 hover:border-primary-300 dark:hover:border-primary-500 text-sketch-pencil dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 font-medium text-sm py-2.5 px-4 rounded-xl transition-all flex items-center gap-1">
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

                    {services.length > 3 && (
                      <div className="text-center">
                        <button
                          onClick={() => setShowAllCourses(prev => !prev)}
                          className="sketch-button inline-flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all duration-300 hover:scale-105"
                        >
                          <span>{showAllCourses ? 'عرض أقل' : `عرض المزيد (${services.length - 3})`}</span>
                          {showAllCourses ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}

                {activeServiceTab === 'services' && dynamicServices.length > 0 && (
                  <motion.div
                    key="dynamic-services"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6 mb-8">
                      {dynamicServices.map((service, index) => {
                        const IconComponent = service.icon && serviceIconMap[service.icon] ? serviceIconMap[service.icon] : Sparkles;
                        return (
                          <motion.div key={service.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }} transition={{ delay: index * 0.08 }} whileHover={{ y: -6, rotate: -0.5 }}
                            className="card-taped group" style={{ display: 'flex', flexDirection: 'column' }}>
                            <Link to={`/services/${service.slug}`} className="flex-1 flex flex-col">
                              <div className="p-4 sm:p-5 sketch-border-sm bg-white dark:bg-dark-800 border-sketch-border dark:border-dark-600 flex-1 flex flex-col">
                                <div className="flex items-start gap-3 mb-3">
                                  <div className={`w-12 h-12 sm:w-14 sm:h-14 sketch-border-sm ${service.iconColor || 'bg-primary-500 text-white'} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}>
                                    <IconComponent className="w-6 h-6 sm:w-7 sm:h-7" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white font-cairo leading-tight mb-1">{service.nameAr}</h3>
                                    {service.category && (
                                      <span className="inline-block text-[10px] sm:text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 sketch-border-sm px-2 py-0.5">{service.category}</span>
                                    )}
                                  </div>
                                  {service.isFeatured && <Star className="w-5 h-5 text-gold-500 flex-shrink-0" />}
                                </div>
                                <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-3 line-clamp-2 flex-grow-0">{service.shortDescriptionAr || service.descriptionAr}</p>
                                {service.features && service.features.length > 0 && (
                                  <div className="mb-3 bg-gradient-to-br from-white/60 to-primary-50/60 dark:from-dark-800/60 dark:to-primary-900/20 sketch-border-sm border-primary-200 p-2.5 flex-grow">
                                    <div className="grid grid-cols-1 gap-1.5">
                                      {service.features.slice(0, 3).map((feature, idx) => (
                                        <div key={idx} className="flex items-center gap-1.5 text-xs text-primary-700 dark:text-primary-400">
                                          <CheckCircle className="w-3 h-3 flex-shrink-0" />
                                          <span className="truncate">{feature}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                <div className="flex-grow" />
                                <div className="flex items-center justify-between pt-3 border-t-2 border-dashed border-sketch-border dark:border-dark-600 mt-auto">
                                  {service.showPricing && service.priceFrom ? (
                                    <div className="flex items-center gap-0.5">
                                      <span className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white font-cairo">{service.priceFrom}</span>
                                      <span className="text-xs text-sketch-pencil">{service.currency || 'USD'}</span>
                                    </div>
                                  ) : (
                                    <span className="text-sm text-primary-500 dark:text-primary-400 font-medium">اعرف المزيد</span>
                                  )}
                                  <motion.span whileHover={{ y: -1, scale: 1.03 }} className="sketch-button text-xs py-2 px-3 sm:px-4 inline-flex items-center gap-1">
                                    <span>التفاصيل</span>
                                    <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                  </motion.span>
                                </div>
                              </div>
                            </Link>
                          </motion.div>
                        );
                      })}
                    </div>
                    <div className="text-center">
                      <Link to="/services">
                        <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.98 }}
                          className="sketch-button text-sm sm:text-base py-2.5 sm:py-3 px-6 sm:px-8">
                          <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                          <span>عرض جميع الخدمات</span>
                          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                        </motion.button>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>
        )}

        {realLifeSituations.length > 0 && (
          <section data-section="situations" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-6 sm:mb-8"
              >
                <div className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-sm px-4 py-2 mb-4">
                  <Compass className="w-4 h-4" />
                  <span className="font-bold">مواقف حقيقية</span>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                  تعلم من <span className="sketch-highlight">مواقف حياتية</span> واقعية
                </h2>
                <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
                  اختر الموقف الذي تحتاجه وابدأ التعلم فوراً
                </p>
              </motion.div>

              <div className="flex gap-4 overflow-x-auto scroll-snap-x scrollbar-hide pb-4 -mx-3 px-3 sm:-mx-4 sm:px-4">
                {realLifeSituations.map((situation, index) => {
                  const SituationIcon = situationIconMap[situation.icon] || BookOpen;
                  return (
                    <Link key={situation.id || index} to={situation.link} className="flex-shrink-0 w-[280px] sm:w-[320px]">
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.06 }}
                        whileHover={{ y: -4 }}
                        className="sketch-card-primary group h-full cursor-pointer overflow-hidden relative"
                      >
                        <div className="p-4 sm:p-5">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800/50 flex items-center justify-center flex-shrink-0">
                              <SituationIcon className="w-5 h-5 text-primary-500" />
                            </div>
                            <h3 className="font-bold text-sm sm:text-base text-sketch-ink dark:text-white font-cairo leading-tight">
                              {situation.title}
                            </h3>
                          </div>
                          <div dir="ltr" className="bg-primary-50/80 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800/30 rounded-xl px-3 py-2 mb-3">
                            <p className="font-inter text-xs sm:text-sm text-primary-700 dark:text-primary-300 font-semibold text-left leading-relaxed">
                              {situation.phrase}
                            </p>
                          </div>
                          <p className="text-xs text-sketch-pencil dark:text-gray-400 leading-relaxed mb-3 line-clamp-2">
                            {situation.desc}
                          </p>
                          <div className="flex items-center gap-1.5 text-xs text-primary-500 dark:text-primary-400 font-bold group-hover:gap-2.5 transition-all">
                            <span>ابدأ التعلم</span>
                            <ChevronLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                          </div>
                        </div>
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary-400 to-primary-600 rounded-l-full opacity-0 group-hover:opacity-100 transition-opacity" />
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}
        </LazySection>

        <LazySection minHeight="400px">
        <section data-section="free-learning" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8 sm:mb-10"
            >
              <div className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-sm px-4 py-2 mb-4">
                <Gift className="w-4 h-4" />
                <span className="font-bold">محتوى مجاني</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center justify-center gap-3 flex-wrap">
                <span className="sketch-highlight">تعلم مجاناً</span>
                <BookOpen className="w-8 h-8 text-primary-500" />
              </h2>
              <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
                كتب إلكترونية ومقالات تعليمية لتبدأ رحلتك مجاناً
              </p>
            </motion.div>

            <FreeEbooks />

            {featuredArticles.length > 0 && (
              <div className="mt-10 sm:mt-14">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="flex items-center justify-between mb-6"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" />
                    <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white font-cairo">
                      الدليل الشامل
                    </h3>
                  </div>
                  <Link to="/guide" className="text-xs sm:text-sm text-primary-500 hover:text-primary-600 font-bold inline-flex items-center gap-1">
                    <span>كل المقالات</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </Link>
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
                  {featuredArticles.map((item: any, index: number) => {
                    const article = item.article || item;
                    const category = item.category;
                    return (
                      <motion.div
                        key={article.slug || index}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ y: -4 }}
                      >
                        <Link to={`/guide/${article.slug}`} className="block sketch-card group h-full">
                          <div className="p-4 sm:p-5">
                            {category && (
                              <span
                                className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2 py-1 rounded-md mb-3"
                                style={{ backgroundColor: `${category.color}15`, color: category.color }}
                              >
                                {category.nameAr}
                              </span>
                            )}
                            <h4 className="font-bold text-sm sm:text-base text-sketch-ink dark:text-white font-cairo leading-tight mb-2 line-clamp-2 group-hover:text-primary-500 transition-colors">
                              {article.titleAr}
                            </h4>
                            {article.excerptAr && (
                              <p className="text-xs text-sketch-pencil dark:text-gray-400 leading-relaxed mb-3 line-clamp-2">
                                {article.excerptAr}
                              </p>
                            )}
                            <div className="flex items-center gap-3 text-[10px] sm:text-xs text-sketch-pencil dark:text-gray-500">
                              {article.readingTimeMinutes && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {article.readingTimeMinutes} دقيقة
                                </span>
                              )}
                              {article.views > 0 && (
                                <span className="flex items-center gap-1">
                                  <Eye className="w-3 h-3" />
                                  {article.views}
                                </span>
                              )}
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        <section data-section="categories" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-1.5 sketch-badge text-[10px] px-3 py-1 mb-3">
                <Compass className="w-3 h-3" />
                <span>تعلّم حسب هدفك</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold font-cairo text-sketch-ink dark:text-white mb-2">
                اختر <span className="sketch-highlight">تخصصك</span> وقارن المدربين والمراكز
              </h2>
              <p className="text-sm sm:text-base text-sketch-pencil dark:text-gray-400 max-w-xl mx-auto">
                من المحادثة إلى الآيلتس وإنجليزي الأعمال — اختر مجالك وشاهد من يدرّسه بالأسعار والتقييمات والمواعيد.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {MARKETPLACE_CATEGORIES.slice(0, 8).map((cat) => {
                const Icon = getCategoryIcon(cat.icon);
                return (
                  <Link
                    key={cat.key}
                    to={`/categories/${cat.key}`}
                    className="group sketch-card p-4 flex flex-col items-center text-center gap-2 hover:shadow-lg transition-shadow"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-sm font-bold font-cairo text-sketch-ink dark:text-white">{cat.labelAr}</span>
                  </Link>
                );
              })}
            </div>
            <div className="text-center mt-6">
              <Link to="/categories" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 dark:text-primary-400 hover:gap-2.5 transition-all">
                تصفّح كل التخصصات <ChevronLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {newTrainers.length > 0 && (
          <section data-section="new-trainers" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-end justify-between gap-3 mb-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 sketch-badge text-[10px] px-3 py-1 mb-3">
                    <Sparkles className="w-3 h-3" /> مدربون جدد
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black font-cairo text-sketch-ink dark:text-white">
                    تعرّف على مدربينا
                  </h2>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">
                    نخبة من المدربين المعتمدين — احجز جلستك مباشرة
                  </p>
                </div>
                <Link
                  to="/trainers"
                  className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 dark:text-primary-400 hover:gap-2.5 transition-all shrink-0"
                >
                  تصفّح كل المدربين <ChevronLeft className="w-4 h-4" />
                </Link>
              </div>

              <div className="flex gap-4 overflow-x-auto scroll-snap-x scrollbar-hide pb-4 -mx-3 px-3 sm:-mx-4 sm:px-4">
                {newTrainers.map((t, index) => (
                  <Link
                    key={t.id}
                    to={`/trainers/${t.slug}`}
                    className="flex-shrink-0 w-44 sm:w-48"
                  >
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -4 }}
                      className="sketch-card group h-full cursor-pointer p-4"
                    >
                      <div className="flex flex-col items-center text-center">
                        <div
                          className="p-[3px] rounded-full"
                          style={{ background: `linear-gradient(135deg, ${t.brandColor || '#6366f1'}, #ec4899)` }}
                        >
                          <div className="w-20 h-20 rounded-full overflow-hidden bg-white dark:bg-dark-800 flex items-center justify-center border-2 border-white dark:border-dark-800">
                            {t.avatarUrl ? (
                              <img src={t.avatarUrl} alt={t.nameAr} className="w-full h-full object-cover" loading="lazy" />
                            ) : (
                              <span className="text-2xl font-black text-primary-400">{t.nameAr.charAt(0)}</span>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-center gap-1 flex-wrap">
                          <h3 className="font-bold font-cairo text-sketch-ink dark:text-white text-sm line-clamp-1">
                            {t.nameAr}
                          </h3>
                          {t.isVerified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
                        </div>

                        {t.headline && (
                          <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1 line-clamp-2 min-h-[2rem]">
                            {t.headline}
                          </p>
                        )}

                        <div className="mt-2 flex items-center justify-center gap-2 flex-wrap min-h-[1.25rem]">
                          {t.isNew && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400">
                              <Sparkles className="w-2.5 h-2.5" /> جديد
                            </span>
                          )}
                          {!!t.rating && t.rating > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                              <Star className="w-2.5 h-2.5 fill-current" /> {t.rating.toFixed(1)}
                            </span>
                          )}
                        </div>

                        {t.priceRange && t.priceRange.min > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-dark-700 w-full">
                            <span className="text-[10px] text-sketch-pencil dark:text-gray-500 block">يبدأ من</span>
                            <span className="text-sm font-black text-primary-600 dark:text-primary-400">
                              {formatPrice(t.priceRange.min)}
                            </span>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>

              <div className="text-center mt-4 sm:hidden">
                <Link
                  to="/trainers"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 dark:text-primary-400 hover:gap-2.5 transition-all"
                >
                  تصفّح كل المدربين <ChevronLeft className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        )}

        <section data-section="adventure-banner" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Link to="/adventure" className="block">
                <div className="sketch-card p-6 sm:p-8 bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 hover:shadow-lg transition-shadow cursor-pointer group">
                  <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Plane className="w-8 h-8 sm:w-10 sm:h-10 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="text-center sm:text-right flex-1">
                      <div className="inline-flex items-center gap-1.5 sketch-badge text-[10px] px-3 py-1 mb-2">
                        <Sparkles className="w-3 h-3" />
                        <span>تجربة تفاعلية مجانية</span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold font-cairo text-sketch-ink dark:text-white mb-1">
                        <span className="sketch-highlight">72 ساعة</span> في لندن
                      </h3>
                      <p className="text-sm text-sketch-pencil dark:text-gray-400">
                        7 مواقف واقعية تختبر لغتك الإنجليزية — من المطار إلى المقهى. هل يمكنك النجاة؟
                      </p>
                    </div>
                    <div className="shrink-0">
                      <span className="sketch-button text-sm py-2.5 px-5">
                        ابدأ المغامرة
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </section>

        <section data-section="start-journey" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8 sm:mb-10"
            >
              <div className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-sm px-4 py-2 mb-4">
                <Rocket className="w-4 h-4" />
                <span className="font-bold">ابدأ رحلتك</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center justify-center gap-3 flex-wrap">
                <span className="sketch-highlight">3 خطوات بسيطة</span> لتبدأ التعلم
                <Target className="w-8 h-8 text-primary-500" />
              </h2>
              <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
                ابدأ رحلتك التعليمية اليوم — لا داعي لانتظار إطلاق المنصة!
              </p>
            </motion.div>

            <div className="flex flex-col sm:flex-row items-stretch gap-4 sm:gap-0 mb-10 sm:mb-12">
              {howToStart.map((step, i) => (
                <React.Fragment key={i}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 }}
                    className="flex-1 sketch-card p-4 sm:p-5 text-center relative"
                  >
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 ${step.numBg} rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-lg mx-auto mb-3`}>
                      {step.num}
                    </div>
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 ${step.bgColor} sketch-border-sm flex items-center justify-center mx-auto mb-3`}>
                      <step.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${step.color}`} />
                    </div>
                    <h4 className="font-bold text-sm sm:text-base text-sketch-ink dark:text-white mb-1">{step.title}</h4>
                    <p className="text-xs text-sketch-pencil dark:text-gray-400 leading-relaxed">{step.desc}</p>
                  </motion.div>
                  {i < howToStart.length - 1 && (
                    <div className="hidden sm:flex items-center justify-center px-2">
                      <ChevronLeft className="w-5 h-5 text-primary-400" />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className="sketch-card p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 border-primary-200 dark:border-primary-700 mb-8 sm:mb-10">
              <div className="text-center mb-5 sm:mb-6">
                <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white font-cairo flex items-center justify-center gap-2">
                  <Gift className="w-5 h-5 text-primary-500" />
                  مزايا العضوية المبكرة
                </h3>
              </div>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3">
                {earlyBirdBenefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    className="flex items-center gap-2.5 sm:gap-3 bg-white dark:bg-dark-800 sketch-border-sm p-2.5 sm:p-3"
                  >
                    <CheckCircle className="w-4 h-4 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                    <span className="font-medium text-sketch-ink dark:text-white text-xs sm:text-sm">{benefit}</span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-5 sm:mt-6 text-center">
                <Link to="/register" className="inline-block w-full sm:w-auto">
                  <motion.button whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="sketch-button text-sm sm:text-base py-3 px-6 sm:px-8 w-full sm:w-auto justify-center">
                    <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>احصل على العضوية المميزة</span>
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </motion.button>
                </Link>
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8"
            >
              {trustSignals.map((signal, index) => (
                <div key={index} className="flex items-center gap-3 text-center sm:text-right">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <signal.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-sketch-ink dark:text-white">{signal.title}</h4>
                    <p className="text-xs text-sketch-pencil dark:text-gray-400">{signal.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        <section data-section="faq" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-6 sm:mb-8"
            >
              <span className="inline-block sketch-badge text-xs sm:text-sm mb-3 px-3 sm:px-4 py-1.5 sm:py-2">
                أسئلة شائعة
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-sketch-ink dark:text-white font-cairo">
                إجابات على أسئلتك ❓
              </h3>
            </motion.div>
            <div className="space-y-3 sm:space-y-4">
              {faqs.map((faq, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="sketch-card overflow-hidden"
                >
                  <button
                    onClick={() => handleFaqToggle(i)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between text-right hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                  >
                    <span className="font-bold text-sm sm:text-base text-sketch-ink dark:text-white">
                      {faq.q}
                    </span>
                    {openFaq === i ? (
                      <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary-500 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-sketch-pencil flex-shrink-0" />
                    )}
                  </button>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className="px-4 sm:px-5 pb-4 sm:pb-5"
                    >
                      <p className="text-sm sm:text-base text-sketch-pencil dark:text-gray-400 leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section data-section="final-cta" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="sketch-frame bg-sketch-ink p-4 sm:p-8 lg:p-10 text-center text-white"
            >
              <div className="sketch-badge-danger inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 mb-4 sm:mb-6">
                <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="font-bold text-xs sm:text-sm">
                  العرض ينتهي قريباً
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 font-cairo flex items-center justify-center gap-3">
                جاهز لتحقيق حلمك؟
                <Rocket className="w-8 h-8 text-primary-400" />
              </h2>
              <p className="text-sm sm:text-xl text-gray-300 mb-5 sm:mb-8 max-w-xl mx-auto">
                سجل الآن واحصل على خصومات حصرية تصل إلى 40% + جلسة استشارية
              </p>
              <motion.button
                onClick={() => setShowQuickRegister(true)}
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="sketch-button-success text-sm sm:text-lg py-3 sm:py-4 px-6 sm:px-10 w-full sm:w-auto justify-center"
              >
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
                سجّل في 30 ثانية — مجاناً
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>

              <p className="text-gray-400 text-xs sm:text-sm mt-4 sm:mt-6">
                تسجيل مجاني — بدون بطاقة ائتمان
              </p>
            </motion.div>
          </div>
        </section>
        </LazySection>

        <footer className="relative z-10 bg-gradient-to-b from-sketch-ink to-dark-950 text-white py-6 sm:py-12 pb-20 sm:pb-12 px-3 sm:px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col items-center gap-6 sm:gap-8 text-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <span className="font-bold text-lg sm:text-2xl font-cairo">
                  عربي مع إنجليزي
                </span>
              </div>
              <p className="text-gray-400 text-sm max-w-md">
                منصة تعليمية متكاملة لتعلم اللغة الإنجليزية للناطقين بالعربية
              </p>
              <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-primary-500 to-transparent rounded-full" />
              <nav aria-label="روابط التذييل" className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-gray-400 text-sm">
                <Link to="/terms" className="hover:text-primary-400 transition-colors">
                  الشروط والأحكام
                </Link>
                <Link to="/privacy" className="hover:text-primary-400 transition-colors">
                  سياسة الخصوصية
                </Link>
                <Link to="/contact" className="hover:text-primary-400 transition-colors">
                  تواصل معنا
                </Link>
                <Link to="/about" className="hover:text-primary-400 transition-colors">
                  من نحن
                </Link>
              </nav>
              <p className="text-gray-500 text-xs">
                © 2026 عربي مع إنجليزي — جميع الحقوق محفوظة
              </p>
            </div>
          </div>
        </footer>
        </main>
      </div>

      <QuickRegisterModal
        isOpen={showQuickRegister}
        onClose={() => setShowQuickRegister(false)}
        source="homepage-hero"
      />
    </div>
  );
};

export default Welcome;
