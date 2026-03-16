import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Eye, EyeOff, Search, Save, X,
  Percent, Check, AlertTriangle, Calendar, BookOpen,
  CheckSquare, Square, ToggleLeft, ToggleRight,
  TrendingDown, TrendingUp, Layers, ArrowDown
} from 'lucide-react';

interface DiscountItem {
  id: string;
  nameAr: string;
  nameEn?: string;
  adjustmentType: 'discount' | 'markup';
  adjustmentPercent: number;
  discountPercent: number;
  appliedCourseIds: string[];
  appliedServiceIds: string[];
  applyToAll: boolean;
  applyToNewCourses: boolean;
  applyToServices: boolean;
  sortOrder: number;
  isActive: boolean;
  showOnWebsite: boolean;
  startDate?: string | null;
  endDate?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

interface CourseOption {
  id: string;
  nameAr: string;
  nameEn: string;
  individualPrice: number;
  isActive: boolean;
}

interface ServiceOption {
  id: string;
  nameAr: string;
  nameEn?: string;
  priceFrom?: number;
  priceTo?: number;
  isActive: boolean;
}

const emptyDiscount: Partial<DiscountItem> = {
  nameAr: '',
  nameEn: '',
  adjustmentType: 'discount',
  adjustmentPercent: 10,
  discountPercent: 10,
  appliedCourseIds: [],
  appliedServiceIds: [],
  applyToAll: true,
  applyToNewCourses: true,
  applyToServices: false,
  sortOrder: 0,
  isActive: true,
  showOnWebsite: true,
  startDate: null,
  endDate: null,
};

export default function GlobalDiscounts() {
  const [discounts, setDiscounts] = useState<DiscountItem[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [servicesList, setServicesList] = useState<ServiceOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<Partial<DiscountItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [discountsRes, coursesRes, servicesRes] = await Promise.all([
        fetch('/api/admin/global-discounts', { credentials: 'include' }),
        fetch('/api/courses', { credentials: 'include' }),
        fetch('/api/services', { credentials: 'include' }),
      ]);
      if (discountsRes.ok) setDiscounts(await discountsRes.json());
      if (coursesRes.ok) {
        const allCourses = await coursesRes.json();
        setCourses(allCourses.filter((c: CourseOption) => c.isActive));
      }
      if (servicesRes.ok) {
        const allServices = await servicesRes.json();
        setServicesList(allServices.filter((s: ServiceOption) => s.isActive));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = () => {
    const maxOrder = discounts.length > 0 ? Math.max(...discounts.map(d => d.sortOrder ?? 0)) : 0;
    setEditingDiscount({ ...emptyDiscount, sortOrder: maxOrder + 1 });
    setShowModal(true);
  };

  const handleEdit = (discount: DiscountItem) => {
    setEditingDiscount({
      ...discount,
      adjustmentType: discount.adjustmentType || 'discount',
      adjustmentPercent: discount.adjustmentPercent || discount.discountPercent || 0,
      appliedServiceIds: discount.appliedServiceIds || [],
      applyToServices: discount.applyToServices || false,
      sortOrder: discount.sortOrder ?? 0,
      showOnWebsite: discount.showOnWebsite !== false,
      startDate: discount.startDate ? new Date(discount.startDate).toISOString().slice(0, 16) : null,
      endDate: discount.endDate ? new Date(discount.endDate).toISOString().slice(0, 16) : null,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!editingDiscount?.nameAr || (editingDiscount.adjustmentPercent ?? 0) === 0) return;

    setSaving(true);
    try {
      const type = editingDiscount.adjustmentType || 'discount';
      const percent = editingDiscount.adjustmentPercent || 0;

      const payload = {
        nameAr: editingDiscount.nameAr,
        nameEn: editingDiscount.nameEn || '',
        adjustmentType: type,
        adjustmentPercent: percent,
        discountPercent: type === 'discount' ? percent : 0,
        appliedCourseIds: editingDiscount.applyToAll ? [] : (editingDiscount.appliedCourseIds || []),
        appliedServiceIds: editingDiscount.applyToServices ? (editingDiscount.applyToAll ? [] : (editingDiscount.appliedServiceIds || [])) : [],
        applyToAll: editingDiscount.applyToAll || false,
        applyToNewCourses: editingDiscount.applyToNewCourses || false,
        applyToServices: editingDiscount.applyToServices || false,
        sortOrder: editingDiscount.sortOrder ?? 0,
        isActive: editingDiscount.isActive !== false,
        showOnWebsite: editingDiscount.showOnWebsite !== false,
        startDate: editingDiscount.startDate || null,
        endDate: editingDiscount.endDate || null,
      };

      const isEditing = !!editingDiscount.id;
      const url = isEditing ? `/api/admin/global-discounts/${editingDiscount.id}` : '/api/admin/global-discounts';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        setEditingDiscount(null);
        setSuccessMsg(isEditing ? 'تم التحديث بنجاح' : 'تمت الإضافة بنجاح');
        setTimeout(() => setSuccessMsg(''), 3000);
        await fetchData();
      }
    } catch (error) {
      console.error('Error saving discount:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/global-discounts/${id}/toggle`, {
        method: 'PATCH',
        credentials: 'include',
      });
      if (res.ok) await fetchData();
    } catch (error) {
      console.error('Error toggling discount:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/global-discounts/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setDeleteConfirm(null);
        setSuccessMsg('تم الحذف بنجاح');
        setTimeout(() => setSuccessMsg(''), 3000);
        await fetchData();
      }
    } catch (error) {
      console.error('Error deleting discount:', error);
    }
  };

  const toggleCourse = (courseId: string) => {
    if (!editingDiscount) return;
    const ids = editingDiscount.appliedCourseIds || [];
    const updated = ids.includes(courseId)
      ? ids.filter(id => id !== courseId)
      : [...ids, courseId];
    setEditingDiscount({ ...editingDiscount, appliedCourseIds: updated });
  };

  const selectAllCourses = () => {
    setEditingDiscount({ ...editingDiscount, appliedCourseIds: courses.map(c => c.id) });
  };

  const deselectAllCourses = () => {
    setEditingDiscount({ ...editingDiscount, appliedCourseIds: [] });
  };

  const toggleService = (serviceId: string) => {
    if (!editingDiscount) return;
    const ids = editingDiscount.appliedServiceIds || [];
    const updated = ids.includes(serviceId)
      ? ids.filter(id => id !== serviceId)
      : [...ids, serviceId];
    setEditingDiscount({ ...editingDiscount, appliedServiceIds: updated });
  };

  const selectAllServices = () => {
    setEditingDiscount({ ...editingDiscount, appliedServiceIds: servicesList.map(s => s.id) });
  };

  const deselectAllServices = () => {
    setEditingDiscount({ ...editingDiscount, appliedServiceIds: [] });
  };

  const sortedDiscounts = [...discounts].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const filtered = sortedDiscounts.filter(d =>
    d.nameAr.includes(searchQuery) ||
    (d.nameEn && d.nameEn.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getDiscountStatus = (discount: DiscountItem): { label: string; color: string } => {
    if (!discount.isActive) return { label: 'معطّل', color: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500' };
    const now = new Date();
    if (discount.startDate && new Date(discount.startDate) > now) return { label: 'لم يبدأ', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' };
    if (discount.endDate && new Date(discount.endDate) < now) return { label: 'منتهي', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' };
    return { label: 'نشط', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' };
  };

  const getAppliedLabel = (discount: DiscountItem): string => {
    const parts: string[] = [];
    if (discount.applyToAll) {
      parts.push('جميع الدورات');
    } else {
      const courseCount = (discount.appliedCourseIds || []).length;
      if (courseCount > 0) parts.push(`${courseCount} دورة`);
    }
    if (discount.applyToServices) {
      if (discount.applyToAll) {
        parts.push('جميع الخدمات');
      } else {
        const serviceCount = (discount.appliedServiceIds || []).length;
        if (serviceCount > 0) parts.push(`${serviceCount} خدمة`);
      }
    }
    return parts.length > 0 ? parts.join(' + ') : 'لم يُحدد';
  };

  const getTypeLabel = (discount: DiscountItem): { label: string; color: string; icon: typeof TrendingDown } => {
    const type = discount.adjustmentType || 'discount';
    if (type === 'markup') {
      return { label: 'زيادة سعر', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400', icon: TrendingUp };
    }
    return { label: 'خصم', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', icon: TrendingDown };
  };

  const calcPrice = (price: number, percent: number, type: string): number => {
    if (type === 'markup') return Math.round(price * (100 + percent) / 100);
    return Math.round(price * (100 - percent) / 100);
  };

  const getActiveStackedDiscounts = (): DiscountItem[] => {
    const now = new Date();
    return sortedDiscounts.filter(d => {
      if (!d.isActive) return false;
      if (d.startDate && new Date(d.startDate) > now) return false;
      if (d.endDate && new Date(d.endDate) < now) return false;
      return true;
    });
  };

  const calcStackedPrice = (basePrice: number): { finalPrice: number; steps: { name: string; type: string; percent: number; priceAfter: number }[] } => {
    const activeAdjs = getActiveStackedDiscounts();
    let currentPrice = basePrice;
    const steps: { name: string; type: string; percent: number; priceAfter: number }[] = [];
    for (const adj of activeAdjs) {
      if (!adj.applyToAll) continue;
      const percent = adj.adjustmentPercent || adj.discountPercent || 0;
      const type = adj.adjustmentType || 'discount';
      if (percent === 0) continue;
      currentPrice = calcPrice(currentPrice, percent, type);
      steps.push({ name: adj.nameAr, type, percent, priceAfter: currentPrice });
    }
    return { finalPrice: currentPrice, steps };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  const activeCount = getActiveStackedDiscounts().length;

  return (
    <div className="space-y-6">
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-700 p-3 flex items-center gap-2"
          >
            <Check className="w-5 h-5 text-green-500" />
            <span className="text-green-700 dark:text-green-300 font-medium">{successMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-sketch-ink dark:text-white flex items-center gap-2">
            <Percent className="w-7 h-7 text-primary-500" />
            تعديل الأسعار العامة
          </h2>
          <p className="text-sketch-pencil dark:text-gray-400 text-sm mt-1">
            إدارة الخصومات وزيادات الأسعار على الدورات
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCreate}
          className="sketch-button-primary flex items-center gap-2 px-4 py-2"
        >
          <Plus className="w-4 h-4" />
          إضافة تعديل سعر
        </motion.button>
      </div>

      <div className="sketch-card p-4 bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800">
        <p className="text-sm text-blue-700 dark:text-blue-300 font-medium mb-1">كيف يعمل تعديل الأسعار؟</p>
        <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-1 list-disc list-inside">
          <li><strong>خصم:</strong> يُنقص السعر الأصلي بالنسبة المحددة ويظهر السعر القديم مشطوباً</li>
          <li><strong>زيادة سعر:</strong> يُضاف نسبة على السعر الأصلي للدورة أو الخدمة</li>
          <li>يبقى السعر الأصلي محفوظاً في النظام</li>
          <li>يمكنك تحديد الدورات المشمولة أو تطبيقه على الكل</li>
          <li><strong>تراكم التعديلات:</strong> عند وجود أكثر من تعديل نشط، يتم تطبيقهم بالترتيب فوق بعض حسب رقم الترتيب</li>
          <li>استخدم زر العين لتعطيل/تفعيل أي تعديل بدون حذفه</li>
        </ul>
      </div>

      {activeCount > 1 && courses.length > 0 && (() => {
        const basePrice = courses[0]?.individualPrice || 380;
        const { finalPrice, steps } = calcStackedPrice(basePrice);
        if (steps.length === 0) return null;
        return (
          <div className="sketch-card p-4 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/10 dark:to-indigo-900/10 border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-2 mb-3">
              <Layers className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <p className="text-sm text-purple-700 dark:text-purple-300 font-bold">معاينة التعديلات التراكمية</p>
              <span className="text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-full">{steps.length} تعديل نشط</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap text-sm">
              <span className="font-bold text-sketch-ink dark:text-white bg-white dark:bg-dark-700 px-3 py-1.5 rounded-lg border-2 border-gray-200 dark:border-dark-600">{basePrice}</span>
              {steps.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <ArrowDown className="w-4 h-4 text-purple-400 rotate-[-90deg]" />
                  <div className={`px-3 py-1.5 rounded-lg border-2 text-xs ${step.type === 'markup' ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300' : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-300'}`}>
                    <span className="font-bold">{step.type === 'markup' ? '+' : '-'}{step.percent}%</span>
                    <span className="mx-1 opacity-50">|</span>
                    <span>{step.name}</span>
                    <span className="mx-1 opacity-50">→</span>
                    <span className="font-bold">{step.priceAfter}</span>
                  </div>
                </div>
              ))}
              <ArrowDown className="w-4 h-4 text-purple-400 rotate-[-90deg]" />
              <span className="font-bold text-lg text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/30 px-3 py-1.5 rounded-lg border-2 border-purple-300 dark:border-purple-700">{finalPrice}</span>
            </div>
          </div>
        );
      })()}

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sketch-pencil" />
          <input
            type="text"
            placeholder="بحث..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
          />
        </div>
        <div className="text-sm text-sketch-pencil dark:text-gray-400">
          {filtered.length} تعديل
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 sketch-card">
          <Percent className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-lg font-bold text-sketch-ink dark:text-white mb-2">لا توجد تعديلات أسعار</p>
          <p className="text-sketch-pencil dark:text-gray-400 mb-4">أضف خصم أو زيادة سعر لتطبيقه على الدورات</p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCreate}
            className="sketch-button-primary px-4 py-2"
          >
            <Plus className="w-4 h-4 inline ml-1" />
            إضافة تعديل
          </motion.button>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((discount, index) => {
            const status = getDiscountStatus(discount);
            const typeInfo = getTypeLabel(discount);
            const percent = discount.adjustmentPercent || discount.discountPercent || 0;
            const type = discount.adjustmentType || 'discount';
            return (
              <motion.div
                key={discount.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`sketch-card p-4 ${!discount.isActive ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="flex flex-col items-center gap-1 flex-shrink-0">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${type === 'markup' ? 'bg-gradient-to-br from-orange-100 to-orange-200 dark:from-orange-900/30 dark:to-orange-800/30' : 'bg-gradient-to-br from-primary-100 to-primary-200 dark:from-primary-900/30 dark:to-primary-800/30'}`}>
                        <span className={`text-lg font-bold ${type === 'markup' ? 'text-orange-600 dark:text-orange-400' : 'text-primary-600 dark:text-primary-400'}`}>
                          {type === 'markup' ? '+' : '-'}{percent}%
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-sketch-pencil dark:text-gray-500 bg-gray-100 dark:bg-dark-600 px-1.5 py-0.5 rounded">#{discount.sortOrder ?? 0}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-sketch-ink dark:text-white">{discount.nameAr}</h3>
                        {discount.nameEn && <span className="text-xs text-sketch-pencil dark:text-gray-400" dir="ltr">({discount.nameEn})</span>}
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeInfo.color}`}>
                          <typeInfo.icon className="w-3 h-3 inline ml-0.5" />
                          {typeInfo.label}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.color}`}>
                          {status.label}
                        </span>
                        {discount.showOnWebsite === false && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400 flex items-center gap-0.5">
                            <EyeOff className="w-3 h-3" />
                            مخفي
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-sketch-pencil dark:text-gray-400 mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          {getAppliedLabel(discount)}
                        </span>
                        {discount.applyToNewCourses && (
                          <span className="sketch-border-sm px-2 py-0.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400">
                            يشمل الدورات الجديدة
                          </span>
                        )}
                        {discount.startDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            من: {new Date(discount.startDate).toLocaleDateString('ar-EG')}
                          </span>
                        )}
                        {discount.endDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            إلى: {new Date(discount.endDate).toLocaleDateString('ar-EG')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => handleToggle(discount.id)}
                      className={`p-1.5 rounded-lg transition-colors ${discount.isActive ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'}`}
                      title={discount.isActive ? 'تعطيل' : 'تفعيل'}>
                      {discount.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => handleEdit(discount)}
                      className="p-1.5 rounded-lg text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                      title="تعديل">
                      <Edit2 className="w-4 h-4" />
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => setDeleteConfirm(discount.id)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="حذف">
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-dark-800 sketch-border p-6 max-w-sm w-full"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h3 className="font-bold text-sketch-ink dark:text-white">تأكيد الحذف</h3>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400">هل أنت متأكد من حذف هذا التعديل؟</p>
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setDeleteConfirm(null)} className="sketch-button-secondary px-4 py-2 text-sm">إلغاء</button>
                <button onClick={() => handleDelete(deleteConfirm)} className="bg-red-500 text-white px-4 py-2 text-sm sketch-border hover:bg-red-600 transition-colors">حذف</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && editingDiscount && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-dark-800 sketch-border w-full max-w-2xl my-8"
            >
              <div className="flex items-center justify-between p-4 border-b-2 border-sketch-border dark:border-dark-600">
                <h3 className="text-lg font-bold text-sketch-ink dark:text-white flex items-center gap-2">
                  <Percent className="w-5 h-5 text-primary-500" />
                  {editingDiscount.id ? 'تعديل' : 'إضافة تعديل سعر جديد'}
                </h3>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-dark-600 rounded-lg">
                  <X className="w-5 h-5 text-sketch-pencil" />
                </button>
              </div>

              <div className="p-4 max-h-[70vh] overflow-y-auto space-y-5">
                <div>
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">نوع التعديل *</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingDiscount({ ...editingDiscount, adjustmentType: 'discount' })}
                      className={`p-4 sketch-border flex flex-col items-center gap-2 transition-all ${editingDiscount.adjustmentType === 'discount' ? 'bg-green-50 dark:bg-green-900/20 border-green-500 ring-2 ring-green-200 dark:ring-green-800' : 'bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600'}`}
                    >
                      <TrendingDown className={`w-6 h-6 ${editingDiscount.adjustmentType === 'discount' ? 'text-green-600' : 'text-gray-400'}`} />
                      <span className={`font-bold text-sm ${editingDiscount.adjustmentType === 'discount' ? 'text-green-700 dark:text-green-300' : 'text-sketch-pencil'}`}>خصم (تخفيض)</span>
                      <span className="text-[10px] text-sketch-pencil dark:text-gray-400">ينقص السعر الأصلي</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingDiscount({ ...editingDiscount, adjustmentType: 'markup' })}
                      className={`p-4 sketch-border flex flex-col items-center gap-2 transition-all ${editingDiscount.adjustmentType === 'markup' ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-500 ring-2 ring-orange-200 dark:ring-orange-800' : 'bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600'}`}
                    >
                      <TrendingUp className={`w-6 h-6 ${editingDiscount.adjustmentType === 'markup' ? 'text-orange-600' : 'text-gray-400'}`} />
                      <span className={`font-bold text-sm ${editingDiscount.adjustmentType === 'markup' ? 'text-orange-700 dark:text-orange-300' : 'text-sketch-pencil'}`}>زيادة سعر</span>
                      <span className="text-[10px] text-sketch-pencil dark:text-gray-400">يضيف على السعر الأصلي</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الاسم بالعربي *</label>
                    <input
                      type="text"
                      value={editingDiscount.nameAr || ''}
                      onChange={(e) => setEditingDiscount({ ...editingDiscount, nameAr: e.target.value })}
                      className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                      placeholder={editingDiscount.adjustmentType === 'markup' ? 'مثال: زيادة رمضان' : 'مثال: خصم الموسم'}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الاسم بالإنجليزي</label>
                    <input
                      type="text"
                      value={editingDiscount.nameEn || ''}
                      onChange={(e) => setEditingDiscount({ ...editingDiscount, nameEn: e.target.value })}
                      className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                      placeholder={editingDiscount.adjustmentType === 'markup' ? 'e.g. Ramadan Increase' : 'e.g. Season Sale'}
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">
                      {editingDiscount.adjustmentType === 'markup' ? 'نسبة الزيادة *' : 'نسبة الخصم *'}
                    </label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="0"
                        max={editingDiscount.adjustmentType === 'markup' ? 200 : 100}
                        value={editingDiscount.adjustmentPercent || 0}
                        onChange={(e) => setEditingDiscount({ ...editingDiscount, adjustmentPercent: parseInt(e.target.value) })}
                        className={`flex-1 ${editingDiscount.adjustmentType === 'markup' ? 'accent-orange-500' : 'accent-primary-500'}`}
                      />
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          max={editingDiscount.adjustmentType === 'markup' ? 500 : 100}
                          value={editingDiscount.adjustmentPercent || 0}
                          onChange={(e) => {
                            const max = editingDiscount.adjustmentType === 'markup' ? 500 : 100;
                            setEditingDiscount({ ...editingDiscount, adjustmentPercent: Math.min(max, Math.max(0, parseInt(e.target.value) || 0)) });
                          }}
                          className="w-16 px-2 py-1.5 text-center text-sm sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white font-bold"
                        />
                        <span className={`text-sm font-bold ${editingDiscount.adjustmentType === 'markup' ? 'text-orange-500' : 'text-primary-500'}`}>%</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-2">
                      <Layers className="w-4 h-4 inline ml-1" />
                      الترتيب
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={editingDiscount.sortOrder ?? 0}
                      onChange={(e) => setEditingDiscount({ ...editingDiscount, sortOrder: Math.max(0, parseInt(e.target.value) || 0) })}
                      className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm text-center font-bold"
                    />
                    <p className="text-[10px] text-sketch-pencil dark:text-gray-400 mt-1 text-center">الأصغر يُطبق أولاً</p>
                  </div>
                </div>

                {(editingDiscount.adjustmentPercent || 0) > 0 && courses.length > 0 && (
                  <div className={`p-2 sketch-border-sm text-xs ${editingDiscount.adjustmentType === 'markup' ? 'bg-orange-50 dark:bg-orange-900/10' : 'bg-green-50 dark:bg-green-900/10'}`}>
                    <span className={editingDiscount.adjustmentType === 'markup' ? 'text-orange-700 dark:text-orange-300' : 'text-green-700 dark:text-green-300'}>
                      مثال: دورة بسعر {courses[0]?.individualPrice || 380} ←{' '}
                      {editingDiscount.adjustmentType === 'markup' ? 'بعد الزيادة' : 'بعد الخصم'}:{' '}
                    </span>
                    <span className={`font-bold ${editingDiscount.adjustmentType === 'markup' ? 'text-orange-700 dark:text-orange-300' : 'text-green-700 dark:text-green-300'}`}>
                      {calcPrice(courses[0]?.individualPrice || 380, editingDiscount.adjustmentPercent || 0, editingDiscount.adjustmentType || 'discount')}
                    </span>
                  </div>
                )}

                <div className="border-t-2 border-dashed border-sketch-border dark:border-dark-600 pt-4">
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-3">الدورات المشمولة</label>

                  <div className="flex items-center gap-4 mb-3">
                    <button
                      onClick={() => setEditingDiscount({ ...editingDiscount, applyToAll: true, appliedCourseIds: [] })}
                      className={`flex-1 p-3 sketch-border text-sm font-medium text-center transition-all ${editingDiscount.applyToAll ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-500 text-primary-700 dark:text-primary-300' : 'bg-white dark:bg-dark-700 text-sketch-pencil'}`}
                    >
                      جميع الدورات
                    </button>
                    <button
                      onClick={() => setEditingDiscount({ ...editingDiscount, applyToAll: false })}
                      className={`flex-1 p-3 sketch-border text-sm font-medium text-center transition-all ${!editingDiscount.applyToAll ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-500 text-primary-700 dark:text-primary-300' : 'bg-white dark:bg-dark-700 text-sketch-pencil'}`}
                    >
                      دورات محددة
                    </button>
                  </div>

                  {!editingDiscount.applyToAll && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-sketch-pencil dark:text-gray-400">
                          {(editingDiscount.appliedCourseIds || []).length} من {courses.length} دورة محددة
                        </span>
                        <div className="flex gap-2">
                          <button onClick={selectAllCourses} className="text-xs text-primary-500 hover:underline">تحديد الكل</button>
                          <button onClick={deselectAllCourses} className="text-xs text-red-500 hover:underline">إلغاء الكل</button>
                        </div>
                      </div>
                      <div className="max-h-48 overflow-y-auto sketch-border p-2 space-y-1 bg-gray-50 dark:bg-dark-700">
                        {courses.map(course => {
                          const isSelected = (editingDiscount.appliedCourseIds || []).includes(course.id);
                          const adjustedPrice = (editingDiscount.adjustmentPercent || 0) > 0
                            ? calcPrice(course.individualPrice, editingDiscount.adjustmentPercent || 0, editingDiscount.adjustmentType || 'discount')
                            : course.individualPrice;
                          return (
                            <button
                              key={course.id}
                              onClick={() => toggleCourse(course.id)}
                              className={`w-full flex items-center gap-2 p-2 text-right transition-colors rounded ${isSelected ? 'bg-primary-50 dark:bg-primary-900/20' : 'hover:bg-gray-100 dark:hover:bg-dark-600'}`}
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-primary-500 flex-shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              )}
                              <div className="flex-1 min-w-0">
                                <span className="text-sm text-sketch-ink dark:text-white block truncate">{course.nameAr}</span>
                              </div>
                              <div className="text-xs flex-shrink-0">
                                {isSelected && (editingDiscount.adjustmentPercent || 0) > 0 ? (
                                  <span className="flex items-center gap-1">
                                    <span className="line-through text-gray-400">{course.individualPrice}</span>
                                    <span className={`font-bold ${editingDiscount.adjustmentType === 'markup' ? 'text-orange-600 dark:text-orange-400' : 'text-green-600 dark:text-green-400'}`}>{adjustedPrice}</span>
                                  </span>
                                ) : (
                                  <span className="text-sketch-pencil">{course.individualPrice}</span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                        {courses.length === 0 && (
                          <div className="text-center py-4 text-sketch-pencil text-sm">لا توجد دورات</div>
                        )}
                      </div>
                    </div>
                  )}

                  <label className="flex items-center gap-3 mt-3 p-3 sketch-border bg-white dark:bg-dark-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-600 transition-colors">
                    <button
                      onClick={() => setEditingDiscount({ ...editingDiscount, applyToNewCourses: !editingDiscount.applyToNewCourses })}
                      className="flex-shrink-0"
                    >
                      {editingDiscount.applyToNewCourses ? (
                        <ToggleRight className="w-8 h-5 text-primary-500" />
                      ) : (
                        <ToggleLeft className="w-8 h-5 text-gray-400" />
                      )}
                    </button>
                    <div>
                      <span className="text-sm font-medium text-sketch-ink dark:text-white block">تطبيق على الدورات الجديدة تلقائياً</span>
                      <span className="text-xs text-sketch-pencil dark:text-gray-400">الدورات التي تُضاف مستقبلاً سيشملها هذا التعديل</span>
                    </div>
                  </label>
                </div>

                <div className="border-t-2 border-dashed border-sketch-border dark:border-dark-600 pt-4">
                  <label className="flex items-center gap-3 mb-3 p-3 sketch-border bg-white dark:bg-dark-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-600 transition-colors">
                    <button
                      onClick={() => setEditingDiscount({ ...editingDiscount, applyToServices: !editingDiscount.applyToServices })}
                      className="flex-shrink-0"
                    >
                      {editingDiscount.applyToServices ? (
                        <ToggleRight className="w-8 h-5 text-primary-500" />
                      ) : (
                        <ToggleLeft className="w-8 h-5 text-gray-400" />
                      )}
                    </button>
                    <div>
                      <span className="text-sm font-medium text-sketch-ink dark:text-white block">تطبيق على الخدمات أيضاً</span>
                      <span className="text-xs text-sketch-pencil dark:text-gray-400">تطبيق نفس التعديل على الخدمات الديناميكية</span>
                    </div>
                  </label>

                  {editingDiscount.applyToServices && !editingDiscount.applyToAll && (
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الخدمات المشمولة</label>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-sketch-pencil dark:text-gray-400">
                          {(editingDiscount.appliedServiceIds || []).length} من {servicesList.length} خدمة محددة
                        </span>
                        <div className="flex gap-2">
                          <button onClick={selectAllServices} className="text-xs text-primary-500 hover:underline">تحديد الكل</button>
                          <button onClick={deselectAllServices} className="text-xs text-red-500 hover:underline">إلغاء الكل</button>
                        </div>
                      </div>
                      <div className="max-h-48 overflow-y-auto sketch-border p-2 space-y-1 bg-gray-50 dark:bg-dark-700">
                        {servicesList.map(svc => {
                          const isSelected = (editingDiscount.appliedServiceIds || []).includes(svc.id);
                          const adjustedPrice = (editingDiscount.adjustmentPercent || 0) > 0 && svc.priceFrom
                            ? calcPrice(svc.priceFrom, editingDiscount.adjustmentPercent || 0, editingDiscount.adjustmentType || 'discount')
                            : svc.priceFrom;
                          return (
                            <button
                              key={svc.id}
                              onClick={() => toggleService(svc.id)}
                              className={`w-full flex items-center gap-2 p-2 text-right transition-colors rounded ${isSelected ? 'bg-primary-50 dark:bg-primary-900/20' : 'hover:bg-gray-100 dark:hover:bg-dark-600'}`}
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-primary-500 flex-shrink-0" />
                              ) : (
                                <Square className="w-4 h-4 text-gray-400 flex-shrink-0" />
                              )}
                              <div className="flex-1 min-w-0">
                                <span className="text-sm text-sketch-ink dark:text-white block truncate">{svc.nameAr}</span>
                              </div>
                              {svc.priceFrom && (
                                <div className="text-xs flex-shrink-0">
                                  {isSelected && (editingDiscount.adjustmentPercent || 0) > 0 ? (
                                    <span className="flex items-center gap-1">
                                      <span className="line-through text-gray-400">{svc.priceFrom}$</span>
                                      <span className={`font-bold ${editingDiscount.adjustmentType === 'markup' ? 'text-orange-600 dark:text-orange-400' : 'text-green-600 dark:text-green-400'}`}>{adjustedPrice}$</span>
                                    </span>
                                  ) : (
                                    <span className="text-sketch-pencil">{svc.priceFrom}$</span>
                                  )}
                                </div>
                              )}
                            </button>
                          );
                        })}
                        {servicesList.length === 0 && (
                          <div className="text-center py-4 text-sketch-pencil text-sm">لا توجد خدمات</div>
                        )}
                      </div>
                    </div>
                  )}
                  {editingDiscount.applyToServices && editingDiscount.applyToAll && (
                    <p className="text-xs text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 p-2 sketch-border-sm">
                      سيتم تطبيق التعديل على جميع الخدمات تلقائياً (لأنك اخترت "جميع الدورات")
                    </p>
                  )}
                </div>

                <div className="border-t-2 border-dashed border-sketch-border dark:border-dark-600 pt-4">
                  <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-3">
                    <Calendar className="w-4 h-4 inline ml-1" />
                    فترة التعديل (اختياري)
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">تاريخ البداية</label>
                      <input
                        type="datetime-local"
                        value={editingDiscount.startDate || ''}
                        onChange={(e) => setEditingDiscount({ ...editingDiscount, startDate: e.target.value || null })}
                        className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                        dir="ltr"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">تاريخ الانتهاء</label>
                      <input
                        type="datetime-local"
                        value={editingDiscount.endDate || ''}
                        onChange={(e) => setEditingDiscount({ ...editingDiscount, endDate: e.target.value || null })}
                        className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                        dir="ltr"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">اتركها فارغة لتعديل بدون تاريخ محدد</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الحالة</label>
                    <button
                      onClick={() => setEditingDiscount({ ...editingDiscount, isActive: !editingDiscount.isActive })}
                      className={`w-full px-3 py-2 sketch-border text-sm font-medium ${editingDiscount.isActive ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-300' : 'bg-gray-50 dark:bg-dark-600 text-gray-500'}`}
                    >
                      {editingDiscount.isActive ? 'مفعّل' : 'معطّل'}
                    </button>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">عرض على الموقع</label>
                    <button
                      onClick={() => setEditingDiscount({ ...editingDiscount, showOnWebsite: !editingDiscount.showOnWebsite })}
                      className={`w-full px-3 py-2 sketch-border text-sm font-medium flex items-center justify-center gap-2 ${editingDiscount.showOnWebsite ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 border-primary-300' : 'bg-gray-50 dark:bg-dark-600 text-gray-500'}`}
                    >
                      {editingDiscount.showOnWebsite ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      {editingDiscount.showOnWebsite ? 'يظهر للزوار' : 'مخفي عن الزوار'}
                    </button>
                    <p className="text-[10px] text-sketch-pencil dark:text-gray-400 mt-1">
                      {editingDiscount.showOnWebsite
                        ? 'سيظهر السعر القديم مشطوباً والبادج على الموقع'
                        : 'سيتم تطبيق التعديل على السعر بدون إظهار البادج أو السعر القديم'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border-t-2 border-sketch-border dark:border-dark-600">
                <button onClick={() => setShowModal(false)} className="sketch-button-secondary px-4 py-2 text-sm">
                  إلغاء
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  disabled={saving || !editingDiscount.nameAr || !(editingDiscount.adjustmentPercent)}
                  className="sketch-button-primary px-6 py-2 text-sm flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'جاري الحفظ...' : editingDiscount.id ? 'تحديث' : 'إضافة'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
