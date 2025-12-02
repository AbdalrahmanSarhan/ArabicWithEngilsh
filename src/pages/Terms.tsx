import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../components/ui/Logo';

const Terms: React.FC = () => {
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
              الشروط والأحكام
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              منصة عربي مع إنجليزي
            </p>
          </div>

          {/* Content */}
          <div className="prose prose-lg max-w-none text-gray-700 dark:text-gray-300 space-y-6">
            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-500" />
                1. القبول بالشروط
              </h2>
              <p>
                باستخدامك لمنصة "عربي مع إنجليزي"، فإنك توافق على الالتزام بهذه الشروط والأحكام. 
                إذا كنت لا توافق على أي من هذه الشروط، يرجى عدم استخدام المنصة.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                2. الخدمات المقدمة
              </h2>
              <p>
                تقدم المنصة خدمات تعليمية لتعلم اللغة الإنجليزية تشمل:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>كورسات تعليمية متدرجة</li>
                <li>تمارين تفاعلية واختبارات</li>
                <li>محادثات صوتية ونصية</li>
                <li>قاموس تفاعلي</li>
                <li>شهادات إتمام</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                3. حساب المستخدم
              </h2>
              <p>
                أنت مسؤول عن الحفاظ على سرية معلومات حسابك وكلمة المرور. 
                كما أنك مسؤول عن جميع الأنشطة التي تحدث تحت حسابك.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                4. الدفع والاشتراكات
              </h2>
              <p>
                بعض الخدمات قد تتطلب دفع رسوم اشتراك. جميع المدفوعات غير قابلة للاسترداد 
                إلا في الحالات المنصوص عليها في سياسة الاسترداد.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                5. الملكية الفكرية
              </h2>
              <p>
                جميع المحتويات والمواد التعليمية في المنصة محمية بحقوق الطبع والنشر. 
                لا يحق لك نسخ أو توزيع أو تعديل أي من هذه المواد دون إذن مكتوب.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                6. قواعد السلوك
              </h2>
              <p>
                يجب على المستخدمين الالتزام بالسلوك المهذب وعدم:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>نشر محتوى مسيء أو غير لائق</li>
                <li>التحرش بالمستخدمين الآخرين</li>
                <li>انتهاك حقوق الآخرين</li>
                <li>استخدام المنصة لأغراض غير قانونية</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                7. إنهاء الخدمة
              </h2>
              <p>
                نحتفظ بالحق في إنهاء أو تعليق حسابك في حالة انتهاك هذه الشروط 
                أو لأي سبب آخر نراه مناسباً.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                8. تحديث الشروط
              </h2>
              <p>
                قد نقوم بتحديث هذه الشروط من وقت لآخر. سيتم إشعارك بأي تغييرات مهمة 
                عبر البريد الإلكتروني أو من خلال المنصة.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                9. التواصل
              </h2>
              <p>
                للاستفسارات حول هذه الشروط، يمكنك التواصل معنا عبر:
              </p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>البريد الإلكتروني: support@arabicwithenglish.com</li>
                <li>الهاتف: +966 50 123 4567</li>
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

export default Terms;