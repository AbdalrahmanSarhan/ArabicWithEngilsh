import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, RefreshCw, CheckCircle, XCircle, X, Eye, Image as ImageIcon,
  Smartphone, Wallet, Building, CreditCard, Calendar, User, GraduationCap, Loader2,
} from 'lucide-react';

interface TrainerBooking {
  id: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string | null;
  trainerName?: string | null;
  offeringTitle?: string | null;
  category?: string | null;
  slotDate: string;
  slotStartTime: string;
  slotEndTime: string;
  amountUsd: number;
  currency?: string | null;
  displayAmount?: number | null;
  status: string;
  paymentMethod?: string | null;
  paymentProvider?: string | null;
  paymentProofUrl?: string | null;
  transactionId?: string | null;
  createdAt?: string | null;
}

const methodLabels: Record<string, string> = {
  cliq: 'CliQ',
  wallet: 'محفظة إلكترونية',
  bank: 'تحويل بنكي',
  paypal: 'PayPal',
};

const methodIcons: Record<string, React.ReactNode> = {
  cliq: <Smartphone className="w-4 h-4 text-primary-500" />,
  wallet: <Wallet className="w-4 h-4 text-gold-500" />,
  bank: <Building className="w-4 h-4 text-accent-500" />,
  paypal: <CreditCard className="w-4 h-4 text-secondary-500" />,
};

const statusStyles: Record<string, string> = {
  pending: 'bg-gold-100 text-gold-700 border-gold-300 dark:bg-gold-900/30 dark:text-gold-400',
  awaiting_review: 'bg-gold-100 text-gold-700 border-gold-300 dark:bg-gold-900/30 dark:text-gold-400',
  confirmed: 'bg-success-100 text-success-700 border-success-300 dark:bg-success-900/30 dark:text-success-400',
  paid: 'bg-success-100 text-success-700 border-success-300 dark:bg-success-900/30 dark:text-success-400',
  completed: 'bg-primary-100 text-primary-700 border-primary-300 dark:bg-primary-900/30 dark:text-primary-400',
  no_show: 'bg-accent-100 text-accent-700 border-accent-300 dark:bg-accent-900/30 dark:text-accent-400',
  cancelled: 'bg-accent-100 text-accent-700 border-accent-300 dark:bg-accent-900/30 dark:text-accent-400',
  expired: 'bg-gray-100 text-gray-700 border-gray-300 dark:bg-gray-900/30 dark:text-gray-400',
};

const statusLabels: Record<string, string> = {
  pending: 'بانتظار الدفع',
  awaiting_review: 'بانتظار المراجعة',
  confirmed: 'مؤكد',
  paid: 'مدفوع',
  completed: 'مكتمل',
  no_show: 'لم يحضر',
  cancelled: 'ملغي',
  expired: 'منتهي',
};

const statusBadge = (status: string) => (
  <span className={`px-2 py-1 text-xs font-bold sketch-border-sm whitespace-nowrap ${statusStyles[status] || statusStyles.expired}`}>
    {statusLabels[status] || status}
  </span>
);

const formatDate = (iso?: string | null) => {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleDateString('ar', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return iso;
  }
};

