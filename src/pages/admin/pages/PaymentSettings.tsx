import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Plus, Edit2, Trash2, X, Save, Smartphone, Wallet, Building2, Globe, Eye, EyeOff, ToggleLeft, ToggleRight, GripVertical, AlertCircle, CheckCircle2, Settings2, Info } from 'lucide-react';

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

type MethodType = 'manual' | 'electronic';

const iconMap: Record<string, any> = {
  Smartphone,
  Wallet,
  CreditCard,
  Building2,
  Globe,
};

const methodTypeLabels: Record<string, string> = {
  cliq: 'كليك CliQ',
  wallet: 'محفظة إلكترونية',
  bank: 'تحويل بنكي',
  card: 'بطاقة ائتمان',
  paypal: 'باي بال PayPal',
};

const getMethodType = (methodId: string): MethodType => {
  if (['paypal', 'card', 'stripe'].includes(methodId)) return 'electronic';
  return 'manual';
};

const PaymentSettings: React.FC = () => {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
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
    setTogglingId(method.id);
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
    } finally {
      setTogglingId(null);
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
    return iconMap[iconName || 'CreditCard'] || CreditCard;
  };

  const manualMethods = methods.filter(m => getMethodType(m.methodId) === 'manual');
  const electronicMethods = methods.filter(m => getMethodType(m.methodId) === 'electronic');
  const activeCount = methods.filter(m => m.isActive).length;

  const currentMethodType = getMethodType(formData.methodId || '');
  const isManualMethod = currentMethodType === 'manual';
  const isCliq = formData.methodId === 'cliq';
  const isWallet = formData.methodId === 'wallet';
  const isBank = formData.methodId === 'bank';
  const isPaypal = formData.methodId === 'paypal';
  const isCard = formData.methodId === 'card';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const renderMethodCard = (method: PaymentMethod, index: number) => {
    const Icon = getIcon(method.icon);
    const type = getMethodType(method.methodId);
    const isToggling = togglingId === method.id;

    return (
      <motion.div
        key={method.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className={`sketch-card overflow-hidden transition-all duration-200 ${
          method.isActive
            ? 'bg-white dark:bg-dark-800 ring-1 ring-primary-200 dark:ring-primary-800/30'
            : 'bg-gray-50 dark:bg-dark-700/50 opacity-70'
        }`}
      >
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                method.isActive
                  ? 'bg-primary-100 dark:bg-primary-900/30'
                  : 'bg-gray-200 dark:bg-dark-600'
              }`}>
                <Icon className={`w-5 h-5 ${method.isActive ? 'text-primary-600' : 'text-gray-400'}`} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sketch-ink dark:text-white truncate">{method.nameAr}</h3>
                  {method.isActive ? (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-400 font-medium flex-shrink-0">
                      مفعّل
                    </span>
                  ) : (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-200 text-gray-500 dark:bg-dark-600 dark:text-gray-400 font-medium flex-shrink-0">
                      معطّل
                    </span>
                  )}
                </div>
                <p className="text-xs text-sketch-pencil dark:text-gray-400 truncate mt-0.5">{method.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0 mr-2">
              <button
                onClick={() => handleToggleActive(method)}
                disabled={isToggling}
                className={`relative p-1.5 rounded-lg transition-all duration-200 ${
                  method.isActive
                    ? 'text-success-600 hover:bg-success-50 dark:hover:bg-success-900/20'
                    : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
                } ${isToggling ? 'opacity-50 cursor-wait' : ''}`}
                title={method.isActive ? 'إيقاف التفعيل' : 'تفعيل'}
              >
                {method.isActive ? (
                  <ToggleRight className="w-6 h-6" />
                ) : (
                  <ToggleLeft className="w-6 h-6" />
                )}
              </button>
              <button
                onClick={() => handleEdit(method)}
                className="p-1.5 rounded-lg text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                title="تعديل"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(method.id)}
                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                title="حذف"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {method.isActive && (
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-dark-600">
              <div className="flex flex-wrap gap-2 text-[11px]">
                {method.processingTime && (
                  <span className="px-2 py-1 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
                    المعالجة: {method.processingTime}
                  </span>
                )}
                {method.fees && (
                  <span className="px-2 py-1 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
                    الرسوم: {method.fees}
                  </span>
                )}
                {type === 'electronic' && method.apiMode && (
                  <span className={`px-2 py-1 rounded-md ${
                    method.apiMode === 'live'
                      ? 'bg-success-100 text-success-700 dark:bg-success-900/20 dark:text-success-300'
                      : 'bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300'
                  }`}>
                    {method.apiMode === 'live' ? 'وضع فعلي' : 'وضع تجريبي'}
                  </span>
                )}
              </div>

              {type === 'manual' && (
                <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                  {method.cliqAlias && (
                    <span className="px-2 py-1 rounded-md bg-gray-100 dark:bg-dark-600 text-sketch-ink dark:text-gray-300">
                      كليك: <strong>{method.cliqAlias}</strong>
                    </span>
                  )}
                  {method.walletNumber && (
                    <span className="px-2 py-1 rounded-md bg-gray-100 dark:bg-dark-600 text-sketch-ink dark:text-gray-300" dir="ltr">
                      <span dir="rtl">المحفظة: </span><strong>{method.walletNumber}</strong>
                    </span>
                  )}
                  {method.accountName && (
                    <span className="px-2 py-1 rounded-md bg-gray-100 dark:bg-dark-600 text-sketch-ink dark:text-gray-300">
                      الحساب: <strong>{method.accountName}</strong>
                    </span>
                  )}
                  {method.bankName && (
                    <span className="px-2 py-1 rounded-md bg-gray-100 dark:bg-dark-600 text-sketch-ink dark:text-gray-300">
                      البنك: <strong>{method.bankName}</strong>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-primary-500" />
            إعدادات طرق الدفع
          </h2>
          <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">
            {activeCount} من {methods.length} طرق مفعّلة
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="sketch-button-primary flex items-center gap-2 px-4 py-2"
        >
          <Plus className="w-4 h-4" />
          إضافة طريقة دفع
        </button>
      </div>

      {manualMethods.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-sketch-pencil dark:text-gray-400 mb-3 flex items-center gap-2">
            <Wallet className="w-4 h-4" />
            طرق الدفع اليدوية
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-dark-600">
              {manualMethods.filter(m => m.isActive).length}/{manualMethods.length}
            </span>
          </h3>
          <div className="grid gap-3">
            {manualMethods.map((method, index) => renderMethodCard(method, index))}
          </div>
        </div>
      )}

      {electronicMethods.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-sketch-pencil dark:text-gray-400 mb-3 flex items-center gap-2">
            <Globe className="w-4 h-4" />
            بوابات الدفع الإلكترونية
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-dark-600">
              {electronicMethods.filter(m => m.isActive).length}/{electronicMethods.length}
            </span>
          </h3>
          <div className="grid gap-3">
            {electronicMethods.map((method, index) => renderMethodCard(method, index))}
          </div>
        </div>
      )}

      {methods.length === 0 && (
        <div className="text-center py-12 sketch-card">
          <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-sketch-pencil dark:text-gray-400">لا توجد طرق دفع مضافة</p>
          <button
            onClick={() => { resetForm(); setShowModal(true); }}
            className="sketch-button-primary mt-4 px-6 py-2"
          >
            إضافة أول طريقة دفع
          </button>
        </div>
      )}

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
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-white dark:bg-dark-800 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="p-5 border-b border-gray-200 dark:border-dark-600 flex items-center justify-between sticky top-0 bg-white dark:bg-dark-800 z-10 rounded-t-2xl">
                <h3 className="font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary-500" />
                  {editingMethod ? 'تعديل طريقة الدفع' : 'إضافة طريقة دفع جديدة'}
                </h3>
                <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-5">
                <div className="bg-primary-50/50 dark:bg-primary-900/10 rounded-xl p-4 space-y-4">
                  <h4 className="text-sm font-bold text-primary-700 dark:text-primary-300 flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    المعلومات الأساسية
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">نوع الطريقة *</label>
                      {editingMethod ? (
                        <div className="sketch-input w-full py-2 bg-gray-50 dark:bg-dark-600 text-sketch-pencil">
                          {methodTypeLabels[formData.methodId || ''] || formData.methodId}
                        </div>
                      ) : (
                        <select
                          value={formData.methodId}
                          onChange={(e) => {
                            const mid = e.target.value;
                            const defaults: Record<string, Partial<PaymentMethod>> = {
                              cliq: { nameAr: 'كليك CliQ', nameEn: 'CliQ', icon: 'Smartphone', description: 'التحويل عبر كليك - الأسرع والأسهل' },
                              wallet: { nameAr: 'المحفظة الإلكترونية', nameEn: 'E-Wallet', icon: 'Wallet', description: 'Orange Money, Zain Cash' },
                              bank: { nameAr: 'تحويل بنكي', nameEn: 'Bank Transfer', icon: 'Building2', description: 'تحويل مباشر للحساب البنكي' },
                              card: { nameAr: 'بطاقة ائتمان', nameEn: 'Credit Card', icon: 'CreditCard', description: 'Visa, Mastercard - دفع آمن' },
                              paypal: { nameAr: 'باي بال', nameEn: 'PayPal', icon: 'Globe', description: 'الدفع عبر حساب PayPal' },
                            };
                            const cleanFields = {
                              accountName: '', accountNumber: '', bankName: '',
                              iban: '', cliqAlias: '', walletNumber: '',
                              apiClientId: '', apiMode: 'sandbox',
                            };
                            setFormData({
                              ...formData,
                              ...cleanFields,
                              methodId: mid,
                              ...(defaults[mid] || {}),
                            });
                          }}
                          className="sketch-input w-full py-2"
                        >
                          <option value="">اختر نوع الطريقة...</option>
                          <option value="cliq">كليك CliQ</option>
                          <option value="wallet">محفظة إلكترونية</option>
                          <option value="bank">تحويل بنكي</option>
                          <option value="paypal">باي بال PayPal</option>
                          <option value="card">بطاقة ائتمان</option>
                        </select>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">الأيقونة</label>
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
                      <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">الاسم بالعربية *</label>
                      <input
                        type="text"
                        value={formData.nameAr}
                        onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                        placeholder="مثال: كليك CliQ"
                        className="sketch-input w-full py-2"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">الاسم بالإنجليزية</label>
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
                    <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">الوصف</label>
                    <input
                      type="text"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="وصف مختصر يظهر للمستخدم"
                      className="sketch-input w-full py-2"
                    />
                  </div>
                </div>

                {isManualMethod && formData.methodId && (
                  <div className="bg-blue-50/50 dark:bg-blue-900/10 rounded-xl p-4 space-y-4">
                    <h4 className="text-sm font-bold text-blue-700 dark:text-blue-300 flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      معلومات الحساب
                    </h4>

                    {isCliq && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">الاسم المستعار كليك</label>
                          <input
                            type="text"
                            value={formData.cliqAlias}
                            onChange={(e) => setFormData({ ...formData, cliqAlias: e.target.value })}
                            placeholder="مثال: ARABIENGLISH"
                            className="sketch-input w-full py-2"
                            dir="ltr"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">اسم صاحب الحساب</label>
                          <input
                            type="text"
                            value={formData.accountName}
                            onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                            className="sketch-input w-full py-2"
                          />
                        </div>
                      </div>
                    )}

                    {isWallet && (
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">رقم المحفظة</label>
                          <input
                            type="text"
                            value={formData.walletNumber}
                            onChange={(e) => setFormData({ ...formData, walletNumber: e.target.value })}
                            placeholder="مثال: 0799999999"
                            className="sketch-input w-full py-2"
                            dir="ltr"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">اسم صاحب الحساب</label>
                          <input
                            type="text"
                            value={formData.accountName}
                            onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                            className="sketch-input w-full py-2"
                          />
                        </div>
                      </div>
                    )}

                    {isBank && (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">اسم صاحب الحساب</label>
                            <input
                              type="text"
                              value={formData.accountName}
                              onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                              className="sketch-input w-full py-2"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">اسم البنك</label>
                            <input
                              type="text"
                              value={formData.bankName}
                              onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                              className="sketch-input w-full py-2"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">رقم الحساب</label>
                            <input
                              type="text"
                              value={formData.accountNumber}
                              onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                              className="sketch-input w-full py-2"
                              dir="ltr"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">IBAN</label>
                            <input
                              type="text"
                              value={formData.iban}
                              onChange={(e) => setFormData({ ...formData, iban: e.target.value })}
                              className="sketch-input w-full py-2"
                              dir="ltr"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {!isManualMethod && formData.methodId && (
                  <div className="bg-violet-50/50 dark:bg-violet-900/10 rounded-xl p-4 space-y-4">
                    <h4 className="text-sm font-bold text-violet-700 dark:text-violet-300 flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      إعدادات البوابة الإلكترونية
                    </h4>

                    {isPaypal && (
                      <div className="bg-white dark:bg-dark-700 rounded-lg p-3 border border-violet-200 dark:border-violet-800/30">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 text-violet-500 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-violet-700 dark:text-violet-300 leading-relaxed">
                            بيانات اعتماد باي بال (Client ID و Secret) مُعدّة بشكل آمن في متغيرات البيئة. يمكنك التحكم في وضع التشغيل (تجريبي/فعلي) من هنا.
                          </p>
                        </div>
                      </div>
                    )}

                    {isCard && (
                      <div>
                        <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">Client ID</label>
                        <input
                          type="text"
                          value={formData.apiClientId}
                          onChange={(e) => setFormData({ ...formData, apiClientId: e.target.value })}
                          className="sketch-input w-full py-2"
                          dir="ltr"
                          placeholder="pk_test_..."
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">وضع التشغيل</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, apiMode: 'sandbox' })}
                          className={`p-3 rounded-lg border-2 text-center transition-all ${
                            formData.apiMode === 'sandbox'
                              ? 'border-orange-400 bg-orange-50 dark:bg-orange-900/20'
                              : 'border-gray-200 dark:border-dark-500 hover:border-gray-300'
                          }`}
                        >
                          <span className="block text-sm font-bold text-sketch-ink dark:text-white">تجريبي</span>
                          <span className="block text-[10px] text-sketch-pencil dark:text-gray-400 mt-0.5">Sandbox - للاختبار</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, apiMode: 'live' })}
                          className={`p-3 rounded-lg border-2 text-center transition-all ${
                            formData.apiMode === 'live'
                              ? 'border-success-400 bg-success-50 dark:bg-success-900/20'
                              : 'border-gray-200 dark:border-dark-500 hover:border-gray-300'
                          }`}
                        >
                          <span className="block text-sm font-bold text-sketch-ink dark:text-white">فعلي</span>
                          <span className="block text-[10px] text-sketch-pencil dark:text-gray-400 mt-0.5">Live - مدفوعات حقيقية</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {formData.methodId && (
                  <div className="bg-gray-50 dark:bg-dark-700/50 rounded-xl p-4 space-y-4">
                    <h4 className="text-sm font-bold text-sketch-pencil dark:text-gray-300 flex items-center gap-2">
                      <Info className="w-4 h-4" />
                      معلومات إضافية
                    </h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">وقت المعالجة</label>
                        <input
                          type="text"
                          value={formData.processingTime}
                          onChange={(e) => setFormData({ ...formData, processingTime: e.target.value })}
                          placeholder={isManualMethod ? 'مثال: 1-24 ساعة' : 'مثال: فوري'}
                          className="sketch-input w-full py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">الرسوم</label>
                        <input
                          type="text"
                          value={formData.fees}
                          onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                          placeholder="مثال: مجاني"
                          className="sketch-input w-full py-2"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-sketch-ink dark:text-white mb-1.5">تعليمات الدفع</label>
                      <textarea
                        value={formData.instructions}
                        onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                        placeholder="تعليمات تظهر للمستخدم عند اختيار هذه الطريقة"
                        rows={2}
                        className="sketch-input w-full py-2"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-dark-700/50">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, isActive: !formData.isActive })}
                    className={`relative ${formData.isActive ? 'text-success-600' : 'text-gray-400'}`}
                  >
                    {formData.isActive ? (
                      <ToggleRight className="w-8 h-8" />
                    ) : (
                      <ToggleLeft className="w-8 h-8" />
                    )}
                  </button>
                  <div>
                    <span className="text-sm font-medium text-sketch-ink dark:text-white">
                      {formData.isActive ? 'مفعّل' : 'معطّل'}
                    </span>
                    <p className="text-[10px] text-sketch-pencil dark:text-gray-400">
                      {formData.isActive ? 'طريقة الدفع ستظهر للمستخدمين في صفحة التسجيل' : 'طريقة الدفع لن تظهر للمستخدمين'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleSave}
                    disabled={isSaving || !formData.methodId || !formData.nameAr}
                    className="flex-1 sketch-button-primary py-3 disabled:opacity-50 flex items-center justify-center gap-2 rounded-xl"
                  >
                    {isSaving ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {editingMethod ? 'حفظ التعديلات' : 'إضافة طريقة الدفع'}
                  </button>
                  <button
                    onClick={() => setShowModal(false)}
                    className="sketch-button-secondary py-3 px-6 rounded-xl"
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
