import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../components/ui/Logo';

const Privacy: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 dark:from-dark-900 dark:to-dark-800 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl p-8"
        >
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-500 rounded-full mb-4">
              <Logo size="lg" className="w-10 h-10" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              سياسة الخصوصية
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              منصة عربي مع إنجليزي
            </p>
          </div>

          {/* Content */}
          <div className="prose prose-lg max-w-none text-gray-700 dark:text-gray-300 space-y-6">
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary-500" />
                1. المعلومات التي نجمعها
              </h2>
              <p>
                نجمع المعلومات التالية عند استخدامك للمنصة:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>المعلومات الشخصية: الاسم، البريد الإلكتروني، رقم الهاتف</li>
                <li>معلومات التعلم: التقدم في الكورسات، النتائج، الإحصائيات</li>
                <li>المعلومات التقنية: عنوان IP، نوع المتصفح، نظام التشغيل</li>
                <li>ملفات تعريف الارتباط لتحسين تجربة الاستخدام</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                2. كيف نستخدم معلوماتك
              </h2>
              <p>
                نستخدم المعلومات المجمعة للأغراض التالية:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>تقديم الخدمات التعليمية وتخصيصها</li>
                <li>متابعة تقدمك التعليمي وتقديم التوصيات</li>
                <li>التواصل معك بخصوص الخدمات والتحديثات</li>
                <li>تحسين المنصة وتطوير خدمات جديدة</li>
                <li>معالجة المدفوعات والاشتراكات</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                3. مشاركة المعلومات
              </h2>
              <p>
                لا نبيع أو نؤجر معلوماتك الشخصية لأطراف ثالثة. قد نشارك المعلومات في الحالات التالية:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>مع مقدمي الخدمات الذين يساعدوننا في تشغيل المنصة</li>
                <li>عند الحاجة للامتثال للقوانين أو الأوامر القضائية</li>
                <li>لحماية حقوقنا أو حقوق المستخدمين الآخرين</li>
                <li>في حالة بيع أو دمج الشركة (بعد إشعارك)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                4. أمان المعلومات
              </h2>
              <p>
                نتخذ إجراءات أمنية متقدمة لحماية معلوماتك:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>تشفير البيانات أثناء النقل والتخزين</li>
                <li>استخدام خوادم آمنة ومحمية</li>
                <li>مراقبة مستمرة للأنشطة المشبوهة</li>
                <li>تحديث أنظمة الأمان بانتظام</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                5. حقوقك
              </h2>
              <p>
                لديك الحقوق التالية بخصوص معلوماتك الشخصية:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>الوصول إلى معلوماتك الشخصية</li>
                <li>تصحيح أو تحديث المعلومات غير الصحيحة</li>
                <li>حذف حسابك ومعلوماتك</li>
                <li>تقييد معالجة معلوماتك</li>
                <li>نقل معلوماتك إلى خدمة أخرى</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                6. ملفات تعريف الارتباط
              </h2>
              <p>
                نستخدم ملفات تعريف الارتباط (Cookies) لـ:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>تذكر تفضيلاتك وإعداداتك</li>
                <li>تحليل استخدام المنصة</li>
                <li>تحسين الأداء والوظائف</li>
                <li>عرض محتوى مخصص</li>
              </ul>
              <p className="mt-2">
                يمكنك إدارة ملفات تعريف الارتباط من خلال إعدادات متصفحك.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                7. الاحتفاظ بالبيانات
              </h2>
              <p>
                نحتفظ بمعلوماتك طالما كان حسابك نشطاً أو حسب الحاجة لتقديم الخدمات. 
                بعد حذف الحساب، قد نحتفظ ببعض المعلومات للأغراض القانونية أو التشغيلية.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                8. التحديثات
              </h2>
              <p>
                قد نحدث هذه السياسة من وقت لآخر. سنشعرك بأي تغييرات مهمة عبر 
                البريد الإلكتروني أو من خلال إشعار في المنصة.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                9. التواصل
              </h2>
              <p>
                لأي استفسارات حول سياسة الخصوصية أو لممارسة حقوقك:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>البريد الإلكتروني: privacy@arabicwithenglish.com</li>
                <li>الهاتف: +966 50 123 4567</li>
                <li>العنوان: الرياض، المملكة العربية السعودية</li>
              </ul>
            </section>
          </div>

          {/* Back Button */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-dark-600">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-500 font-medium"
            >
              <ArrowRight className="w-4 h-4" />
              العودة للتسجيل
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Privacy;