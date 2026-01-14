import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, DollarSign, Users, BookOpen, Tag, Download, CheckCircle } from 'lucide-react';
import { useAdmin } from '../AdminContext';

const Reports: React.FC = () => {
  const { registrations, payments, coupons, courses, users } = useAdmin();
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(h => `"${row[h] || ''}"`).join(','))
    ].join('\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleExport = () => {
    setExporting(true);
    setTimeout(() => {
      const reportData = registrations.map(r => ({
        'الاسم': r.name,
        'البريد': r.email,
        'الهاتف': r.phone,
        'الدورة': r.course,
        'الباقة': r.plan,
        'المبلغ': r.amount,
        'الحالة': r.status === 'approved' ? 'مقبول' : r.status === 'rejected' ? 'مرفوض' : 'قيد المراجعة',
        'التاريخ': r.date,
      }));
      exportToCSV(reportData, 'تقرير_التسجيلات');
      setExporting(false);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    }, 500);
  };

  const monthlyRevenue = payments.filter(p => p.status === 'completed').reduce((a, b) => a + b.amount, 0);
  const totalStudents = users.filter(u => u.role === 'student').length;
  const activeCourses = courses.filter(c => c.status === 'active').length;
  const activeCoupons = coupons.filter(c => c.status === 'active').length;

  const courseStats = courses.map(course => ({
    name: course.name,
    registrations: registrations.filter(r => r.course === course.name || r.course.includes(course.name.replace('ال', ''))).length,
    revenue: registrations.filter(r => r.course === course.name || r.course.includes(course.name.replace('ال', ''))).reduce((a, b) => a + b.amount, 0),
  }));

  const paymentMethodStats = [
    { method: 'بطاقة ائتمان', count: payments.filter(p => p.method === 'card').length, amount: payments.filter(p => p.method === 'card' && p.status === 'completed').reduce((a, b) => a + b.amount, 0) },
    { method: 'محفظة إلكترونية', count: payments.filter(p => p.method === 'wallet').length, amount: payments.filter(p => p.method === 'wallet' && p.status === 'completed').reduce((a, b) => a + b.amount, 0) },
    { method: 'تحويل بنكي', count: payments.filter(p => p.method === 'bank').length, amount: payments.filter(p => p.method === 'bank' && p.status === 'completed').reduce((a, b) => a + b.amount, 0) },
    { method: 'نقداً', count: payments.filter(p => p.method === 'cash').length, amount: payments.filter(p => p.method === 'cash' && p.status === 'completed').reduce((a, b) => a + b.amount, 0) },
  ];

  const couponStats = coupons.map(c => ({
    code: c.code,
    uses: c.usedCount,
    savings: c.type === 'percent' ? Math.round(c.usedCount * 200 * c.discount / 100) : c.usedCount * c.discount,
  })).sort((a, b) => b.uses - a.uses);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
          <PieChart className="w-5 h-5 text-primary-500" />
          التقارير والإحصائيات
        </h2>
        <button 
          onClick={handleExport}
          disabled={exporting}
          className="sketch-button-primary flex items-center gap-2 px-4 py-2 disabled:opacity-50"
        >
          {exporting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : exportSuccess ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          {exporting ? 'جاري التصدير...' : exportSuccess ? 'تم التصدير!' : 'تصدير التقرير'}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sketch-card p-4 bg-success-50 dark:bg-success-900/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sketch-border-sm bg-success-100 dark:bg-success-900/30 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-success-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-success-600">${monthlyRevenue}</div>
              <div className="text-sm text-sketch-pencil dark:text-gray-400">الإيرادات</div>
            </div>
          </div>
        </div>
        <div className="sketch-card p-4 bg-primary-50 dark:bg-primary-900/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sketch-border-sm bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
              <Users className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-primary-600">{totalStudents}</div>
              <div className="text-sm text-sketch-pencil dark:text-gray-400">الطلاب</div>
            </div>
          </div>
        </div>
        <div className="sketch-card p-4 bg-gold-50 dark:bg-gold-900/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sketch-border-sm bg-gold-100 dark:bg-gold-900/30 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-gold-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gold-600">{activeCourses}</div>
              <div className="text-sm text-sketch-pencil dark:text-gray-400">دورات نشطة</div>
            </div>
          </div>
        </div>
        <div className="sketch-card p-4 bg-accent-50 dark:bg-accent-900/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sketch-border-sm bg-accent-100 dark:bg-accent-900/30 flex items-center justify-center">
              <Tag className="w-6 h-6 text-accent-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-accent-600">{activeCoupons}</div>
              <div className="text-sm text-sketch-pencil dark:text-gray-400">كوبونات نشطة</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="sketch-card p-4">
          <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary-500" />
            أداء الدورات
          </h3>
          <div className="space-y-3">
            {courseStats.map(stat => (
              <div key={stat.name} className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-sketch-ink dark:text-white">{stat.name}</span>
                  <span className="text-sm text-success-600 font-bold">${stat.revenue}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 dark:bg-dark-600 h-2 sketch-border-sm overflow-hidden">
                    <div className="h-full bg-primary-500" style={{ width: `${Math.min((stat.registrations / 10) * 100, 100)}%` }} />
                  </div>
                  <span className="text-xs text-sketch-pencil dark:text-gray-400">{stat.registrations} تسجيل</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sketch-card p-4">
          <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-success-500" />
            طرق الدفع
          </h3>
          <div className="space-y-3">
            {paymentMethodStats.map(stat => (
              <div key={stat.method} className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-sketch-ink dark:text-white">{stat.method}</span>
                  <span className="text-sm text-success-600 font-bold">${stat.amount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 dark:bg-dark-600 h-2 sketch-border-sm overflow-hidden">
                    <div className="h-full bg-success-500" style={{ width: `${(stat.count / payments.length) * 100}%` }} />
                  </div>
                  <span className="text-xs text-sketch-pencil dark:text-gray-400">{stat.count} عملية</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="sketch-card p-4">
        <h3 className="font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2">
          <Tag className="w-5 h-5 text-gold-500" />
          أداء الكوبونات
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {couponStats.slice(0, 6).map(stat => (
            <div key={stat.code} className="p-3 sketch-border-sm bg-gold-50 dark:bg-gold-900/20">
              <div className="flex justify-between items-center mb-1">
                <span className="font-mono font-bold text-primary-600 dark:text-primary-400">{stat.code}</span>
                <span className="text-xs text-sketch-pencil dark:text-gray-400">{stat.uses} استخدام</span>
              </div>
              <div className="text-lg font-bold text-gold-600">~${stat.savings}</div>
              <div className="text-xs text-sketch-pencil dark:text-gray-400">قيمة الخصومات</div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default Reports;
