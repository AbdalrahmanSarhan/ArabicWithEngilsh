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
  DollarSign,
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

  const courseGradientCSS: Record<string, string> = {
    conversation: 'linear-gradient(135deg, #3498db 0%, #2e86c1 100%)',
    foundation: 'linear-gradient(135deg, #27ae60 0%, #1e8449 100%)',
    ielts: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)',
    kids: 'linear-gradient(135deg, #f39c12 0%, #d68910 100%)',
    embassy: 'linear-gradient(135deg, #8e44ad 0%, #6c3483 100%)',
    exam: 'linear-gradient(135deg, #2980b9 0%, #1a5276 100%)',
    business: 'linear-gradient(135deg, #16a085 0%, #0e6655 100%)',
    assessment: 'linear-gradient(135deg, #e67e22 0%, #ca6f1e 100%)',
  };

  const courseAccentText: Record<string, string> = {
    conversation: 'text-blue-600 dark:text-blue-400',
    foundation: 'text-emerald-600 dark:text-emerald-400',
    ielts: 'text-red-600 dark:text-red-400',
    kids: 'text-amber-600 dark:text-amber-400',
    embassy: 'text-purple-600 dark:text-purple-400',
    exam: 'text-cyan-600 dark:text-cyan-400',
    business: 'text-teal-600 dark:text-teal-400',
    assessment: 'text-orange-600 dark:text-orange-400',
  };


  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [coursesRes, servicesRes] = await Promise.all([
          fetch("/api/courses/with-discounts"),
          fetch("/api/services")
        ]);
        
        if (coursesRes.ok) {
          const data = await coursesRes.json();
          setServices(data.filter((c: any) => c.isActive));
        }
        
        if (servicesRes.ok) {
          const data = await servicesRes.json();
          setDynamicServices(data.slice(0, 3));
        }
      } catch (error) {
        console.error("Error fetching services:", error);
      }
    };
    fetchAll();
  }, []);

  const features = [
    { icon: BookOpen, title: "دروس مركزة وفعّالة", color: "text-primary-600 dark:text-primary-400", bgColor: "bg-primary-50 dark:bg-primary-900/30" },
    { icon: MessageCircle, title: "محادثات حقيقية", color: "text-primary-600 dark:text-primary-400", bgColor: "bg-primary-50 dark:bg-primary-900/30" },
    { icon: Trophy, title: "شهادات معترف بها", color: "text-primary-600 dark:text-primary-400", bgColor: "bg-primary-50 dark:bg-primary-900/30" },
    { icon: Zap, title: "نتائج مضمونة", color: "text-primary-600 dark:text-primary-400", bgColor: "bg-primary-50 dark:bg-primary-900/30" },
  ];

  const learningGoals = [
    { title: "التطور الوظيفي", desc: "اجتاز المقابلات بثقة", icon: Briefcase, color: "text-primary-600 dark:text-primary-400", bgColor: "bg-primary-50 dark:bg-primary-900/30", link: "/services/career-development" },
    { title: "الدراسة في الخارج", desc: "حقق حلم القبول الجامعي", icon: GraduationCap, color: "text-primary-600 dark:text-primary-400", bgColor: "bg-primary-50 dark:bg-primary-900/30", link: "/services/study-abroad-goal" },
    { title: "التطوير الشخصي", desc: "طور مهاراتك وثقتك", icon: Star, color: "text-primary-600 dark:text-primary-400", bgColor: "bg-primary-50 dark:bg-primary-900/30", link: "/services/personal-development" },
    { title: "السفر والهجرة", desc: "تواصل بثقة حول العالم", icon: TrendingUp, color: "text-primary-600 dark:text-primary-400", bgColor: "bg-primary-50 dark:bg-primary-900/30", link: "/services/travel-immigration" },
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
      iconBg: "bg-primary-500",
      cardBg: "bg-primary-50 dark:bg-primary-900/20",
      borderColor: "border-primary-200 dark:border-primary-700",
      titleColor: "text-primary-700 dark:text-primary-400",
      descColor: "text-primary-600 dark:text-primary-300",
    },
    { 
      icon: Headphones, 
      title: "دعم فني على مدار الساعة",
      desc: "متاح 7 أيام في الأسبوع",
      iconBg: "bg-primary-500",
      cardBg: "bg-primary-50 dark:bg-primary-900/20",
      borderColor: "border-primary-200 dark:border-primary-700",
      titleColor: "text-primary-700 dark:text-primary-400",
      descColor: "text-primary-600 dark:text-primary-300",
    },
    { 
      icon: CheckCircle, 
      title: "خصوصيتك محمية 100%",
      desc: "بياناتك آمنة ومشفرة",
      iconBg: "bg-primary-500",
      cardBg: "bg-primary-50 dark:bg-primary-900/20",
      borderColor: "border-primary-200 dark:border-primary-700",
      titleColor: "text-primary-700 dark:text-primary-400",
      descColor: "text-primary-600 dark:text-primary-300",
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
      color: "text-primary-600 dark:text-primary-400",
      bgColor: "bg-primary-50 dark:bg-primary-900/30",
      numBg: "bg-primary-500",
    },
    {
      num: 2,
      title: "احصل على استشارة شخصية",
      desc: "سيقوم أحد خبرائنا بالتواصل معك لجدولة جلسة استشارية. خلال هذه الجلسة، سنقوم بتقييم دقيق لمستواك ونصمم لك خطة تعلم مخصصة.",
      time: "30 دقيقة",
      icon: Users,
      color: "text-primary-600 dark:text-primary-400",
      bgColor: "bg-primary-50 dark:bg-primary-900/30",
      numBg: "bg-primary-500",
    },
    {
      num: 3,
      title: "ابدأ دروسك التفاعلية المباشرة",
      desc: "ابدأ فوراً في حضور جلساتك المباشرة مع مدربك المخصص. استمتع بمرونة كاملة في تحديد المواعيد وابدأ في تحقيق تقدم ملموس.",
      time: "حسب جدولك",
      icon: Rocket,
      color: "text-primary-600 dark:text-primary-400",
      bgColor: "bg-primary-50 dark:bg-primary-900/30",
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

        <section className="pt-24 sm:pt-32 pb-16 sm:pb-20 px-4 relative z-10 overflow-hidden">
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
                  className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-sm px-5 py-2.5 mb-8"
                >
                  <Gift className="w-4 h-4" />
                  <span className="font-semibold">عضوية مميزة + خصومات تصل الى 40% + هدايا قيمة</span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-sketch-ink dark:text-white leading-[1.15] mb-5 sm:mb-7 font-cairo"
                >
                  <span className="sketch-highlight">تعلم الانجليزية</span>
                  <br />
                  <span className="bg-gradient-to-l from-primary-500 to-primary-700 bg-clip-text text-transparent">مع منصتنا التعليمية المتكاملة</span>
                </motion.h1>

                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.5, duration: 0.6 }}
                  className="w-20 sm:w-28 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 mb-5 sm:mb-7 rounded-full mr-0"
                />

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-base sm:text-xl text-sketch-pencil dark:text-gray-300 mb-8 sm:mb-10 leading-relaxed max-w-xl"
                >
                  نعلّمك كيف تتحدث الإنجليزية للعمل، السفر، والمواقف اليومية،
                  <span className="font-bold text-primary-500"> بدون ترجمة حرفية، وبدون خوف من الخطأ.</span>
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-wrap gap-3 sm:gap-4 mb-8 sm:mb-10"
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
                  <div className="sketch-card p-6 sm:p-8 lg:p-10 bg-white/80 dark:bg-dark-800/80 backdrop-blur-sm">
                    <div className="text-center mb-6 sm:mb-8">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.4, type: "spring" }}
                        className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/40 dark:to-primary-800/30 rounded-2xl flex items-center justify-center"
                      >
                        <GraduationCap className="w-8 h-8 sm:w-10 sm:h-10 text-primary-500" />
                      </motion.div>
                      <h3 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white">
                        هدفك من التعلم؟
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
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

        <section className="py-10 sm:py-14 px-4 relative z-10">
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

        <InteractivePreviews />

        {services.length > 0 && (
          <section className="py-10 sm:py-14 px-4 relative z-10">
            <div className="max-w-7xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-8 sm:mb-10"
              >
                <div className="inline-flex items-center gap-2 sketch-badge text-xs sm:text-base px-4 sm:px-6 py-2 mb-4">
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="font-bold">خدماتنا التعليمية</span>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink dark:text-white mb-3 font-cairo flex items-center justify-center gap-3 flex-wrap">
                  <span className="sketch-highlight">دورات متخصصة</span> لتعلم الإنجليزية
                  <BookOpen className="w-8 h-8 text-primary-500" />
                </h2>
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="w-20 sm:w-28 h-1 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-600 mx-auto mb-3 rounded-full"
                />
                <p className="text-base sm:text-lg text-sketch-pencil dark:text-gray-400 max-w-2xl mx-auto">
                  اختر الدورة المناسبة لك وابدأ رحلتك في تعلم اللغة الإنجليزية
                </p>
              </motion.div>

              <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                {services.map((service, index) => {
                  const IconComponent =
                    (service.icon && serviceIconMap[service.icon]) || courseIconMap[service.courseType] || MessageCircle;
                  const gradient = courseGradientCSS[service.courseType] || 'linear-gradient(135deg, #3498db 0%, #2e86c1 100%)';
                  const accentText = courseAccentText[service.courseType] || 'text-primary-600 dark:text-primary-400';

                  return (
                    <Link to={`/courses/${service.slug}`} key={service.id} className="block">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.08 }}
                        whileHover={{ y: -8, scale: 1.02 }}
                        className="sketch-card group cursor-pointer overflow-hidden flex flex-col h-full"
                      >
                        <div className="relative p-4 sm:p-5 lg:p-6 text-center overflow-hidden" style={{ background: gradient }}>
                          <svg className="absolute inset-0 w-full h-full opacity-[0.08]" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                              <pattern id={`hex-welcome-${service.id}`} width="28" height="48" patternUnits="userSpaceOnUse" patternTransform="scale(0.8)">
                                <path d="M14 0L28 8V24L14 32L0 24V8Z" fill="none" stroke="white" strokeWidth="1"/>
                                <path d="M14 16L28 24V40L14 48L0 40V24Z" fill="none" stroke="white" strokeWidth="1"/>
                              </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill={`url(#hex-welcome-${service.id})`}/>
                          </svg>
                          <motion.div
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            className="w-11 h-11 sm:w-14 sm:h-14 lg:w-16 lg:h-16 mx-auto bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center mb-2 sm:mb-3 relative z-10 shadow-lg border border-white/20"
                          >
                            <IconComponent className="w-5 h-5 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-white" />
                          </motion.div>
                          <div className="flex items-center justify-center gap-2 relative z-10">
                            <span className="inline-block bg-white/25 backdrop-blur-sm rounded-full px-2 sm:px-3 py-0.5 text-[9px] sm:text-[10px] text-white font-bold tracking-wide">
                              {service.sessionsPerPackage} جلسة
                            </span>
                            <span className="inline-block bg-white/25 backdrop-blur-sm rounded-full px-2 sm:px-3 py-0.5 text-[9px] sm:text-[10px] text-white font-bold tracking-wide">
                              {service.sessionDurationMinutes} د
                            </span>
                          </div>
                        </div>

                        <div className="p-3 sm:p-4 lg:p-5 flex flex-col flex-grow bg-white dark:bg-gray-800/50">
                          <h3 className={`font-bold text-sm sm:text-base lg:text-lg font-cairo mb-0.5 sm:mb-1 transition-colors leading-tight ${accentText}`}>
                            {service.nameAr}
                          </h3>
                          {service.nameEn && (
                            <p className="text-[10px] sm:text-xs text-sketch-pencil dark:text-gray-500 font-medium mb-1 sm:mb-2">
                              {service.nameEn}
                            </p>
                          )}
                          <p className="text-sketch-pencil dark:text-gray-400 text-[10px] sm:text-xs lg:text-sm mb-3 sm:mb-4 line-clamp-2 flex-grow hidden sm:block">
                            {service.descriptionAr}
                          </p>

                          <div className="flex items-center justify-between gap-1 mb-2 sm:mb-3 bg-gray-50 dark:bg-gray-700/30 rounded-lg px-2 py-1.5 sketch-border-sm border-gray-200 dark:border-gray-600">
                            <div className="flex items-center gap-1">
                              {service.hasDiscount && service.showOnWebsite && service.originalIndividualPrice && (
                                <span className="text-gray-400 line-through font-cairo text-[9px] sm:text-[10px]">
                                  {service.originalIndividualPrice}$
                                </span>
                              )}
                              <span className={`flex items-center gap-0.5 font-bold text-xs sm:text-sm ${accentText}`}>
                                <DollarSign className="w-3 h-3" />
                                {service.individualPrice}
                              </span>
                            </div>
                            {service.hasDiscount && service.showOnWebsite && (
                              <span className="bg-red-500 text-white text-[8px] sm:text-[9px] font-bold px-1.5 py-0.5 rounded-md">خصم</span>
                            )}
                          </div>

                          <motion.div
                            whileHover={{ scale: 1.03 }}
                            className="sketch-button text-[10px] sm:text-xs lg:text-sm py-2 sm:py-2.5 px-3 sm:px-4 w-full justify-center inline-flex items-center gap-1.5 sm:gap-2 mt-auto"
                          >
                            <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
                            <span>عرض التفاصيل</span>
                          </motion.div>
                        </div>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Dynamic Services Section */}
        {dynamicServices.length > 0 && (
          <section className="py-10 sm:py-14 px-4 relative z-10 bg-gradient-to-b from-transparent via-primary-50/30 to-transparent dark:via-primary-900/10">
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

        {/* 
      <section className="py-10 sm:py-14 px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="sketch-card bg-primary-500 border-sketch-ink p-5 sm:p-8 lg:p-10 text-white">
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

        <FreeEbooks />

        <section className="py-10 sm:py-14 px-4 relative z-10">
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

            <div className="sketch-card p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 border-primary-200 dark:border-primary-700">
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

        {/* How to Start Section */}
        <section className="py-10 sm:py-14 px-4 relative z-10">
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

        <section className="py-12 sm:py-16 px-4 relative z-10">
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
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.15, type: "spring" }}
                    whileHover={{ y: -5 }}
                    className={`sketch-card ${signal.cardBg} ${signal.borderColor} border-2 p-5 sm:p-6 text-center`}
                  >
                    <div className={`w-14 h-14 sm:w-16 sm:h-16 ${signal.iconBg} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                      <signal.icon className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                    </div>
                    <h4 className={`font-bold text-base sm:text-lg ${signal.titleColor} mb-2`}>
                      {signal.title}
                    </h4>
                    <p className={`text-sm ${signal.descColor}`}>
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

        {/* FAQ Section */}
        <section className="py-10 sm:py-14 px-4 relative z-10">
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

        {/* Final CTA Section */}
        <section className="py-10 sm:py-14 px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="sketch-frame bg-sketch-ink p-5 sm:p-8 lg:p-10 text-center text-white"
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

        <footer className="relative z-10 bg-gradient-to-b from-sketch-ink to-dark-950 text-white py-8 sm:py-12 px-4">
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
              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-gray-400 text-sm">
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
              </div>
              <p className="text-gray-500 text-xs">
                © 2026 عربي مع إنجليزي — جميع الحقوق محفوظة
              </p>
            </div>
          </div>
        </footer>
      </div>

    </div>
  );
};

export default Welcome;
