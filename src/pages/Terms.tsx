import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, BookOpen, CheckCircle, AlertCircle, CreditCard, Shield, Users, RefreshCw, MessageCircle, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const Terms: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  const sections = [
    {
      icon: CheckCircle,
      title: '1. القبول بالشروط',
      content: 'باستخدامك لمنصة "عربي مع إنجليزي"، فإنك توافق على الالتزام بهذه الشروط والأحكام. إذا كنت لا توافق على أي من هذه الشروط، يرجى عدم استخدام المنصة.',
    },
    {
      icon: BookOpen,
      title: '2. الخدمات المقدمة',
      content: 'تقدم المنصة خدمات تعليمية لتعلم اللغة الإنجليزية تشمل:',
      list: ['كورسات تعليمية متدرجة المستويات', 'جلسات محادثة مع مدربين متخصصين', 'تمارين تفاعلية واختبارات تقييمية', 'قاموس تفاعلي شامل', 'شهادات إتمام معتمدة'],
    },
    {
      icon: Users,
      title: '3. حساب المستخدم',
      content: 'أنت مسؤول عن الحفاظ على سرية معلومات حسابك وكلمة المرور. كما أنك مسؤول عن جميع الأنشطة التي تحدث تحت حسابك. يجب إبلاغنا فوراً عن أي استخدام غير مصرح به.',
    },
    {
      icon: CreditCard,
      title: '4. الدفع والاشتراكات',
      content: 'بعض الخدمات قد تتطلب دفع رسوم اشتراك. تفاصيل الدفع:',
      list: ['جميع الأسعار بالدينار الأردني (د.أ)', 'الدفع مقدماً قبل بدء الخدمة', 'ضمان استرداد 100% خلال 7 أيام من بدء الاشتراك', 'الخصومات المبكرة غير قابلة للتحويل'],
    },
    {
      icon: Shield,
      title: '5. الملكية الفكرية',
      content: 'جميع المحتويات والمواد التعليمية في المنصة محمية بحقوق الطبع والنشر. لا يحق لك نسخ أو توزيع أو تعديل أو بيع أي من هذه المواد دون إذن مكتوب مسبق.',
    },
    {
      icon: AlertCircle,
      title: '6. قواعد السلوك',
      content: 'يجب على المستخدمين الالتزام بالسلوك المهذب وعدم:',
      list: ['نشر محتوى مسيء أو غير لائق', 'التحرش بالمستخدمين أو المدربين', 'انتهاك حقوق الآخرين', 'استخدام المنصة لأغراض غير قانونية', 'محاولة اختراق أو تعطيل الخدمة'],
    },
    {
      icon: RefreshCw,
      title: '7. إنهاء الخدمة',
      content: 'نحتفظ بالحق في إنهاء أو تعليق حسابك فوراً في حالة انتهاك هذه الشروط أو لأي سبب آخر نراه مناسباً. في هذه الحالة، لن يكون هناك استرداد للرسوم المدفوعة.',
    },
    {
      icon: MessageCircle,
      title: '8. التواصل',
      content: 'للاستفسارات حول هذه الشروط، يمكنك التواصل معنا عبر:',
      list: ['البريد الإلكتروني: support@arabicwithenglish.com', 'واتساب: +962 79 123 4567', 'صفحة تواصل معنا على الموقع'],
    },
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
    <div className="min-h-screen doodle-bg relative" dir="rtl">
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="sketch-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#3498db" opacity="0.3"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sketch-dots)"/>
      </svg>

      <div className="relative z-10 container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <header className="flex items-center justify-between mb-6 sm:mb-8">
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-500 sketch-border flex items-center justify-center shadow-sketch">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <span className="font-cairo font-bold text-base sm:text-xl text-sketch-ink dark:text-white hidden xs:inline">عربي مع إنجليزي</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 sm:w-10 sm:h-10 sketch-border-sm bg-white dark:bg-dark-800 flex items-center justify-center hover:shadow-sketch transition-all"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-gold-500" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-sketch-ink" />}
            </button>
            <Link to="/" className="sketch-button-secondary text-xs sm:text-sm py-1.5 sm:py-2 px-3 sm:px-4">
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>الرئيسية</span>
            </Link>
          </div>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <div className="sketch-card p-4 sm:p-6 lg:p-8 dark:bg-dark-800 dark:border-dark-600">
            <div className="text-center mb-6 sm:mb-8">
              <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-primary-100 dark:bg-primary-900 sketch-border-sm border-primary-400 flex items-center justify-center">
                <FileText className="w-7 h-7 sm:w-8 sm:h-8 text-primary-600" />
              </div>
              <h1 className="font-cairo text-2xl sm:text-3xl lg:text-4xl font-bold text-sketch-ink dark:text-white mb-2">
                الشروط والأحكام 📜
              </h1>
              <p className="text-sketch-pencil dark:text-gray-400 text-sm sm:text-base">
                آخر تحديث: يناير 2026
              </p>
            </div>

            <div className="space-y-4 sm:space-y-6">
              {sections.map((section, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="sketch-card p-4 sm:p-5 dark:bg-dark-700 dark:border-dark-500"
                >
                  <h2 className="flex items-center gap-2 sm:gap-3 text-base sm:text-lg font-bold text-sketch-ink dark:text-white mb-2 sm:mb-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary-100 dark:bg-primary-900 sketch-border-sm border-primary-300 flex items-center justify-center flex-shrink-0">
                      <section.icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary-600" />
                    </div>
                    <span>{section.title}</span>
                  </h2>
                  <p className="text-sketch-pencil dark:text-gray-300 text-sm sm:text-base leading-relaxed mb-2">
                    {section.content}
                  </p>
                  {section.list && (
                    <ul className="space-y-1.5 sm:space-y-2 mr-4 sm:mr-6">
                      {section.list.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-sketch-pencil dark:text-gray-400">
                          <CheckCircle className="w-4 h-4 text-success-500 flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              ))}
            </div>

            <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t-2 border-dashed border-gray-200 dark:border-dark-600">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
                <Link to="/" className="sketch-button w-full sm:w-auto justify-center">
                  <ArrowRight className="w-4 h-4" />
                  العودة للرئيسية
                </Link>
                <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-sketch-pencil dark:text-gray-400">
                  <Link to="/privacy" className="hover:text-primary-500 transition-colors">سياسة الخصوصية</Link>
                  <Link to="/contact" className="hover:text-primary-500 transition-colors">تواصل معنا</Link>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
    </div>
  );
};

export default Terms;