const TrainerBookings: React.FC = () => {
  const [bookings, setBookings] = useState<TrainerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selected, setSelected] = useState<TrainerBooking | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('awaiting_review');
  const [searchQuery, setSearchQuery] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/trainer-bookings', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setBookings(data);
      }
    } catch (error) {
      console.error('Error loading trainer bookings:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const verify = async (booking: TrainerBooking, action: 'confirm' | 'reject') => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/trainer-bookings/${booking.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action }),
      });
      if (res.ok) {
        await loadBookings();
        setSelected(null);
      } else {
        const d = await res.json().catch(() => ({}));
        alert(d?.message || 'تعذّر تحديث الحجز');
      }
    } catch (error) {
      console.error('Error verifying booking:', error);
      alert('حدث خطأ في الاتصال');
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = bookings
    .filter((b) => filterStatus === 'all' || b.status === filterStatus)
    .filter((b) =>
      searchQuery === '' ||
      b.studentName?.includes(searchQuery) ||
      b.studentEmail?.includes(searchQuery) ||
      (b.trainerName || '').includes(searchQuery),
    );

  const awaitingCount = bookings.filter((b) => b.status === 'awaiting_review').length;
  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;
  const confirmedRevenue = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((a, b) => a + (b.amountUsd || 0), 0);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-2">
        <div className="sketch-card p-4 bg-gold-50 dark:bg-gold-900/20">
          <div className="text-2xl font-bold text-gold-600">{awaitingCount}</div>
          <div className="text-sm text-sketch-pencil dark:text-gray-400">بانتظار المراجعة</div>
        </div>
        <div className="sketch-card p-4 bg-success-50 dark:bg-success-900/20">
          <div className="text-2xl font-bold text-success-600">{confirmedCount}</div>
          <div className="text-sm text-sketch-pencil dark:text-gray-400">حجوزات مؤكدة</div>
        </div>
        <div className="sketch-card p-4 bg-primary-50 dark:bg-primary-900/20">
          <div className="text-2xl font-bold text-primary-600">${confirmedRevenue}</div>
          <div className="text-sm text-sketch-pencil dark:text-gray-400">إيرادات مؤكدة</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {['awaiting_review', 'confirmed', 'pending', 'cancelled', 'all'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 text-sm sketch-border-sm transition-all ${
                filterStatus === status
                  ? 'bg-primary-500 text-white border-primary-600'
                  : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
              }`}
            >
              {status === 'all' ? 'الكل' : statusLabels[status]}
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
              onChange={(e) => setSearchQuery(e.target.value)}
              className="sketch-input pr-10 py-2 w-48"
            />
          </div>
          <button onClick={loadBookings} className="sketch-button-secondary flex items-center gap-2 px-3 py-2" title="تحديث">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="sketch-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-dark-700">
              <tr>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الطالب</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden md:table-cell">المدرب</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden lg:table-cell">الموعد</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white hidden md:table-cell">الطريقة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">المبلغ</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">الحالة</th>
                <th className="text-right p-3 text-sm font-bold text-sketch-ink dark:text-white">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sketch-pencil dark:text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin inline" /> جاري التحميل...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sketch-pencil dark:text-gray-400">
                    لا توجد حجوزات
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id} className="border-t border-dashed border-sketch-border dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700/50">
                    <td className="p-3">
                      <div className="font-medium text-sketch-ink dark:text-white">{b.studentName}</div>
                      <div className="text-xs text-sketch-pencil dark:text-gray-400" dir="ltr">{b.studentEmail}</div>
                    </td>
                    <td className="p-3 hidden md:table-cell text-sm text-sketch-pencil dark:text-gray-300">{b.trainerName || '-'}</td>
                    <td className="p-3 hidden lg:table-cell text-sm text-sketch-pencil dark:text-gray-300">
                      {formatDate(b.slotDate)} · {b.slotStartTime}
                    </td>
                    <td className="p-3 hidden md:table-cell">
                      <div className="flex items-center gap-2 text-sm text-sketch-pencil dark:text-gray-400">
                        {methodIcons[b.paymentMethod || b.paymentProvider || ''] || <CreditCard className="w-4 h-4" />}
                        {methodLabels[b.paymentMethod || b.paymentProvider || ''] || '-'}
                      </div>
                    </td>
                    <td className="p-3 font-bold text-success-600">${b.amountUsd}</td>
                    <td className="p-3">{statusBadge(b.status)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {b.paymentProofUrl && (
                          <span className="text-success-500" title="يوجد إثبات دفع">
                            <ImageIcon className="w-4 h-4" />
                          </span>
                        )}
                        <button onClick={() => setSelected(b)} className="sketch-button-secondary p-2" title="عرض">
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
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setSelected(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-white dark:bg-dark-800 sketch-border shadow-sketch my-8">
              <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between">
                <h3 className="font-bold text-sketch-ink dark:text-white">تفاصيل الحجز</h3>
                <button onClick={() => setSelected(null)} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 sketch-border bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    {methodIcons[selected.paymentMethod || selected.paymentProvider || ''] || <CreditCard className="w-5 h-5 text-primary-500" />}
                  </div>
                  <div>
                    <div className="font-bold text-lg text-sketch-ink dark:text-white">{selected.studentName}</div>
                    <div className="text-sm text-sketch-pencil dark:text-gray-400" dir="ltr">{selected.studentEmail}</div>
                    {selected.studentPhone && (
                      <div className="text-sm text-sketch-pencil dark:text-gray-400" dir="ltr">{selected.studentPhone}</div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">المبلغ</div>
                    <div className="text-xl font-bold text-success-600">${selected.amountUsd}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">الحالة</div>
                    <div>{statusBadge(selected.status)}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1"><GraduationCap className="w-3 h-3" /> المدرب</div>
                    <div className="text-sm text-sketch-ink dark:text-white">{selected.trainerName || '-'}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1">الطريقة</div>
                    <div className="text-sm text-sketch-ink dark:text-white">{methodLabels[selected.paymentMethod || selected.paymentProvider || ''] || '-'}</div>
                  </div>
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700 col-span-2">
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1"><Calendar className="w-3 h-3" /> الموعد</div>
                    <div className="text-sm text-sketch-ink dark:text-white">{formatDate(selected.slotDate)} · {selected.slotStartTime} - {selected.slotEndTime}</div>
                  </div>
                  {selected.offeringTitle && (
                    <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700 col-span-2">
                      <div className="text-xs text-sketch-pencil dark:text-gray-400 mb-1 flex items-center gap-1"><User className="w-3 h-3" /> الجلسة</div>
                      <div className="text-sm text-sketch-ink dark:text-white">{selected.offeringTitle}</div>
                    </div>
                  )}
                </div>

                {selected.paymentProofUrl ? (
                  <div className="p-3 sketch-border-sm bg-success-50 dark:bg-success-900/20 border-success-300">
                    <div className="text-xs text-success-600 dark:text-success-400 mb-2 font-bold flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" /> إثبات الدفع مرفق
                    </div>
                    <a href={selected.paymentProofUrl} target="_blank" rel="noopener noreferrer" className="block">
                      <img
                        src={selected.paymentProofUrl}
                        alt="إثبات الدفع"
                        loading="lazy"
                        className="w-full max-h-56 object-contain sketch-border-sm bg-white cursor-pointer hover:opacity-90 transition-opacity"
                      />
                    </a>
                    <a href={selected.paymentProofUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-2 text-sm text-primary-600 hover:text-primary-700">
                      <Eye className="w-4 h-4" /> عرض بالحجم الكامل
                    </a>
                  </div>
                ) : (
                  <div className="p-3 sketch-border-sm bg-gray-50 dark:bg-dark-700 text-sm text-sketch-pencil dark:text-gray-400">
                    لا يوجد إثبات دفع مرفق (دفع إلكتروني عبر PayPal أو حجز مجاني).
                  </div>
                )}

                {selected.status === 'awaiting_review' && (
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => verify(selected, 'confirm')}
                      disabled={actionLoading}
                      className="flex-1 sketch-button bg-success-500 border-success-600 hover:bg-success-600 py-2 flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {actionLoading ? 'جاري...' : 'تأكيد الدفع'}
                    </button>
                    <button
                      onClick={() => verify(selected, 'reject')}
                      disabled={actionLoading}
                      className="flex-1 sketch-button-secondary border-accent-300 text-accent-600 py-2 flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      <XCircle className="w-4 h-4" /> رفض وإلغاء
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

export default TrainerBookings;
