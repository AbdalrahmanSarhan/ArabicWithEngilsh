import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Download, CheckCircle, XCircle, X, Eye, RefreshCw, Smartphone, Wallet, CreditCard, Building, Banknote, Image } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { getStatusBadge } from '../utils';
import { Payment } from '../types';

const paymentMethodLabels: Record<string, string> = {
  cliq: 'CliQ',
  wallet: 'محفظة إلكترونية',
  card: 'بطاقة ائتمان',
  bank: 'تحويل بنكي',
  cash: 'نقدي',
};

const paymentMethodIcons: Record<string, React.ReactNode> = {
  cliq: <Smartphone className="w-4 h-4 text-primary-500" />,
  wallet: <Wallet className="w-4 h-4 text-gold-500" />,
  card: <CreditCard className="w-4 h-4 text-secondary-500" />,
  bank: <Building className="w-4 h-4 text-accent-500" />,
  cash: <Banknote className="w-4 h-4 text-success-500" />,
};

const Payments: React.FC = () => {
  const { payments, refreshData, filterStatus, setFilterStatus, searchQuery, setSearchQuery } = useAdmin();
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const filteredPayments = payments
    .filter(p => filterStatus === 'all' || p.status === filterStatus)
    .filter(p => searchQuery === '' || p.studentName.includes(searchQuery) || p.transactionId?.includes(searchQuery));

  const handleStatusChange = async (payment: Payment, newStatus: 'completed' | 'refunded' | 'failed') => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/payments/${payment.dbId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (response.ok) {
        await refreshData();
        setSelectedPayment(null);
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const totalCompleted = payments.filter(p => p.status === 'completed').reduce((a, b) => a + b.amount, 0);
  const totalPending = payments.filter(p => p.status === 'pending').reduce((a, b) => a + b.amount, 0);
  const totalRefunded = payments.filter(p => p.status === 'refunded').reduce((a, b) => a + b.amount, 0);

  const exportToCSV = () => {
    const headers = ['رقم العملية', 'الطالب', 'المبلغ', 'طريقة الدفع', 'الحالة', 'التاريخ'];
    const rows = filteredPayments.map(p => [
      p.transactionId || '-',
      p.studentName,
      p.amount,
      paymentMethodLabels[p.method] || p.method,
      p.status === 'completed' ? 'مكتمل' : p.status === 'pending' ? 'معلق' : p.status === 'failed' ? 'فشل' : 'مسترد',
      p.date,
    ]);
    const csvContent = '\uFEFF' + [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `payments_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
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
          <button onClick={exportToCSV} className="sketch-button-secondary flex items-center gap-2 px-3 py-2">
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
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sketch-pencil dark:text-gray-400">
                    لا توجد مدفوعات
                  </td>
                </tr>
              ) : (
                filteredPayments.map(payment => (
                  <tr key={payment.dbId} className="border-t border-dashed border-sketch-border dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700/50">
                    <td className="p-3">
                      <span className="font-mono text-sm text-primary-600 dark:text-primary-400">{payment.transactionId || '-'}</span>
                    </td>
                    <td className="p-3">
                      <div className="font-medium text-sketch-ink dark:text-white">{payment.studentName}</div>
                    </td>
                    <td className="p-3 hidden md:table-cell">
                      <div className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-400">
                        {paymentMethodIcons[payment.method]}
                        {paymentMethodLabels[payment.method] || payment.method}
                      </div>
                    </td>
                    <td className="p-3 font-bold text-success-600">${payment.amount}</td>
                    <td className="p-3">{getStatusBadge(payment.status)}</td>
                    <td className="p-3 hidden md:table-cell text-sm text-sketch-pencil dark:text-gray-400">{payment.date}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {payment.paymentProofUrl && (
                          <span className="text-success-500" title="يوجد إثبات دفع">
                            <Image className="w-4 h-4" />
                          </span>
                        )}
                        <button onClick={() => setSelectedPayment(payment)} className="sketch-button-secondary p-2">
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selectedPayment && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedPayment(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white dark:bg-dark-800 sketch-border shadow-sketch">
              <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between">
                <h3 className="font-bold text-sketch-ink dark:text-white">تفاصيل الدفعة</h3>
                <button onClick={() => setSelectedPayment(null)} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 sketch-border bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    {paymentMethodIcons[selectedPayment.method]}
                  </div>
                  <div>
                    <div className="font-bold text-lg text-sketch-ink dark:text-white">{selectedPayment.studentName}</div>
                    <div className="text-sm text-sketch-pencil dark:text-gray-400">{paymentMethodLabels[selectedPayment.method]}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">المبلغ</div>
                    <div className="text-xl font-bold text-success-600">${selectedPayment.amount}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">الحالة</div>
                    <div>{getStatusBadge(selectedPayment.status)}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">التاريخ</div>
                    <div className="text-sm text-sketch-ink dark:text-white">{selectedPayment.date}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">رقم العملية</div>
                    <div className="font-mono text-sm text-primary-600">{selectedPayment.transactionId || '-'}</div>
                  </div>
                </div>

                {selectedPayment.description && (
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">الوصف</div>
                    <div className="text-sm text-sketch-ink dark:text-white">{selectedPayment.description}</div>
                  </div>
                )}

                {selectedPayment.paymentProofUrl && (
                  <div className="p-3 sketch-border-sm bg-success-50 dark:bg-success-900/20 border-success-300">
                    <div className="text-xs text-success-600 dark:text-success-400 mb-2 font-bold flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      إثبات الدفع مرفق
                    </div>
                    <a 
                      href={selectedPayment.paymentProofUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="block"
                    >
                      <img 
                        src={selectedPayment.paymentProofUrl} 
                        alt="إثبات الدفع" 
                        loading="lazy"
                        className="w-full max-h-48 object-contain sketch-border-sm bg-white cursor-pointer hover:opacity-90 transition-opacity"
                      />
                    </a>
                    <a 
                      href={selectedPayment.paymentProofUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-2 text-sm text-primary-600 hover:text-primary-700"
                    >
                      <Eye className="w-4 h-4" />
                      عرض بالحجم الكامل
                    </a>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  {selectedPayment.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(selectedPayment, 'completed')}
                        disabled={isLoading}
                        className="flex-1 sketch-button bg-success-500 border-success-600 hover:bg-success-600 py-2 flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        {isLoading ? 'جاري...' : 'تأكيد الدفع'}
                      </button>
                      <button
                        onClick={() => handleStatusChange(selectedPayment, 'failed')}
                        disabled={isLoading}
                        className="flex-1 sketch-button-secondary border-accent-300 text-accent-600 py-2 flex items-center justify-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        فشل
                      </button>
                    </>
                  )}
                  {selectedPayment.status === 'completed' && (
                    <button
                      onClick={() => handleStatusChange(selectedPayment, 'refunded')}
                      disabled={isLoading}
                      className="flex-1 sketch-button-secondary border-gray-300 text-gray-600 py-2 flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-4 h-4" />
                      {isLoading ? 'جاري...' : 'استرداد'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Payments;
