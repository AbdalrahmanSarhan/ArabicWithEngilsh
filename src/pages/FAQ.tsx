import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  BookOpen, ChevronDown, ChevronLeft, Moon, Sun, ArrowRight,
  HelpCircle, MessageCircle, CreditCard, Sparkles, Phone
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const FAQ: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<string>('عن الخدمة الحالية');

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

  const categories = [
    { name: 'عن الخدمة الحالية', icon: MessageCircle, gradient: 'from-primary-500 to-blue-600' },
    { name: 'عن الاشتراك والمدربين', icon: CreditCard, gradient: 'from-purple-500 to-pink-500' }
  ];

  const filteredFAQs = faqItems.filter(item => item.category === activeCategory);

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900" dir="rtl">
        
        {/* Decorative Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-1/4 w-96 h-96 bg-purple-200/30 dark:bg-purple-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-pink-200/30 dark:bg-pink-500/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-0 w-72 h-72 bg-blue-200/20 dark:bg-blue-500/10 rounded-full blur-3xl"></div>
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

        <main className="relative z-10 max-w-5xl mx-auto px-4 py-16">
          
          {/* Hero Section */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="text-center mb-16"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-2xl shadow-purple-500/30"
            >
              <HelpCircle className="w-12 h-12 text-white" />
            </motion.div>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="text-gray-900 dark:text-white">الأسئلة </span>
              <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 bg-clip-text text-transparent">الشائعة</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
              إجابات شاملة على أكثر الأسئلة شيوعاً
            </p>
          </motion.div>

          {/* Category Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap justify-center gap-4 mb-12"
          >
            {categories.map((category) => (
              <motion.button
                key={category.name}
                onClick={() => {
                  setActiveCategory(category.name);
                  setOpenIndex(null);
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-medium transition-all ${
                  activeCategory === category.name
                    ? `bg-gradient-to-r ${category.gradient} text-white shadow-lg`
                    : 'bg-white dark:bg-slate-800/50 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700/50 border border-gray-200 dark:border-slate-700'
                }`}
              >
                <category.icon className="w-5 h-5" />
                {category.name}
              </motion.button>
            ))}
          </motion.div>

          {/* FAQ Items */}
          <motion.div layout className="space-y-4">
            <AnimatePresence>
              {filteredFAQs.map((item, index) => {
                const globalIndex = faqItems.indexOf(item);
                const isOpen = openIndex === globalIndex;
                
                return (
                  <motion.div
                    key={item.question}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white dark:bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-lg shadow-gray-200/50 dark:shadow-none border border-gray-100 dark:border-slate-700 overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenIndex(isOpen ? null : globalIndex)}
                      className="w-full p-6 flex items-center justify-between text-right hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isOpen ? 'bg-gradient-to-br from-purple-500 to-pink-500' : 'bg-gray-100 dark:bg-slate-700'}`}>
                          <span className={`font-bold ${isOpen ? 'text-white' : 'text-gray-500 dark:text-gray-400'}`}>{index + 1}</span>
                        </div>
                        <span className={`font-semibold text-lg ${isOpen ? 'text-purple-600 dark:text-purple-400' : 'text-gray-900 dark:text-white'}`}>
                          {item.question}
                        </span>
                      </div>
                      <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${isOpen ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-gray-100 dark:bg-slate-700'}`}
                      >
                        <ChevronDown className={`w-5 h-5 ${isOpen ? 'text-purple-600' : 'text-gray-500'}`} />
                      </motion.div>
                    </button>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="border-t border-gray-100 dark:border-slate-700"
                        >
                          <div className="p-6 bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-purple-900/10 dark:to-pink-900/10">
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
                              {item.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>

          {/* Contact CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-16 bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-10 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNMCAyMGgyME0yMCAwdjIwIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS1vcGFjaXR5PSIuMDMiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IGZpbGw9InVybCgjYSkiIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiLz48L3N2Zz4=')] opacity-50"></div>
            <div className="relative z-10">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">لم تجد إجابة سؤالك؟</h3>
              <p className="text-gray-400 mb-8 max-w-md mx-auto">فريقنا جاهز للإجابة على جميع استفساراتك على مدار الساعة</p>
              <Link to="/contact">
                <motion.button 
                  whileHover={{ scale: 1.05, y: -3 }} 
                  whileTap={{ scale: 0.98 }} 
                  className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold text-lg shadow-xl shadow-purple-500/30 hover:shadow-2xl hover:shadow-purple-500/40 transition-all"
                >
                  <Phone className="w-5 h-5" />
                  تواصل معنا
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
              </Link>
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

export default FAQ;
