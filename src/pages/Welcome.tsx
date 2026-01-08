import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, Award, Zap, 
  Star, Users, GraduationCap, CheckCircle, Sparkles,
  Clock, Shield, Headphones, Gift, Pencil, Heart,
  Moon, Sun, Target, Rocket, Play, ArrowLeft,
  ChevronDown, ChevronUp, Phone, Mail, MapPin
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Welcome: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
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

  const features = [
    { 
      icon: BookOpen, 
      title: 'دروس قصيرة ومركزة', 
      desc: '15 دقيقة يومياً تكفي للتقدم بسرعة',
      color: 'primary'
    },
    { 
      icon: MessageCircle, 
      title: 'محادثات مع متحدثين أصليين', 
      desc: 'تدرب على مواقف حقيقية من الحياة اليومية',
      color: 'secondary'
    },
    { 
      icon: Award, 
      title: 'شهادات معترف بها', 
      desc: 'أضفها لسيرتك الذاتية وتميز عن الآخرين',
      color: 'gold'
    },
    { 
      icon: Zap, 
      title: 'نتائج خلال 30 يوم', 
      desc: 'أو نعيد لك أموالك — ضمان كامل',
      color: 'success'
    }
  ];

  const stats = [
    { number: '+6,100', label: 'طالب ناجح', icon: Users, color: 'primary' },
    { number: '98%', label: 'نسبة الرضا', icon: Heart, color: 'accent' },
    { number: '+50', label: 'مدرب معتمد', icon: GraduationCap, color: 'gold' },
    { number: '24/7', label: 'دعم متواصل', icon: Headphones, color: 'success' }
  ];

  const earlyBirdBenefits = [
    'عضوية مميزة مجانية لمدة سنة كاملة',
    'خصومات حصرية تصل إلى 50% على الباقات',
    'أولوية الحجز مع أفضل المدربين',
    'جلسة تعارف مجانية مع المدرب',
    'شارة "رائد" المميزة على ملفك الشخصي',
    'دعم فني أولوي على مدار الساعة'
  ];

  const testimonials = [
    { name: 'سارة', country: 'الأردن', text: 'بعد 3 أشهر، حصلت على وظيفة أحلامي في شركة دولية!', rating: 5, avatar: '👩‍💼' },
    { name: 'أحمد', country: 'السعودية', text: 'اجتزت IELTS بدرجة 7.5 بفضل المنصة والمدربين الرائعين', rating: 5, avatar: '👨‍🎓' },
    { name: 'نور', country: 'الإمارات', text: 'أصبحت أتحدث بثقة في اجتماعات العمل الدولية', rating: 5, avatar: '👩‍💻' }
  ];

  const trustSignals = [
    { icon: Shield, text: 'بدون التزام — ألغِ في أي وقت' },
    { icon: Gift, text: 'ضمان استرداد الأموال خلال 14 يوم' },
    { icon: Headphones, text: 'دعم فني متاح 7 أيام في الأسبوع' },
    { icon: CheckCircle, text: 'خصوصيتك محمية 100%' }
  ];

  const howItWorks = [
    { 
      num: 1, 
      title: 'سجل اهتمامك', 
      desc: 'املأ النموذج وحدد أهدافك التعليمية',
      icon: Pencil,
      color: 'primary'
    },
    { 
      num: 2, 
      title: 'احصل على استشارة مجانية', 
      desc: 'جلسة تقييم مع خبير لتصميم خطة مخصصة لك',
      icon: MessageCircle,
      color: 'gold'
    },
    { 
      num: 3, 
      title: 'ابدأ رحلتك', 
      desc: 'دروس تفاعلية مباشرة مع مدربين محترفين',
      icon: Rocket,
      color: 'success'
    }
  ];

  const teamHighlights = [
    { icon: Award, title: 'شهادات عالمية', desc: 'CELTA, DELTA, TEFL معتمدة', color: 'gold' },
    { icon: Target, title: 'تخصصات متنوعة', desc: 'IELTS, TOEFL, Business English', color: 'primary' },
    { icon: Star, title: 'خبرة مثبتة', desc: '+5 سنوات خبرة لكل مدرب', color: 'accent' }
  ];

  const faqs = [
    {
      q: 'هل المنصة الرقمية متاحة الآن؟',
      a: 'نحن حالياً في مرحلة ما قبل الإطلاق. نقدم جميع خدماتنا التعليمية بشكل مباشر وتفاعلي عبر الإنترنت مع مدربينا المحترفين. المشتركون الأوائل سيحصلون على وصول حصري ومميزات خاصة عند إطلاق المنصة.'
    },
    {
      q: 'كيف تتم الدروس حالياً؟',
      a: 'تتم الدروس بشكل مباشر (Live) عبر برامج مؤتمرات الفيديو مثل Zoom أو Google Meet. ستتلقى مواد تعليمية تفاعلية مصممة خصيصاً لدرسك.'
    },
    {
      q: 'ما الذي يميزكم عن غيركم؟',
      a: 'تميزنا يكمن في جودة مدربينا ومنهجنا المخصص. نحن لا نبيعك تطبيقاً، بل نوفر لك مدرباً وخبيراً لغوياً يرافقك خطوة بخطوة نحو تحقيق أهدافك.'
    },
    {
      q: 'هل يمكنني تجربة الخدمة مجاناً؟',
      a: 'نعم! نقدم جلسة استشارية مجانية لتقييم مستواك ومناقشة أهدافك، وتصميم خطة مبدئية لك.'
    },
    {
      q: 'هل أحصل على شهادة؟',
      a: 'نعم، بعد إكمال كل مستوى بنجاح، ستحصل على شهادة معتمدة من أكاديمية "عربي مع إنجليزي".'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal overflow-x-hidden" dir="rtl">
        <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-20 z-0" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="sketch-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.4"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#sketch-grid)"/>
        </svg>

        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-sketch-paper/95 dark:bg-dark-900/95 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-500 sketch-border flex items-center justify-center shadow-sketch">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <span className="font-bold text-base sm:text-xl text-sketch-ink dark:text-white font-cairo hidden xs:inline">عربي مع إنجليزي</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={toggleTheme}
                className="w-9 h-9 sm:w-10 sm:h-10 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-gold-500" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-sketch-ink" />}
              </button>
              <Link 
                to="/login" 
                className="px-3 sm:px-5 py-2 sm:py-2.5 text-sketch-ink dark:text-white hover:text-primary-500 font-medium transition-colors hidden sm:block text-sm sm:text-base"
              >
                تسجيل الدخول
              </Link>
              <Link 
                to="/register" 
                className="sketch-button text-xs sm:text-sm py-2 px-3 sm:py-2.5 sm:px-4"
              >
                <Pencil className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">سجل مجاناً</span>
                <span className="xs:hidden">سجل</span>
              </Link>
            </div>
          </div>
          <div className="sketch-line w-full" />
        </header>

        {/* Hero Section */}
        <section className="pt-24 sm:pt-32 pb-12 sm:pb-20 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="text-right order-2 lg:order-1"
              >
                <motion.div 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-gold-100 to-gold-50 border-2 border-gold-400 rounded-full px-4 py-2 mb-6"
                >
                  <Sparkles className="w-5 h-5 text-gold-600" />
                  <span className="font-bold text-gold-700 text-sm">خصم 50% للمسجلين المبكرين</span>
                </motion.div>
                
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-sketch-ink dark:text-white leading-tight mb-6 font-cairo">
                  تعلم الإنجليزية
                  <span className="block text-primary-500 mt-2">بثقة واحترافية</span>
                </h1>
                
                <p className="text-lg sm:text-xl text-sketch-pencil dark:text-gray-300 mb-8 leading-relaxed max-w-xl">
                  مدربون معتمدون دولياً، منهج علمي مدروس، ونتائج ملموسة خلال 30 يوماً — 
                  <span className="font-bold text-primary-600"> أو استرد أموالك كاملة</span>
                </p>

                <div className="flex flex-wrap gap-4 mb-8">
                  <Link to="/register">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="bg-primary-500 text-white font-bold py-4 px-8 sketch-border hover:bg-primary-600 transition-all flex items-center gap-3 text-lg"
                    >
                      <Sparkles className="w-5 h-5" />
                      ابدأ رحلتك الآن
                      <ArrowLeft className="w-5 h-5" />
                    </motion.button>
                  </Link>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    className="bg-white dark:bg-dark-800 text-sketch-ink dark:text-white font-bold py-4 px-6 sketch-border flex items-center gap-2"
                  >
                    <Play className="w-5 h-5 text-primary-500" />
                    شاهد الفيديو
                  </motion.button>
                </div>

                <div className="flex items-center gap-6">
                  <div className="flex -space-x-3 space-x-reverse">
                    {['👨‍🎓', '👩‍💼', '👨‍💻', '👩‍🎓'].map((avatar, i) => (
                      <div key={i} className="w-10 h-10 bg-gray-100 sketch-border-sm flex items-center justify-center text-lg">
                        {avatar}
                      </div>
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-1 text-gold-500">
                      {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                    </div>
                    <p className="text-sm text-sketch-pencil dark:text-gray-400">+6,100 طالب راضٍ</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="order-1 lg:order-2"
              >
                <div className="relative">
                  <div className="absolute -inset-4 bg-gradient-to-r from-primary-200 to-gold-200 rounded-3xl blur-2xl opacity-30" />
                  <div className="relative sketch-card p-6 sm:p-8 bg-gradient-to-br from-white to-primary-50 dark:from-dark-800 dark:to-dark-700">
                    <div className="text-center mb-6">
                      <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 sketch-border-sm border-primary-400 flex items-center justify-center">
                        <Clock className="w-8 h-8 text-primary-600" />
                      </div>
                      <h3 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">الإطلاق الرسمي قريباً</h3>
                      <p className="text-sketch-pencil dark:text-gray-400">سجل الآن واحصل على خصم 50%</p>
                    </div>
                    
                    <div className="grid grid-cols-4 gap-3 mb-6">
                      {[
                        { value: timeLeft.days, label: 'يوم' },
                        { value: timeLeft.hours, label: 'ساعة' },
                        { value: timeLeft.minutes, label: 'دقيقة' },
                        { value: timeLeft.seconds, label: 'ثانية' }
                      ].map((item, i) => (
                        <div key={i} className="bg-white dark:bg-dark-900 sketch-border-sm p-3 text-center">
                          <p className="text-2xl sm:text-3xl font-bold text-primary-500">{String(item.value).padStart(2, '0')}</p>
                          <p className="text-xs text-sketch-pencil dark:text-gray-400">{item.label}</p>
                        </div>
                      ))}
                    </div>

                    <div className="bg-gold-50 dark:bg-gold-900/20 sketch-border-sm border-gold-400 p-4 text-center">
                      <p className="text-gold-700 dark:text-gold-400 font-bold mb-1">عرض السنة الجديدة</p>
                      <p className="text-2xl font-bold text-gold-600">NEWYEAR26</p>
                      <p className="text-xs text-gold-600/80">خصم 50% حتى نهاية يناير</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 sm:py-16 relative z-10">
          <div className="max-w-7xl mx-auto px-3 sm:px-4">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className={`sketch-card text-center p-5 sm:p-8 bg-gradient-to-br from-${stat.color}-50 to-white dark:from-dark-800 dark:to-dark-700 border-${stat.color}-300`}
                >
                  <div className={`w-14 h-14 mx-auto mb-4 bg-${stat.color}-100 sketch-border-sm border-${stat.color}-400 flex items-center justify-center`}>
                    <stat.icon className={`w-7 h-7 text-${stat.color}-600`} />
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold text-sketch-ink dark:text-white mb-1">{stat.number}</h3>
                  <p className="text-sketch-pencil dark:text-gray-400 text-sm sm:text-base">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* About Section - Mission & Vision */}
        <section className="py-16 sm:py-24 px-3 sm:px-4 relative z-10 bg-gradient-to-b from-transparent via-primary-50/30 to-transparent dark:via-primary-900/10">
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
                className="sketch-card p-8 bg-gradient-to-br from-primary-50 to-white dark:from-dark-800 dark:to-dark-700 border-primary-400 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-32 h-32 bg-primary-100 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-50" />
                <div className="relative">
                  <div className="w-16 h-16 bg-primary-100 sketch-border-sm border-primary-400 flex items-center justify-center mb-6">
                    <Heart className="w-8 h-8 text-primary-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-sketch-ink dark:text-white mb-4">رسالتنا</h3>
                  <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed text-lg">
                    نركز على تقديم جوهر خدمتنا: 
                    <span className="font-bold text-primary-600"> تعليم حقيقي وتفاعلي</span> من خلال مدربين محترفين 
                    ودروس مصممة خصيصاً لتلبية احتياجاتك وتحقيق أهدافك.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="sketch-card p-8 bg-gradient-to-br from-gold-50 to-white dark:from-dark-800 dark:to-dark-700 border-gold-400 relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-32 h-32 bg-gold-100 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-50" />
                <div className="relative">
                  <div className="w-16 h-16 bg-gold-100 sketch-border-sm border-gold-400 flex items-center justify-center mb-6">
                    <Target className="w-8 h-8 text-gold-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-sketch-ink dark:text-white mb-4">رؤيتنا</h3>
                  <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed text-lg">
                    أن نكون الأكاديمية الرائدة في تعليم اللغة الإنجليزية للناطقين بالعربية، 
                    من خلال تجربة تعليمية شخصية ومركزة تحقق 
                    <span className="font-bold text-gold-600"> نتائج ملموسة وسريعة.</span>
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Inspirational Quote */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="sketch-card p-8 sm:p-12 bg-gradient-to-r from-sketch-ink to-gray-800 text-white text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 opacity-10">
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <pattern id="quote-pattern" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r="0.5" fill="white"/>
                  </pattern>
                  <rect width="100%" height="100%" fill="url(#quote-pattern)"/>
                </svg>
              </div>
              <Sparkles className="w-12 h-12 text-gold-400 mx-auto mb-6 relative" />
              <blockquote className="text-xl sm:text-2xl lg:text-3xl font-bold mb-6 leading-relaxed relative max-w-4xl mx-auto">
                "هدفنا ليس فقط أن تتحدث الإنجليزية، بل أن تفكر وتبدع بها. 
                ابدأ الآن مع مدربينا، وكن من الأوائل الذين سيختبرون منصتنا المتكاملة."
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
              <p className="text-lg text-sketch-pencil dark:text-gray-300 max-w-2xl mx-auto">
                فريق متميز من الخبراء اللغويين المعتمدين دولياً
              </p>
            </motion.div>

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid md:grid-cols-3 gap-6"
            >
              {teamHighlights.map((item, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  whileHover={{ y: -5 }}
                  className={`sketch-card p-8 text-center bg-gradient-to-br from-${item.color}-50 to-white dark:from-dark-800 dark:to-dark-700 hover:shadow-sketch-lg transition-all`}
                >
                  <div className={`w-20 h-20 mx-auto mb-6 bg-${item.color}-100 sketch-border border-${item.color}-400 flex items-center justify-center`}>
                    <item.icon className={`w-10 h-10 text-${item.color}-600`} />
                  </div>
                  <h3 className="text-xl font-bold text-sketch-ink dark:text-white mb-2">{item.title}</h3>
                  <p className="text-sketch-pencil dark:text-gray-400">{item.desc}</p>
                </motion.div>
              ))}
            </motion.div>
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
                3 خطوات بسيطة نحو الإتقان
              </h2>
              <p className="text-lg text-sketch-pencil dark:text-gray-300 max-w-2xl mx-auto">
                ابدأ رحلتك التعليمية اليوم — لا داعي لانتظار إطلاق المنصة!
              </p>
            </motion.div>

            <div className="relative">
              <div className="hidden md:block absolute top-1/2 left-0 right-0 h-1 bg-dashed-line" style={{ transform: 'translateY(-50%)' }} />
              
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="grid md:grid-cols-3 gap-8 relative"
              >
                {howItWorks.map((step, index) => (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    className="relative"
                  >
                    <div className={`sketch-card p-8 bg-white dark:bg-dark-800 hover:shadow-sketch-lg transition-all h-full`}>
                      <div className={`absolute -top-4 -right-4 w-12 h-12 bg-${step.color}-500 sketch-border flex items-center justify-center text-white font-bold text-xl`}>
                        {step.num}
                      </div>
                      <div className={`w-16 h-16 mb-6 bg-${step.color}-100 sketch-border-sm border-${step.color}-400 flex items-center justify-center`}>
                        <step.icon className={`w-8 h-8 text-${step.color}-600`} />
                      </div>
                      <h3 className="text-xl font-bold text-sketch-ink dark:text-white mb-3">{step.title}</h3>
                      <p className="text-sketch-pencil dark:text-gray-400">{step.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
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

            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  whileHover={{ y: -5 }}
                  className={`sketch-card p-6 bg-gradient-to-br from-${feature.color}-50 to-white dark:from-dark-800 dark:to-dark-700 border-${feature.color}-300 hover:shadow-sketch-lg transition-all`}
                >
                  <div className={`w-14 h-14 mb-4 bg-${feature.color}-100 sketch-border-sm border-${feature.color}-400 flex items-center justify-center`}>
                    <feature.icon className={`w-7 h-7 text-${feature.color}-600`} />
                  </div>
                  <h3 className="text-lg font-bold text-sketch-ink dark:text-white mb-2">{feature.title}</h3>
                  <p className="text-sketch-pencil dark:text-gray-400 text-sm">{feature.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 sm:py-24 px-3 sm:px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <div className="sketch-card bg-gradient-to-br from-primary-500 to-primary-700 p-8 sm:p-12 text-white">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-10"
              >
                <h2 className="text-3xl sm:text-4xl font-bold mb-4 font-cairo">ماذا يقول طلابنا؟</h2>
                <p className="text-primary-100 text-lg">نتائج حقيقية من طلاب حققوا أهدافهم معنا</p>
              </motion.div>

              <motion.div 
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="grid md:grid-cols-3 gap-6"
              >
                {testimonials.map((testimonial, index) => (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    className="sketch-card bg-white p-6 text-sketch-ink"
                  >
                    <div className="flex items-center gap-1 text-gold-500 mb-4">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-current" />
                      ))}
                    </div>
                    <p className="mb-6 leading-relaxed">"{testimonial.text}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary-100 sketch-border-sm border-primary-300 flex items-center justify-center text-2xl">
                        {testimonial.avatar}
                      </div>
                      <div>
                        <span className="font-bold block">{testimonial.name}</span>
                        <span className="text-sm text-sketch-pencil">{testimonial.country}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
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
              <span className="inline-block bg-gold-100 text-gold-700 font-bold px-4 py-2 rounded-full text-sm mb-4">عرض حصري</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-sketch-ink dark:text-white mb-4 font-cairo">
                اكسب العضوية المميزة مجاناً!
              </h2>
              <p className="text-lg text-sketch-pencil dark:text-gray-300">
                سجل الآن قبل إطلاق المنصة واحصل على مزايا حصرية
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="sketch-card p-8 bg-gradient-to-br from-gold-50 to-white dark:from-dark-800 dark:to-dark-700 border-gold-400"
            >
              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {earlyBirdBenefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-4 bg-white dark:bg-dark-900 sketch-border-sm p-4"
                  >
                    <div className="w-10 h-10 bg-success-100 sketch-border-sm border-success-400 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-5 h-5 text-success-600" />
                    </div>
                    <span className="font-medium text-sketch-ink dark:text-white">{benefit}</span>
                  </motion.div>
                ))}
              </div>
              
              <div className="text-center">
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-gold-500 text-white font-bold py-4 px-10 sketch-border border-gold-700 hover:bg-gold-600 transition-all text-lg inline-flex items-center gap-3"
                  >
                    <Heart className="w-5 h-5" />
                    احصل على العضوية المميزة الآن
                    <ArrowLeft className="w-5 h-5" />
                  </motion.button>
                </Link>
                <p className="text-sketch-pencil dark:text-gray-400 text-sm mt-4">
                  العرض متاح فقط للمسجلين قبل إطلاق المنصة
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-16 sm:py-20 px-3 sm:px-4 relative z-10 bg-gradient-to-b from-transparent via-gray-50/50 to-transparent dark:via-dark-800/50">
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
                    <div className={`w-10 h-10 sketch-border-sm flex items-center justify-center flex-shrink-0 transition-colors ${openFaq === index ? 'bg-primary-100 border-primary-400' : 'bg-gray-100 dark:bg-dark-700'}`}>
                      {openFaq === index ? (
                        <ChevronUp className="w-5 h-5 text-primary-500" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-sketch-pencil" />
                      )}
                    </div>
                  </button>
                  {openFaq === index && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="px-5 sm:px-6 pb-5 sm:pb-6"
                    >
                      <p className="text-sketch-pencil dark:text-gray-400 leading-relaxed text-lg">{faq.a}</p>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Signals */}
        <section className="py-12 px-3 sm:px-4 relative z-10">
          <div className="max-w-5xl mx-auto">
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              {trustSignals.map((signal, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="sketch-card flex items-center gap-3 p-4"
                >
                  <signal.icon className="w-5 h-5 text-success-500 flex-shrink-0" />
                  <span className="text-sm text-sketch-ink dark:text-white">{signal.text}</span>
                </motion.div>
              ))}
            </motion.div>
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
              <div className="absolute inset-0 opacity-5">
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <pattern id="cta-dots" x="0" y="0" width="5" height="5" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r="0.5" fill="white"/>
                  </pattern>
                  <rect width="100%" height="100%" fill="url(#cta-dots)"/>
                </svg>
              </div>
              
              <div className="relative">
                <span className="inline-block bg-accent-500 text-white font-bold px-4 py-2 rounded-full text-sm mb-6">
                  العرض ينتهي قريباً
                </span>
                
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 font-cairo">
                  جاهز لتحقيق حلمك؟
                </h2>
                <p className="text-xl text-gray-300 mb-8 max-w-xl mx-auto">
                  سجل الآن واحصل على خصومات حصرية تصل إلى 50% + جلسة مجانية
                </p>
                
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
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
                  <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
                    <Phone className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
                    <Mail className="w-5 h-5" />
                  </a>
                  <a href="#" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-primary-500 transition-colors">
                    <MapPin className="w-5 h-5" />
                  </a>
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
      </div>
    </div>
  );
};

export default Welcome;
