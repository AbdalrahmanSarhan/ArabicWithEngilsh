import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, Award, Zap, 
  ChevronLeft, Star, Users, 
  GraduationCap, CheckCircle, Sparkles,
  Clock, Shield, Headphones, Gift
} from 'lucide-react';
import Logo from '../components/ui/Logo';

const Welcome: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const launchDate = new Date('2025-02-15T00:00:00');
    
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
      color: 'bg-blue-500'
    },
    { 
      icon: MessageCircle, 
      title: 'محادثات مع متحدثين أصليين', 
      desc: 'تدرب على مواقف حقيقية من الحياة اليومية',
      color: 'bg-green-500'
    },
    { 
      icon: Award, 
      title: 'شهادات معترف بها', 
      desc: 'أضفها لسيرتك الذاتية وتميز عن الآخرين',
      color: 'bg-purple-500'
    },
    { 
      icon: Zap, 
      title: 'نتائج خلال 30 يوم', 
      desc: 'أو نعيد لك أموالك — ضمان كامل',
      color: 'bg-orange-500'
    }
  ];

  const stats = [
    { number: '5,000+', label: 'طالب مسجل', icon: Users },
    { number: 'حتى 50%', label: 'خصومات حصرية', icon: Gift },
    { number: 'سنة', label: 'عضوية مميزة', icon: Award },
    { number: '4.9', label: 'تقييم الطلاب', icon: Star }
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
    { title: 'التطور الوظيفي', desc: 'اجتاز المقابلات بثقة', gradient: 'from-pink-500 to-purple-500' },
    { title: 'الدراسة في الخارج', desc: 'حقق حلم القبول الجامعي', gradient: 'from-purple-500 to-indigo-500' },
    { title: 'التطوير الشخصي', desc: 'طور مهاراتك وثقتك', gradient: 'from-emerald-500 to-teal-500' },
    { title: 'السفر والهجرة', desc: 'تواصل بثقة حول العالم', gradient: 'from-cyan-500 to-blue-500' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-blue-50 dark:from-dark-900 dark:to-dark-800 font-tajawal">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-100 dark:border-dark-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
              <Logo size="sm" className="w-6 h-6 filter brightness-0 invert" />
            </div>
            <span className="font-bold text-xl text-gray-900 dark:text-white">عربي مع إنجليزي</span>
          </div>
          <div className="flex items-center gap-3">
            <Link 
              to="/login" 
              className="px-5 py-2.5 text-gray-700 dark:text-gray-300 hover:text-primary-500 font-medium transition-colors hidden sm:block"
            >
              تسجيل الدخول
            </Link>
            <Link 
              to="/register" 
              className="px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-xl font-medium transition-all shadow-lg shadow-primary-500/20"
            >
              سجل مجاناً
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-28 pb-16 px-4">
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
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-full mb-6 shadow-lg"
              >
                <Award className="w-4 h-4" />
                <span className="text-sm font-bold">عضوية مميزة + خصومات تصل إلى 50%</span>
              </motion.div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
                حوّل حلمك
                <span className="text-primary-500 block mt-2">إلى واقع</span>
              </h1>
              
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                انضم لـ <span className="font-bold text-primary-500">5,000+ طالب</span> حققوا أهدافهم معنا — من القبول الجامعي إلى الترقية الوظيفية.
              </p>

              <p className="text-lg text-gray-500 dark:text-gray-400 mb-8">
                منصة تعليمية مصممة خصيصاً للناطقين بالعربية مع مدربين متخصصين ونتائج مضمونة.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl shadow-primary-500/30 transition-all"
                  >
                    <Sparkles className="w-5 h-5" />
                    سجل الآن واحصل على الخصم
                    <ChevronLeft className="w-5 h-5" />
                  </motion.button>
                </Link>
              </div>

              <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-dark-700 rounded-xl">
                <div className="flex -space-x-3 rtl:space-x-reverse">
                  {['أ', 'م', 'س', 'ن', 'ع'].map((letter, i) => (
                    <div 
                      key={i} 
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 border-2 border-white dark:border-dark-700 flex items-center justify-center text-white text-sm font-bold"
                    >
                      {letter}
                    </div>
                  ))}
                </div>
                <div className="text-sm">
                  <div className="flex items-center gap-1 text-yellow-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-gray-600 dark:text-gray-400">+5000 طالب انضموا هذا الشهر</p>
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
                <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl p-8 shadow-2xl">
                  <div className="text-center text-white mb-6">
                    <Clock className="w-12 h-12 mx-auto mb-4 opacity-80" />
                    <h3 className="text-xl font-bold mb-2">الإطلاق الكامل قريباً</h3>
                    <p className="text-primary-100">سجل الآن واحصل على خصم 50%</p>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-3 mb-6">
                    {[
                      { value: timeLeft.days, label: 'يوم' },
                      { value: timeLeft.hours, label: 'ساعة' },
                      { value: timeLeft.minutes, label: 'دقيقة' },
                      { value: timeLeft.seconds, label: 'ثانية' }
                    ].map((item, i) => (
                      <div key={i} className="bg-white/20 backdrop-blur-sm rounded-xl p-3 text-center">
                        <p className="text-3xl font-bold text-white">{String(item.value).padStart(2, '0')}</p>
                        <p className="text-xs text-primary-100">{item.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white dark:bg-dark-800 rounded-2xl p-5">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 text-center">ما الذي يحفزك للتعلم؟</p>
                    <div className="grid grid-cols-2 gap-2">
                      {dreams.map((dream, i) => (
                        <div key={i} className={`bg-gradient-to-br ${dream.gradient} rounded-xl p-3 text-white text-center`}>
                          <p className="font-bold text-sm">{dream.title}</p>
                          <p className="text-xs opacity-80">{dream.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-yellow-400 rounded-full opacity-20 blur-2xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-primary-400 rounded-full opacity-20 blur-2xl"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white dark:bg-dark-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6 bg-gray-50 dark:bg-dark-700 rounded-2xl"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl mb-3">
                  <stat.icon className="w-6 h-6 text-primary-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stat.number}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              لماذا نحن مختلفون؟
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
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
                className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-dark-700"
              >
                <div className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-5`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 px-4 bg-gradient-to-br from-primary-500 to-primary-700">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              ماذا يقول طلابنا؟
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
                className="bg-white dark:bg-dark-800 rounded-2xl p-6 shadow-xl"
              >
                <div className="flex items-center gap-1 text-yellow-500 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-4 leading-relaxed">
                  "{testimonial.text}"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold">
                    {testimonial.name[0]}
                  </div>
                  <div>
                    <span className="font-medium text-gray-900 dark:text-white block">
                      {testimonial.name}
                    </span>
                    <span className="text-sm text-gray-500">{testimonial.country}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Early Bird Benefits Section */}
      <section className="py-16 px-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-dark-800 dark:to-dark-900">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-full mb-4">
              <Award className="w-5 h-5" />
              <span className="font-bold">عرض حصري للمسجلين المبكرين</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              اكسب العضوية المميزة مجاناً!
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              سجل الآن قبل إطلاق المنصة واحصل على مزايا حصرية لن تتكرر
            </p>
          </motion.div>

          <div className="bg-white dark:bg-dark-800 rounded-3xl p-8 shadow-xl border-2 border-amber-200 dark:border-amber-900/50">
            <div className="grid md:grid-cols-2 gap-6">
              {earlyBirdBenefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center gap-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-xl"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-medium text-gray-800 dark:text-gray-200">{benefit}</span>
                </motion.div>
              ))}
            </div>
            
            <div className="mt-8 text-center">
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-xl shadow-orange-500/30 transition-all"
                >
                  <Sparkles className="w-5 h-5" />
                  احصل على العضوية المميزة الآن
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
              </Link>
              <p className="text-gray-500 text-sm mt-4">
                العرض متاح فقط للمسجلين قبل إطلاق المنصة
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Signals Section */}
      <section className="py-12 px-4 bg-gray-50 dark:bg-dark-800">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trustSignals.map((signal, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-3 bg-white dark:bg-dark-700 p-4 rounded-xl"
              >
                <signal.icon className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-sm text-gray-700 dark:text-gray-300">{signal.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-dark-700 dark:to-dark-800 rounded-3xl p-10 text-center relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-full">
              <div className="absolute top-10 right-10 w-32 h-32 bg-primary-500 rounded-full opacity-10 blur-3xl"></div>
              <div className="absolute bottom-10 left-10 w-40 h-40 bg-purple-500 rounded-full opacity-10 blur-3xl"></div>
            </div>
            
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white px-4 py-2 rounded-full mb-6">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-bold">العرض ينتهي قريباً</span>
              </div>
              
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                جاهز لتحقيق حلمك؟
              </h2>
              <p className="text-xl text-gray-400 mb-8 max-w-xl mx-auto">
                سجل الآن واحصل على خصومات حصرية تصل إلى 50% + جلسة مجانية
              </p>
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white px-10 py-4 rounded-xl font-bold text-lg shadow-xl shadow-primary-500/30 transition-all"
                >
                  <GraduationCap className="w-6 h-6" />
                  احجز مقعدك الآن
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
              </Link>
              
              <p className="text-gray-500 text-sm mt-6">
                لا يتطلب بطاقة ائتمان — التسجيل مجاني
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-dark-950 text-white py-10 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
                <Logo size="sm" className="w-6 h-6 filter brightness-0 invert" />
              </div>
              <span className="font-bold text-xl">عربي مع إنجليزي</span>
            </div>
            <div className="flex items-center gap-6 text-gray-400">
              <Link to="/terms" className="hover:text-white transition-colors">الشروط والأحكام</Link>
              <Link to="/privacy" className="hover:text-white transition-colors">سياسة الخصوصية</Link>
            </div>
            <p className="text-gray-500 text-sm">
              © 2025 عربي مع إنجليزي. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Welcome;
