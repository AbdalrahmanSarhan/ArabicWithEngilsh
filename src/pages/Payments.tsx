import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Calendar, CheckCircle, Clock, X, DollarSign } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Payment } from '../types';

const Payments: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'history' | 'plans'>('history');

  // Mock data
  const payments: Payment[] = [
    {
      id: 1,
      userId: 1,
      courseId: 1,
      amount: 99,
      status: 'completed',
      paymentMethod: 'credit_card',
      transactionId: 'TXN123456',
      createdAt: '2024-01-15'
    },
    {
      id: 2,
      userId: 1,
      courseId: 2,
      amount: 149,
      status: 'completed',
      paymentMethod: 'paypal',
      transactionId: 'TXN123457',
      createdAt: '2024-01-10'
    },
    {
      id: 3,
      userId: 1,
      courseId: 3,
      amount: 199,
      status: 'pending',
      paymentMethod: 'bank_transfer',
      transactionId: 'TXN123458',
      createdAt: '2024-01-20'
    }
  ];

  const subscriptionPlans = [
    {
      id: 1,
      name: 'الخطة الأساسية',
      nameEn: 'Basic Plan',
      price: 29,
      duration: 'شهرياً',
      features: [
        'الوصول لجميع الكورسات الأساسية',
        'دعم فني محدود',
        'شهادات إنجاز',
        'تمارين تفاعلية'
      ],
      popular: false
    },
    {
      id: 2,
      name: 'الخطة المتقدمة',
      nameEn: 'Premium Plan',
      price: 49,
      duration: 'شهرياً',
      features: [
        'الوصول لجميع الكورسات',
        'دعم فني على مدار الساعة',
        'شهادات معتمدة',
        'جلسات فردية مع المدربين',
        'محتوى حصري',
        'تحليلات متقدمة'
      ],
      popular: true
    },
    {
      id: 3,
      name: 'الخطة الاحترافية',
      nameEn: 'Professional Plan',
      price: 99,
      duration: 'شهرياً',
      features: [
        'جميع مميزات الخطة المتقدمة',
        'دورات خاصة للشركات',
        'تقارير مفصلة',
        'API للتكامل',
        'مدير حساب مخصص'
      ],
      popular: false
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'failed':
        return <X className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'مكتملة';
      case 'pending':
        return 'قيد المعالجة';
      case 'failed':
        return 'فاشلة';
      default:
        return 'غير معروف';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400';
      case 'pending':
        return 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400';
      case 'failed':
        return 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400';
      default:
        return 'bg-gray-50 dark:bg-gray-900/20 text-gray-700 dark:text-gray-400';
    }
  };

  const getPaymentMethodText = (method: string) => {
    switch (method) {
      case 'credit_card':
        return 'بطاقة ائتمان';
      case 'paypal':
        return 'PayPal';
      case 'bank_transfer':
        return 'تحويل بنكي';
      default:
        return method;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">المدفوعات</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">إدارة مدفوعاتك واشتراكاتك</p>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <div className="flex gap-4 border-b border-gray-200 dark:border-dark-700 -mb-6 pb-4">
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'history'
                ? 'text-primary-400 border-b-2 border-primary-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            سجل المدفوعات
          </button>
          <button
            onClick={() => setActiveTab('plans')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'plans'
                ? 'text-primary-400 border-b-2 border-primary-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            خطط الاشتراك
          </button>
        </div>
      </motion.div>

      {/* Payment History */}
      {activeTab === 'history' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {payments.map((payment, index) => (
            <motion.div
              key={payment.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-primary-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      كورس رقم {payment.courseId}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{payment.createdAt}</span>
                      </div>
                      <span>•</span>
                      <span>{getPaymentMethodText(payment.paymentMethod)}</span>
                      <span>•</span>
                      <span>#{payment.transactionId}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-left">
                    <div className="text-lg font-bold text-gray-900 dark:text-white">
                      {payment.amount} ريال
                    </div>
                    <div className={`flex items-center gap-1 text-sm px-2 py-1 rounded-full ${getStatusColor(payment.status)}`}>
                      {getStatusIcon(payment.status)}
                      <span>{getStatusText(payment.status)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          {payments.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <CreditCard className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <div className="text-gray-400 text-lg">لا توجد مدفوعات</div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Subscription Plans */}
      {activeTab === 'plans' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {subscriptionPlans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`card relative ${
                plan.popular 
                  ? 'border-2 border-primary-400 shadow-lg' 
                  : 'border border-gray-200 dark:border-dark-700'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary-400 text-white px-4 py-1 rounded-full text-sm font-medium">
                    الأكثر شعبية
                  </span>
                </div>
              )}

              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  {plan.name}
                </h3>
                <div className="flex items-center justify-center gap-1 mb-4">
                  <span className="text-3xl font-bold text-primary-400">{plan.price}</span>
                  <div className="text-gray-500">
                    <div className="text-sm">ريال</div>
                    <div className="text-xs">{plan.duration}</div>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <div key={featureIndex} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">{feature}</span>
                  </div>
                ))}
              </div>

              <button
                className={`w-full py-3 rounded-lg font-medium transition-colors ${
                  plan.popular
                    ? 'bg-primary-400 text-white hover:bg-primary-500'
                    : 'bg-gray-100 dark:bg-dark-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-700'
                }`}
              >
                اختر هذه الخطة
              </button>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Payment Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="card bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 border border-primary-200 dark:border-primary-800"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-400 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                إجمالي المدفوعات
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                المبلغ الإجمالي المدفوع هذا الشهر
              </p>
            </div>
          </div>
          <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
            {payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0)} ريال
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Payments;