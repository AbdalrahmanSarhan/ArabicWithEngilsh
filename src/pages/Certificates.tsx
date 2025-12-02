import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Download, Share2, Calendar, CheckCircle, Clock, Star } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Certificates: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('earned');

  const earnedCertificates = [
    {
      id: 1,
      title: 'شهادة إتمام المستوى المبتدئ',
      course: 'أساسيات اللغة الإنجليزية',
      earnedDate: '2024-01-15',
      score: 92,
      validUntil: '2025-01-15',
      certificateId: 'CERT-2024-001',
      status: 'active'
    },
    {
      id: 2,
      title: 'شهادة إتقان المحادثة',
      course: 'المحادثة اليومية',
      earnedDate: '2024-01-10',
      score: 88,
      validUntil: '2025-01-10',
      certificateId: 'CERT-2024-002',
      status: 'active'
    },
    {
      id: 3,
      title: 'شهادة قواعد اللغة',
      course: 'قواعد اللغة الإنجليزية',
      earnedDate: '2023-12-20',
      score: 85,
      validUntil: '2024-12-20',
      certificateId: 'CERT-2023-015',
      status: 'expired'
    }
  ];

  const availableCertificates = [
    {
      id: 4,
      title: 'شهادة المستوى المتوسط',
      course: 'اللغة الإنجليزية المتوسطة',
      requirements: ['إكمال 20 درس', 'اجتياز 5 اختبارات', 'الحصول على 80% كحد أدنى'],
      progress: 65,
      estimatedTime: '3 أسابيع'
    },
    {
      id: 5,
      title: 'شهادة إتقان الكتابة',
      course: 'مهارات الكتابة الإنجليزية',
      requirements: ['إكمال 15 درس', 'كتابة 10 مقالات', 'اجتياز اختبار نهائي'],
      progress: 40,
      estimatedTime: '4 أسابيع'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">الشهادات</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card text-center">
          <Award className="w-8 h-8 text-primary-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">3</h3>
          <p className="text-gray-600 dark:text-gray-400">شهادة مكتسبة</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card text-center">
          <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">2</h3>
          <p className="text-gray-600 dark:text-gray-400">شهادة نشطة</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card text-center">
          <Clock className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">2</h3>
          <p className="text-gray-600 dark:text-gray-400">قيد التحضير</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card text-center">
          <Star className="w-8 h-8 text-purple-500 mx-auto mb-2" />
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">89%</h3>
          <p className="text-gray-600 dark:text-gray-400">متوسط النتائج</p>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-dark-800 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab('earned')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'earned' ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm' : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          الشهادات المكتسبة
        </button>
        <button
          onClick={() => setActiveTab('available')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'available' ? 'bg-white dark:bg-dark-700 text-primary-600 shadow-sm' : 'text-gray-600 dark:text-gray-400'
          }`}
        >
          الشهادات المتاحة
        </button>
      </div>

      {/* Earned Certificates */}
      {activeTab === 'earned' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {earnedCertificates.map((cert, index) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-6 h-6 text-yellow-500" />
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      cert.status === 'active' ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400' :
                      'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                    }`}>
                      {cert.status === 'active' ? 'نشطة' : 'منتهية الصلاحية'}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {cert.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                    {cert.course}
                  </p>
                </div>
              </div>
              
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">تاريخ الحصول:</span>
                  <span>{cert.earnedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">النتيجة:</span>
                  <span className="font-bold text-green-600">{cert.score}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">صالحة حتى:</span>
                  <span>{cert.validUntil}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">رقم الشهادة:</span>
                  <span className="font-mono text-xs">{cert.certificateId}</span>
                </div>
              </div>
              
              <div className="flex gap-2">
                <button className="flex-1 btn-primary flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  تحميل
                </button>
                <button className="flex-1 btn-secondary flex items-center justify-center gap-2">
                  <Share2 className="w-4 h-4" />
                  مشاركة
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Available Certificates */}
      {activeTab === 'available' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {availableCertificates.map((cert, index) => (
            <motion.div
              key={cert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-6 h-6 text-blue-500" />
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full text-xs">
                      قيد التحضير
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {cert.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                    {cert.course}
                  </p>
                </div>
              </div>
              
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600 dark:text-gray-400">التقدم</span>
                  <span className="font-medium">{cert.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-dark-700 rounded-full h-2">
                  <div
                    className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${cert.progress}%` }}
                  />
                </div>
              </div>
              
              <div className="mb-4">
                <h4 className="font-semibold text-sm mb-2">المتطلبات:</h4>
                <ul className="space-y-1">
                  {cert.requirements.map((req, idx) => (
                    <li key={idx} className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary-500 rounded-full" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="flex justify-between items-center text-sm mb-4">
                <span className="text-gray-600 dark:text-gray-400">الوقت المتوقع:</span>
                <span className="font-medium">{cert.estimatedTime}</span>
              </div>
              
              <button className="w-full btn-primary">
                متابعة التحضير
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Certificates;