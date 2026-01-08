import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, Award, Users, Target, Star, Crown,
  ChevronLeft, Moon, Sun, ArrowRight, Sparkles, Shield, Heart, Globe
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const About: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  const stats = [
    { number: '6,100+', label: 'طالب ناجح', icon: Users },
    { number: '15+', label: 'مدرب محترف', icon: Award },
    { number: '98%', label: 'نسبة الرضا', icon: Heart },
    { number: '50+', label: 'دولة', icon: Globe }
  ];

  const values = [
    { 
      icon: Crown, 
      title: 'التميز', 
      desc: 'نسعى للكمال في كل درس ونلتزم بأعلى معايير الجودة',
      gradient: 'from-amber-400 to-orange-500'
    },
    { 
      icon: Heart, 
      title: 'الشغف', 
      desc: 'نحب ما نفعل ونؤمن بقدرة كل طالب على النجاح',
      gradient: 'from-rose-400 to-pink-500'
    },
    { 
      icon: Shield, 
      title: 'الثقة', 
      desc: 'نبني علاقات طويلة الأمد قائمة على الاحترام والشفافية',
      gradient: 'from-emerald-400 to-teal-500'
    },
    { 
      icon: Sparkles, 
      title: 'الإبداع', 
      desc: 'نبتكر طرقاً جديدة لجعل التعلم ممتعاً وفعالاً',
      gradient: 'from-violet-400 to-purple-500'
    }
  ];

  const teamFeatures = [
    { icon: Award, title: 'شهادات عالمية', desc: 'CELTA, DELTA, TEFL من أعرق المؤسسات', color: 'primary' },
    { icon: Target, title: 'تخصصات متنوعة', desc: 'IELTS, TOEFL, Business English', color: 'secondary' },
    { icon: Users, title: 'خبرة واسعة', desc: 'متوسط 8+ سنوات في التدريس', color: 'success' }
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900" dir="rtl">
        
        {/* Decorative Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-200/30 dark:bg-primary-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-200/30 dark:bg-purple-500/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 right-0 w-72 h-72 bg-amber-200/20 dark:bg-amber-500/10 rounded-full blur-3xl"></div>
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-primary-500/10 to-purple-500/10 border border-primary-200 dark:border-primary-800 mb-6"
            >
              <Crown className="w-5 h-5 text-amber-500" />
              <span className="font-semibold text-primary-600 dark:text-primary-400">الأكاديمية الرائدة للناطقين بالعربية</span>
            </motion.div>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="text-gray-900 dark:text-white">من </span>
              <span className="bg-gradient-to-r from-primary-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">نحن</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
              كسر حواجز اللغة، وبناء جسور المستقبل
            </p>
          </motion.div>

          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 text-center shadow-lg shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-700"
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center">
                  <stat.icon className="w-7 h-7 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stat.number}</div>
                <div className="text-gray-500 dark:text-gray-400 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>

          {/* Mission Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.5 }}
            className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-3xl p-8 md:p-12 mb-8 shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-700"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center shadow-lg shadow-primary-500/25">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">رسالتنا</h2>
            </div>
            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-4">
              في "عربي مع إنجليزي"، نحن لا نُعلّم لغة فحسب، بل نفتح أبواباً لفرص لا حدود لها. انطلقنا من إيمان عميق بأن اللغة الإنجليزية هي مفتاح للنمو الشخصي والمهني، وأن كل ناطق بالعربية يستحق فرصة عادلة لإتقانها بثقة وسهولة.
            </p>
            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
              قبل إطلاق منصتنا الرقمية المتكاملة، نركز اليوم على تقديم جوهر خدمتنا: <span className="font-bold text-primary-600 dark:text-primary-400">تعليم حقيقي وتفاعلي</span> من خلال مدربين محترفين ودروس مصممة خصيصاً لتلبية احتياجاتك.
            </p>
          </motion.div>

          {/* Vision Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.6 }}
            className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-3xl p-8 md:p-12 mb-8 border border-amber-200/50 dark:border-amber-700/30"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/25">
                <Star className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white">رؤيتنا</h2>
            </div>
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              نسعى لنكون الأكاديمية الرائدة في تعليم اللغة الإنجليزية للناطقين بالعربية، من خلال تقديم تجربة تعليمية شخصية ومركزة. نعمل حالياً على بناء منصة رقمية ستجمع بين أفضل المدربين وأحدث التقنيات، ولكن يمكنك البدء في رحلتك التعليمية معنا <span className="font-bold text-emerald-600 dark:text-emerald-400">اليوم</span>.
            </p>
          </motion.div>

          {/* Quote Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 0.7 }}
            className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 md:p-12 mb-16 text-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNMCAyMGgyME0yMCAwdjIwIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS1vcGFjaXR5PSIuMDMiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IGZpbGw9InVybCgjYSkiIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiLz48L3N2Zz4=')] opacity-50"></div>
            <div className="relative z-10">
              <div className="text-6xl text-amber-400 mb-4">"</div>
              <p className="text-xl md:text-2xl text-white/90 leading-relaxed mb-6 max-w-3xl mx-auto">
                هدفنا ليس فقط أن تتحدث الإنجليزية، بل أن تفكر وتبدع بها. ابدأ الآن مع مدربينا، وكن من الأوائل الذين سيختبرون منصتنا المتكاملة عند إطلاقها.
              </p>
              <p className="text-amber-400 font-semibold text-lg">— المؤسس والرئيس التنفيذي</p>
            </div>
          </motion.div>

          {/* Values Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mb-16"
          >
            <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-10">قيمنا الأساسية</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl p-6 text-center shadow-lg hover:shadow-xl transition-all border border-gray-100 dark:border-slate-700"
                >
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${value.gradient} flex items-center justify-center shadow-lg`}>
                    <value.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{value.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{value.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Team Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 1 }}
            className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-3xl p-8 md:p-12 shadow-xl shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-700 mb-16"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">فريقنا</h2>
                <p className="text-gray-500 dark:text-gray-400">نخبة من المدربين المحترفين</p>
              </div>
            </div>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              نحن أكثر من مجرد شركة؛ نحن مجتمع من المعلمين والخبراء الذين يوحدهم هدف واحد: نجاحك.
            </p>
            <div className="grid md:grid-cols-3 gap-6">
              {teamFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 + index * 0.1 }}
                  whileHover={{ scale: 1.03 }}
                  className="bg-gray-50 dark:bg-slate-700/50 rounded-2xl p-6"
                >
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.color === 'primary' ? 'from-primary-500 to-blue-600' : feature.color === 'secondary' ? 'from-purple-500 to-pink-500' : 'from-emerald-500 to-teal-500'} flex items-center justify-center mb-4`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* CTA Section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ delay: 1.2 }} 
            className="text-center"
          >
            <Link to="/register">
              <motion.button 
                whileHover={{ scale: 1.05, y: -3 }} 
                whileTap={{ scale: 0.98 }} 
                className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-gradient-to-r from-primary-500 to-purple-600 text-white font-bold text-lg shadow-xl shadow-primary-500/30 hover:shadow-2xl hover:shadow-primary-500/40 transition-all"
              >
                ابدأ رحلتك معنا الآن
                <ChevronLeft className="w-6 h-6" />
              </motion.button>
            </Link>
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
              <Link to="/faq" className="hover:text-white transition-colors">الأسئلة الشائعة</Link>
              <Link to="/how-to-start" className="hover:text-white transition-colors">كيف تبدأ</Link>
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

export default About;
