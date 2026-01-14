import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Eye, CheckCircle, XCircle, X, Mail, Phone, GraduationCap, Clock, Award, Tag, CreditCard, Download } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { getStatusBadge, getPaymentMethodIcon, getPaymentMethodLabel } from '../utils';
import { Registration } from '../types';

const Registrations: React.FC = () => {
  const { registrations, setRegistrations, filterStatus, setFilterStatus, searchQuery, setSearchQuery } = useAdmin();
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);

  const filteredRegistrations = registrations
    .filter(r => filterStatus === 'all' || r.status === filterStatus)
    .filter(r => searchQuery === '' || r.name.includes(searchQuery) || r.email.includes(searchQuery) || r.phone.includes(searchQuery));

  const handleStatusChange = (id: number, newStatus: 'approved' | 'rejected') => {
    setRegistrations(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
    setSelectedRegistration(null);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'approved', 'rejected'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 text-sm sketch-border-sm transition-all ${
                filterStatus === status
                  ? 'bg-primary-500 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
              }`}
            >
              {status === 'all' ? 'الكل' : status === 'pending' ? 'قيد المراجعة' : status === 'approved' ? 'مقبول' : 'مرفوض'}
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
            <span className="hidden sm:inline">تصدير</span>
          </button>
        </div>
      </div>

      <div className="sketch-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-dark-700">
              <tr>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الاسم</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden md:table-cell">الدورة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">المبلغ</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الحالة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredRegistrations.map(reg => (
                <tr key={reg.id} className="border-t border-dashed border-sketch-border dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700/50">
                  <td className="p-3">
                    <div className="font-medium text-sketch-ink dark:text-white">{reg.name}</div>
                    <div className="text-xs text-sketch-pencil dark:text-gray-400">{reg.email}</div>
                  </td>
                  <td className="p-3 hidden md:table-cell text-sm text-sketch-pencil dark:text-gray-400">{reg.course}</td>
                  <td className="p-3 font-bold text-success-600">${reg.amount}</td>
                  <td className="p-3">{getStatusBadge(reg.status)}</td>
                  <td className="p-3">
                    <button onClick={() => setSelectedRegistration(reg)} className="sketch-button-secondary p-2">
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selectedRegistration && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setSelectedRegistration(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg bg-white dark:bg-dark-800 sketch-border shadow-sketch overflow-y-auto max-h-[90vh]">
              <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between">
                <h3 className="font-bold text-sketch-ink dark:text-white">تفاصيل التسجيل</h3>
                <button onClick={() => setSelectedRegistration(null)} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 sketch-border bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary-600">{selectedRegistration.name.charAt(0)}</span>
                  </div>
                  <div>
                    <div className="font-bold text-lg text-sketch-ink dark:text-white">{selectedRegistration.name}</div>
                    {getStatusBadge(selectedRegistration.status)}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="flex items-center gap-2 text-xs text-sketch-pencil dark:text-gray-400 mb-1">
                      <Mail className="w-3 h-3" /> البريد
                    </div>
                    <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.email}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="flex items-center gap-2 text-xs text-sketch-pencil dark:text-gray-400 mb-1">
                      <Phone className="w-3 h-3" /> الهاتف
                    </div>
                    <div className="text-sm text-sketch-ink dark:text-white" dir="ltr">{selectedRegistration.phone}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="flex items-center gap-2 text-xs text-sketch-pencil dark:text-gray-400 mb-1">
                      <GraduationCap className="w-3 h-3" /> الدورة
                    </div>
                    <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.course}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="flex items-center gap-2 text-xs text-sketch-pencil dark:text-gray-400 mb-1">
                      <Award className="w-3 h-3" /> المستوى
                    </div>
                    <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.level}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="flex items-center gap-2 text-xs text-sketch-pencil dark:text-gray-400 mb-1">
                      <Clock className="w-3 h-3" /> وقت الدراسة
                    </div>
                    <div className="text-sm text-sketch-ink dark:text-white">{selectedRegistration.studyTime}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="flex items-center gap-2 text-xs text-sketch-pencil dark:text-gray-400 mb-1">
                      <CreditCard className="w-3 h-3" /> طريقة الدفع
                    </div>
                    <div className="text-sm text-sketch-ink dark:text-white flex items-center gap-1">
                      {getPaymentMethodIcon(selectedRegistration.paymentMethod || 'cash')}
                      {getPaymentMethodLabel(selectedRegistration.paymentMethod || 'cash')}
                    </div>
                  </div>
                </div>

                {selectedRegistration.couponUsed && (
                  <div className="p-3 sketch-border-sm bg-gold-50 dark:bg-gold-900/20">
                    <div className="flex items-center gap-2 text-xs text-gold-600 dark:text-gold-400 mb-1">
                      <Tag className="w-3 h-3" /> كوبون مستخدم
                    </div>
                    <div className="font-mono font-bold text-gold-700 dark:text-gold-300">{selectedRegistration.couponUsed}</div>
                  </div>
                )}

                <div className="p-4 sketch-border-sm bg-success-50 dark:bg-success-900/20">
                  <div className="flex justify-between items-center">
                    <span className="text-sketch-pencil dark:text-gray-400">المبلغ الإجمالي</span>
                    <span className="text-2xl font-bold text-success-600">${selectedRegistration.amount}</span>
                  </div>
                </div>

                {selectedRegistration.notes && (
                  <div className="p-3 sketch-border-sm bg-accent-50 dark:bg-accent-900/20">
                    <div className="text-xs text-accent-600 dark:text-accent-400 mb-1">ملاحظات</div>
                    <div className="text-sm text-accent-700 dark:text-accent-300">{selectedRegistration.notes}</div>
                  </div>
                )}

                {selectedRegistration.status === 'pending' && (
                  <div className="flex gap-3 pt-2">
                    <button onClick={() => handleStatusChange(selectedRegistration.id, 'approved')} className="flex-1 sketch-button bg-success-500 border-success-600 hover:bg-success-600 py-2 flex items-center justify-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      قبول
                    </button>
                    <button onClick={() => handleStatusChange(selectedRegistration.id, 'rejected')} className="flex-1 sketch-button-secondary border-accent-300 text-accent-600 hover:bg-accent-50 py-2 flex items-center justify-center gap-2">
                      <XCircle className="w-4 h-4" />
                      رفض
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Registrations;
