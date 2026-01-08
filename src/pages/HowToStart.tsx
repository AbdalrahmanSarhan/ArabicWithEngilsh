import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, MessageCircle, UserCheck, Rocket,
  ChevronLeft, Moon, Sun, ArrowRight, Clock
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
      color: 'primary'
    },
    {
      number: 2,
      icon: UserCheck,
      title: 'احصل على استشارة مجانية وخطة مخصصة',
      duration: '30 دقيقة',
      description: 'سيقوم أحد خبرائنا بالتواصل معك لجدولة جلسة استشارية مجانية. خلال هذه الجلسة، سنقوم بتقييم دقيق لمستواك ونقاط قوتك وضعفك، ثم نصمم لك خطة تعلم مخصصة.',
      color: 'secondary'
    },
    {
      number: 3,
      icon: Rocket,
      title: 'ابدأ دروسك التفاعلية المباشرة',
      duration: 'حسب جدولك',
      description: 'ابدأ فوراً في حضور جلساتك المباشرة مع مدربك المخصص. استمتع بمرونة كاملة في تحديد المواعيد وابدأ في تحقيق تقدم ملموس من اليوم الأول.',
      color: 'success'
    }
  ];

  const getColorClasses = (color: string) => {
    const colors: { [key: string]: { bg: string; border: string; text: string; light: string } } = {
      primary: { bg: 'bg-primary-500', border: 'border-primary-300', text: 'text-primary-600', light: 'bg-primary-50' },
      secondary: { bg: 'bg-secondary-500', border: 'border-secondary-300', text: 'text-secondary-600', light: 'bg-secondary-50' },
      success: { bg: 'bg-success-500', border: 'border-success-300', text: 'text-success-600', light: 'bg-success-50' }
    };
    return colors[color] || colors.primary;
  };

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen doodle-bg" dir="rtl">
        <header className="bg-sketch-paper/95 dark:bg-dark-900/95 backdrop-blur-sm sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-primary-500 sketch-border flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-lg text-sketch-ink dark:text-white">عربي مع إنجليزي</span>
            </Link>
            <div className="flex items-center gap-3">
              <button onClick={toggleTheme} className="w-10 h-10 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center">
                {theme === 'dark' ? <Sun className="w-5 h-5 text-gold-500" /> : <Moon className="w-5 h-5 text-sketch-ink" />}
              </button>
              <Link to="/" className="sketch-button-secondary text-sm py-2 px-4">
                <ArrowRight className="w-4 h-4" />
                الرئيسية
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl font-bold text-sketch-ink dark:text-white mb-4">كيف تبدأ معنا الآن؟</h1>
            <p className="text-xl text-sketch-pencil dark:text-gray-400">رحلتك نحو الإتقان في 3 خطوات بسيطة</p>
            <p className="text-lg text-primary-600 mt-2">ابدأ رحلتك التعليمية اليوم. لا داعي لانتظار إطلاق المنصة!</p>
          </motion.div>

          <div className="relative">
            <div className="absolute right-8 top-0 bottom-0 w-1 bg-gray-200 dark:bg-dark-600 hidden md:block" style={{ transform: 'translateX(50%)' }}></div>
            
            <div className="space-y-8">
              {steps.map((step, index) => {
                const colorClasses = getColorClasses(step.color);
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                    className="relative"
                  >
                    <div className="md:flex items-start gap-8">
                      <div className="hidden md:flex flex-col items-center">
                        <div className={`w-16 h-16 ${colorClasses.bg} sketch-border flex items-center justify-center text-white text-2xl font-bold z-10`}>
                          {step.number}
                        </div>
                      </div>
                      
                      <div className={`flex-1 sketch-card p-6 ${colorClasses.light} ${colorClasses.border}`}>
                        <div className="flex items-start gap-4">
                          <div className={`md:hidden w-12 h-12 ${colorClasses.bg} sketch-border-sm flex items-center justify-center text-white text-xl font-bold flex-shrink-0`}>
                            {step.number}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <step.icon className={`w-6 h-6 ${colorClasses.text}`} />
                              <h3 className="text-xl font-bold text-sketch-ink dark:text-white">{step.title}</h3>
                            </div>
                            <div className="flex items-center gap-2 mb-3">
                              <Clock className="w-4 h-4 text-sketch-pencil" />
                              <span className="text-sm text-sketch-pencil">المدة: {step.duration}</span>
                            </div>
                            <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed">
                              {step.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="text-center mt-16"
          >
            <div className="sketch-card p-8 bg-gradient-to-br from-gold-50 to-secondary-50 border-gold-400">
              <h3 className="text-2xl font-bold text-sketch-ink mb-4">جاهز لبدء الخطوة الأولى؟</h3>
              <p className="text-sketch-pencil mb-6">لا تنتظر أكثر - ابدأ رحلتك نحو إتقان اللغة الإنجليزية اليوم</p>
              <Link to="/register">
                <motion.button
                  whileHover={{ x: -3, y: -3 }}
                  whileTap={{ x: 2, y: 2 }}
                  className="sketch-button-success text-lg py-4 px-10"
                >
                  <Rocket className="w-5 h-5" />
                  سجل اهتمامك الآن
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </main>

        <footer className="bg-sketch-ink text-white py-8 px-4 mt-12">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-500 sketch-border-sm flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold">عربي مع إنجليزي</span>
            </div>
            <div className="flex items-center gap-6 text-gray-400 text-sm">
              <Link to="/about" className="hover:text-white">من نحن</Link>
              <Link to="/faq" className="hover:text-white">الأسئلة الشائعة</Link>
              <Link to="/terms" className="hover:text-white">الشروط</Link>
              <Link to="/contact" className="hover:text-white">تواصل معنا</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default HowToStart;
