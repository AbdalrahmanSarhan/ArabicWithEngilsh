import React from 'react';
import { motion } from 'framer-motion';
import { Search, Download, RefreshCw, CheckCircle } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { getStatusBadge, getPaymentMethodIcon, getPaymentMethodLabel } from '../utils';

const Payments: React.FC = () => {
  const { payments, setPayments, filterStatus, setFilterStatus, searchQuery, setSearchQuery } = useAdmin();

  const filteredPayments = payments
    .filter(p => filterStatus === 'all' || p.status === filterStatus)
    .filter(p => searchQuery === '' || p.studentName.includes(searchQuery) || p.transactionId?.includes(searchQuery));

  const handlePaymentStatusChange = (id: number, newStatus: 'completed' | 'refunded') => {
    setPayments(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
  };

  const totalCompleted = payments.filter(p => p.status === 'completed').reduce((a, b) => a + b.amount, 0);
  const totalPending = payments.filter(p => p.status === 'pending').reduce((a, b) => a + b.amount, 0);
  const totalRefunded = payments.filter(p => p.status === 'refunded').reduce((a, b) => a + b.amount, 0);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="sketch-card p-4 bg-success-50 dark:bg-success-900/20">
          <div className="text-2xl font-bold text-success-600">${totalCompleted}</div>
          <div className="text-sm text-sketch-pencil dark:text-gray-400">مكتمل</div>
        </div>
        <div className="sketch-card p-4 bg-gold-50 dark:bg-gold-900/20">
          <div className="text-2xl font-bold text-gold-600">${totalPending}</div>
          <div className="text-sm text-sketch-pencil dark:text-gray-400">معلق</div>
        </div>
        <div className="sketch-card p-4 bg-gray-50 dark:bg-gray-900/20">
          <div className="text-2xl font-bold text-gray-600">${totalRefunded}</div>
          <div className="text-sm text-sketch-pencil dark:text-gray-400">مسترد</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {['all', 'completed', 'pending', 'failed', 'refunded'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 text-sm sketch-border-sm transition-all ${
                filterStatus === status
                  ? 'bg-primary-500 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
              }`}
            >
              {status === 'all' ? 'الكل' : status === 'completed' ? 'مكتمل' : status === 'pending' ? 'معلق' : status === 'failed' ? 'فشل' : 'مسترد'}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
            <input
              type="text"
              placeholder="بحث..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="sketch-input pr-10 py-2 w-48"
            />
          </div>
          <button className="sketch-button-secondary flex items-center gap-2 px-3 py-2">
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="sketch-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-dark-700">
              <tr>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">رقم العملية</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الطالب</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden md:table-cell">الطريقة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">المبلغ</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الحالة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden md:table-cell">التاريخ</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map(payment => (
                <tr key={payment.id} className="border-t border-dashed border-sketch-border dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700/50">
                  <td className="p-3">
                    <span className="font-mono text-sm text-primary-600 dark:text-primary-400">{payment.transactionId || '-'}</span>
                  </td>
                  <td className="p-3">
                    <div className="font-medium text-sketch-ink dark:text-white">{payment.studentName}</div>
                  </td>
                  <td className="p-3 hidden md:table-cell">
                    <div className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-400">
                      {getPaymentMethodIcon(payment.method)}
                      {getPaymentMethodLabel(payment.method)}
                    </div>
                  </td>
                  <td className="p-3 font-bold text-success-600">${payment.amount}</td>
                  <td className="p-3">{getStatusBadge(payment.status)}</td>
                  <td className="p-3 hidden md:table-cell text-sm text-sketch-pencil dark:text-gray-400">{payment.date}</td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      {payment.status === 'pending' && (
                        <button onClick={() => handlePaymentStatusChange(payment.id, 'completed')} className="sketch-button-secondary p-2 text-success-600">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      {payment.status === 'completed' && (
                        <button onClick={() => handlePaymentStatusChange(payment.id, 'refunded')} className="sketch-button-secondary p-2 text-accent-600">
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default Payments;
