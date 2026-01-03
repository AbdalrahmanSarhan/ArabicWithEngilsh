import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, Award, Zap, 
  ChevronLeft, Star, Users, 
  GraduationCap, CheckCircle, Sparkles,
  Clock, Shield, Headphones, Gift, Pencil, Heart
} from 'lucide-react';

const Welcome: React.FC = () => {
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

  const testimonials = [
    { name: 'سارة', country: 'الأردن', text: 'بعد 3 أشهر، حصلت على وظيفة أحلامي!', rating: 5 },
    { name: 'أحمد', country: 'السعودية', text: 'اجتزت IELTS بدرجة 7.5 بفضل المنصة', rating: 5 },
    { name: 'نور', country: 'الإمارات', text: 'أصبحت أتحدث بثقة في اجتماعات العمل', rating: 5 }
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
    <div className="min-h-screen bg-sketch-paper doodle-bg font-tajawal">
      <svg className="fixed inset-0 w-full h-full pointer-events-none opacity-20 z-0" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="sketch-grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.4"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sketch-grid)"/>
      </svg>

      <header className="fixed top-0 left-0 right-0 z-50 bg-sketch-paper/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-500 sketch-border flex items-center justify-center shadow-sketch">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl text-sketch-ink font-cairo">عربي مع إنجليزي</span>
          </div>
          <div className="flex items-center gap-3">
            <Link 
              to="/login" 
              className="px-5 py-2.5 text-sketch-ink hover:text-primary-500 font-medium transition-colors hidden sm:block"
            >
              تسجيل الدخول
            </Link>
            <Link 
              to="/register" 
              className="sketch-button"
            >
              <Pencil className="w-4 h-4" />
              سجل مجاناً
            </Link>
          </div>
        </div>
        <div className="sketch-line w-full" />
      </header>

      <section className="pt-28 pb-16 px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-right"
            >
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 sketch-badge text-base px-5 py-2 mb-6"
              >
                <Award className="w-5 h-5" />
                <span className="font-bold">عضوية مميزة + خصومات تصل إلى 50%</span>
              </motion.div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-sketch-ink leading-tight mb-6 font-cairo">
                <span className="sketch-highlight">حوّل حلمك</span>
                <span className="text-primary-500 block mt-2">إلى واقع ✨</span>
              </h1>
              
              <p className="text-xl text-sketch-pencil mb-6 leading-relaxed">
                كن من <span className="font-bold text-primary-500 sketch-underline">أوائل المنضمين</span> لمنصة تعليمية مصممة خصيصاً للناطقين بالعربية.
              </p>

              <p className="text-lg text-sketch-pencil mb-8">
                مدربون متخصصون، منهج علمي مدروس، ونتائج ملموسة — سجل الآن واحجز مقعدك قبل الإطلاق.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <Link to="/register">
                  <motion.button
                    whileHover={{ x: -3, y: -3 }}
                    whileTap={{ x: 2, y: 2 }}
                    className="sketch-button text-lg py-4 px-8"
                  >
                    <Sparkles className="w-5 h-5" />
                    سجل الآن واحصل على الخصم
                    <ChevronLeft className="w-5 h-5" />
                  </motion.button>
                </Link>
              </div>

              <div className="flex items-center gap-4 sketch-card p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-success-100 sketch-border-sm border-success-500 flex items-center justify-center">
                    <Users className="w-6 h-6 text-success-600" />
                  </div>
                  <div className="text-sm">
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
              className="relative"
            >
              <div className="relative z-10">
                <div className="sketch-card-primary p-8">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 mx-auto mb-4 bg-primary-100 sketch-border-sm border-primary-400 flex items-center justify-center">
                      <Clock className="w-8 h-8 text-primary-600" />
                    </div>
                    <h3 className="text-xl font-bold text-sketch-ink mb-2">الإطلاق الكامل قريباً ⏰</h3>
                    <p className="text-sketch-pencil">سجل الآن واحصل على خصم 50%</p>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-3 mb-6">
                    {[
                      { value: timeLeft.days, label: 'يوم' },
                      { value: timeLeft.hours, label: 'ساعة' },
                      { value: timeLeft.minutes, label: 'دقيقة' },
                      { value: timeLeft.seconds, label: 'ثانية' }
                    ].map((item, i) => (
                      <div key={i} className="bg-white sketch-border-sm p-3 text-center">
                        <p className="text-3xl font-bold text-primary-500">{String(item.value).padStart(2, '0')}</p>
                        <p className="text-xs text-sketch-pencil">{item.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="sketch-card p-5">
                    <p className="text-sm text-sketch-pencil mb-4 text-center">ما الذي يحفزك للتعلم؟</p>
                    <div className="grid grid-cols-2 gap-2">
                      {dreams.map((dream, i) => (
                        <div key={i} className="option-sketch p-3 text-center hover:border-primary-400">
                          <span className="text-2xl block mb-1">{dream.emoji}</span>
                          <p className="font-bold text-sm text-sketch-ink">{dream.title}</p>
                          <p className="text-xs text-sketch-pencil">{dream.desc}</p>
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

      <section className="py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="sketch-card text-center p-6"
              >
                <div className="w-12 h-12 mx-auto mb-3 bg-primary-100 sketch-border-sm border-primary-300 flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary-500" />
                </div>
                <h3 className="text-2xl font-bold text-sketch-ink mb-1">{stat.number}</h3>
                <p className="text-sketch-pencil text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-sketch-ink mb-4 font-cairo">
              <span className="sketch-highlight">لماذا نحن مختلفون؟</span> 🎯
            </h2>
            <p className="text-xl text-sketch-pencil max-w-2xl mx-auto">
              نقدم لك تجربة تعليمية فريدة مع نتائج حقيقية ومضمونة
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="sketch-card p-6"
              >
                <div className="text-4xl mb-4">{feature.emoji}</div>
                <h3 className="text-lg font-bold text-sketch-ink mb-2">
                  {feature.title}
                </h3>
                <p className="text-sketch-pencil text-sm">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="sketch-card bg-primary-500 border-sketch-ink p-10 text-white">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-4 font-cairo">
                ماذا يقول طلابنا؟ ⭐
              </h2>
              <p className="text-xl text-primary-100 max-w-2xl mx-auto">
                نتائج حقيقية من طلاب حققوا أهدافهم معنا
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="sketch-card bg-white p-6"
                >
                  <div className="flex items-center gap-1 text-gold-500 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sketch-ink mb-4 leading-relaxed">
                    "{testimonial.text}"
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 sketch-border-sm border-primary-300 flex items-center justify-center text-primary-600 font-bold">
                      {testimonial.name[0]}
                    </div>
                    <div>
                      <span className="font-medium text-sketch-ink block">
                        {testimonial.name}
                      </span>
                      <span className="text-sm text-sketch-pencil">{testimonial.country}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 sketch-badge text-base px-5 py-2 mb-4">
              <Gift className="w-5 h-5" />
              <span className="font-bold">عرض حصري للمسجلين المبكرين</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-sketch-ink mb-4 font-cairo">
              اكسب العضوية المميزة مجاناً! 🎁
            </h2>
            <p className="text-xl text-sketch-pencil max-w-2xl mx-auto">
              سجل الآن قبل إطلاق المنصة واحصل على مزايا حصرية لن تتكرر
            </p>
          </motion.div>

          <div className="sketch-card p-8 bg-gold-50 border-gold-400 shadow-sketch-lg">
            <div className="grid md:grid-cols-2 gap-4">
              {earlyBirdBenefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4 bg-white sketch-border-sm p-4"
                >
                  <div className="w-10 h-10 bg-success-100 sketch-border-sm border-success-400 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-success-600" />
                  </div>
                  <span className="font-medium text-sketch-ink">{benefit}</span>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-8 text-center">
              <Link to="/register">
                <motion.button
                  whileHover={{ x: -3, y: -3 }}
                  whileTap={{ x: 2, y: 2 }}
                  className="sketch-button bg-gold-500 border-gold-700 text-lg py-4 px-8"
                >
                  <Heart className="w-5 h-5" />
                  احصل على العضوية المميزة الآن
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
              </Link>
              <p className="text-sketch-pencil text-sm mt-4">
                العرض متاح فقط للمسجلين قبل إطلاق المنصة
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trustSignals.map((signal, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="sketch-card flex items-center gap-3 p-4"
              >
                <signal.icon className="w-5 h-5 text-success-500 flex-shrink-0" />
                <span className="text-sm text-sketch-ink">{signal.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="sketch-card bg-sketch-ink p-10 text-center text-white"
          >
            <div className="sketch-badge-danger inline-flex items-center gap-2 px-4 py-2 mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="font-bold">العرض ينتهي قريباً</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold mb-4 font-cairo">
              جاهز لتحقيق حلمك؟ 🚀
            </h2>
            <p className="text-xl text-gray-400 mb-8 max-w-xl mx-auto">
              سجل الآن واحصل على خصومات حصرية تصل إلى 50% + جلسة مجانية
            </p>
            <Link to="/register">
              <motion.button
                whileHover={{ x: -3, y: -3 }}
                whileTap={{ x: 2, y: 2 }}
                className="sketch-button-success text-lg py-4 px-10"
              >
                <GraduationCap className="w-6 h-6" />
                احجز مقعدك الآن
                <ChevronLeft className="w-5 h-5" />
              </motion.button>
            </Link>
            
            <p className="text-gray-500 text-sm mt-6">
              لا يتطلب بطاقة ائتمان — التسجيل مجاني
            </p>
          </motion.div>
        </div>
      </section>

      <footer className="relative z-10 bg-sketch-ink text-white py-10 px-4">
        <div className="sketch-line w-full mb-8 opacity-20" />
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-500 sketch-border-sm flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl font-cairo">عربي مع إنجليزي</span>
            </div>
            <div className="flex items-center gap-6 text-gray-400">
              <Link to="/terms" className="hover:text-white transition-colors">الشروط والأحكام</Link>
              <Link to="/privacy" className="hover:text-white transition-colors">سياسة الخصوصية</Link>
            </div>
            <p className="text-gray-500 text-sm">© 2026 جميع الحقوق محفوظة</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Welcome;
