import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, ChevronDown, ChevronLeft, Moon, Sun, ArrowRight,
  HelpCircle, MessageCircle, CreditCard
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const FAQ: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqItems: FAQItem[] = [
    {
      category: 'عن الخدمة الحالية',
      question: 'هل المنصة الرقمية متاحة الآن؟',
      answer: 'نحن حالياً في مرحلة ما قبل الإطلاق الرسمي للمنصة. في هذه الأثناء، نقدم جميع خدماتنا التعليمية بشكل مباشر وتفاعلي عبر الإنترنت مع مدربينا المحترفين لضمان حصولك على أفضل تجربة تعليمية ممكنة. المشتركون الأوائل سيحصلون على وصول حصري ومميزات خاصة عند إطلاق المنصة.'
    },
    {
      category: 'عن الخدمة الحالية',
      question: 'كيف تتم الدروس حالياً؟',
      answer: 'تتم الدروس بشكل مباشر (Live) عبر برامج مؤتمرات الفيديو مثل Zoom أو Google Meet. ستتلقى مواد تعليمية تفاعلية مصممة خصيصاً لدرسك، وستكون في تواصل مباشر مع مدربك.'
    },
    {
      category: 'عن الخدمة الحالية',
      question: 'ما الذي يميزكم طالما أن المنصة لم تنطلق بعد؟',
      answer: 'تميزنا يكمن في جودة مدربينا ومنهجنا المخصص. نحن لا نبيعك تطبيقاً، بل نوفر لك مدرباً وخبيراً لغوياً يرافقك خطوة بخطوة. هذا التركيز البشري هو ما يضمن تحقيق نتائج حقيقية وسريعة.'
    },
    {
      category: 'عن الاشتراك والمدربين',
      question: 'هل يمكنني تجربة الخدمة مجاناً؟',
      answer: 'بالتأكيد. نحن نقدم جلسة استشارية مجانية في حال قمت بتسجيل بإحدى دوراتنا مع أحد خبرائنا لتقييم مستواك ومناقشة أهدافك، وتصميم خطة مبدئية لك.'
    },
    {
      category: 'عن الاشتراك والمدربين',
      question: 'هل أحصل على شهادة؟',
      answer: 'نعم، بعد إكمال كل مستوى بنجاح، ستحصل على شهادة معتمدة من أكاديمية "عربي مع إنجليزي".'
    },
    {
      category: 'عن الاشتراك والمدربين',
      question: 'كيف يمكنني الدفع؟',
      answer: 'نوفر عدة طرق للدفع تشمل: CliQ (الطريقة الموصى بها)، المحافظ الإلكترونية (زين كاش، أورانج موني)، البطاقات الائتمانية (Visa, Mastercard)، والتحويل البنكي.'
    },
    {
      category: 'عن الاشتراك والمدربين',
      question: 'هل يمكنني إلغاء الاشتراك؟',
      answer: 'نعم، بدون أي التزام يمكنك الإلغاء في أي وقت. كما نقدم ضمان استرداد الأموال خلال 14 يوم إذا لم تكن راضياً عن الخدمة.'
    }
  ];

  const categories = [...new Set(faqItems.map(item => item.category))];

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

        <main className="max-w-4xl mx-auto px-4 py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <div className="w-16 h-16 bg-primary-100 sketch-border border-primary-300 flex items-center justify-center mx-auto mb-4">
              <HelpCircle className="w-8 h-8 text-primary-600" />
            </div>
            <h1 className="text-4xl font-bold text-sketch-ink dark:text-white mb-4">الأسئلة الشائعة</h1>
            <p className="text-xl text-sketch-pencil dark:text-gray-400">إجابات على أكثر الأسئلة شيوعاً</p>
          </motion.div>

          {categories.map((category, catIndex) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: catIndex * 0.1 }}
              className="mb-8"
            >
              <h2 className="text-xl font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
                {category === 'عن الخدمة الحالية' ? <MessageCircle className="w-5 h-5 text-primary-500" /> : <CreditCard className="w-5 h-5 text-secondary-500" />}
                {category}
              </h2>
              <div className="space-y-3">
                {faqItems
                  .filter(item => item.category === category)
                  .map((item, index) => {
                    const globalIndex = faqItems.indexOf(item);
                    const isOpen = openIndex === globalIndex;
                    
                    return (
                      <motion.div
                        key={index}
                        className="sketch-card overflow-hidden"
                      >
                        <button
                          onClick={() => setOpenIndex(isOpen ? null : globalIndex)}
                          className="w-full p-5 flex items-center justify-between text-right hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                        >
                          <span className="font-medium text-sketch-ink dark:text-white">{item.question}</span>
                          <motion.div
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronDown className="w-5 h-5 text-sketch-pencil" />
                          </motion.div>
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="border-t border-gray-200 dark:border-dark-600"
                            >
                              <p className="p-5 text-sketch-pencil dark:text-gray-300 leading-relaxed">
                                {item.answer}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
              </div>
            </motion.div>
          ))}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="sketch-card p-8 bg-gradient-to-br from-primary-50 to-secondary-50 border-primary-300 text-center mt-12"
          >
            <h3 className="text-xl font-bold text-sketch-ink mb-3">لم تجد إجابة سؤالك؟</h3>
            <p className="text-sketch-pencil mb-6">تواصل معنا مباشرة وسنرد عليك في أقرب وقت</p>
            <Link to="/contact">
              <motion.button whileHover={{ x: -3, y: -3 }} whileTap={{ x: 2, y: 2 }} className="sketch-button">
                تواصل معنا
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
              <Link to="/about" className="hover:text-white">من نحن</Link>
              <Link to="/terms" className="hover:text-white">الشروط</Link>
              <Link to="/privacy" className="hover:text-white">الخصوصية</Link>
              <Link to="/contact" className="hover:text-white">تواصل معنا</Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default FAQ;
