import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, UserCheck, Rocket,
  ChevronLeft, Moon, Sun, ArrowRight, Clock, CheckCircle,
  Sparkles, Calendar, Headphones, Trophy
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const HowToStart: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  const steps = [
    {
      number: 1,
      icon: MessageCircle,
      title: 'تواصل معنا وحدد أهدافك',
      duration: '5 دقائق',
      description: 'املأ نموذج الاهتمام على موقعنا أو تواصل معنا مباشرة. أخبرنا عن مستواك الحالي، وما الذي تطمح لتحقيقه من خلال تعلم اللغة الإنجليزية.',
      gradient: 'from-emerald-400 to-teal-500',
      highlights: ['نموذج بسيط', 'استجابة سريعة', 'بدون التزام']
    },
    {
      number: 2,
      icon: UserCheck,
      title: 'استشارة مجانية وخطة مخصصة',
      duration: '30 دقيقة',
      description: 'سيقوم أحد خبرائنا بالتواصل معك لجدولة جلسة استشارية مجانية. خلال هذه الجلسة، سنقوم بتقييم دقيق لمستواك ونقاط قوتك وضعفك، ثم نصمم لك خطة تعلم مخصصة.',
      gradient: 'from-purple-400 to-violet-500',
      highlights: ['تقييم شامل', 'خطة مخصصة', 'نصائح مجانية']
    },
    {
      number: 3,
      icon: Rocket,
      title: 'ابدأ دروسك التفاعلية',
      duration: 'حسب جدولك',
      description: 'ابدأ فوراً في حضور جلساتك المباشرة مع مدربك المخصص. استمتع بمرونة كاملة في تحديد المواعيد وابدأ في تحقيق تقدم ملموس من اليوم الأول.',
      gradient: 'from-amber-400 to-orange-500',
      highlights: ['مواعيد مرنة', 'مدرب مخصص', 'تقدم مضمون']
    }
  ];

  const benefits = [
    { icon: Calendar, title: 'مرونة كاملة', desc: 'اختر المواعيد التي تناسبك' },
    { icon: Headphones, title: 'دعم متواصل', desc: 'نحن معك في كل خطوة' },
    { icon: Trophy, title: 'نتائج مضمونة', desc: 'تحسن ملموس خلال أسابيع' }
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900" dir="rtl">
        
        {/* Decorative Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-emerald-200/30 dark:bg-emerald-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-1/4 w-80 h-80 bg-teal-200/30 dark:bg-teal-500/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 right-0 w-72 h-72 bg-purple-200/20 dark:bg-purple-500/10 rounded-full blur-3xl"></div>
        </div>

        {/* Header */}
        <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl sticky top-0 z-50 border-b border-gray-200/50 dark:border-gray-700/50">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/25 group-hover:shadow-xl group-hover:shadow-primary-500/30 transition-all">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900 dark:text-white">عربي مع إنجليزي</span>
            </Link>
            <div className="flex items-center gap-3">
              <button onClick={toggleTheme} className="w-11 h-11 rounded-xl bg-gray-100 dark:bg-slate-800 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors">
                {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-slate-600" />}
              </button>
              <Link to="/" className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors text-gray-700 dark:text-gray-300 font-medium">
                <ArrowRight className="w-4 h-4" />
                الرئيسية
              </Link>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-6xl mx-auto px-4 py-16">
          
          {/* Hero Section */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="text-center mb-20"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-200 dark:border-emerald-800 mb-6"
            >
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">ابدأ اليوم - لا تنتظر المنصة!</span>
            </motion.div>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="text-gray-900 dark:text-white">كيف </span>
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">تبدأ؟</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
              رحلتك نحو إتقان الإنجليزية في <span className="font-bold text-emerald-600">3 خطوات</span> بسيطة
            </p>
          </motion.div>

          {/* Steps Section */}
          <div className="relative mb-20">
            {/* Connection Line */}
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-emerald-200 via-purple-200 to-amber-200 dark:from-emerald-800 dark:via-purple-800 dark:to-amber-800 transform -translate-y-1/2 rounded-full" style={{ top: '120px' }}></div>
            
            <div className="grid lg:grid-cols-3 gap-8">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.2 }}
                  className="relative"
                >
                  {/* Step Number Badge */}
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className={`w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center text-white text-3xl font-bold shadow-2xl relative z-10`}
                  >
                    {step.number}
                  </motion.div>

                  {/* Card */}
                  <motion.div
                    whileHover={{ y: -8, scale: 1.02 }}
                    className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-3xl p-8 shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-700 h-full"
                  >
                    {/* Icon */}
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center mb-5 shadow-lg`}>
                      <step.icon className="w-7 h-7 text-white" />
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{step.title}</h3>

                    {/* Duration */}
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-slate-700 mb-4">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-600 dark:text-gray-400 font-medium">{step.duration}</span>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-5">{step.description}</p>

                    {/* Highlights */}
                    <div className="space-y-2">
                      {step.highlights.map((highlight, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <CheckCircle className={`w-5 h-5 ${index === 0 ? 'text-emerald-500' : index === 1 ? 'text-purple-500' : 'text-amber-500'}`} />
                          <span className="text-gray-700 dark:text-gray-300 text-sm font-medium">{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Benefits Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="grid md:grid-cols-3 gap-6 mb-20"
          >
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05 }}
                className="bg-white/70 dark:bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 text-center border border-gray-200/50 dark:border-slate-700/50"
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center">
                  <benefit.icon className="w-7 h-7 text-white" />
                </div>
                <h4 className="font-bold text-gray-900 dark:text-white mb-1">{benefit.title}</h4>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{benefit.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="relative bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 rounded-3xl p-10 md:p-14 text-center overflow-hidden"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNMCAyMGgyME0yMCAwdjIwIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS1vcGFjaXR5PSIuMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3QgZmlsbD0idXJsKCNhKSIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIvPjwvc3ZnPg==')] opacity-50"></div>
            
            <div className="relative z-10">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.1, type: 'spring' }}
                className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center"
              >
                <Rocket className="w-10 h-10 text-white" />
              </motion.div>
              
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">جاهز لبدء الخطوة الأولى؟</h2>
              <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                لا تنتظر أكثر — ابدأ رحلتك نحو إتقان اللغة الإنجليزية اليوم واحصل على عروض حصرية للمسجلين الأوائل
              </p>
              
              <Link to="/register">
                <motion.button
                  whileHover={{ scale: 1.05, y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-white text-emerald-600 font-bold text-lg shadow-2xl shadow-emerald-700/30 hover:shadow-emerald-700/40 transition-all"
                >
                  <Sparkles className="w-6 h-6" />
                  سجل اهتمامك الآن - مجاناً
                  <ChevronLeft className="w-6 h-6" />
                </motion.button>
              </Link>
              
              <p className="text-white/60 text-sm mt-4">بدون التزام • استجابة خلال 24 ساعة</p>
            </div>
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 bg-slate-900 text-white py-10 px-4 mt-16">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg">عربي مع إنجليزي</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-6 text-gray-400">
              <Link to="/about" className="hover:text-white transition-colors">من نحن</Link>
              <Link to="/faq" className="hover:text-white transition-colors">الأسئلة الشائعة</Link>
              <Link to="/terms" className="hover:text-white transition-colors">الشروط</Link>
              <Link to="/privacy" className="hover:text-white transition-colors">الخصوصية</Link>
              <Link to="/contact" className="hover:text-white transition-colors">تواصل معنا</Link>
            </div>
            <p className="text-gray-500 text-sm">© 2026 جميع الحقوق محفوظة</p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default HowToStart;
