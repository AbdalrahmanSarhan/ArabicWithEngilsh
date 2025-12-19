import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, Award, Zap, 
  ChevronLeft, Play, Star, Users, Globe,
  GraduationCap, CheckCircle, ArrowLeft
} from 'lucide-react';
import Logo from '../components/ui/Logo';

const Welcome: React.FC = () => {
  const features = [
    { 
      icon: BookOpen, 
      title: 'دروس تفاعلية', 
      desc: 'تعلم من خلال دروس ممتعة ومصممة خصيصاً للناطقين بالعربية',
      color: 'bg-blue-500'
    },
    { 
      icon: MessageCircle, 
      title: 'محادثات واقعية', 
      desc: 'تدرب على المحادثة مع سيناريوهات من الحياة اليومية',
      color: 'bg-green-500'
    },
    { 
      icon: Award, 
      title: 'شهادات معتمدة', 
      desc: 'احصل على شهادات تثبت مستواك في اللغة الإنجليزية',
      color: 'bg-purple-500'
    },
    { 
      icon: Zap, 
      title: 'تعلم سريع', 
      desc: 'طرق تعليمية حديثة تساعدك على التقدم بسرعة',
      color: 'bg-orange-500'
    }
  ];

  const stats = [
    { number: '+10,000', label: 'طالب نشط', icon: Users },
    { number: '+500', label: 'درس تفاعلي', icon: BookOpen },
    { number: '+50', label: 'كورس متكامل', icon: GraduationCap },
    { number: '4.9', label: 'تقييم الطلاب', icon: Star }
  ];

  const levels = [
    { level: 'مبتدئ', desc: 'ابدأ من الصفر', color: 'from-green-400 to-green-600' },
    { level: 'متوسط', desc: 'طور مهاراتك', color: 'from-blue-400 to-blue-600' },
    { level: 'متقدم', desc: 'أتقن اللغة', color: 'from-purple-400 to-purple-600' }
  ];

  const testimonials = [
    { name: 'سارة أحمد', text: 'أفضل منصة لتعلم الإنجليزية! تقدمت كثيراً خلال شهرين فقط', rating: 5 },
    { name: 'محمد علي', text: 'الدروس ممتعة والمحادثات ساعدتني كثيراً في العمل', rating: 5 },
    { name: 'فاطمة حسن', text: 'أنصح الجميع بهذه المنصة الرائعة', rating: 5 }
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
              className="px-5 py-2.5 text-gray-700 dark:text-gray-300 hover:text-primary-500 font-medium transition-colors"
            >
              تسجيل الدخول
            </Link>
            <Link 
              to="/register" 
              className="px-5 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-medium transition-colors"
            >
              ابدأ مجاناً
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-right"
            >
              <div className="inline-flex items-center gap-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-4 py-2 rounded-full mb-6">
                <Zap className="w-4 h-4" />
                <span className="text-sm font-medium">أكثر من 10,000 طالب يتعلمون معنا</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
                ابدأ رحلتك في
                <span className="text-primary-500 block mt-2">تعلم الإنجليزية</span>
              </h1>
              
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
                منصة تعليمية متكاملة مصممة خصيصاً للناطقين بالعربية. 
                تعلم بطريقة ممتعة وفعالة من خلال دروس تفاعلية ومحادثات واقعية.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <Link to="/register">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary-500/30 transition-all"
                  >
                    ابدأ التعلم مجاناً
                    <ChevronLeft className="w-5 h-5" />
                  </motion.button>
                </Link>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 bg-white dark:bg-dark-700 text-gray-700 dark:text-white px-6 py-4 rounded-xl font-medium border border-gray-200 dark:border-dark-600 hover:border-primary-300 transition-all"
                >
                  <Play className="w-5 h-5 text-primary-500" />
                  شاهد كيف نعمل
                </motion.button>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex -space-x-3 rtl:space-x-reverse">
                  {['أ', 'م', 'س', 'ف', 'ع'].map((letter, i) => (
                    <div 
                      key={i} 
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 border-2 border-white dark:border-dark-800 flex items-center justify-center text-white text-sm font-bold"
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
                  <p className="text-gray-600 dark:text-gray-400">+5000 تقييم إيجابي</p>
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
                  <div className="bg-white dark:bg-dark-800 rounded-2xl p-6 mb-4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-green-500" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">درس اليوم</p>
                        <p className="text-sm text-gray-500">المحادثة في المطعم</p>
                      </div>
                    </div>
                    <div className="h-2 bg-gray-100 dark:bg-dark-600 rounded-full overflow-hidden">
                      <div className="h-full w-3/4 bg-gradient-to-r from-green-400 to-green-600 rounded-full"></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">75% مكتمل</p>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    {levels.map((item, i) => (
                      <div key={i} className={`bg-gradient-to-br ${item.color} rounded-xl p-4 text-white text-center`}>
                        <p className="font-bold">{item.level}</p>
                        <p className="text-xs opacity-80">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-yellow-400 rounded-full opacity-20 blur-2xl"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-primary-400 rounded-full opacity-20 blur-2xl"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white dark:bg-dark-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-2xl mb-4">
                  <stat.icon className="w-7 h-7 text-primary-500" />
                </div>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stat.number}</h3>
                <p className="text-gray-600 dark:text-gray-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              لماذا تختار منصتنا؟
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              نقدم لك أفضل تجربة تعليمية مع ميزات متقدمة تساعدك على التعلم بسرعة وفعالية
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
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-primary-500 to-primary-700">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              ماذا يقول طلابنا؟
            </h2>
            <p className="text-xl text-primary-100 max-w-2xl mx-auto">
              آراء حقيقية من طلاب يتعلمون معنا يومياً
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
                  <span className="font-medium text-gray-900 dark:text-white">
                    {testimonial.name}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-gray-900 to-gray-800 dark:from-dark-700 dark:to-dark-800 rounded-3xl p-12 text-center relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-full">
              <div className="absolute top-10 right-10 w-32 h-32 bg-primary-500 rounded-full opacity-10 blur-3xl"></div>
              <div className="absolute bottom-10 left-10 w-40 h-40 bg-purple-500 rounded-full opacity-10 blur-3xl"></div>
            </div>
            
            <div className="relative z-10">
              <Globe className="w-16 h-16 text-primary-400 mx-auto mb-6" />
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                جاهز لبدء رحلتك؟
              </h2>
              <p className="text-xl text-gray-400 mb-8 max-w-xl mx-auto">
                انضم لآلاف الطلاب الذين يتعلمون الإنجليزية معنا وابدأ رحلتك اليوم
              </p>
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-10 py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary-500/30 transition-all"
                >
                  سجل الآن مجاناً
                  <ArrowLeft className="w-5 h-5" />
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-dark-950 text-white py-12 px-4">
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
            <p className="text-gray-500">
              © 2024 عربي مع إنجليزي. جميع الحقوق محفوظة.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Welcome;
