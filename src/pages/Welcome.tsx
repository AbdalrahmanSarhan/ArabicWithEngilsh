import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, Award, Zap, 
  ChevronLeft, Users, 
  GraduationCap, CheckCircle, Sparkles,
  Clock, Shield, Headphones, Gift, Pencil, Heart,
  Moon, Sun, Crown, Rocket
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Welcome: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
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
      emoji: '📖'
    },
    { 
      icon: MessageCircle, 
      title: 'محادثات مع متحدثين أصليين', 
      desc: 'تدرب على مواقف حقيقية من الحياة اليومية',
      emoji: '💬'
    },
    { 
      icon: Award, 
      title: 'شهادات معترف بها', 
      desc: 'أضفها لسيرتك الذاتية وتميز عن الآخرين',
      emoji: '🏆'
    },
    { 
      icon: Zap, 
      title: 'نتائج خلال 30 يوم', 
      desc: 'أو نعيد لك أموالك — ضمان كامل',
      emoji: '⚡'
    }
  ];

  const stats = [
    { number: '12', label: 'جلسة تدريبية', icon: BookOpen },
    { number: 'حتى 50%', label: 'خصومات حصرية', icon: Gift },
    { number: 'سنة', label: 'عضوية مميزة', icon: Award },
    { number: '1:1', label: 'تدريب فردي', icon: Users }
  ];

  const earlyBirdBenefits = [
    'عضوية مميزة مجانية لمدة سنة كاملة',
    'خصومات حصرية تصل إلى 50% على الباقات',
    'أولوية الحجز مع أفضل المدربين',
    'جلسة تعارف مجانية مع المدرب',
    'شارة "رائد" المميزة على ملفك الشخصي',
    'دعم فني أولوي على مدار الساعة'
  ];


  const trustSignals = [
    { icon: Shield, text: 'بدون التزام — ألغِ في أي وقت' },
    { icon: Gift, text: 'ضمان استرداد الأموال خلال 14 يوم' },
    { icon: Headphones, text: 'دعم فني متاح 7 أيام في الأسبوع' },
    { icon: CheckCircle, text: 'خصوصيتك محمية 100%' }
  ];

  const dreams = [
    { title: 'التطور الوظيفي', desc: 'اجتاز المقابلات بثقة', emoji: '💼' },
    { title: 'الدراسة في الخارج', desc: 'حقق حلم القبول الجامعي', emoji: '🎓' },
    { title: 'التطوير الشخصي', desc: 'طور مهاراتك وثقتك', emoji: '⭐' },
    { title: 'السفر والهجرة', desc: 'تواصل بثقة حول العالم', emoji: '✈️' }
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
    <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal" dir="rtl">
      <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-20 z-0" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="sketch-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.4"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sketch-grid)"/>
      </svg>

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

      <section className="pt-20 sm:pt-28 pb-10 sm:pb-16 px-3 sm:px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-right order-2 lg:order-1"
            >
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-1 sm:gap-2 sketch-badge text-xs sm:text-base px-3 sm:px-5 py-1.5 sm:py-2 mb-4 sm:mb-6"
              >
                <Award className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="font-bold">عضوية مميزة + خصومات 50%</span>
              </motion.div>
              
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-sketch-ink leading-tight mb-4 sm:mb-6 font-cairo">
                <span className="sketch-highlight">حوّل حلمك</span>
                <span className="text-primary-500 block mt-1 sm:mt-2">إلى واقع ✨</span>
              </h1>
              
              <p className="text-base sm:text-xl text-sketch-pencil mb-4 sm:mb-6 leading-relaxed">
                كن من <span className="font-bold text-primary-500 sketch-underline">أوائل المنضمين</span> لمنصة تعليمية مصممة خصيصاً للناطقين بالعربية.
              </p>

              <p className="text-sm sm:text-lg text-sketch-pencil mb-6 sm:mb-8 hidden sm:block">
                مدربون متخصصون، منهج علمي مدروس، ونتائج ملموسة — سجل الآن واحجز مقعدك قبل الإطلاق.
              </p>

              <div className="flex flex-wrap gap-3 sm:gap-4 mb-6 sm:mb-8">
                <Link to="/register" className="w-full sm:w-auto">
                  <motion.button
                    whileHover={{ x: -3, y: -3 }}
                    whileTap={{ x: 2, y: 2 }}
                    className="sketch-button text-sm sm:text-lg py-3 sm:py-4 px-5 sm:px-8 w-full sm:w-auto justify-center"
                  >
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">سجل الآن واحصل على الخصم</span>
                    <span className="sm:hidden">سجل الآن</span>
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </motion.button>
                </Link>
              </div>

              <div className="flex items-center gap-3 sm:gap-4 sketch-card p-3 sm:p-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-success-100 sketch-border-sm border-success-500 flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 sm:w-6 sm:h-6 text-success-600" />
                  </div>
                  <div className="text-xs sm:text-sm">
                    <p className="font-bold text-sketch-ink">قائمة الانتظار مفتوحة 📋</p>
                    <p className="text-sketch-pencil">المقاعد محدودة — سجل الآن</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative order-1 lg:order-2"
            >
              <div className="relative z-10">
                <div className="sketch-card-primary p-4 sm:p-6 lg:p-8">
                  <div className="text-center mb-4 sm:mb-6">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-primary-100 sketch-border-sm border-primary-400 flex items-center justify-center">
                      <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-primary-600" />
                    </div>
                    <h3 className="text-base sm:text-xl font-bold text-sketch-ink mb-1 sm:mb-2">الإطلاق الكامل قريباً ⏰</h3>
                    <p className="text-xs sm:text-base text-sketch-pencil">سجل الآن واحصل على خصم 50%</p>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-2 sm:gap-3 mb-4 sm:mb-6">
                    {[
                      { value: timeLeft.days, label: 'يوم' },
                      { value: timeLeft.hours, label: 'ساعة' },
                      { value: timeLeft.minutes, label: 'دقيقة' },
                      { value: timeLeft.seconds, label: 'ثانية' }
                    ].map((item, i) => (
                      <div key={i} className="bg-white sketch-border-sm p-2 sm:p-3 text-center">
                        <p className="text-xl sm:text-3xl font-bold text-primary-500">{String(item.value).padStart(2, '0')}</p>
                        <p className="text-[10px] sm:text-xs text-sketch-pencil">{item.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="sketch-card p-3 sm:p-5 hidden sm:block">
                    <p className="text-xs sm:text-sm text-sketch-pencil mb-3 sm:mb-4 text-center">ما الذي يحفزك للتعلم؟</p>
                    <div className="grid grid-cols-2 gap-2">
                      {dreams.map((dream, i) => (
                        <div key={i} className="option-sketch p-2 sm:p-3 text-center hover:border-primary-400">
                          <span className="text-xl sm:text-2xl block mb-1">{dream.emoji}</span>
                          <p className="font-bold text-xs sm:text-sm text-sketch-ink">{dream.title}</p>
                          <p className="text-[10px] sm:text-xs text-sketch-pencil hidden sm:block">{dream.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-8 sm:py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="sketch-card text-center p-3 sm:p-6"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 sm:mb-3 bg-primary-100 sketch-border-sm border-primary-300 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" />
                </div>
                <h3 className="text-lg sm:text-2xl font-bold text-sketch-ink mb-0.5 sm:mb-1">{stat.number}</h3>
                <p className="text-sketch-pencil text-xs sm:text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-16 px-3 sm:px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8 sm:mb-12"
          >
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink mb-3 sm:mb-4 font-cairo">
              <span className="sketch-highlight">لماذا نحن مختلفون؟</span> 🎯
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
                className="sketch-card p-3 sm:p-6"
              >
                <div className="text-2xl sm:text-4xl mb-2 sm:mb-4">{feature.emoji}</div>
                <h3 className="text-sm sm:text-lg font-bold text-sketch-ink mb-1 sm:mb-2">
                  {feature.title}
                </h3>
                <p className="text-sketch-pencil text-xs sm:text-sm hidden sm:block">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-16 px-3 sm:px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="sketch-card bg-gradient-to-r from-accent-500 to-accent-600 border-accent-700 p-5 sm:p-8 lg:p-10 text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10">
              <div className="absolute -top-10 -left-10 w-32 h-32 border-8 border-white rounded-full"></div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 border-8 border-white rounded-full"></div>
              <div className="absolute top-1/2 left-1/4 w-20 h-20 border-4 border-white rounded-full"></div>
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-6 sm:mb-8 relative z-10"
            >
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
                <Sparkles className="w-5 h-5 animate-pulse" />
                <span className="font-bold text-sm">عرض رأس السنة 2026</span>
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-2 sm:mb-4 font-cairo tracking-wider">
                NEWYEAR26
              </h2>
              <div className="inline-block bg-white text-accent-600 px-6 py-2 rounded-full text-lg sm:text-xl font-bold mb-4">
                خصم 50% على جميع الدورات!
              </div>
              <p className="text-sm sm:text-lg text-white/90 max-w-2xl mx-auto">
                ⏰ العرض ساري حتى 31 يناير 2026
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-3 gap-4 sm:gap-6 relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="sketch-card bg-white p-4 sm:p-6 text-center"
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 bg-accent-100 sketch-border-sm border-accent-400 flex items-center justify-center">
                  <Gift className="w-6 h-6 sm:w-8 sm:h-8 text-accent-600" />
                </div>
                <h3 className="font-bold text-sketch-ink text-sm sm:text-lg mb-1">وفر 50%</h3>
                <p className="text-xs sm:text-sm text-sketch-pencil">على جميع الباقات</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="sketch-card bg-white p-4 sm:p-6 text-center"
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 bg-gold-100 sketch-border-sm border-gold-400 flex items-center justify-center">
                  <Crown className="w-6 h-6 sm:w-8 sm:h-8 text-gold-600" />
                </div>
                <h3 className="font-bold text-sketch-ink text-sm sm:text-lg mb-1">عضوية مجانية</h3>
                <p className="text-xs sm:text-sm text-sketch-pencil">لمدة سنة كاملة</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="sketch-card bg-white p-4 sm:p-6 text-center"
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 bg-success-100 sketch-border-sm border-success-400 flex items-center justify-center">
                  <Rocket className="w-6 h-6 sm:w-8 sm:h-8 text-success-600" />
                </div>
                <h3 className="font-bold text-sketch-ink text-sm sm:text-lg mb-1">ابدأ فوراً</h3>
                <p className="text-xs sm:text-sm text-sketch-pencil">7 مقاعد متبقية</p>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="mt-6 sm:mt-8 text-center relative z-10"
            >
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="sketch-button bg-white text-accent-600 border-white hover:bg-gray-100 text-lg sm:text-xl py-4 px-8"
                >
                  <Gift className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span>احصل على الخصم الآن!</span>
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-16 px-3 sm:px-4 relative z-10">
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
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-sketch-ink mb-2 sm:mb-4 font-cairo">
              اكسب العضوية المميزة مجاناً! 🎁
            </h2>
            <p className="text-sm sm:text-xl text-sketch-pencil max-w-2xl mx-auto">
              سجل الآن قبل إطلاق المنصة واحصل على مزايا حصرية لن تتكرر
            </p>
          </motion.div>

          <div className="sketch-card p-4 sm:p-6 lg:p-8 bg-gold-50 border-gold-400 shadow-sketch-lg">
            <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
              {earlyBirdBenefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-3 sm:gap-4 bg-white sketch-border-sm p-3 sm:p-4"
                >
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-success-100 sketch-border-sm border-success-400 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-success-600" />
                  </div>
                  <span className="font-medium text-sketch-ink text-xs sm:text-base">{benefit}</span>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-6 sm:mt-8 text-center">
              <Link to="/register" className="inline-block w-full sm:w-auto">
                <motion.button
                  whileHover={{ x: -3, y: -3 }}
                  whileTap={{ x: 2, y: 2 }}
                  className="sketch-button bg-gold-500 border-gold-700 text-sm sm:text-lg py-3 sm:py-4 px-5 sm:px-8 w-full sm:w-auto justify-center"
                >
                  <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="hidden sm:inline">احصل على العضوية المميزة الآن</span>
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

      <section className="py-8 sm:py-12 px-3 sm:px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4">
            {trustSignals.map((signal, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="sketch-card flex items-center gap-2 sm:gap-3 p-2 sm:p-4"
              >
                <signal.icon className="w-4 h-4 sm:w-5 sm:h-5 text-success-500 flex-shrink-0" />
                <span className="text-xs sm:text-sm text-sketch-ink">{signal.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-16 px-3 sm:px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="sketch-card bg-sketch-ink p-5 sm:p-8 lg:p-10 text-center text-white"
          >
            <div className="sketch-badge-danger inline-flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 mb-4 sm:mb-6">
              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="font-bold text-xs sm:text-sm">العرض ينتهي قريباً</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 font-cairo">
              جاهز لتحقيق حلمك؟ 🚀
            </h2>
            <p className="text-sm sm:text-xl text-gray-400 mb-5 sm:mb-8 max-w-xl mx-auto">
              سجل الآن واحصل على خصومات حصرية تصل إلى 50% + جلسة مجانية
            </p>
            <Link to="/register" className="inline-block w-full sm:w-auto">
              <motion.button
                whileHover={{ x: -3, y: -3 }}
                whileTap={{ x: 2, y: 2 }}
                className="sketch-button-success text-sm sm:text-lg py-3 sm:py-4 px-6 sm:px-10 w-full sm:w-auto justify-center"
              >
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6" />
                احجز مقعدك الآن
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </motion.button>
            </Link>
            
            <p className="text-gray-500 text-xs sm:text-sm mt-4 sm:mt-6">
              لا يتطلب بطاقة ائتمان — التسجيل مجاني
            </p>
          </motion.div>
        </div>
      </section>

      <footer className="relative z-10 bg-sketch-ink text-white py-6 sm:py-10 px-3 sm:px-4">
        <div className="sketch-line w-full mb-4 sm:mb-8 opacity-20" />
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center gap-4 sm:gap-6 text-center md:flex-row md:justify-between md:text-right">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary-500 sketch-border-sm flex items-center justify-center">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <span className="font-bold text-base sm:text-xl font-cairo">عربي مع إنجليزي</span>
            </div>
            <div className="flex items-center gap-4 sm:gap-6 text-gray-400 text-sm sm:text-base">
              <Link to="/terms" className="hover:text-white transition-colors">الشروط والأحكام</Link>
              <Link to="/privacy" className="hover:text-white transition-colors">سياسة الخصوصية</Link>
              <Link to="/contact" className="hover:text-white transition-colors">تواصل معنا</Link>
            </div>
            <p className="text-gray-500 text-xs sm:text-sm">  © 2026 جميع الحقوق محفوظة</p>
          </div>
        </div>
      </footer>
    </div>
    </div>
  );
};

export default Welcome;
