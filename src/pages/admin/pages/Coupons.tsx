import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tag, Plus, Lock, Unlock, Trash2, X, Copy, AlertCircle, Search } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { getStatusBadge } from '../utils';
import { Coupon } from '../types';

const Coupons: React.FC = () => {
  const { coupons, setCoupons, filterStatus, setFilterStatus, searchQuery, setSearchQuery } = useAdmin();
  const [showNewCouponModal, setShowNewCouponModal] = useState(false);
  const [newCoupon, setNewCoupon] = useState<Partial<Coupon>>({
    code: '', discount: 10, type: 'percent', usageLimit: 100, expiryDate: '', status: 'active'
  });
  const [showConfirmDialog, setShowConfirmDialog] = useState<{show: boolean; action: string; target: string; onConfirm: () => void} | null>(null);

  const filteredCoupons = coupons
    .filter(c => filterStatus === 'all' || c.status === filterStatus)
    .filter(c => searchQuery === '' || c.code.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleCouponStatusChange = (id: number, newStatus: 'active' | 'disabled') => {
    setCoupons(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
  };

  const handleDeleteCoupon = (id: number) => {
    setCoupons(prev => prev.filter(c => c.id !== id));
    setShowConfirmDialog(null);
  };

  const handleCreateCoupon = () => {
    if (newCoupon.code && newCoupon.discount && newCoupon.expiryDate) {
      const coupon: Coupon = {
        id: coupons.length + 1,
        code: newCoupon.code.toUpperCase(),
        discount: newCoupon.discount,
        type: newCoupon.type || 'percent',
        usageLimit: newCoupon.usageLimit || 100,
        usedCount: 0,
        expiryDate: newCoupon.expiryDate,
        status: 'active',
        minAmount: newCoupon.minAmount
      };
      setCoupons(prev => [coupon, ...prev]);
      setShowNewCouponModal(false);
      setNewCoupon({ code: '', discount: 10, type: 'percent', usageLimit: 100, expiryDate: '', status: 'active' });
    }
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {['all', 'active', 'expired', 'disabled'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 text-sm sketch-border-sm transition-all ${
                filterStatus === status
                  ? 'bg-primary-500 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
              }`}
            >
              {status === 'all' ? 'الكل' : status === 'active' ? 'نشط' : status === 'expired' ? 'منتهي' : 'معطل'}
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
          <button onClick={() => setShowNewCouponModal(true)} className="sketch-button-primary flex items-center gap-2 px-4 py-2">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">كوبون جديد</span>
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCoupons.map(coupon => (
          <motion.div key={coupon.id} className="sketch-card p-4" whileHover={{ y: -2 }}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-gold-500" />
                <span className="font-mono font-bold text-lg text-primary-600 dark:text-primary-400">{coupon.code}</span>
                <button onClick={() => copyToClipboard(coupon.code)} className="text-sketch-pencil hover:text-primary-500">
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              {getStatusBadge(coupon.status)}
            </div>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-sketch-pencil dark:text-gray-400">الخصم:</span>
                <span className="font-bold text-success-600">{coupon.type === 'percent' ? `${coupon.discount}%` : `$${coupon.discount}`}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-sketch-pencil dark:text-gray-400">الاستخدام:</span>
                <span className="text-sketch-ink dark:text-white">{coupon.usedCount}/{coupon.usageLimit}</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-dark-600 h-2 sketch-border-sm overflow-hidden">
                <div className="h-full bg-primary-500" style={{ width: `${(coupon.usedCount / coupon.usageLimit) * 100}%` }} />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-sketch-pencil dark:text-gray-400">الانتهاء:</span>
                <span className="text-sketch-ink dark:text-white">{coupon.expiryDate}</span>
              </div>
              {coupon.minAmount && (
                <div className="flex justify-between text-sm">
                  <span className="text-sketch-pencil dark:text-gray-400">الحد الأدنى:</span>
                  <span className="text-sketch-ink dark:text-white">${coupon.minAmount}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleCouponStatusChange(coupon.id, coupon.status === 'active' ? 'disabled' : 'active')} disabled={coupon.status === 'expired'} className={`flex-1 sketch-button py-2 flex items-center justify-center gap-1 text-sm disabled:opacity-50 ${coupon.status === 'active' ? 'bg-gray-500 border-gray-600' : 'bg-success-500 border-success-600'}`}>
                {coupon.status === 'active' ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                {coupon.status === 'active' ? 'تعطيل' : 'تفعيل'}
              </button>
              <button onClick={() => setShowConfirmDialog({ show: true, action: 'حذف', target: coupon.code, onConfirm: () => handleDeleteCoupon(coupon.id) })} className="sketch-button-secondary border-accent-300 text-accent-600 p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showNewCouponModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowNewCouponModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white dark:bg-dark-800 sketch-border shadow-sketch">
              <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between">
                <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary-500" />
                  إنشاء كوبون جديد
                </h3>
                <button onClick={() => setShowNewCouponModal(false)} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">كود الكوبون</label>
                  <input type="text" value={newCoupon.code} onChange={e => setNewCoupon({...newCoupon, code: e.target.value.toUpperCase()})} placeholder="مثال: WELCOME20" className="sketch-input w-full py-2 font-mono uppercase" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">قيمة الخصم</label>
                    <input type="number" value={newCoupon.discount} onChange={e => setNewCoupon({...newCoupon, discount: Number(e.target.value)})} className="sketch-input w-full py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">نوع الخصم</label>
                    <select value={newCoupon.type} onChange={e => setNewCoupon({...newCoupon, type: e.target.value as 'percent' | 'fixed'})} className="sketch-input w-full py-2">
                      <option value="percent">نسبة مئوية %</option>
                      <option value="fixed">مبلغ ثابت $</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">حد الاستخدام</label>
                    <input type="number" value={newCoupon.usageLimit} onChange={e => setNewCoupon({...newCoupon, usageLimit: Number(e.target.value)})} className="sketch-input w-full py-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">تاريخ الانتهاء</label>
                    <input type="date" value={newCoupon.expiryDate} onChange={e => setNewCoupon({...newCoupon, expiryDate: e.target.value})} className="sketch-input w-full py-2" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الحد الأدنى للطلب (اختياري)</label>
                  <input type="number" value={newCoupon.minAmount || ''} onChange={e => setNewCoupon({...newCoupon, minAmount: Number(e.target.value) || undefined})} placeholder="$0" className="sketch-input w-full py-2" />
                </div>
                <button onClick={handleCreateCoupon} className="sketch-button-primary w-full py-2 flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" />
                  إنشاء الكوبون
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {showConfirmDialog && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowConfirmDialog(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm bg-white dark:bg-dark-800 sketch-border shadow-sketch p-6">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 text-accent-500 mx-auto mb-4" />
                <h3 className="font-bold text-sketch-ink dark:text-white mb-2">تأكيد {showConfirmDialog.action}</h3>
                <p className="text-sm text-sketch-pencil dark:text-gray-400 mb-4">هل أنت متأكد من {showConfirmDialog.action} "{showConfirmDialog.target}"؟</p>
                <div className="flex gap-3">
                  <button onClick={() => setShowConfirmDialog(null)} className="flex-1 sketch-button-secondary py-2">إلغاء</button>
                  <button onClick={showConfirmDialog.onConfirm} className="flex-1 sketch-button bg-accent-500 border-accent-600 py-2">تأكيد</button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Coupons;
