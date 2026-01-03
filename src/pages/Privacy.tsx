import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Shield, BookOpen, CheckCircle, Lock, Eye, Database, Key, Bell, Trash2, Globe, Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const Privacy: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  const sections = [
    {
      icon: Database,
      title: '1. المعلومات التي نجمعها',
      content: 'نجمع المعلومات التالية عند استخدامك للمنصة:',
      list: ['المعلومات الشخصية: الاسم، البريد الإلكتروني، رقم الهاتف', 'معلومات التعلم: التقدم في الكورسات، النتائج، الإحصائيات', 'المعلومات التقنية: عنوان IP، نوع المتصفح، نظام التشغيل', 'تفضيلات الاستخدام: أوقات الدراسة، اللغة المفضلة'],
    },
    {
      icon: Eye,
      title: '2. كيف نستخدم معلوماتك',
      content: 'نستخدم المعلومات المجمعة للأغراض التالية:',
      list: ['تقديم الخدمات التعليمية وتخصيصها لك', 'متابعة تقدمك التعليمي وتقديم التوصيات', 'التواصل معك بخصوص الخدمات والتحديثات', 'تحسين المنصة وتطوير خدمات جديدة', 'معالجة المدفوعات والاشتراكات بأمان'],
    },
    {
      icon: Shield,
      title: '3. مشاركة المعلومات',
      content: 'نحن ملتزمون بحماية خصوصيتك. لا نبيع أو نؤجر معلوماتك الشخصية لأطراف ثالثة. قد نشارك المعلومات فقط في الحالات التالية:',
      list: ['مع مقدمي الخدمات الذين يساعدوننا في تشغيل المنصة', 'عند الحاجة للامتثال للقوانين أو الأوامر القضائية', 'لحماية حقوقنا أو حقوق المستخدمين الآخرين'],
    },
    {
      icon: Lock,
      title: '4. أمان المعلومات',
      content: 'نتخذ إجراءات أمنية متقدمة لحماية معلوماتك:',
      list: ['تشفير SSL/TLS لجميع البيانات أثناء النقل', 'تشفير AES-256 للبيانات المخزنة', 'خوادم آمنة مع حماية من الاختراق', 'مراقبة مستمرة على مدار الساعة', 'نسخ احتياطية منتظمة ومشفرة'],
    },
    {
      icon: Key,
      title: '5. حقوقك',
      content: 'لديك الحقوق التالية بخصوص معلوماتك الشخصية:',
      list: ['الوصول إلى معلوماتك الشخصية في أي وقت', 'تصحيح أو تحديث المعلومات غير الصحيحة', 'حذف حسابك ومعلوماتك بشكل كامل', 'تقييد معالجة معلوماتك', 'الاعتراض على استخدام بياناتك للتسويق'],
    },
    {
      icon: Globe,
      title: '6. ملفات تعريف الارتباط',
      content: 'نستخدم ملفات تعريف الارتباط (Cookies) لتحسين تجربتك:',
      list: ['ملفات ضرورية: لعمل الموقع بشكل صحيح', 'ملفات التفضيلات: لتذكر إعداداتك المفضلة', 'ملفات التحليل: لفهم كيفية استخدامك للمنصة', 'يمكنك إدارة الملفات من إعدادات المتصفح'],
    },
    {
      icon: Trash2,
      title: '7. الاحتفاظ بالبيانات',
      content: 'نحتفظ بمعلوماتك طالما كان حسابك نشطاً. بعد حذف الحساب، نحذف بياناتك خلال 30 يوماً، باستثناء المعلومات المطلوبة قانونياً.',
    },
    {
      icon: Bell,
      title: '8. التحديثات والتواصل',
      content: 'قد نحدث هذه السياسة من وقت لآخر. سنشعرك بأي تغييرات مهمة عبر البريد الإلكتروني أو إشعار في المنصة. للاستفسارات: privacy@arabicwithenglish.com',
    },
  ];

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
    <div className="min-h-screen doodle-bg relative" dir="rtl">
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="sketch-dots" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#27ae60" opacity="0.3"/>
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
              <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-success-100 dark:bg-success-900 sketch-border-sm border-success-400 flex items-center justify-center">
                <Shield className="w-7 h-7 sm:w-8 sm:h-8 text-success-600" />
              </div>
              <h1 className="font-cairo text-2xl sm:text-3xl lg:text-4xl font-bold text-sketch-ink dark:text-white mb-2">
                سياسة الخصوصية 🔒
              </h1>
              <p className="text-sketch-pencil dark:text-gray-400 text-sm sm:text-base">
                خصوصيتك أولويتنا — آخر تحديث: يناير 2026
              </p>
            </div>

            <div className="sketch-card-primary p-3 sm:p-4 mb-6 sm:mb-8 dark:bg-primary-900/20">
              <div className="flex items-center gap-3">
                <Lock className="w-6 h-6 text-primary-500 flex-shrink-0" />
                <p className="text-sm sm:text-base text-sketch-ink dark:text-white">
                  <strong>التزامنا:</strong> نحن ملتزمون بحماية بياناتك الشخصية ولا نشاركها أبداً مع أطراف ثالثة لأغراض تسويقية.
                </p>
              </div>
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
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-success-100 dark:bg-success-900 sketch-border-sm border-success-300 flex items-center justify-center flex-shrink-0">
                      <section.icon className="w-4 h-4 sm:w-5 sm:h-5 text-success-600" />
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
                  <Link to="/terms" className="hover:text-primary-500 transition-colors">الشروط والأحكام</Link>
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

export default Privacy;
