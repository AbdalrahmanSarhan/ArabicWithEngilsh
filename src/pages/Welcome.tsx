import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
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
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import PublicNavbar from "../components/layout/PublicNavbar";
import InteractivePreviews from "../components/InteractivePreviews";
import FreeEbooks from "../components/FreeEbooks";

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
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [services, setServices] = useState<CourseService[]>([]);
  const [dynamicServices, setDynamicServices] = useState<DynamicService[]>([]);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [comparisonItems, setComparisonItems] = useState<{id: string; ours: string; theirs: string; sortOrder: number}[]>([]);
  const [realLifeSituations, setRealLifeSituations] = useState<{id: string; emoji: string; icon: string; title: string; phrase: string; desc: string; link: string; color: string; sortOrder: number}[]>([]);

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
        const [coursesRes, servicesRes, comparisonsRes, situationsRes] = await Promise.all([
          fetch("/api/courses/with-discounts"),
          fetch("/api/services"),
          fetch("/api/welcome/comparisons"),
          fetch("/api/welcome/situations"),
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
      } catch (error) {
        console.error("Error fetching services:", error);
      }
    };
    fetchAll();
  }, []);

  const features = [
    { icon: BookOpen, title: "دروس مركزة وفعّالة", color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30" },
    { icon: MessageCircle, title: "محادثات حقيقية", color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30" },
    { icon: Trophy, title: "شهادات معترف بها", color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30" },
    { icon: Zap, title: "نتائج مضمونة", color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30" },
  ];

  const learningGoals = [
    { title: "التطور الوظيفي", desc: "اجتاز المقابلات بثقة", icon: Briefcase, color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30", link: "/services/career-development" },
    { title: "الدراسة في الخارج", desc: "حقق حلم القبول الجامعي", icon: GraduationCap, color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30", link: "/services/study-abroad-goal" },
    { title: "التطوير الشخصي", desc: "طور مهاراتك وثقتك", icon: Star, color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30", link: "/services/personal-development" },
    { title: "السفر والهجرة", desc: "تواصل بثقة حول العالم", icon: TrendingUp, color: "text-primary-500", bgColor: "bg-primary-100 dark:bg-primary-900/30", link: "/services/travel-immigration" },
  ];

  const earlyBirdBenefits = [
    "عضوية مميزة لمدة سنة كاملة",
    "خصومات حصرية تصل إلى 40% على الباقات",
    "أولوية الحجز مع أفضل المدربين",
    "جلسة تعارف مع المدرب",
    'شارة "رائد" المميزة على ملفك الشخصي',
    "دعم فني أولوي على مدار الساعة",
  ];

  const trustSignals = [
    { 
      icon: Gift, 
      title: "ضمان استرداد الأموال",
      desc: "خلال 7 أيام من الاشتراك",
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
  ];

  const faqs = [
    {
      q: "هل المنصة الرقمية متاحة الآن؟",
      a: "نحن حالياً في مرحلة ما قبل الإطلاق الرسمي للمنصة. في هذه الأثناء، نقدم جميع خدماتنا التعليمية بشكل مباشر وتفاعلي عبر الإنترنت مع مدربينا المحترفين. المشتركون الأوائل سيحصلون على وصول حصري ومميزات خاصة عند إطلاق المنصة.",
    },
    {
      q: "كيف تتم الدروس حالياً؟",
      a: "تتم الدروس بشكل مباشر (Live) عبر برامج مؤتمرات الفيديو مثل Zoom أو Google Meet. ستتلقى مواد تعليمية تفاعلية مصممة خصيصاً لدرسك، وستكون في تواصل مباشر مع مدربك.",
    },
    {
      q: "ما الذي يميزكم طالما أن المنصة لم تنطلق بعد؟",
      a: "تميزنا يكمن في جودة مدربينا ومنهجنا المخصص. نحن لا نبيعك تطبيقاً، بل نوفر لك مدرباً وخبيراً لغوياً يرافقك خطوة بخطوة. هذا التركيز البشري هو ما يضمن تحقيق نتائج حقيقية وسريعة.",
    },
    {
      q: "هل يمكنني تجربة الخدمة؟",
      a: "بالتأكيد! عند التسجيل في أحد دوراتنا، ستحصل على جلسة استشارية مع أحد خبرائنا لتقييم مستواك ومناقشة أهدافك، وتصميم خطة تعلم مخصصة لك.",
    },
    {
      q: "هل أحصل على شهادة؟",
      a: 'نعم، بعد إكمال كل مستوى بنجاح، ستحصل على شهادة معتمدة من أكاديمية "عربي مع إنجليزي".',
    },
  ];

  const howToStart = [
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
  ];

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div
        className="min-h-screen bg-sketch-paper doodle-bg font-tajawal"
        dir="rtl"
      >
        <PublicNavbar />

        <main id="main-content">
        <section data-section="hero" className="pt-20 sm:pt-32 pb-10 sm:pb-20 px-3 sm:px-4 relative z-10 overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-20 right-[10%] w-72 h-72 bg-primary-400/5 rounded-full blur-3xl" />
            <div className="absolute bottom-10 left-[15%] w-96 h-96 bg-primary-300/5 rounded-full blur-3xl" />
          </div>
          <div className="max-w-7xl mx-auto relative">

            <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="text-right order-2 lg:order-1"
              >
                <motion.div
                  initial={{ opacity: 0, y: -20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-sm px-4 sm:px-5 py-2 sm:py-2.5 mb-5 sm:mb-8"
                >
                  <Gift className="w-4 h-4" />
                  <span className="font-semibold">عضوية مميزة + خصومات تصل الى 40% + هدايا قيمة</span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-sketch-ink dark:text-white leading-[1.15] mb-4 sm:mb-7 font-cairo"
                >
                  <span className="sketch-highlight">تعلم الانجليزية</span>
                  <br />
                  <span className="bg-gradient-to-l from-primary-500 to-primary-700 bg-clip-text text-transparent">مع منصتنا التعليمية المتكاملة</span>
                </motion.h1>

                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="w-16 sm:w-28 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 mb-4 sm:mb-7 rounded-full mr-0"
                />

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-sm sm:text-xl text-sketch-pencil dark:text-gray-300 mb-5 sm:mb-10 leading-relaxed max-w-xl"
                >
                  نعلّمك كيف تتحدث الإنجليزية للعمل، السفر، والمواقف اليومية،
                  <span className="font-bold text-primary-500"> بدون ترجمة حرفية، وبدون خوف من الخطأ.</span>
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-wrap gap-3 sm:gap-4 mb-5 sm:mb-10"
                >
                  <Link to="/register" className="w-full sm:w-auto">
                    <motion.button
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="sketch-button text-sm sm:text-lg py-3.5 sm:py-4 px-6 sm:px-10 w-full sm:w-auto justify-center"
                    >
                      <Rocket className="w-4 h-4 sm:w-5 sm:h-5" />
                      <span>ابدأ من مستواك</span>
                      <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                    </motion.button>
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 }}
                  className="sketch-card p-4 sm:p-5 inline-flex items-center gap-4"
                >
                  <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/40 dark:to-primary-800/30 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sketch-ink dark:text-white text-sm sm:text-base flex items-center gap-2">
                      قائمة الانتظار مفتوحة
                      <ClipboardList className="w-4 h-4 text-primary-500" />
                    </p>
                    <p className="text-sketch-pencil dark:text-gray-400 text-xs sm:text-sm">
                      المقاعد محدودة — سجل الآن!
                    </p>
                  </div>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative order-1 lg:order-2"
              >
                <div className="relative z-10">
                  <div className="sketch-card p-4 sm:p-8 lg:p-10 bg-white/80 dark:bg-dark-800/80 backdrop-blur-sm">
                    <div className="text-center mb-4 sm:mb-8">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.4, type: "spring" }}
                        className="w-14 h-14 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/40 dark:to-primary-800/30 rounded-2xl flex items-center justify-center"
                      >
                        <GraduationCap className="w-8 h-8 sm:w-10 sm:h-10 text-primary-500" />
                      </motion.div>
                      <h3 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white">
                        هدفك من التعلم؟
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                      {learningGoals.map((goal, i) => (
                        <Link key={i} to={goal.link}>
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 + i * 0.1 }}
                            whileHover={{ y: -3, scale: 1.02 }}
                            className="sketch-card p-4 sm:p-6 text-center cursor-pointer group h-full border-transparent hover:border-primary-200 dark:hover:border-primary-800"
                          >
                            <div className={`w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-3 ${goal.bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                              <goal.icon className={`w-6 h-6 sm:w-7 sm:h-7 ${goal.color}`} />
                            </div>
                            <p className="font-bold text-sm sm:text-base text-sketch-ink dark:text-white mb-1">
                              {goal.title}
                            </p>
                            <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400">
                              {goal.desc}
                            </p>
                          </motion.div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        <section data-section="features" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8 sm:mb-10"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 sm:mb-4 font-cairo flex items-center justify-center gap-3">
                <span className="sketch-highlight">لماذا نحن مختلفون؟</span>
                <Target className="w-8 h-8 text-primary-500" />
              </h2>
              <p className="text-base sm:text-xl text-sketch-pencil max-w-2xl mx-auto">
                نقدم لك تجربة تعليمية فريدة مع نتائج حقيقية ومضمونة
              </p>
            </motion.div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="sketch-card p-4 sm:p-6 text-center"
                >
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 ${feature.bgColor} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                    <feature.icon className={`w-6 h-6 sm:w-7 sm:h-7 ${feature.color}`} />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-sketch-ink dark:text-white">
                    {feature.title}
                  </h3>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
              className="text-center mt-8"
            >
              {/* <p className="text-sketch-pencil text-sm sm:text-base mb-3">من نحن؟</p> */}
              <Link to="/about">
                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="sketch-button-secondary text-sm sm:text-base py-3 px-6 inline-flex items-center gap-2"
                >
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span> تعرف علينا </span>
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </section>

        {comparisonItems.length > 0 && <section data-section="comparison" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8 sm:mb-10"
            >
              <div className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-sm px-4 py-2 mb-4">
                <Zap className="w-4 h-4" />
                <span className="font-bold">ما الفرق؟</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                طريقتنا vs الطريقة التقليدية
              </h2>
              <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
                اكتشف لماذا يختار طلابنا التعلم معنا بدلاً من الطرق التقليدية
              </p>
            </motion.div>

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
          </div>
        </section>}

        <div data-section="previews">
          <InteractivePreviews />
        </div>

        {services.length > 0 && (
          <section
            data-section="courses"
            className="py-10 sm:py-20 px-3 sm:px-4 relative z-10"
            aria-labelledby="services-heading"
          >
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-10 sm:mb-14"
              >
                <div className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 sketch-border-sm text-xs sm:text-sm font-bold px-5 py-2 mb-5">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>خدماتنا التعليمية</span>
                </div>
                <h2 id="services-heading" className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center justify-center gap-3 flex-wrap">
                  <span className="sketch-highlight">دورات متخصصة</span> لتعلم الإنجليزية
                  <BookOpen className="w-8 h-8 text-primary-500" aria-hidden="true" />
                </h2>
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="w-20 sm:w-28 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 mx-auto mb-3 rounded-full"
                  aria-hidden="true"
                />
                <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
                  اختر الدورة المناسبة لك وابدأ رحلتك في تعلم اللغة الإنجليزية
                </p>
              </motion.div>

              <div id="courses-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mb-8" role="list" aria-label="قائمة الدورات التعليمية">
                {(showAllCourses ? services : services.slice(0, 3)).map((service, index) => {
                  const IconComponent =
                    (service.icon && serviceIconMap[service.icon]) || courseIconMap[service.courseType] || MessageCircle;
                  const colorClass =
                    courseColorMap[service.courseType] ||
                    "from-primary-500 to-primary-600";
                  const valueItems = service.valueBreakdown && service.valueBreakdown.length > 0 
                    ? service.valueBreakdown 
                    : courseValueBreakdown[service.courseType] || [];

                  return (
                    <motion.article
                      key={service.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.08 }}
                      whileHover={{ y: -4 }}
                      className="sketch-card group"
                      style={{ display: 'flex', flexDirection: 'column' }}
                      role="listitem"
                      aria-label={`${service.nameAr} - ${service.individualPrice} دولار`}
                    >
                      <div className="p-4 sm:p-6 flex-1 flex flex-col">
                        <div className="flex items-start gap-3 mb-3">
                          <div
                            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}
                            aria-hidden="true"
                          >
                            <IconComponent className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white font-cairo leading-tight mb-1">
                              {service.nameAr}
                            </h3>
                            {service.nameEn && (
                              <p className="text-xs text-sketch-pencil dark:text-gray-400 font-medium truncate" lang="en" dir="ltr">
                                {service.nameEn}
                              </p>
                            )}
                          </div>
                        </div>

                        <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-3 line-clamp-2">
                          {service.descriptionAr}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 mb-3" aria-label="تفاصيل الدورة">
                          <div className="flex items-center gap-1 bg-primary-50 dark:bg-primary-900/30 rounded-lg px-2.5 py-1.5 text-xs">
                            <Clock className="w-3 h-3 text-primary-500" aria-hidden="true" />
                            <span className="text-sketch-ink dark:text-white font-medium">
                              {service.sessionsPerPackage} جلسة
                            </span>
                          </div>
                          <div className="flex items-center gap-1 bg-primary-50 dark:bg-primary-900/30 rounded-lg px-2.5 py-1.5 text-xs">
                            <Users className="w-3 h-3 text-primary-500" aria-hidden="true" />
                            <span className="text-sketch-ink dark:text-white font-medium">
                              {service.sessionDurationMinutes} دقيقة
                            </span>
                          </div>
                        </div>

                        {valueItems.length > 0 && (
                          <div className="mb-3 bg-gradient-to-br from-white/60 to-primary-50/60 dark:from-dark-800/60 dark:to-primary-900/20 rounded-xl p-3 flex-grow">
                            <ul className="grid grid-cols-1 gap-1.5" aria-label="مميزات الدورة">
                              {valueItems.slice(0, 3).map((item: string, idx: number) => (
                                <li
                                  key={idx}
                                  className="flex items-center gap-1.5 text-xs text-primary-700 dark:text-primary-400"
                                >
                                  <Gift className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
                                  <span className="truncate">{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex-grow" />

                        <div className="flex items-center justify-between gap-2 pt-4 border-t border-gray-100 dark:border-dark-600 mt-auto flex-wrap">
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {(service as any).hasDiscount && (service as any).showOnWebsite && (service as any).originalIndividualPrice && (
                              <span className="text-xs text-gray-400 line-through font-cairo" aria-label={`السعر قبل الخصم ${(service as any).originalIndividualPrice} دولار`}>
                                {(service as any).originalIndividualPrice}$
                              </span>
                            )}
                            <div className="flex items-baseline gap-0.5">
                              <span className={`text-xl sm:text-2xl font-bold font-cairo ${(service as any).hasDiscount && (service as any).showOnWebsite ? 'text-primary-600 dark:text-primary-400' : 'text-sketch-ink dark:text-white'}`} aria-label={`السعر ${service.individualPrice} دولار`}>
                                {service.individualPrice}
                              </span>
                              <span className="text-xs text-sketch-pencil font-medium" aria-hidden="true">$</span>
                            </div>
                            {(service as any).hasDiscount && (service as any).showOnWebsite && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-red-50 text-red-500 border border-red-200" aria-label={`خصم ${(service as any).adjustmentPercent || (service as any).discountPercent} بالمئة`}>
                                -{(service as any).adjustmentPercent || (service as any).discountPercent}%
                              </span>
                            )}
                          </div>

                          <Link
                            to={`/courses/${service.slug}`}
                            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 rounded-lg flex-shrink-0"
                            aria-label={`عرض تفاصيل ${service.nameAr}`}
                          >
                            <motion.span
                              whileHover={{ y: -1, scale: 1.03 }}
                              whileTap={{ scale: 0.97 }}
                              className="sketch-button text-xs py-2.5 px-4 sm:px-5 inline-flex items-center gap-1 whitespace-nowrap"
                            >
                              <span>عرض التفاصيل</span>
                              <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                            </motion.span>
                          </Link>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </div>

              {services.length > 3 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center"
                >
                  <button
                    onClick={() => setShowAllCourses(prev => !prev)}
                    className="sketch-button inline-flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all duration-300 hover:scale-105"
                    aria-expanded={showAllCourses}
                    aria-controls="courses-grid"
                  >
                    <span>{showAllCourses ? 'عرض أقل' : `عرض المزيد (${services.length - 3})`}</span>
                    {showAllCourses ? (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </motion.div>
              )}
            </div>
          </section>
        )}

        {/* Dynamic Services Section */}
        {dynamicServices.length > 0 && (
          <section data-section="services" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10 bg-gradient-to-b from-transparent via-primary-50/30 to-transparent dark:via-primary-900/10">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-8 sm:mb-10"
              >
                <div className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-base px-4 sm:px-6 py-2 mb-4">
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="font-bold">خدمات إضافية</span>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center justify-center gap-3 flex-wrap">
                  اكتشف <span className="sketch-highlight">المزيد</span> من خدماتنا
                  <Sparkles className="w-8 h-8 text-primary-500" />
                </h2>
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="w-20 sm:w-28 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 mx-auto mb-3 rounded-full"
                />
                <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
                  نقدم لك مجموعة متنوعة من الخدمات لدعم رحلتك التعليمية
                </p>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mb-8">
                {dynamicServices.map((service, index) => {
                  const IconComponent = service.icon && serviceIconMap[service.icon] ? serviceIconMap[service.icon] : Sparkles;
                  
                  return (
                    <motion.div
                      key={service.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.08 }}
                      whileHover={{ y: -6, rotate: -0.5 }}
                      className="card-taped group"
                      style={{ display: 'flex', flexDirection: 'column' }}
                    >
                      <Link to={`/services/${service.slug}`} className="flex-1 flex flex-col">
                        <div className="p-4 sm:p-5 sketch-border-sm bg-white dark:bg-dark-800 border-sketch-border dark:border-dark-600 flex-1 flex flex-col">
                          <div className="flex items-start gap-3 mb-3">
                            <div className={`w-12 h-12 sm:w-14 sm:h-14 sketch-border-sm ${service.iconColor || 'bg-primary-500 text-white'} flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform`}>
                              <IconComponent className="w-6 h-6 sm:w-7 sm:h-7" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white font-cairo leading-tight mb-1">
                                {service.nameAr}
                              </h3>
                              {service.category && (
                                <span className="inline-block text-[10px] sm:text-xs bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 sketch-border-sm px-2 py-0.5">
                                  {service.category}
                                </span>
                              )}
                            </div>
                            {service.isFeatured && (
                              <Star className="w-5 h-5 text-gold-500 flex-shrink-0" />
                            )}
                          </div>

                          <p className="text-sketch-pencil dark:text-gray-400 text-sm mb-3 line-clamp-2 flex-grow-0">
                            {service.shortDescriptionAr || service.descriptionAr}
                          </p>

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

                          <div className="flex-grow"></div>

                          <div className="flex items-center justify-between pt-3 border-t-2 border-dashed border-sketch-border dark:border-dark-600 mt-auto">
                            {service.showPricing && service.priceFrom ? (
                              <div className="flex items-center gap-0.5">
                                <span className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white font-cairo">
                                  {service.priceFrom}
                                </span>
                                <span className="text-xs text-sketch-pencil">{service.currency || 'USD'}</span>
                              </div>
                            ) : (
                              <span className="text-sm text-primary-500 dark:text-primary-400 font-medium">اعرف المزيد</span>
                            )}

                            <motion.span
                              whileHover={{ y: -1, scale: 1.03 }}
                              className="sketch-button text-xs py-2 px-3 sm:px-4 inline-flex items-center gap-1"
                            >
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

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <Link to="/services">
                  <motion.button
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="sketch-button text-sm sm:text-base py-2.5 sm:py-3 px-6 sm:px-8"
                  >
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span>عرض جميع الخدمات</span>
                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </motion.button>
                </Link>
              </motion.div>
            </div>
          </section>
        )}

        {realLifeSituations.length > 0 && <section data-section="situations" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8 sm:mb-12"
            >
              <div className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-sm px-4 py-2 mb-4">
                <Compass className="w-4 h-4" />
                <span className="font-bold">مواقف حقيقية</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo">
                تعلم من <span className="sketch-highlight">مواقف حياتية</span> واقعية
              </h2>
              <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
                اختر الموقف الذي تحتاجه وابدأ التعلم فوراً — لأن الإنجليزية الحقيقية في الشارع وليس في الكتب
              </p>
            </motion.div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {realLifeSituations.map((situation, index) => {
                const SituationIcon = situationIconMap[situation.icon] || BookOpen;
                return (
                <Link key={situation.id || index} to={situation.link}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    whileHover={{ y: -5 }}
                    className="sketch-card-primary group h-full cursor-pointer overflow-hidden relative"
                  >
                    <div className="p-4 sm:p-6">
                      <div className="flex items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
                        <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-2xl bg-primary-50 dark:bg-primary-900/30 border border-primary-100 dark:border-primary-800/50 flex items-center justify-center flex-shrink-0">
                          <SituationIcon className="w-5 h-5 sm:w-7 sm:h-7 text-primary-500" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm sm:text-base text-sketch-ink dark:text-white font-cairo leading-tight mb-0.5">
                            {situation.title}
                          </h3>
                          <span className="text-lg sm:text-xl leading-none">{situation.emoji}</span>
                        </div>
                      </div>

                      <div dir="ltr" className="bg-primary-50/80 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800/30 rounded-xl px-3 py-2.5 sm:px-4 sm:py-3 mb-3 sm:mb-4">
                        <p className="font-inter text-xs sm:text-sm text-primary-700 dark:text-primary-300 font-semibold text-left leading-relaxed">
                          {situation.phrase}
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed mb-3 sm:mb-4 line-clamp-2">
                        {situation.desc}
                      </p>

                      <div className="flex items-center gap-1.5 text-xs sm:text-sm text-primary-500 dark:text-primary-400 font-bold group-hover:gap-2.5 transition-all">
                        <span>ابدأ التعلم</span>
                        <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:-translate-x-1" />
                      </div>
                    </div>

                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary-400 to-primary-600 rounded-l-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  </motion.div>
                </Link>
                );
              })}
            </div>
          </div>
        </section>}

        {/* 
      <section className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="sketch-card bg-primary-500 border-sketch-ink p-4 sm:p-8 lg:p-10 text-white">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-6 sm:mb-12"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-4 font-cairo flex items-center justify-center gap-3">
                كلمة فريق القيادة
                <Quote className="w-8 h-8 text-primary-300" />
              </h2>
              <p className="text-sm sm:text-xl text-primary-100 max-w-2xl mx-auto">
                رسائل ملهمة من قادة "عربي مع إنجليزي"
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
              {leadershipQuotes.map((leader, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="card-taped p-5 sm:p-7"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-4 bg-primary-50 dark:bg-primary-900/50 sketch-border-sm border-primary-400 flex items-center justify-center text-2xl sm:text-3xl">
                    {leader.emoji}
                  </div>
                  <p className="text-sketch-ink dark:text-gray-200 mb-4 leading-relaxed text-sm sm:text-base text-center italic">
                    "{leader.text}"
                  </p>
                  <div className="text-center pt-4 border-t border-primary-100 dark:border-primary-800">
                    <span className="font-bold text-sketch-ink dark:text-white block text-sm sm:text-base">
                      {leader.name}
                    </span>
                    <span className="text-xs sm:text-sm text-primary-500 font-medium">{leader.role}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section> */}

        <div data-section="ebooks">
          <FreeEbooks />
        </div>

        <section data-section="pricing" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-6 sm:mb-10"
            >
              <div className="inline-flex items-center gap-1 sm:gap-2 sketch-badge text-xs sm:text-base px-3 sm:px-5 py-1.5 sm:py-2 mb-3 sm:mb-4">
                <Gift className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-bold">عرض حصري للمسجلين المبكرين</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink mb-2 sm:mb-4 font-cairo flex items-center justify-center gap-3">
                احصل على العضوية المميزة!
                <Gift className="w-8 h-8 text-primary-500" />
              </h2>
              <p className="text-sm sm:text-xl text-sketch-pencil max-w-2xl mx-auto">
                سجل الآن قبل إطلاق المنصة واحصل على مزايا حصرية لن تتكرر
              </p>
            </motion.div>

            <div className="sketch-card p-3 sm:p-6 lg:p-8 bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 border-primary-200 dark:border-primary-700">
              <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                {earlyBirdBenefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3 sm:gap-4 bg-white dark:bg-dark-800 sketch-border-sm p-3 sm:p-4"
                  >
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary-100 dark:bg-primary-900/30 sketch-border-sm border-primary-300 dark:border-primary-700 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600 dark:text-primary-400" />
                    </div>
                    <span className="font-medium text-sketch-ink text-xs sm:text-base">
                      {benefit}
                    </span>
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 sm:mt-8 text-center">
                <Link to="/register" className="inline-block w-full sm:w-auto">
                  <motion.button
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="sketch-button text-sm sm:text-lg py-3 sm:py-4 px-5 sm:px-8 w-full sm:w-auto justify-center"
                  >
                    <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">
                      احصل على العضوية المميزة الآن
                    </span>
                    <span className="sm:hidden">احصل على العضوية</span>
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </motion.button>
                </Link>
                <p className="text-sketch-pencil text-xs sm:text-sm mt-3 sm:mt-4">
                  العرض متاح فقط للمسجلين قبل إطلاق المنصة
                </p>
              </div>
            </div>
          </div>
        </section>

        <section data-section="howto" className="py-8 sm:py-14 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-6 sm:mb-8"
            >
              <span className="inline-block sketch-badge-gold text-xs sm:text-sm mb-3 px-3 sm:px-4 py-1.5 sm:py-2">
                كيف تبدأ
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-sketch-ink dark:text-white font-cairo flex items-center justify-center gap-3 flex-wrap">
                رحلتك نحو الإتقان في 3 خطوات بسيطة
                <Target className="w-7 h-7 text-primary-500" />
              </h3>
              <p className="text-sketch-pencil dark:text-gray-400 mt-2 text-sm sm:text-base">
                ابدأ رحلتك التعليمية اليوم. لا داعي لانتظار إطلاق المنصة!
              </p>
            </motion.div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {howToStart.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="card-notebook p-5 sm:p-7 pr-14 relative"
                >
                  <div className={`absolute top-3 left-3 w-8 h-8 sm:w-10 sm:h-10 ${step.numBg} sketch-border-sm flex items-center justify-center text-white font-bold text-sm sm:text-lg`}>
                    {step.num}
                  </div>
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 ${step.bgColor} sketch-border-sm flex items-center justify-center mb-4 mt-2`}>
                    <step.icon className={`w-6 h-6 sm:w-7 sm:h-7 ${step.color}`} />
                  </div>
                  <h4 className="font-bold text-base sm:text-lg text-sketch-ink dark:text-white mb-2">
                    {step.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 mb-3 leading-relaxed">
                    {step.desc}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-primary-600 dark:text-primary-400">
                    <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span>{step.time}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section data-section="stats" className="py-8 sm:py-16 px-3 sm:px-4 relative z-10">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8"
            >
              <h3 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white font-cairo">
                لماذا تثق بنا؟ 🛡️
              </h3>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              {trustSignals.map((signal, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20, rotate: -2 }}
                    whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.15, type: "spring" }}
                    whileHover={{ y: -5, rotate: 1 }}
                    className="sketch-card bg-primary-50 dark:bg-primary-900/20 border-primary-400 border-2 p-5 sm:p-6 text-center shadow-[4px_4px_0px_rgba(0,0,0,0.15)]"
                  >
                    <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-[3px_3px_0px_rgba(0,0,0,0.2)]">
                      <signal.icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                    </div>
                    <h4 className="font-bold text-base sm:text-lg text-primary-700 dark:text-primary-400 mb-2">
                      {signal.title}
                    </h4>
                    <p className="text-sm text-primary-600 dark:text-primary-300">
                      {signal.desc}
                    </p>
                  </motion.div>
                ))}
            </div>
          </div>
        </section>

        {/* About Us Section */}
        {/* <section className="py-10 sm:py-14 px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-8 sm:mb-12"
            >
              <span className="inline-block sketch-badge-gold text-xs sm:text-sm mb-3 sm:mb-4 px-3 sm:px-4 py-1.5 sm:py-2">
                من نحن
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 sm:mb-4 font-cairo">
                كسر حواجز اللغة، وبناء جسور المستقبل
              </h2>
              <p className="text-sm sm:text-lg text-sketch-pencil dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
                في "عربي مع إنجليزي"، نحن لا نُعلّم لغة فحسب، بل نفتح أبواباً
                لفرص لا حدود لها. انطلقنا من إيمان عميق بأن اللغة الإنجليزية هي
                مفتاح للنمو الشخصي والمهني.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="sketch-card p-4 sm:p-6 bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-dark-800 dark:to-dark-700 border-primary-400"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-primary-100 dark:bg-primary-900 sketch-border-sm border-primary-400 flex items-center justify-center mb-3 sm:mb-4">
                  <Heart className="w-6 h-6 sm:w-7 sm:h-7 text-primary-600" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-2 sm:mb-3">
                  رسالتنا
                </h3>
                <p className="text-sm sm:text-base text-sketch-pencil dark:text-gray-300 leading-relaxed">
                  قبل إطلاق منصتنا الرقمية المتكاملة، نركز اليوم على تقديم جوهر
                  خدمتنا:
                  <span className="font-bold text-primary-600">
                    {" "}
                    تعليم حقيقي وتفاعلي
                  </span>{" "}
                  من خلال مدربين محترفين ودروس مصممة خصيصاً لتلبية احتياجاتك.
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="sketch-card p-4 sm:p-6 bg-gradient-to-br from-gold-50 to-secondary-50 dark:from-dark-800 dark:to-dark-700 border-gold-400"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gold-100 dark:bg-gold-900 sketch-border-sm border-gold-400 flex items-center justify-center mb-3 sm:mb-4">
                  <Target className="w-6 h-6 sm:w-7 sm:h-7 text-gold-600" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-2 sm:mb-3">
                  رؤيتنا
                </h3>
                <p className="text-sm sm:text-base text-sketch-pencil dark:text-gray-300 leading-relaxed">
                  نسعى لنكون الأكاديمية الرائدة في تعليم اللغة الإنجليزية
                  للناطقين بالعربية، من خلال تقديم تجربة تعليمية شخصية ومركزة.
                  <span className="font-bold text-gold-600">
                    {" "}
                    يمكنك البدء في رحلتك التعليمية معنا اليوم!
                  </span>
                </p>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="sketch-card p-4 sm:p-8 bg-gradient-to-r from-accent-50 to-primary-50 dark:from-dark-800 dark:to-dark-700 border-accent-400 text-center mb-8 sm:mb-12"
            >
              <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-accent-500 mx-auto mb-3 sm:mb-4" />
              <blockquote className="text-base sm:text-xl lg:text-2xl font-bold text-sketch-ink dark:text-white mb-3 sm:mb-4 leading-relaxed">
                "هدفنا ليس فقط أن تتحدث الإنجليزية، بل أن تفكر وتبدع بها. ابدأ
                الآن مع مدربينا، وكن من الأوائل الذين سيختبرون منصتنا المتكاملة
                عند إطلاقها."
              </blockquote>
              <p className="text-sketch-pencil dark:text-gray-400 text-sm sm:text-base">
                — فريق عربي مع إنجليزي
              </p>
            </motion.div>
          </div>
        </section> */}

        {/* Team Section */}
        {/* <section className="py-10 sm:py-14 px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-6 sm:mb-8"
            >
              <span className="inline-block sketch-badge text-xs sm:text-sm mb-3 px-3 sm:px-4 py-1.5 sm:py-2">
                فريقنا
              </span>
              <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-sketch-ink dark:text-white font-cairo">
                نخبة من المدربين المحترفين في خدمتك 👨‍🏫
              </h3>
            </motion.div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {teamMembers.map((member, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="card-clipped p-5 sm:p-7 text-center"
                >
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-primary-100 dark:bg-primary-900 sketch-border-sm border-primary-400 flex items-center justify-center mx-auto mb-4">
                    <member.icon className="w-7 h-7 sm:w-8 sm:h-8 text-primary-600" />
                  </div>
                  <h4 className="font-bold text-base sm:text-lg text-sketch-ink dark:text-white mb-2">
                    {member.role}
                  </h4>
                  <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">
                    {member.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section> */}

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
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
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
              <Link to="/register" className="inline-block w-full sm:w-auto">
                <motion.button
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="sketch-button-success text-sm sm:text-lg py-3 sm:py-4 px-6 sm:px-10 w-full sm:w-auto justify-center"
                >
                  <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
                  احجز مقعدك الآن
                  <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.button>
              </Link>

              <p className="text-gray-400 text-xs sm:text-sm mt-4 sm:mt-6">
                لا يتطلب بطاقة ائتمان — سجل الآن!
              </p>
            </motion.div>
          </div>
        </section>


        <footer className="relative z-10 bg-gradient-to-b from-sketch-ink to-dark-950 text-white py-6 sm:py-12 px-3 sm:px-4">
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

    </div>
  );
};

export default Welcome;
