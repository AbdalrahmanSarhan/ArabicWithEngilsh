import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DollarSign, Plus, Save, Trash2, Loader2, RefreshCw, ToggleLeft, ToggleRight, Edit3, X, Check } from 'lucide-react';
import { useToast } from '../../../components/ui/ToastContainer';

interface ExchangeRate {
  id: string;
  currencyCode: string;
  currencyNameAr: string;
  currencyNameEn: string;
  symbol: string;
  rateToUsd: number;
  flag: string | null;
  dialCode: string | null;
  isActive: boolean;
  sortOrder: number;
  updatedAt: string | null;
  createdAt: string | null;
}

type NewExchangeRate = Omit<ExchangeRate, 'id' | 'updatedAt' | 'createdAt'>;

const emptyRate: NewExchangeRate = {
  currencyCode: '',
  currencyNameAr: '',
  currencyNameEn: '',
  symbol: '',
  rateToUsd: 1,
  flag: '',
  dialCode: '',
  isActive: true,
  sortOrder: 0,
};

const ExchangeRates: React.FC = () => {
  const { showToast } = useToast();
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Partial<ExchangeRate>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [newRate, setNewRate] = useState<NewExchangeRate>(emptyRate);
  const [saving, setSaving] = useState(false);

  const fetchRates = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/exchange-rates', { credentials: 'include' });
      if (res.ok) setRates(await res.json());
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchRates(); }, []);

  const handleAdd = async () => {
    if (!newRate.currencyCode || !newRate.currencyNameAr || !newRate.symbol) {
      showToast({ type: 'error', title: 'يرجى تعبئة الحقول المطلوبة' });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/exchange-rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(newRate),
      });
      if (res.ok) {
        showToast({ type: 'success', title: 'تم إضافة العملة بنجاح' });
        setNewRate(emptyRate);
        setShowAdd(false);
        fetchRates();
      } else {
        showToast({ type: 'error', title: 'فشل إضافة العملة' });
      }
    } catch {
      showToast({ type: 'error', title: 'حدث خطأ' });
    }
    setSaving(false);
  };

  const handleUpdate = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/exchange-rates/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editData),
      });
      if (res.ok) {
        showToast({ type: 'success', title: 'تم تحديث العملة بنجاح' });
        setEditingId(null);
        fetchRates();
      } else {
        showToast({ type: 'error', title: 'فشل تحديث العملة' });
      }
    } catch {
      showToast({ type: 'error', title: 'حدث خطأ' });
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه العملة؟')) return;
    try {
      const res = await fetch(`/api/admin/exchange-rates/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        showToast({ type: 'success', title: 'تم حذف العملة بنجاح' });
        fetchRates();
      }
    } catch {
      showToast({ type: 'error', title: 'حدث خطأ' });
    }
  };

  const handleToggle = async (id: string, currentActive: boolean) => {
    try {
      const res = await fetch(`/api/admin/exchange-rates/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isActive: !currentActive }),
      });
      if (res.ok) fetchRates();
    } catch {}
  };

  const startEdit = (rate: ExchangeRate) => {
    setEditingId(rate.id);
    setEditData({ rateToUsd: rate.rateToUsd, currencyNameAr: rate.currencyNameAr, symbol: rate.symbol, flag: rate.flag, dialCode: rate.dialCode, sortOrder: rate.sortOrder });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-primary-500" />
          أسعار العملات
        </h2>
        <div className="flex gap-2">
          <button onClick={fetchRates} className="sketch-button-secondary text-sm py-2 px-3">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={() => setShowAdd(!showAdd)} className="sketch-button text-sm py-2 px-4">
            <Plus className="w-4 h-4" />
            إضافة عملة
          </button>
        </div>
      </div>

      <div className="sketch-card p-4 bg-primary-50 dark:bg-primary-900/20 text-sm text-sketch-pencil dark:text-gray-300">
        جميع الأسعار في المنصة مُخزنة بالدولار الأمريكي (USD). سعر الصرف يُستخدم للعرض فقط — الزائر يرى السعر بعملته المحلية تلقائياً بناءً على موقعه.
      </div>

      {showAdd && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="sketch-card p-4 space-y-3 border-primary-300 dark:border-primary-700">
          <h3 className="text-sm font-bold text-sketch-ink dark:text-white">إضافة عملة جديدة</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-sketch-pencil mb-1">رمز العملة *</label>
              <input type="text" value={newRate.currencyCode} onChange={e => setNewRate(p => ({ ...p, currencyCode: e.target.value.toUpperCase() }))} className="sketch-input w-full py-1.5 text-sm" dir="ltr" placeholder="USD" maxLength={5} />
            </div>
            <div>
              <label className="block text-xs text-sketch-pencil mb-1">الاسم بالعربية *</label>
              <input type="text" value={newRate.currencyNameAr} onChange={e => setNewRate(p => ({ ...p, currencyNameAr: e.target.value }))} className="sketch-input w-full py-1.5 text-sm" placeholder="دولار أمريكي" />
            </div>
            <div>
              <label className="block text-xs text-sketch-pencil mb-1">الاسم بالإنجليزية</label>
              <input type="text" value={newRate.currencyNameEn} onChange={e => setNewRate(p => ({ ...p, currencyNameEn: e.target.value }))} className="sketch-input w-full py-1.5 text-sm" dir="ltr" placeholder="US Dollar" />
            </div>
            <div>
              <label className="block text-xs text-sketch-pencil mb-1">الرمز *</label>
              <input type="text" value={newRate.symbol} onChange={e => setNewRate(p => ({ ...p, symbol: e.target.value }))} className="sketch-input w-full py-1.5 text-sm" dir="ltr" placeholder="$" maxLength={10} />
            </div>
            <div>
              <label className="block text-xs text-sketch-pencil mb-1">سعر الصرف (لكل 1 USD)</label>
              <input type="number" step="any" value={newRate.rateToUsd} onChange={e => setNewRate(p => ({ ...p, rateToUsd: parseFloat(e.target.value) || 0 }))} className="sketch-input w-full py-1.5 text-sm" dir="ltr" />
            </div>
            <div>
              <label className="block text-xs text-sketch-pencil mb-1">العلم</label>
              <input type="text" value={newRate.flag || ''} onChange={e => setNewRate(p => ({ ...p, flag: e.target.value }))} className="sketch-input w-full py-1.5 text-sm" placeholder="🇺🇸" maxLength={5} />
            </div>
            <div>
              <label className="block text-xs text-sketch-pencil mb-1">مفتاح الاتصال</label>
              <input type="text" value={newRate.dialCode || ''} onChange={e => setNewRate(p => ({ ...p, dialCode: e.target.value }))} className="sketch-input w-full py-1.5 text-sm" dir="ltr" placeholder="+1" />
            </div>
            <div>
              <label className="block text-xs text-sketch-pencil mb-1">ترتيب العرض</label>
              <input type="number" value={newRate.sortOrder} onChange={e => setNewRate(p => ({ ...p, sortOrder: parseInt(e.target.value) || 0 }))} className="sketch-input w-full py-1.5 text-sm" dir="ltr" />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => { setShowAdd(false); setNewRate(emptyRate); }} className="sketch-button-secondary text-sm py-2 px-4">إلغاء</button>
            <button onClick={handleAdd} disabled={saving} className="sketch-button text-sm py-2 px-4">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              حفظ
            </button>
          </div>
        </motion.div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        </div>
      ) : (
        <div className="sketch-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-200 dark:border-dark-600 bg-gray-50 dark:bg-dark-700">
                  <th className="text-right px-3 py-2.5 text-xs font-bold text-sketch-pencil">العملة</th>
                  <th className="text-right px-3 py-2.5 text-xs font-bold text-sketch-pencil">الرمز</th>
                  <th className="text-right px-3 py-2.5 text-xs font-bold text-sketch-pencil">سعر الصرف</th>
                  <th className="text-right px-3 py-2.5 text-xs font-bold text-sketch-pencil">مثال ($100)</th>
                  <th className="text-right px-3 py-2.5 text-xs font-bold text-sketch-pencil">مفتاح الاتصال</th>
                  <th className="text-right px-3 py-2.5 text-xs font-bold text-sketch-pencil">آخر تحديث</th>
                  <th className="text-center px-3 py-2.5 text-xs font-bold text-sketch-pencil">الحالة</th>
                  <th className="text-center px-3 py-2.5 text-xs font-bold text-sketch-pencil">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {rates.map(rate => (
                  <tr key={rate.id} className={`border-b border-gray-100 dark:border-dark-600 transition-colors ${!rate.isActive ? 'opacity-50' : ''}`}>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{rate.flag}</span>
                        <div>
                          <div className="font-bold text-sketch-ink dark:text-white">{rate.currencyCode}</div>
                          {editingId === rate.id ? (
                            <input type="text" value={editData.currencyNameAr || ''} onChange={e => setEditData(p => ({ ...p, currencyNameAr: e.target.value }))} className="sketch-input py-0.5 px-1 text-xs w-32" />
                          ) : (
                            <div className="text-xs text-sketch-pencil">{rate.currencyNameAr}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      {editingId === rate.id ? (
                        <input type="text" value={editData.symbol || ''} onChange={e => setEditData(p => ({ ...p, symbol: e.target.value }))} className="sketch-input py-0.5 px-1 text-xs w-16" dir="ltr" />
                      ) : (
                        <span className="text-sketch-ink dark:text-white font-medium">{rate.symbol}</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      {editingId === rate.id ? (
                        <input type="number" step="any" value={editData.rateToUsd || ''} onChange={e => setEditData(p => ({ ...p, rateToUsd: parseFloat(e.target.value) || 0 }))} className="sketch-input py-0.5 px-1 text-xs w-24" dir="ltr" />
                      ) : (
                        <span className="text-sketch-ink dark:text-white font-mono" dir="ltr">{rate.rateToUsd}</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="text-primary-600 dark:text-primary-400 font-bold">
                        {rate.currencyCode === 'USD' ? '$100' : `${(100 * rate.rateToUsd).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${rate.symbol}`}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-sketch-pencil" dir="ltr">{rate.dialCode || '-'}</td>
                    <td className="px-3 py-2.5 text-xs text-sketch-pencil">
                      {rate.updatedAt ? new Date(rate.updatedAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button onClick={() => handleToggle(rate.id, rate.isActive)} className="inline-flex">
                        {rate.isActive ? (
                          <ToggleRight className="w-6 h-6 text-success-500" />
                        ) : (
                          <ToggleLeft className="w-6 h-6 text-gray-400" />
                        )}
                      </button>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center justify-center gap-1">
                        {editingId === rate.id ? (
                          <>
                            <button onClick={() => handleUpdate(rate.id)} disabled={saving} className="p-1.5 text-success-600 hover:bg-success-50 dark:hover:bg-success-900/20 rounded-lg">
                              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                            </button>
                            <button onClick={() => setEditingId(null)} className="p-1.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-dark-600 rounded-lg">
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => startEdit(rate)} className="p-1.5 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg">
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(rate.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ExchangeRates;
