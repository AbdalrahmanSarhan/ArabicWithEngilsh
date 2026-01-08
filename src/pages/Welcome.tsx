import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, Award, Star, Users, 
  GraduationCap, CheckCircle, Clock, Shield, 
  Headphones, Pencil, Moon, Sun, ArrowLeft,
  ChevronDown, Phone, Mail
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

  const stats = [
    { number: '+6,100', label: 'طالب ناجح', icon: Users },
    { number: '98%', label: 'نسبة الرضا', icon: Star },
    { number: '+50', label: 'مدرب معتمد', icon: GraduationCap },
    { number: '24/7', label: 'دعم متواصل', icon: Headphones }
  ];

  const features = [
    { 
      icon: GraduationCap, 
      title: 'مدربون معتمدون دولياً', 
      desc: 'حاصلون على شهادات CELTA و DELTA من أفضل الجامعات'
    },
    { 
      icon: MessageCircle, 
      title: 'تعلم تفاعلي', 
      desc: 'جلسات حية مع متابعة شخصية لكل طالب'
    },
    { 
      icon: Award, 
      title: 'نتائج مضمونة', 
      desc: 'تحسن ملموس خلال 30 يوم أو استرد أموالك'
    },
    { 
      icon: Shield, 
      title: 'ضمان الجودة', 
      desc: 'منهج علمي مدروس ومعتمد عالمياً'
    }
  ];

  const testimonials = [
    { 
      name: 'سارة أحمد', 
      role: 'مديرة تسويق', 
      country: 'الأردن', 
      text: 'بعد 3 أشهر فقط، حصلت على وظيفة أحلامي في شركة دولية. المدربون محترفون والمنهج مدروس بعناية.',
      rating: 5
    },
    { 
      name: 'محمد خالد', 
      role: 'طالب ماجستير', 
      country: 'السعودية', 
      text: 'اجتزت IELTS بدرجة 7.5 من أول محاولة. أنصح الجميع بهذه المنصة.',
      rating: 5
    },
    { 
      name: 'نور محمود', 
      role: 'مهندسة برمجيات', 
      country: 'الإمارات', 
      text: 'أصبحت أتحدث بثقة في اجتماعات العمل الدولية. شكراً لفريق عربي مع إنجليزي.',
      rating: 5
    }
  ];

  const faqs = [
    {
      q: 'كيف تتم الدروس؟',
      a: 'تتم الدروس مباشرة عبر Zoom مع مواد تعليمية تفاعلية مصممة خصيصاً لأهدافك.'
    },
    {
      q: 'هل يمكنني التجربة مجاناً؟',
      a: 'نعم، نقدم جلسة استشارية مجانية لتقييم مستواك وتصميم خطة مخصصة لك.'
    },
    {
      q: 'ما ضمان استرداد الأموال؟',
      a: 'إذا لم تلاحظ تحسناً خلال 30 يوم، نعيد لك كامل المبلغ بدون أي أسئلة.'
    },
    {
      q: 'هل أحصل على شهادة؟',
      a: 'نعم، ستحصل على شهادة معتمدة بعد إكمال كل مستوى بنجاح.'
    }
  ];

  const trustPoints = [
    'بدون التزام طويل',
    'ضمان 30 يوم',
    'دعم على مدار الساعة',
    'خصوصية تامة'
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-white dark:bg-slate-900 font-tajawal" dir="rtl">
        
        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-slate-800 dark:text-white">عربي مع إنجليزي</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-slate-600" />}
              </button>
              <Link to="/login" className="hidden sm:block px-4 py-2 text-slate-600 dark:text-slate-300 hover:text-blue-600 transition-colors">
                تسجيل الدخول
              </Link>
              <Link to="/register">
                <button className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2">
                  <Pencil className="w-4 h-4" />
                  سجل الآن
                </button>
              </Link>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="pt-28 pb-16 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              
              {/* Text Content */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-right"
              >
                <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-full text-sm font-medium mb-6">
                  <CheckCircle className="w-4 h-4" />
                  أكثر من 6,100 طالب يثقون بنا
                </div>
                
                <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 dark:text-white leading-tight mb-6">
                  تعلم الإنجليزية
                  <span className="block text-blue-600 mt-2">بثقة واحترافية</span>
                </h1>
                
                <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
                  مدربون معتمدون دولياً، منهج علمي مدروس، ونتائج ملموسة خلال 30 يوماً — 
                  <span className="font-semibold text-slate-800 dark:text-white"> أو استرد أموالك كاملة.</span>
                </p>

                <div className="flex flex-wrap gap-4 mb-8">
                  <Link to="/register">
                    <button className="bg-blue-600 text-white font-semibold py-3.5 px-8 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 text-lg">
                      ابدأ رحلتك الآن
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                  </Link>
                  <button className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium py-3.5 px-6 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                    تعرف علينا أكثر
                  </button>
                </div>

                {/* Trust Points */}
                <div className="flex flex-wrap gap-4">
                  {trustPoints.map((point, i) => (
                    <div key={i} className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      {point}
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Countdown Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-8 border border-slate-200 dark:border-slate-700">
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 mx-auto mb-4 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center">
                      <Clock className="w-7 h-7 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">الإطلاق الرسمي قريباً</h3>
                    <p className="text-slate-500 dark:text-slate-400">سجل الآن واحصل على خصم 50%</p>
                  </div>
                  
                  {/* Countdown */}
                  <div className="grid grid-cols-4 gap-3 mb-6">
                    {[
                      { value: timeLeft.days, label: 'يوم' },
                      { value: timeLeft.hours, label: 'ساعة' },
                      { value: timeLeft.minutes, label: 'دقيقة' },
                      { value: timeLeft.seconds, label: 'ثانية' }
                    ].map((item, i) => (
                      <div key={i} className="bg-white dark:bg-slate-900 rounded-xl p-4 text-center border border-slate-200 dark:border-slate-700">
                        <p className="text-3xl font-bold text-blue-600">{String(item.value).padStart(2, '0')}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{item.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Coupon */}
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 text-center border border-amber-200 dark:border-amber-800">
                    <p className="text-amber-700 dark:text-amber-400 font-medium mb-1">كود الخصم الحصري</p>
                    <p className="text-2xl font-bold text-amber-600 font-mono tracking-wider">NEWYEAR26</p>
                    <p className="text-xs text-amber-600/70 mt-1">خصم 50% حتى نهاية يناير 2026</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 bg-slate-50 dark:bg-slate-800/50 border-y border-slate-200 dark:border-slate-700">
          <div className="max-w-6xl mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center"
                >
                  <div className="w-12 h-12 mx-auto mb-3 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center">
                    <stat.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-3xl font-bold text-slate-800 dark:text-white">{stat.number}</p>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-4">لماذا يختارنا الطلاب؟</h2>
              <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
                نقدم تجربة تعليمية فريدة تجمع بين الخبرة الأكاديمية والتطبيق العملي
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                >
                  <div className="w-12 h-12 mb-4 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center">
                    <feature.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{feature.title}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 px-4 bg-blue-600">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">ماذا يقول طلابنا؟</h2>
              <p className="text-blue-100">نتائج حقيقية من طلاب حققوا أهدافهم</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-xl p-6"
                >
                  <div className="flex items-center gap-1 text-amber-400 mb-4">
                    {[...Array(t.rating)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-slate-700 mb-4 leading-relaxed">"{t.text}"</p>
                  <div className="border-t border-slate-100 pt-4">
                    <p className="font-bold text-slate-800">{t.name}</p>
                    <p className="text-sm text-slate-500">{t.role} • {t.country}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-20 px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-4">أسئلة شائعة</h2>
              <p className="text-slate-600 dark:text-slate-400">إجابات على أكثر الأسئلة شيوعاً</p>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full p-5 flex items-center justify-between text-right hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <span className="font-semibold text-slate-800 dark:text-white">{faq.q}</span>
                    <motion.div
                      animate={{ rotate: openFaq === i ? 180 : 0 }}
                      className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0"
                    >
                      <ChevronDown className="w-4 h-4 text-slate-500" />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-5 pb-5"
                      >
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4 bg-slate-900">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              جاهز لتحقيق حلمك؟
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-xl mx-auto">
              سجل الآن واحصل على خصم 50% + جلسة استشارية مجانية
            </p>
            <Link to="/register">
              <button className="bg-blue-600 text-white font-semibold py-4 px-10 rounded-lg hover:bg-blue-700 transition-colors text-lg inline-flex items-center gap-3">
                ابدأ الآن مجاناً
                <ArrowLeft className="w-5 h-5" />
              </button>
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-900 border-t border-slate-800 py-12 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8 mb-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-bold text-lg text-white">عربي مع إنجليزي</span>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">
                  منصة تعليمية متخصصة في تعليم اللغة الإنجليزية للناطقين بالعربية
                </p>
              </div>
              
              <div>
                <h4 className="font-bold text-white mb-4">روابط سريعة</h4>
                <ul className="space-y-2 text-sm">
                  <li><Link to="/register" className="text-slate-400 hover:text-white transition-colors">سجل الآن</Link></li>
                  <li><Link to="/login" className="text-slate-400 hover:text-white transition-colors">تسجيل الدخول</Link></li>
                  <li><Link to="/contact" className="text-slate-400 hover:text-white transition-colors">تواصل معنا</Link></li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-bold text-white mb-4">تواصل معنا</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Phone className="w-4 h-4" />
                    <span>+962 79 123 4567</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Mail className="w-4 h-4" />
                    <span>info@arabicwithenglish.com</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-slate-500 text-sm">© 2026 عربي مع إنجليزي. جميع الحقوق محفوظة.</p>
              <div className="flex items-center gap-4 text-sm">
                <Link to="/terms" className="text-slate-400 hover:text-white transition-colors">الشروط والأحكام</Link>
                <Link to="/privacy" className="text-slate-400 hover:text-white transition-colors">سياسة الخصوصية</Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Welcome;
