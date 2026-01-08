import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, Award, Star, Users, 
  GraduationCap, CheckCircle, Sparkles, Clock, Shield, 
  Headphones, Gift, Pencil, Heart, Moon, Sun, Target, 
  Rocket, Play, ArrowLeft, ChevronDown, Phone, Mail, 
  MapPin, Mic, Video
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Welcome: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll();
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const launchDate = new Date('2026-02-15T00:00:00');
    
    const timer = setInterval(() => {
      const now = new Date();
      const difference = launchDate.getTime() - now.getTime();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyCta(window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    { 
      icon: BookOpen, 
      title: 'دروس تفاعلية', 
      desc: '15 دقيقة يومياً تكفي للتقدم',
      color: 'primary',
      emoji: '📚'
    },
    { 
      icon: Mic, 
      title: 'محادثات حية', 
      desc: 'مع متحدثين أصليين',
      color: 'gold',
      emoji: '🎤'
    },
    { 
      icon: Video, 
      title: 'جلسات مباشرة', 
      desc: 'تدريب شخصي 1:1',
      color: 'accent',
      emoji: '📹'
    },
    { 
      icon: Award, 
      title: 'شهادات معتمدة', 
      desc: 'لسيرتك الذاتية',
      color: 'success',
      emoji: '🏆'
    }
  ];

  const stats = [
    { number: '+6,100', label: 'طالب ناجح', icon: Users, color: 'primary' },
    { number: '98%', label: 'نسبة الرضا', icon: Heart, color: 'accent' },
    { number: '+50', label: 'مدرب معتمد', icon: GraduationCap, color: 'gold' },
    { number: '24/7', label: 'دعم متواصل', icon: Headphones, color: 'success' }
  ];

  const earlyBirdBenefits = [
    { text: 'عضوية مميزة مجانية لمدة سنة', icon: '🎁' },
    { text: 'خصومات حصرية تصل إلى 50%', icon: '💰' },
    { text: 'أولوية الحجز مع أفضل المدربين', icon: '⭐' },
    { text: 'جلسة تعارف مجانية', icon: '🤝' },
    { text: 'شارة "رائد" المميزة', icon: '🏅' },
    { text: 'دعم فني أولوي', icon: '🎯' }
  ];

  const testimonials = [
    { name: 'سارة أحمد', country: 'الأردن', text: 'بعد 3 أشهر فقط، حصلت على وظيفة أحلامي في شركة دولية! المدربون رائعون والمنهج مدروس بعناية.', rating: 5, avatar: '👩‍💼', role: 'مديرة تسويق' },
    { name: 'محمد خالد', country: 'السعودية', text: 'اجتزت IELTS بدرجة 7.5 من أول محاولة! أنصح الجميع بهذه المنصة المميزة.', rating: 5, avatar: '👨‍🎓', role: 'طالب ماجستير' },
    { name: 'نور محمود', country: 'الإمارات', text: 'أصبحت أتحدث بثقة في اجتماعات العمل الدولية. شكراً لفريق عربي مع إنجليزي!', rating: 5, avatar: '👩‍💻', role: 'مهندسة برمجيات' },
    { name: 'أحمد يوسف', country: 'مصر', text: 'المنصة غيرت حياتي! حصلت على منحة دراسية في بريطانيا بفضل تحسن مستواي.', rating: 5, avatar: '👨‍🔬', role: 'باحث علمي' }
  ];

  const trustSignals = [
    { icon: Shield, text: 'بدون التزام' },
    { icon: Gift, text: 'ضمان 14 يوم' },
    { icon: Headphones, text: 'دعم 24/7' },
    { icon: CheckCircle, text: 'خصوصية 100%' }
  ];

  const howItWorks = [
    { 
      num: 1, 
      title: 'سجل اهتمامك', 
      desc: 'املأ النموذج وحدد أهدافك',
      icon: Pencil,
      color: 'primary'
    },
    { 
      num: 2, 
      title: 'استشارة مجانية', 
      desc: 'جلسة تقييم مع خبير لغوي',
      icon: MessageCircle,
      color: 'gold'
    },
    { 
      num: 3, 
      title: 'ابدأ رحلتك', 
      desc: 'دروس تفاعلية مع مدربك',
      icon: Rocket,
      color: 'success'
    }
  ];

  const teamHighlights = [
    { icon: Award, title: 'شهادات عالمية', desc: 'CELTA, DELTA, TEFL', color: 'gold' },
    { icon: Target, title: 'تخصصات متنوعة', desc: 'IELTS, Business English', color: 'primary' },
    { icon: Star, title: 'خبرة +5 سنوات', desc: 'لكل مدرب', color: 'accent' }
  ];

  const faqs = [
    {
      q: 'هل المنصة الرقمية متاحة الآن؟',
      a: 'نحن في مرحلة ما قبل الإطلاق. نقدم جميع خدماتنا بشكل مباشر وتفاعلي عبر الإنترنت. المشتركون الأوائل سيحصلون على مميزات حصرية عند إطلاق المنصة.'
    },
    {
      q: 'كيف تتم الدروس؟',
      a: 'تتم الدروس مباشرة عبر Zoom أو Google Meet مع مواد تعليمية تفاعلية مصممة خصيصاً لك.'
    },
    {
      q: 'ما الذي يميزكم؟',
      a: 'نوفر لك مدرباً وخبيراً لغوياً يرافقك خطوة بخطوة. هذا التركيز البشري هو ما يضمن نتائج حقيقية وسريعة.'
    },
    {
      q: 'هل يمكنني التجربة مجاناً؟',
      a: 'نعم! نقدم جلسة استشارية مجانية لتقييم مستواك وتصميم خطة مخصصة لك.'
    },
    {
      q: 'هل أحصل على شهادة؟',
      a: 'نعم، ستحصل على شهادة معتمدة بعد إكمال كل مستوى بنجاح.'
    }
  ];

  const courses = [
    { name: 'محادثة', price: '203', popular: true, icon: '💬' },
    { name: 'IELTS', price: '245', icon: '📝' },
    { name: 'Business', price: '245', icon: '💼' },
    { name: 'أطفال', price: '203', icon: '👶' }
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal overflow-x-hidden" dir="rtl">
        {/* Scroll Progress Indicator */}
        <motion.div 
          className="scroll-indicator"
          style={{ scaleX: scrollYProgress }}
        />

        {/* Floating Doodles */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <div className="doodle-float-1 top-20 right-10 hidden lg:block" />
          <div className="doodle-float-2 top-40 left-20 hidden lg:block" />
          <div className="doodle-float-3 bottom-40 right-1/4 hidden lg:block" />
        </div>

        {/* Background Pattern */}
        <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-20 z-0" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="sketch-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.4"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sketch-grid)"/>
        </svg>

        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 glass-effect">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <motion.div 
                whileHover={{ rotate: [0, -5, 5, 0] }}
                className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-500 sketch-border flex items-center justify-center shadow-sketch"
              >
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </motion.div>
              <span className="font-bold text-base sm:text-xl text-sketch-ink dark:text-white font-cairo hidden xs:inline">عربي مع إنجليزي</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={toggleTheme}
                className="w-9 h-9 sm:w-10 sm:h-10 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-gold-500" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-sketch-ink" />}
              </motion.button>
              <Link 
                to="/login" 
                className="px-3 sm:px-5 py-2 sm:py-2.5 text-sketch-ink dark:text-white hover:text-primary-500 font-medium transition-colors hidden sm:block text-sm sm:text-base"
              >
                تسجيل الدخول
              </Link>
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="sketch-button text-xs sm:text-sm py-2 px-3 sm:py-2.5 sm:px-4 animate-pulse-glow"
                >
                  <Pencil className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span className="hidden xs:inline">سجل مجاناً</span>
                  <span className="xs:hidden">سجل</span>
                </motion.button>
              </Link>
            </div>
          </div>
          <div className="sketch-line w-full" />
        </header>

        {/* Hero Section */}
        <section ref={heroRef} className="pt-24 sm:pt-32 pb-12 sm:pb-20 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="text-right order-2 lg:order-1"
              >
                {/* Animated Badge */}
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-100 to-gold-50 dark:from-gold-900/30 dark:to-gold-800/20 border-2 border-gold-400 rounded-full px-4 py-2 mb-6 glow-gold"
                >
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }}>
                    <Sparkles className="w-5 h-5 text-gold-600" />
                  </motion.div>
                  <span className="font-bold text-gold-700 dark:text-gold-400 text-sm">خصم 50% للمسجلين المبكرين</span>
                </motion.div>
                
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-sketch-ink dark:text-white leading-tight mb-6 font-cairo">
                  <span className="sketch-highlight">تعلم الإنجليزية</span>
                  <motion.span 
                    className="block text-primary-500 mt-2"
                    animate={{ scale: [1, 1.02, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    بثقة واحترافية
                  </motion.span>
                </h1>
                
                <p className="text-lg sm:text-xl text-sketch-pencil dark:text-gray-300 mb-8 leading-relaxed max-w-xl">
                  مدربون معتمدون دولياً، منهج علمي مدروس، ونتائج ملموسة خلال 30 يوماً — 
                  <span className="font-bold text-primary-600 sketch-underline"> أو استرد أموالك كاملة</span>
                </p>

                <div className="flex flex-wrap gap-4 mb-8">
                  <Link to="/register">
                    <motion.button
                      whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(52, 152, 219, 0.5)" }}
                      whileTap={{ scale: 0.95 }}
                      className="bg-primary-500 text-white font-bold py-4 px-8 sketch-border hover:bg-primary-600 transition-all flex items-center gap-3 text-lg group"
                    >
                      <Sparkles className="w-5 h-5 group-hover:animate-wiggle" />
                      ابدأ رحلتك الآن
                      <motion.div animate={{ x: [0, -5, 0] }} transition={{ duration: 1, repeat: Infinity }}>
                        <ArrowLeft className="w-5 h-5" />
                      </motion.div>
                    </motion.button>
                  </Link>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    className="bg-white dark:bg-dark-800 text-sketch-ink dark:text-white font-bold py-4 px-6 sketch-border flex items-center gap-2 group"
                  >
                    <motion.div 
                      className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center"
                      whileHover={{ scale: 1.2 }}
                    >
                      <Play className="w-5 h-5 text-primary-500 mr-[-2px]" />
                    </motion.div>
                    شاهد الفيديو
                  </motion.button>
                </div>

                {/* Social Proof */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="flex items-center gap-6"
                >
                  <div className="flex -space-x-3 space-x-reverse">
                    {['👨‍🎓', '👩‍💼', '👨‍💻', '👩‍🎓', '👨‍🔬'].map((avatar, i) => (
                      <motion.div 
                        key={i} 
                        className="w-10 h-10 bg-gray-100 dark:bg-dark-700 sketch-border-sm flex items-center justify-center text-lg"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.5 + i * 0.1 }}
                      >
                        {avatar}
                      </motion.div>
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-gold-500">
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.8 + i * 0.1 }}
                        >
                          <Star className="w-4 h-4 fill-current" />
                        </motion.div>
                      ))}
                    </div>
                    <p className="text-sm text-sketch-pencil dark:text-gray-400">+6,100 طالب راضٍ</p>
                  </div>
                </motion.div>
              </motion.div>

              {/* Hero Card */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="order-1 lg:order-2"
                style={{ y: parallaxY }}
              >
                <div className="relative">
                  <motion.div 
                    className="absolute -inset-4 bg-gradient-to-r from-primary-200 to-gold-200 rounded-3xl blur-2xl"
                    animate={{ opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                  <div className="relative sketch-card card-stack p-6 sm:p-8 bg-gradient-to-br from-white to-primary-50 dark:from-dark-800 dark:to-dark-700">
                    {/* Ribbon */}
                    <div className="ribbon">
                      <span>عرض خاص</span>
                    </div>

                    <div className="text-center mb-6">
                      <motion.div 
                        className="w-16 h-16 mx-auto mb-4 bg-primary-100 sketch-border-sm border-primary-400 flex items-center justify-center"
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 4, repeat: Infinity }}
                      >
                        <Clock className="w-8 h-8 text-primary-600" />
                      </motion.div>
                      <h3 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">الإطلاق الرسمي قريباً</h3>
                      <p className="text-sketch-pencil dark:text-gray-400">سجل الآن واحصل على خصم 50%</p>
                    </div>
                    
                    {/* Countdown */}
                    <div className="grid grid-cols-4 gap-3 mb-6">
                      {[
                        { value: timeLeft.days, label: 'يوم' },
                        { value: timeLeft.hours, label: 'ساعة' },
                        { value: timeLeft.minutes, label: 'دقيقة' },
                        { value: timeLeft.seconds, label: 'ثانية' }
                      ].map((item, i) => (
                        <motion.div 
                          key={i} 
                          className="bg-white dark:bg-dark-900 sketch-border-sm p-3 text-center counter-box"
                          whileHover={{ scale: 1.05 }}
                        >
                          <motion.p 
                            key={item.value}
                            initial={{ scale: 1.2 }}
                            animate={{ scale: 1 }}
                            className="text-2xl sm:text-3xl font-bold text-primary-500"
                          >
                            {String(item.value).padStart(2, '0')}
                          </motion.p>
                          <p className="text-xs text-sketch-pencil dark:text-gray-400">{item.label}</p>
                        </motion.div>
                      ))}
                    </div>

                    {/* Coupon Code */}
                    <motion.div 
                      className="bg-gold-50 dark:bg-gold-900/20 sketch-border-sm border-gold-400 p-4 text-center glow-gold"
                      whileHover={{ scale: 1.02 }}
                    >
                      <p className="text-gold-700 dark:text-gold-400 font-bold mb-1">عرض السنة الجديدة 🎉</p>
                      <p className="text-3xl font-bold text-gold-600 font-mono tracking-wider">NEWYEAR26</p>
                      <p className="text-xs text-gold-600/80 mt-1">خصم 50% حتى نهاية يناير</p>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Marquee Banner */}
        <section className="py-4 bg-primary-500 dark:bg-primary-600 overflow-hidden relative z-10">
          <div className="flex animate-marquee whitespace-nowrap">
            {[...Array(10)].map((_, i) => (
              <span key={i} className="text-white font-bold mx-8 flex items-center gap-2">
                <Star className="w-4 h-4 fill-current" /> تعلم بثقة
                <Sparkles className="w-4 h-4" /> نتائج مضمونة
                <Award className="w-4 h-4" /> مدربون معتمدون
              </span>
            ))}
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 sm:py-20 relative z-10 torn-edge-top">
          <div className="max-w-7xl mx-auto px-3 sm:px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}
                  className="sketch-card text-center p-6 sm:p-8 hover-lift"
                >
                  <motion.div 
                    className="w-16 h-16 mx-auto mb-4 bg-primary-100 dark:bg-primary-900/30 sketch-border-sm border-primary-400 flex items-center justify-center"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    <stat.icon className="w-8 h-8 text-primary-600" />
                  </motion.div>
                  <h3 className="text-3xl sm:text-4xl font-bold gradient-text mb-2">{stat.number}</h3>
                  <p className="text-sketch-pencil dark:text-gray-400 font-medium">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Courses Preview */}
        <section className="py-16 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="inline-block bg-accent-100 text-accent-700 font-bold px-4 py-2 rounded-full text-sm mb-4">دوراتنا</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                اختر مسارك التعليمي
              </h2>
            </motion.div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {courses.map((course, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10 }}
                  className={`sketch-card p-6 text-center relative ${course.popular ? 'border-gold-400 glow-gold' : ''}`}
                >
                  {course.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-gold-500 text-white text-xs font-bold px-3 py-1 rounded-full">الأكثر طلباً</span>
                    </div>
                  )}
                  <div className="text-4xl mb-4">{course.icon}</div>
                  <h3 className="font-bold text-lg text-sketch-ink dark:text-white mb-2">{course.name}</h3>
                  <p className="text-2xl font-bold text-primary-500">{course.price} <span className="text-sm">د.أ</span></p>
                  <p className="text-xs text-sketch-pencil mt-1">/ 12 جلسة</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="sketch-divider my-8" />

        {/* About Section */}
        <section className="py-16 sm:py-24 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="inline-block bg-primary-100 text-primary-700 font-bold px-4 py-2 rounded-full text-sm mb-4">من نحن</span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                كسر حواجز اللغة
              </h2>
              <p className="text-lg text-sketch-pencil dark:text-gray-300 max-w-3xl mx-auto">
                نفتح أبواباً لفرص لا حدود لها من خلال تعليم احترافي مخصص للناطقين بالعربية
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-6 lg:gap-8 mb-12">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02 }}
                className="sketch-card p-8 bg-gradient-to-br from-primary-50 to-white dark:from-dark-800 dark:to-dark-700 border-primary-400 relative overflow-hidden hover-lift"
              >
                <motion.div 
                  className="absolute top-0 left-0 w-32 h-32 bg-primary-100 rounded-full -translate-x-1/2 -translate-y-1/2"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                />
                <div className="relative">
                  <div className="w-16 h-16 bg-primary-100 sketch-border-sm border-primary-400 flex items-center justify-center mb-6">
                    <Heart className="w-8 h-8 text-primary-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-sketch-ink dark:text-white mb-4">رسالتنا</h3>
                  <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed text-lg">
                    نركز على تقديم 
                    <span className="font-bold text-primary-600"> تعليم حقيقي وتفاعلي</span> من خلال مدربين محترفين 
                    ودروس مصممة خصيصاً لتحقيق أهدافك.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.02 }}
                className="sketch-card p-8 bg-gradient-to-br from-gold-50 to-white dark:from-dark-800 dark:to-dark-700 border-gold-400 relative overflow-hidden hover-lift"
              >
                <motion.div 
                  className="absolute top-0 left-0 w-32 h-32 bg-gold-100 rounded-full -translate-x-1/2 -translate-y-1/2"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 4, repeat: Infinity, delay: 1 }}
                />
                <div className="relative">
                  <div className="w-16 h-16 bg-gold-100 sketch-border-sm border-gold-400 flex items-center justify-center mb-6">
                    <Target className="w-8 h-8 text-gold-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-sketch-ink dark:text-white mb-4">رؤيتنا</h3>
                  <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed text-lg">
                    أن نكون الأكاديمية الرائدة في تعليم الإنجليزية للعرب، محققين
                    <span className="font-bold text-gold-600"> نتائج ملموسة وسريعة.</span>
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Quote */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="sketch-card p-8 sm:p-12 bg-gradient-to-r from-sketch-ink to-gray-800 text-white text-center relative overflow-hidden"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute top-4 right-4 opacity-10"
              >
                <Sparkles className="w-24 h-24" />
              </motion.div>
              <Sparkles className="w-12 h-12 text-gold-400 mx-auto mb-6 relative" />
              <blockquote className="text-xl sm:text-2xl lg:text-3xl font-bold mb-6 leading-relaxed relative max-w-4xl mx-auto">
                "هدفنا ليس فقط أن تتحدث الإنجليزية، بل أن تفكر وتبدع بها."
              </blockquote>
              <p className="text-gray-400 relative">— فريق عربي مع إنجليزي</p>
            </motion.div>
          </div>
        </section>

        {/* Team Highlights */}
        <section className="py-16 sm:py-20 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="inline-block bg-gold-100 text-gold-700 font-bold px-4 py-2 rounded-full text-sm mb-4">فريقنا</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                نخبة من المدربين المحترفين
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6">
              {teamHighlights.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10, rotate: index % 2 === 0 ? 2 : -2 }}
                  className="sketch-card p-8 text-center hover-lift"
                >
                  <motion.div 
                    className="w-20 h-20 mx-auto mb-6 bg-gold-100 dark:bg-gold-900/30 sketch-border border-gold-400 flex items-center justify-center"
                    whileHover={{ scale: 1.1 }}
                  >
                    <item.icon className="w-10 h-10 text-gold-600" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">{item.title}</h3>
                  <p className="text-sketch-pencil dark:text-gray-400">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 sm:py-24 px-3 sm:px-4 relative z-10 bg-gradient-to-b from-transparent via-gold-50/30 to-transparent dark:via-gold-900/10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="inline-block bg-success-100 text-success-700 font-bold px-4 py-2 rounded-full text-sm mb-4">كيف تبدأ</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                3 خطوات بسيطة
              </h2>
            </motion.div>

            <div className="relative">
              <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-dashed-line sketch-line" style={{ transform: 'translateY(-50%)' }} />
              
              <div className="grid md:grid-cols-3 gap-8 relative">
                {howItWorks.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.2 }}
                    whileHover={{ scale: 1.05 }}
                    className="relative"
                  >
                    <div className="sketch-card p-8 bg-white dark:bg-dark-800 h-full">
                      <motion.div 
                        className="absolute -top-4 -right-4 w-12 h-12 bg-primary-500 sketch-border flex items-center justify-center text-white font-bold text-xl"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.5 }}
                      >
                        {step.num}
                      </motion.div>
                      <div className="w-16 h-16 mb-6 bg-success-100 dark:bg-success-900/30 sketch-border-sm border-success-400 flex items-center justify-center">
                        <step.icon className="w-8 h-8 text-success-600" />
                      </div>
                      <h3 className="text-xl font-bold text-sketch-ink dark:text-white mb-3">{step.title}</h3>
                      <p className="text-sketch-pencil dark:text-gray-400">{step.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 sm:py-20 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="inline-block bg-primary-100 text-primary-700 font-bold px-4 py-2 rounded-full text-sm mb-4">مميزاتنا</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                لماذا نحن مختلفون؟
              </h2>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10, rotate: index % 2 === 0 ? 1 : -1 }}
                  className="sketch-card p-6 hover-lift"
                >
                  <motion.div 
                    className="text-4xl mb-4"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                  >
                    {feature.emoji}
                  </motion.div>
                  <h3 className="text-lg font-bold text-sketch-ink dark:text-white mb-2">{feature.title}</h3>
                  <p className="text-sketch-pencil dark:text-gray-400 text-sm">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 sm:py-24 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <div className="sketch-card bg-gradient-to-br from-primary-500 to-primary-700 p-8 sm:p-12 text-white overflow-hidden relative">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="absolute -top-20 -right-20 w-64 h-64 border border-white/10 rounded-full"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute -bottom-20 -left-20 w-48 h-48 border border-white/10 rounded-full"
              />
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-10 relative"
              >
                <h2 className="text-3xl sm:text-4xl font-bold mb-4 font-cairo">ماذا يقول طلابنا؟</h2>
                <p className="text-primary-100 text-lg">نتائج حقيقية من طلاب حققوا أهدافهم</p>
              </motion.div>

              {/* Testimonial Carousel */}
              <div className="relative max-w-3xl mx-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTestimonial}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="sketch-card bg-white p-8 text-sketch-ink text-center"
                  >
                    <div className="flex items-center justify-center gap-1 text-gold-500 mb-6">
                      {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                        <Star key={i} className="w-6 h-6 fill-current" />
                      ))}
                    </div>
                    <p className="text-lg sm:text-xl mb-6 leading-relaxed">"{testimonials[activeTestimonial].text}"</p>
                    <div className="flex items-center justify-center gap-4">
                      <div className="w-14 h-14 bg-primary-100 sketch-border-sm border-primary-300 flex items-center justify-center text-3xl">
                        {testimonials[activeTestimonial].avatar}
                      </div>
                      <div className="text-right">
                        <span className="font-bold block text-lg">{testimonials[activeTestimonial].name}</span>
                        <span className="text-sm text-sketch-pencil">{testimonials[activeTestimonial].role} • {testimonials[activeTestimonial].country}</span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Dots */}
                <div className="flex justify-center gap-2 mt-6">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveTestimonial(index)}
                      className={`w-3 h-3 rounded-full transition-all ${index === activeTestimonial ? 'bg-white w-8' : 'bg-white/40'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Early Bird Benefits */}
        <section className="py-16 sm:py-20 px-3 sm:px-4 relative z-10">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <motion.span 
                className="inline-block bg-gold-100 text-gold-700 font-bold px-4 py-2 rounded-full text-sm mb-4"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                عرض حصري محدود
              </motion.span>
              <h2 className="text-3xl sm:text-4xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                اكسب العضوية المميزة مجاناً!
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="sketch-card card-stack p-8 bg-gradient-to-br from-gold-50 to-white dark:from-dark-800 dark:to-dark-700 border-gold-400 glow-gold"
            >
              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {earlyBirdBenefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, x: -5 }}
                    className="flex items-center gap-4 bg-white dark:bg-dark-900 sketch-border-sm p-4"
                  >
                    <span className="text-2xl">{benefit.icon}</span>
                    <span className="font-medium text-sketch-ink dark:text-white">{benefit.text}</span>
                  </motion.div>
                ))}
              </div>
              
              <div className="text-center">
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(243, 156, 18, 0.5)" }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-gold-500 text-white font-bold py-4 px-10 sketch-border border-gold-700 hover:bg-gold-600 transition-all text-lg inline-flex items-center gap-3"
                  >
                    <Heart className="w-5 h-5" />
                    احصل على العضوية المميزة الآن
                    <ArrowLeft className="w-5 h-5" />
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 sm:py-20 px-3 sm:px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-10"
            >
              <span className="inline-block bg-secondary-100 text-secondary-700 font-bold px-4 py-2 rounded-full text-sm mb-4">أسئلة شائعة</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                إجابات على أسئلتك
              </h2>
            </motion.div>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="sketch-card overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full p-5 sm:p-6 flex items-center justify-between text-right hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                  >
                    <span className="font-bold text-sketch-ink dark:text-white text-lg">{faq.q}</span>
                    <motion.div 
                      className={`w-10 h-10 sketch-border-sm flex items-center justify-center flex-shrink-0 ${openFaq === index ? 'bg-primary-100 border-primary-400' : 'bg-gray-100 dark:bg-dark-700'}`}
                      animate={{ rotate: openFaq === index ? 180 : 0 }}
                    >
                      <ChevronDown className={`w-5 h-5 ${openFaq === index ? 'text-primary-500' : 'text-sketch-pencil'}`} />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {openFaq === index && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-5 sm:px-6 pb-5 sm:pb-6"
                      >
                        <p className="text-sketch-pencil dark:text-gray-400 leading-relaxed text-lg">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Signals */}
        <section className="py-12 px-3 sm:px-4 relative z-10">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {trustSignals.map((signal, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  className="sketch-card flex items-center gap-3 p-4"
                >
                  <signal.icon className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-sm text-sketch-ink dark:text-white font-medium">{signal.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 sm:py-24 px-3 sm:px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="sketch-card bg-gradient-to-br from-sketch-ink to-gray-900 p-8 sm:p-12 text-center text-white relative overflow-hidden"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute top-10 right-10 text-4xl opacity-20"
              >
                🚀
              </motion.div>
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute bottom-10 left-10 text-4xl opacity-20"
              >
                ✨
              </motion.div>
              
              <div className="relative">
                <motion.span 
                  className="inline-block bg-accent-500 text-white font-bold px-4 py-2 rounded-full text-sm mb-6"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  العرض ينتهي قريباً
                </motion.span>
                
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 font-cairo">
                  جاهز لتحقيق حلمك؟
                </h2>
                <p className="text-xl text-gray-300 mb-8 max-w-xl mx-auto">
                  سجل الآن واحصل على خصم 50% + جلسة مجانية
                </p>
                
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: "0 0 40px rgba(39, 174, 96, 0.5)" }}
                    whileTap={{ scale: 0.95 }}
                    className="bg-success-500 text-white font-bold py-4 px-12 sketch-border border-success-700 hover:bg-success-600 transition-all text-xl inline-flex items-center gap-3"
                  >
                    <GraduationCap className="w-6 h-6" />
                    احجز مقعدك الآن
                    <ArrowLeft className="w-5 h-5" />
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="relative z-10 bg-sketch-ink text-white py-12 px-3 sm:px-4">
          <div className="sketch-line w-full mb-8 opacity-20" />
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8 mb-8">
              <div className="md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary-500 sketch-border flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-bold text-xl font-cairo">عربي مع إنجليزي</span>
                </div>
                <p className="text-gray-400 mb-4 max-w-md">
                  منصة تعليمية متخصصة في تعليم اللغة الإنجليزية للناطقين بالعربية، 
                  مع مدربين معتمدين دولياً ومنهج علمي مدروس.
                </p>
                <div className="flex items-center gap-4">
                  {[Phone, Mail, MapPin].map((Icon, i) => (
                    <motion.a 
                      key={i}
                      href="#" 
                      className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <Icon className="w-5 h-5" />
                    </motion.a>
                  ))}
                </div>
              </div>
              
              <div>
                <h4 className="font-bold text-lg mb-4">روابط سريعة</h4>
                <ul className="space-y-2">
                  <li><Link to="/about" className="text-gray-400 hover:text-white transition-colors">من نحن</Link></li>
                  <li><Link to="/contact" className="text-gray-400 hover:text-white transition-colors">تواصل معنا</Link></li>
                  <li><Link to="/register" className="text-gray-400 hover:text-white transition-colors">سجل الآن</Link></li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-bold text-lg mb-4">قانوني</h4>
                <ul className="space-y-2">
                  <li><Link to="/terms" className="text-gray-400 hover:text-white transition-colors">الشروط والأحكام</Link></li>
                  <li><Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">سياسة الخصوصية</Link></li>
                </ul>
              </div>
            </div>
            
            <div className="sketch-line w-full mb-6 opacity-20" />
            
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-gray-400 text-sm">
                © 2026 عربي مع إنجليزي. جميع الحقوق محفوظة.
              </p>
              <p className="text-gray-500 text-xs">
                صُنع بـ ❤️ للمتعلمين العرب
              </p>
            </div>
          </div>
        </footer>

        {/* Sticky CTA Bar (Mobile) */}
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: showStickyCta ? 0 : 100 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 glass-effect border-t-2 border-primary-500 sm:hidden"
        >
          <Link to="/register" className="block">
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="w-full bg-primary-500 text-white font-bold py-3 px-6 sketch-border flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              سجل الآن - خصم 50%
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
};

export default Welcome;
