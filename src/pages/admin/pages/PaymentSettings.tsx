import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Plus, Edit2, Trash2, CheckCircle, XCircle, X, Save, Smartphone, Wallet, Building2, Globe, ArrowUpDown, Eye, EyeOff } from 'lucide-react';

interface PaymentMethod {
  id: string;
  methodId: string;
  nameAr: string;
  nameEn?: string;
  description?: string;
  icon?: string;
  isActive: boolean;
  sortOrder: number;
  accountName?: string;
  accountNumber?: string;
  bankName?: string;
  iban?: string;
  cliqAlias?: string;
  walletNumber?: string;
  apiClientId?: string;
  apiMode?: string;
  webhookUrl?: string;
  instructions?: string;
  processingTime?: string;
  fees?: string;
  minAmount?: number;
  maxAmount?: number;
}

const iconMap: Record<string, any> = {
  Smartphone,
  Wallet,
  CreditCard,
  Building2,
  Globe,
};

const PaymentSettings: React.FC = () => {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<PaymentMethod>>({
    methodId: '',
    nameAr: '',
    nameEn: '',
    description: '',
    icon: 'CreditCard',
    isActive: true,
    sortOrder: 0,
    accountName: '',
    accountNumber: '',
    bankName: '',
    iban: '',
    cliqAlias: '',
    walletNumber: '',
    apiClientId: '',
    apiMode: 'sandbox',
    instructions: '',
    processingTime: '',
    fees: '',
  });

  useEffect(() => {
    fetchMethods();
  }, []);

  const fetchMethods = async () => {
    try {
      const res = await fetch('/api/admin/payment-settings');
      if (res.ok) {
        const data = await res.json();
        setMethods(data);
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.methodId || !formData.nameAr || isSaving) return;
    
    setIsSaving(true);
    try {
      const url = editingMethod 
        ? `/api/admin/payment-settings/${editingMethod.id}`
        : '/api/admin/payment-settings';
      
      const res = await fetch(url, {
        method: editingMethod ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      if (res.ok) {
        await fetchMethods();
        setShowModal(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error saving payment method:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (method: PaymentMethod) => {
    setEditingMethod(method);
    setFormData(method);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل تريد حذف طريقة الدفع هذه؟')) return;
    
    try {
      const res = await fetch(`/api/admin/payment-settings/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchMethods();
      }
    } catch (error) {
      console.error('Error deleting payment method:', error);
    }
  };

  const handleToggleActive = async (method: PaymentMethod) => {
    try {
      const res = await fetch(`/api/admin/payment-settings/${method.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...method, isActive: !method.isActive }),
      });
      if (res.ok) {
        await fetchMethods();
      }
    } catch (error) {
      console.error('Error toggling payment method:', error);
    }
  };

  const resetForm = () => {
    setEditingMethod(null);
    setFormData({
      methodId: '',
      nameAr: '',
      nameEn: '',
      description: '',
      icon: 'CreditCard',
      isActive: true,
      sortOrder: methods.length,
      accountName: '',
      accountNumber: '',
      bankName: '',
      iban: '',
      cliqAlias: '',
      walletNumber: '',
      apiClientId: '',
      apiMode: 'sandbox',
      instructions: '',
      processingTime: '',
      fees: '',
    });
  };

  const getIcon = (iconName?: string) => {
    const Icon = iconMap[iconName || 'CreditCard'] || CreditCard;
    return Icon;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary-500" />
          إعدادات طرق الدفع
        </h2>
        <button 
          onClick={() => { resetForm(); setShowModal(true); }} 
          className="sketch-button-primary flex items-center gap-2 px-4 py-2"
        >
          <Plus className="w-4 h-4" />
          إضافة طريقة دفع
        </button>
      </div>

      <div className="grid gap-4">
        {methods.map((method, index) => {
          const Icon = getIcon(method.icon);
          return (
            <motion.div
              key={method.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`sketch-card p-4 ${method.isActive ? 'bg-white dark:bg-dark-800' : 'bg-gray-100 dark:bg-dark-700 opacity-60'}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 sketch-border-sm flex items-center justify-center ${method.isActive ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-gray-200 dark:bg-dark-600'}`}>
                    <Icon className={`w-6 h-6 ${method.isActive ? 'text-primary-500' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sketch-ink dark:text-white">{method.nameAr}</h3>
                    <p className="text-sm text-sketch-pencil dark:text-gray-400">{method.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-sketch-pencil dark:text-gray-500">
                      {method.processingTime && <span>وقت المعالجة: {method.processingTime}</span>}
                      {method.fees && <span>الرسوم: {method.fees}</span>}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(method)}
                    className={`p-2 sketch-border-sm ${method.isActive ? 'bg-success-100 text-success-600' : 'bg-gray-100 text-gray-400'}`}
                    title={method.isActive ? 'إخفاء' : 'إظهار'}
                  >
                    {method.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleEdit(method)}
                    className="p-2 sketch-border-sm bg-primary-100 text-primary-600 hover:bg-primary-200"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(method.id)}
                    className="p-2 sketch-border-sm bg-accent-100 text-accent-600 hover:bg-accent-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {(method.methodId === 'cliq' || method.methodId === 'wallet' || method.methodId === 'bank') && (
                <div className="mt-3 pt-3 border-t-2 border-dashed border-sketch-border dark:border-dark-600 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                  {method.cliqAlias && (
                    <div className="bg-gray-50 dark:bg-dark-700 p-2 sketch-border-sm">
                      <span className="text-sketch-pencil">كليك:</span> <span className="font-bold">{method.cliqAlias}</span>
                    </div>
                  )}
                  {method.walletNumber && (
                    <div className="bg-gray-50 dark:bg-dark-700 p-2 sketch-border-sm">
                      <span className="text-sketch-pencil">المحفظة:</span> <span className="font-bold" dir="ltr">{method.walletNumber}</span>
                    </div>
                  )}
                  {method.accountName && (
                    <div className="bg-gray-50 dark:bg-dark-700 p-2 sketch-border-sm">
                      <span className="text-sketch-pencil">الاسم:</span> <span className="font-bold">{method.accountName}</span>
                    </div>
                  )}
                  {method.bankName && (
                    <div className="bg-gray-50 dark:bg-dark-700 p-2 sketch-border-sm">
                      <span className="text-sketch-pencil">البنك:</span> <span className="font-bold">{method.bankName}</span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-white dark:bg-dark-800 sketch-border shadow-sketch max-h-[90vh] overflow-y-auto"
            >
              <div className="p-4 border-b-2 border-dashed border-sketch-border dark:border-dark-600 flex items-center justify-between sticky top-0 bg-white dark:bg-dark-800">
                <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary-500" />
                  {editingMethod ? 'تعديل طريقة الدفع' : 'إضافة طريقة دفع جديدة'}
                </h3>
                <button onClick={() => setShowModal(false)} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">معرف الطريقة *</label>
                    <input
                      type="text"
                      value={formData.methodId}
                      onChange={(e) => setFormData({ ...formData, methodId: e.target.value })}
                      placeholder="مثال: cliq, paypal"
                      className="sketch-input w-full py-2"
                      disabled={!!editingMethod}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الأيقونة</label>
                    <select
                      value={formData.icon}
                      onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                      className="sketch-input w-full py-2"
                    >
                      <option value="Smartphone">هاتف</option>
                      <option value="Wallet">محفظة</option>
                      <option value="CreditCard">بطاقة ائتمان</option>
                      <option value="Building2">بنك</option>
                      <option value="Globe">عالمي</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الاسم بالعربية *</label>
                    <input
                      type="text"
                      value={formData.nameAr}
                      onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                      placeholder="مثال: كليك CliQ"
                      className="sketch-input w-full py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الاسم بالإنجليزية</label>
                    <input
                      type="text"
                      value={formData.nameEn}
                      onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                      placeholder="مثال: CliQ"
                      className="sketch-input w-full py-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الوصف</label>
                  <input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="وصف مختصر لطريقة الدفع"
                    className="sketch-input w-full py-2"
                  />
                </div>

                <div className="border-t-2 border-dashed border-sketch-border dark:border-dark-600 pt-4">
                  <h4 className="font-bold text-sketch-ink dark:text-white mb-3">معلومات الحساب (للطرق اليدوية)</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">اسم صاحب الحساب</label>
                      <input
                        type="text"
                        value={formData.accountName}
                        onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                        className="sketch-input w-full py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">رقم الحساب</label>
                      <input
                        type="text"
                        value={formData.accountNumber}
                        onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                        className="sketch-input w-full py-2"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الاسم المستعار كليك</label>
                      <input
                        type="text"
                        value={formData.cliqAlias}
                        onChange={(e) => setFormData({ ...formData, cliqAlias: e.target.value })}
                        className="sketch-input w-full py-2"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">رقم المحفظة</label>
                      <input
                        type="text"
                        value={formData.walletNumber}
                        onChange={(e) => setFormData({ ...formData, walletNumber: e.target.value })}
                        className="sketch-input w-full py-2"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">اسم البنك</label>
                      <input
                        type="text"
                        value={formData.bankName}
                        onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                        className="sketch-input w-full py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">IBAN</label>
                      <input
                        type="text"
                        value={formData.iban}
                        onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                        className="sketch-input w-full py-2"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t-2 border-dashed border-sketch-border dark:border-dark-600 pt-4">
                  <h4 className="font-bold text-sketch-ink dark:text-white mb-3">إعدادات API (للبوابات الإلكترونية)</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">Client ID</label>
                      <input
                        type="text"
                        value={formData.apiClientId}
                        onChange={(e) => setFormData({ ...formData, apiClientId: e.target.value })}
                        className="sketch-input w-full py-2"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الوضع</label>
                      <select
                        value={formData.apiMode}
                        onChange={(e) => setFormData({ ...formData, apiMode: e.target.value })}
                        className="sketch-input w-full py-2"
                      >
                        <option value="sandbox">تجريبي (Sandbox)</option>
                        <option value="live">فعلي (Live)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="border-t-2 border-dashed border-sketch-border dark:border-dark-600 pt-4">
                  <h4 className="font-bold text-sketch-ink dark:text-white mb-3">معلومات إضافية</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">وقت المعالجة</label>
                      <input
                        type="text"
                        value={formData.processingTime}
                        onChange={(e) => setFormData({ ...formData, processingTime: e.target.value })}
                        placeholder="مثال: 1-24 ساعة"
                        className="sketch-input w-full py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الرسوم</label>
                      <input
                        type="text"
                        value={formData.fees}
                        onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                        placeholder="مثال: مجاني"
                        className="sketch-input w-full py-2"
                      />
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">تعليمات الدفع</label>
                    <textarea
                      value={formData.instructions}
                      onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                      placeholder="تعليمات تظهر للمستخدم عند اختيار هذه الطريقة"
                      rows={3}
                      className="sketch-input w-full py-2"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4"
                  />
                  <label htmlFor="isActive" className="text-sm text-sketch-ink dark:text-white">تفعيل طريقة الدفع</label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleSave}
                    disabled={isSaving || !formData.methodId || !formData.nameAr}
                    className="flex-1 sketch-button py-3 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <span className="animate-spin">⏳</span>
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {editingMethod ? 'حفظ التعديلات' : 'إضافة طريقة الدفع'}
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="sketch-button-secondary py-3 px-6"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PaymentSettings;
