import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, Award, Users, Target, Star,
  ChevronLeft, Moon, Sun, ArrowRight
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const About: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  const teamFeatures = [
    { icon: Award, title: 'مدربون معتمدون', desc: 'حاصلون على شهادات عالمية (CELTA, DELTA, TEFL) وخبرة لا تقل عن 5 سنوات' },
    { icon: Target, title: 'تخصصات متنوعة', desc: 'العمل، الدراسة، أو التحضير للاختبارات (IELTS, TOEFL)' },
    { icon: Users, title: 'نتائج مثبتة', desc: 'ساعدنا أكثر من 6,100 طالب على تحقيق أهدافهم اللغوية' }
  ];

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
            <h1 className="text-4xl font-bold text-sketch-ink dark:text-white mb-4">من نحن</h1>
            <p className="text-xl text-sketch-pencil dark:text-gray-400">كسر حواجز اللغة، وبناء جسور المستقبل</p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="sketch-card p-8 mb-8">
            <h2 className="text-2xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-3">
              <Target className="w-7 h-7 text-primary-500" />
              رسالتنا
            </h2>
            <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed text-lg">
              في "عربي مع إنجليزي"، نحن لا نُعلّم لغة فحسب، بل نفتح أبواباً لفرص لا حدود لها. انطلقنا من إيمان عميق بأن اللغة الإنجليزية هي مفتاح للنمو الشخصي والمهني، وأن كل ناطق بالعربية يستحق فرصة عادلة لإتقانها بثقة وسهولة.
            </p>
            <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed text-lg mt-4">
              قبل إطلاق منصتنا الرقمية المتكاملة، نركز اليوم على تقديم جوهر خدمتنا: <strong className="text-primary-600">تعليم حقيقي وتفاعلي</strong> من خلال مدربين محترفين ودروس مصممة خصيصاً لتلبية احتياجاتك.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="sketch-card p-8 mb-8 bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-300">
            <h2 className="text-2xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-3">
              <Star className="w-7 h-7 text-gold-500" />
              رؤيتنا
            </h2>
            <p className="text-sketch-pencil dark:text-gray-300 leading-relaxed text-lg">
              نسعى لنكون الأكاديمية الرائدة في تعليم اللغة الإنجليزية للناطقين بالعربية، من خلال تقديم تجربة تعليمية شخصية ومركزة. نعمل حالياً على بناء منصة رقمية ستجمع بين أفضل المدربين وأحدث التقنيات، ولكن يمكنك البدء في رحلتك التعليمية معنا <strong className="text-success-600">اليوم</strong>.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="sketch-card p-8 mb-8 bg-gold-50 border-gold-400">
            <blockquote className="text-center">
              <p className="text-xl text-sketch-ink italic leading-relaxed mb-4">
                "هدفنا ليس فقط أن تتحدث الإنجليزية، بل أن تفكر وتبدع بها. ابدأ الآن مع مدربينا، وكن من الأوائل الذين سيختبرون منصتنا المتكاملة عند إطلاقها."
              </p>
              <footer className="text-sketch-pencil font-medium">— المؤسس والرئيس التنفيذي</footer>
            </blockquote>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="sketch-card p-8">
            <h2 className="text-2xl font-bold text-sketch-ink dark:text-white mb-6 flex items-center gap-3">
              <Users className="w-7 h-7 text-secondary-500" />
              فريقنا: نخبة من المدربين المحترفين
            </h2>
            <p className="text-sketch-pencil dark:text-gray-300 mb-6">
              نحن أكثر من مجرد شركة؛ نحن مجتمع من المعلمين والخبراء الذين يوحدهم هدف واحد: نجاحك.
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              {teamFeatures.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="bg-white dark:bg-dark-800 sketch-border-sm p-5"
                >
                  <div className="w-12 h-12 bg-primary-100 sketch-border-sm border-primary-300 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="font-bold text-sketch-ink dark:text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="text-center mt-12">
            <Link to="/register">
              <motion.button whileHover={{ x: -3, y: -3 }} whileTap={{ x: 2, y: 2 }} className="sketch-button text-lg py-4 px-10">
                ابدأ رحلتك معنا الآن
                <ChevronLeft className="w-5 h-5" />
              </motion.button>
            </Link>
          </motion.div>
        </main>

        <footer className="bg-sketch-ink text-white py-8 px-4">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-500 sketch-border-sm flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold">عربي مع إنجليزي</span>
            </div>
            <div className="flex items-center gap-6 text-gray-400 text-sm">
              <Link to="/terms" className="hover:text-white">الشروط</Link>
              <Link to="/privacy" className="hover:text-white">الخصوصية</Link>
              <Link to="/contact" className="hover:text-white">تواصل معنا</Link>
              <Link to="/faq" className="hover:text-white">الأسئلة الشائعة</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default About;
