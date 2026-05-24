import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BookOpen,
  Users,
  Target,
  Award,
  Star,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Sparkles,
  Heart,
  Rocket,
  ArrowLeft,
  GraduationCap,
  Lightbulb,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { setPageSEO, cleanupSEO, getBaseUrl } from "../utils/seo";
import PublicNavbar from "../components/layout/PublicNavbar";
import PublicFooter from "../components/layout/PublicFooter";
import Breadcrumbs from "../components/ui/Breadcrumbs";

const About: React.FC = () => {
  const { theme } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    const baseUrl = getBaseUrl();
    const aboutJsonLd: Record<string, any>[] = [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "من نحن | عربي مع إنجليزي",
        description:
          "تعرف على منصة عربي مع إنجليزي - منصة تعليمية متخصصة في تعليم اللغة الإنجليزية للناطقين بالعربية",
        url: `${baseUrl}/about`,
        mainEntity: {
          "@type": "EducationalOrganization",
          name: "عربي مع إنجليزي",
          url: baseUrl,
          description:
            "منصة تعليمية متخصصة في تعليم اللغة الإنجليزية للناطقين بالعربية",
          foundingDate: "2024",
          address: {
            "@type": "PostalAddress",
            addressLocality: "عمان",
            addressCountry: "JO",
          },
          numberOfEmployees: {
            "@type": "QuantitativeValue",
            value: 50,
          },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: "4.9",
            reviewCount: "6100",
            bestRating: "5",
          },
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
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
            name: "من نحن",
            item: `${baseUrl}/about`,
          },
        ],
      },
    ];
    setPageSEO({
      title:
        "من نحن - تعرف على منصة عربي مع إنجليزي التعليمية | عربي مع إنجليزي",
      description:
        "تعرف على منصة عربي مع إنجليزي - منصة تعليمية متخصصة في تعليم اللغة الإنجليزية للناطقين بالعربية",
      canonical: `${baseUrl}/about`,
      keywords: [
        "من نحن",
        "عربي مع إنجليزي",
        "تعليم الإنجليزية",
        "منصة تعليمية",
      ],
      jsonLd: aboutJsonLd,
    });
    return () => cleanupSEO();
  }, []);

  const teamMembers = [
    {
      role: "مدربون معتمدون",
      desc: "شهادات عالمية CELTA, DELTA, TEFL وخبرة 5+ سنوات",
      icon: Award,
    },
    {
      role: "تخصصات متنوعة",
      desc: "العمل، الدراسة، IELTS, TOEFL",
      icon: Target,
    },
    {
      role: "نتائج مثبتة",
      desc: "+2,100 طالب حققوا أهدافهم اللغوية مع مدربينا",
      icon: Star,
    },
  ];

  const leadershipQuotes = [
    {
      name: "عبدالرحمن سرحان",
      role: "الرئيس التنفيذي والمطور",
      text: "هدفنا ليس فقط تعلم اللغة الإنجليزية، بل تطوير طريقة التفكير والتعبير بها، من خلال تجربة تعليمية مبنية على الفهم والتطبيق.",
      icon: Rocket,
      color: "text-primary-500",
      bgColor: "bg-primary-100 dark:bg-primary-900/30",
    },
    {
      name: "راما عبدربه",
      role: "المعلمة الأولى ومديرة التسويق والعلاقات العامة",
      text: "كل طالب فريد، ولذلك نصمم رحلة تعليمية مخصصة لكل شخص. نجاحك هو نجاحنا، ونحن ملتزمون بمرافقتك في كل خطوة.",
      icon: Users,
      color: "text-primary-500",
      bgColor: "bg-primary-100 dark:bg-primary-900/30",
    },
    {
      name: "د.جينا",
      role: "شريك معتمد لدى Cambridge Leaders ومستشارة تعليمية",
      text: "نؤمن بأن التعليم الجيد يستحق أن يصل للجميع. رسالتنا هي جعل تعلم الإنجليزية متاحاً وممتعاً للناطقين بالعربية.",
      icon: GraduationCap,
      color: "text-primary-500",
      bgColor: "bg-primary-100 dark:bg-primary-900/30",
    },
  ];

  const faqs = [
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
      q: "هل أحصل على استشارة عند التسجيل؟",
      a: "نعم! عند التسجيل بأحد دوراتنا، ستحصل على جلسة استشارية مخصصة لتحديد مستواك ومناقشة أهدافك، وتصميم خطة تعلم شخصية لك.",
    },
    {
      q: "هل أحصل على شهادة؟",
      a: 'نعم، بعد إكمال كل مستوى بنجاح، ستحصل على شهادة معتمدة من أكاديمية "عربي مع إنجليزي".',
    },
  ];

  const steps = [
    {
      num: 1,
      title: "تواصل معنا وحدد أهدافك",
      desc: "املأ نموذج الاهتمام على موقعنا أو تواصل معنا مباشرة. أخبرنا عن مستواك الحالي، وما الذي تطمح لتحقيقه.",
      time: "5 دقائق",
      icon: MessageCircle,
    },
    {
      num: 2,
      title: "سجّل بأحد دوراتنا واحصل على استشارة",
      desc: "عند التسجيل، سيقوم أحد خبرائنا بالتواصل معك لجدولة جلسة مخصصة لتحديد مستواك. خلال هذه الجلسة، سنقوم بتقييم دقيق لمستواك ونصمم لك خطة تعلم شخصية.",
      time: "30 دقيقة",
      icon: Users,
    },
    {
      num: 3,
      title: "ابدأ دروسك التفاعلية المباشرة",
      desc: "ابدأ فوراً في حضور جلساتك المباشرة مع مدربك المخصص. استمتع بمرونة كاملة في تحديد المواعيد وابدأ في تحقيق تقدم ملموس.",
      time: "حسب جدولك",
      icon: Rocket,
    },
  ];

  return (
    <div className={theme === "dark" ? "dark" : ""}>
      <div className="min-h-screen doodle-bg relative" dir="rtl">
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-30"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="sketch-dots"
              x="0"
              y="0"
              width="20"
              height="20"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sketch-dots)" />
        </svg>

        <PublicNavbar pageContext="about" />

        <main
          id="main-content"
          className="relative z-10 container-responsive pt-24 sm:pt-32 pb-8"
        >
          <Breadcrumbs
            items={[{ label: "الرئيسية", href: "/" }, { label: "من نحن" }]}
          />
          {/* Hero Section - Creative Design */}
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="relative mb-12 sm:mb-16 lg:mb-20"
          >
            {/* Decorative Elements - Hidden on Mobile */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
              className="hidden sm:block absolute -top-4 right-10 w-16 lg:w-20 h-16 lg:h-20 bg-primary-100 dark:bg-primary-900/30 rounded-full opacity-60"
            />
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 }}
              className="hidden md:block absolute top-20 left-5 w-10 lg:w-12 h-10 lg:h-12 bg-gold-200 dark:bg-gold-900/30 sketch-border-sm border-gold-400 transform rotate-12"
            />
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 0.5 }}
              transition={{ delay: 0.7 }}
              className="hidden lg:block absolute bottom-10 right-20 text-4xl lg:text-6xl"
            >
              <Sparkles className="w-10 h-10 lg:w-14 lg:h-14 text-gold-400" />
            </motion.div>

            {/* Main Hero Content */}
            <div className="card-taped p-responsive text-center relative overflow-visible">
              {/* Floating Badge */}
              <motion.div
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="absolute -top-5 sm:-top-6 right-1/2 transform translate-x-1/2"
              >
                <span className="inline-flex items-center gap-2 bg-primary-500 text-white px-4 sm:px-6 py-1.5 sm:py-2 sketch-border text-sm sm:text-lg font-bold shadow-sketch">
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                  من نحن
                </span>
              </motion.div>

              {/* Animated Icons Row */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex justify-center gap-2 sm:gap-4 mb-6 sm:mb-8 mt-4"
              >
                {[
                  { icon: Target, color: "text-primary-500" },
                  { icon: BookOpen, color: "text-primary-500" },
                  { icon: Star, color: "text-primary-500" },
                  { icon: Rocket, color: "text-primary-500" },
                  { icon: Lightbulb, color: "text-primary-500" },
                ].map((item, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.1, type: "spring" }}
                    className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 flex items-center justify-center bg-white dark:bg-gray-800 sketch-border-sm"
                  >
                    <item.icon
                      className={`w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 ${item.color}`}
                    />
                  </motion.span>
                ))}
              </motion.div>

              {/* Main Title with Animation */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-responsive-3xl sm:text-responsive-4xl lg:text-responsive-5xl font-bold text-sketch-ink dark:text-white mb-4 sm:mb-6 font-cairo leading-tight"
              >
                <span className="block">نكسر حواجز اللغة</span>
                <span className="block text-primary-500 mt-1 sm:mt-2">
                  ونبني جسور المستقبل
                </span>
              </motion.h1>

              {/* Animated Underline */}
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="w-20 sm:w-32 h-1 bg-gradient-to-r from-primary-400 via-gold-400 to-accent-400 mx-auto mb-6 sm:mb-8 rounded-full"
              />

              {/* Description with Highlights */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-responsive-base sm:text-responsive-lg text-sketch-pencil dark:text-gray-300 max-w-3xl mx-auto leading-relaxed mb-6 sm:mb-8 px-2"
              >
                في{" "}
                <span className="font-bold text-primary-600 sketch-highlight">
                  "عربي مع إنجليزي"
                </span>
                ، نحن لا نُعلّم لغة فحسب، بل{" "}
                <span className="font-bold text-gold-600">
                  نفتح أبواباً لفرص لا حدود لها
                </span>
                . انطلقنا من إيمان عميق بأن اللغة الإنجليزية هي{" "}
                <span className="font-bold text-accent-600">
                  مفتاح للنمو الشخصي والمهني
                </span>
                .
              </motion.p>

              {/* Stats Row - Responsive Grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto"
              >
                {[
                  {
                    num: "+2,500",
                    label: "طالب حققوا نجاحا مع مدربين",
                    icon: GraduationCap,
                    color: "text-primary-500",
                    bgColor: "bg-primary-100 dark:bg-primary-900/30",
                  },
                  {
                    num: "+50",
                    label: "مدرب محترف",
                    icon: Users,
                    color: "text-primary-500",
                    bgColor: "bg-primary-100 dark:bg-primary-900/30",
                  },
                  {
                    num: "98%",
                    label: "رضا الطلاب",
                    icon: Star,
                    color: "text-primary-500",
                    bgColor: "bg-primary-100 dark:bg-primary-900/30",
                  },
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.9 + i * 0.1, type: "spring" }}
                    className="sketch-card-responsive p-2 sm:p-4 text-center"
                  >
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-1 ${stat.bgColor} sketch-border-sm flex items-center justify-center`}
                    >
                      <stat.icon
                        className={`w-5 h-5 sm:w-6 sm:h-6 ${stat.color}`}
                      />
                    </div>
                    <span className="text-lg sm:text-2xl lg:text-3xl font-bold text-primary-600 block">
                      {stat.num}
                    </span>
                    <span className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-2">
                      {stat.label}
                    </span>
                  </motion.div>
                ))}
              </motion.div>

              {/* CTA Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
                className="mt-6 sm:mt-8"
              >
                <Link
                  to="/register"
                  className="sketch-button btn-responsive text-sm sm:text-base lg:text-lg py-2.5 sm:py-3 px-5 sm:px-8 inline-flex items-center gap-2 sm:gap-3 touch-target"
                >
                  <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                  ابدأ رحلتك الآن
                  <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                </Link>
              </motion.div>
            </div>
          </motion.section>

          {/* Vision Cards */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid-responsive-2 mb-10 sm:mb-16"
          >
            <div className="card-polaroid p-responsive">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-primary-100 dark:bg-primary-900/50 sketch-border-sm border-primary-400 flex items-center justify-center mb-3 sm:mb-4">
                <Heart className="w-6 h-6 sm:w-7 sm:h-7 text-primary-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-2 sm:mb-3">
                رسالتنا
              </h3>
              <p className="text-responsive-sm text-sketch-pencil dark:text-gray-300 leading-relaxed">
                قبل إطلاق منصتنا الرقمية المتكاملة، نركز اليوم على تقديم جوهر
                خدمتنا:
                <span className="font-bold text-primary-600">
                  {" "}
                  تعليم حقيقي وتفاعلي
                </span>{" "}
                من خلال مدربين محترفين ودروس مصممة خصيصاً لتلبية احتياجاتك.
              </p>
            </div>
            <div className="card-stamp p-responsive sm:pl-16">
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gold-100 dark:bg-gold-900/50 sketch-border-sm border-gold-400 flex items-center justify-center mb-3 sm:mb-4">
                <Target className="w-6 h-6 sm:w-7 sm:h-7 text-gold-600" />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-sketch-ink dark:text-white mb-2 sm:mb-3">
                رؤيتنا
              </h3>
              <p className="text-responsive-sm text-sketch-pencil dark:text-gray-300 leading-relaxed">
                نسعى لنكون الأكاديمية الرائدة في تعليم اللغة الإنجليزية للناطقين
                بالعربية، من خلال تقديم تجربة تعليمية شخصية ومركزة.
                <span className="font-bold text-gold-600">
                  {" "}
                  يمكنك البدء في رحلتك التعليمية معنا اليوم!
                </span>
              </p>
            </div>
          </motion.section>

          {/* Quote */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card-folded p-responsive sm:pl-12 text-center mb-10 sm:mb-16"
          >
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-accent-100 dark:bg-accent-900/50 sketch-border-sm border-accent-400 flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-accent-500" />
            </div>
            <blockquote className="text-responsive-lg sm:text-responsive-xl font-bold text-sketch-ink dark:text-white mb-3 sm:mb-4 leading-relaxed px-2">
              "هدفنا ليس فقط أن تتحدث الإنجليزية، بل أن تفكر وتبدع بها. منصتنا
              المتكاملة منطلقة الآن، وأبوابها مفتوحة لك لتبدأ رحلتك مع
              مدربينا وتعيش تجربة تعليمية مختلفة."
            </blockquote>
            <p className="text-responsive-sm text-sketch-pencil dark:text-gray-400">
              — فريق عربي مع إنجليزي
            </p>
          </motion.section>

          {/* Team Section */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-10 sm:mb-16"
          >
            <div className="text-center mb-6 sm:mb-8">
              <span className="inline-block sketch-badge text-xs sm:text-sm mb-2 sm:mb-3">
                فريقنا
              </span>
              <h3 className="text-responsive-2xl sm:text-responsive-3xl font-bold text-sketch-ink dark:text-white px-2">
                نخبة من المدربين المحترفين في خدمتك
              </h3>
            </div>
            <div className="grid-responsive-3">
              {teamMembers.map((member, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="card-taped p-responsive text-center"
                >
                  <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 bg-primary-100 dark:bg-primary-900 sketch-border-sm border-primary-400 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <member.icon className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-primary-600" />
                  </div>
                  <h4 className="font-bold text-base sm:text-lg text-sketch-ink dark:text-white mb-2">
                    {member.role}
                  </h4>
                  <p className="text-responsive-xs sm:text-responsive-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">
                    {member.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* Leadership Quotes Section */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="mb-10 sm:mb-16"
          >
            <div className="text-center mb-6 sm:mb-8">
              <span className="inline-block sketch-badge-gold text-xs sm:text-sm mb-2 sm:mb-3">
                كلمة فريق القيادة
              </span>
              <h3 className="text-responsive-2xl sm:text-responsive-3xl font-bold text-sketch-ink dark:text-white px-2">
                رسائل ملهمة من قادة "عربي مع إنجليزي"
              </h3>
            </div>
            <div className="grid-responsive-3">
              {leadershipQuotes.map((leader, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 + i * 0.1 }}
                  className="card-clipped p-responsive text-center"
                >
                  <div
                    className={`w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 mx-auto mb-3 sm:mb-4 ${leader.bgColor} sketch-border-sm border-primary-400 flex items-center justify-center`}
                  >
                    <leader.icon
                      className={`w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 ${leader.color}`}
                    />
                  </div>
                  <p className="text-responsive-sm text-sketch-ink dark:text-gray-200 mb-4 sm:mb-5 leading-relaxed italic">
                    "{leader.text}"
                  </p>
                  <div className="pt-3 sm:pt-4 border-t border-primary-100 dark:border-primary-800">
                    <h4 className="font-bold text-base sm:text-lg text-sketch-ink dark:text-white">
                      {leader.name}
                    </h4>
                    <p className="text-xs sm:text-sm text-primary-500 font-medium">
                      {leader.role}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* How to Start */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-10 sm:mb-16"
          >
            <div className="text-center mb-6 sm:mb-8">
              <span className="inline-block sketch-badge-gold text-xs sm:text-sm mb-2 sm:mb-3">
                كيف تبدأ
              </span>
              <h3 className="text-responsive-2xl sm:text-responsive-3xl font-bold text-sketch-ink dark:text-white px-2">
                رحلتك نحو الإتقان في 3 خطوات بسيطة
              </h3>
              <p className="text-responsive-sm text-sketch-pencil dark:text-gray-400 mt-2 px-2">
                ابدأ رحلتك التعليمية اليوم. لا داعي لانتظار إطلاق المنصة!
              </p>
            </div>
            <div className="grid-responsive-3">
              {steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className="card-notebook p-responsive pr-10 sm:pr-14 relative"
                >
                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 bg-primary-500 sketch-border-sm flex items-center justify-center text-white font-bold text-xs sm:text-sm lg:text-lg">
                    {step.num}
                  </div>
                  <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gold-100 dark:bg-gold-900/50 sketch-border-sm border-gold-400 flex items-center justify-center mb-3 sm:mb-4 mr-auto">
                    <step.icon className="w-6 h-6 sm:w-7 sm:h-7 text-gold-600" />
                  </div>
                  <h4 className="font-bold text-base sm:text-lg text-sketch-ink dark:text-white mb-2 sm:mb-3">
                    {step.title}
                  </h4>
                  <p className="text-responsive-xs sm:text-responsive-sm text-sketch-pencil dark:text-gray-400 mb-3 sm:mb-4 leading-relaxed">
                    {step.desc}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-primary-600 dark:text-primary-400">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>{step.time}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* FAQ Section */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-10 sm:mb-16"
          >
            <div className="text-center mb-6 sm:mb-8">
              <span className="inline-block sketch-badge text-xs sm:text-sm mb-2 sm:mb-3">
                أسئلة شائعة
              </span>
              <h3 className="text-responsive-2xl sm:text-responsive-3xl font-bold text-sketch-ink dark:text-white px-2">
                إجابات على أسئلتك
              </h3>
            </div>
            <div className="max-w-3xl mx-auto space-y-3 sm:space-y-4">
              {faqs.map((faq, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.05 }}
                  className="sketch-card-responsive overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full p-3 sm:p-5 flex items-center justify-between text-right hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors touch-target"
                  >
                    <span className="font-bold text-responsive-sm sm:text-responsive-base text-sketch-ink dark:text-white">
                      {faq.q}
                    </span>
                    {openFaq === i ? (
                      <ChevronUp className="w-4 h-4 sm:w-5 sm:h-5 text-primary-500 flex-shrink-0 mr-2" />
                    ) : (
                      <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5 text-sketch-pencil flex-shrink-0 mr-2" />
                    )}
                  </button>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className="px-3 sm:px-5 pb-3 sm:pb-5"
                    >
                      <p className="text-responsive-sm text-sketch-pencil dark:text-gray-400 leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* CTA Section */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="sketch-frame p-responsive bg-gradient-to-r from-primary-500 to-primary-600 text-white text-center"
          >
            <h3 className="text-responsive-2xl sm:text-responsive-3xl font-bold mb-3 sm:mb-4">
              جاهز لبدء الخطوة الأولى؟
            </h3>
            <p className="text-primary-100 mb-4 sm:mb-6 text-responsive-sm">
              انضم لأكثر من 2,500 طالب حققوا أهدافهم مع مدربينا
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-white text-primary-600 font-bold py-2.5 sm:py-3 px-5 sm:px-8 sketch-border hover:shadow-sketch-lg transition-all touch-target text-sm sm:text-base"
            >
              سجل اهتمامك الآن
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>
          </motion.section>
        </main>
        <PublicFooter />
      </div>
    </div>
  );
};

export default About;
