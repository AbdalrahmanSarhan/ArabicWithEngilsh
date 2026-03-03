import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Eye, EyeOff, Search, Save, X,
  Check, AlertTriangle, ArrowUp, ArrowDown, LayoutGrid, Table2,
  Plane, Briefcase, UtensilsCrossed, ShoppingCart, Stethoscope, Hotel,
  BookOpen, GraduationCap, Globe, MapPin, Heart, Star, Coffee, Car,
  Home as HomeIcon, Phone, Music, Camera, Headphones, Laptop, Mic
} from 'lucide-react';
import { useToast } from '../../../components/ui/ToastContainer';

interface ComparisonItem {
  id: string;
  ours: string;
  theirs: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface SituationItem {
  id: string;
  emoji: string;
  icon: string;
  title: string;
  phrase: string;
  desc: string;
  link: string;
  color: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

const ICON_OPTIONS = [
  { value: 'Plane', label: 'طائرة', Icon: Plane },
  { value: 'Briefcase', label: 'حقيبة عمل', Icon: Briefcase },
  { value: 'UtensilsCrossed', label: 'مطعم', Icon: UtensilsCrossed },
  { value: 'ShoppingCart', label: 'تسوق', Icon: ShoppingCart },
  { value: 'Stethoscope', label: 'طبيب', Icon: Stethoscope },
  { value: 'Hotel', label: 'فندق', Icon: Hotel },
  { value: 'BookOpen', label: 'كتاب', Icon: BookOpen },
  { value: 'GraduationCap', label: 'تعليم', Icon: GraduationCap },
  { value: 'Globe', label: 'عالم', Icon: Globe },
  { value: 'MapPin', label: 'موقع', Icon: MapPin },
  { value: 'Heart', label: 'قلب', Icon: Heart },
  { value: 'Star', label: 'نجمة', Icon: Star },
  { value: 'Coffee', label: 'قهوة', Icon: Coffee },
  { value: 'Car', label: 'سيارة', Icon: Car },
  { value: 'HomeIcon', label: 'منزل', Icon: HomeIcon },
  { value: 'Phone', label: 'هاتف', Icon: Phone },
  { value: 'Music', label: 'موسيقى', Icon: Music },
  { value: 'Camera', label: 'كاميرا', Icon: Camera },
  { value: 'Headphones', label: 'سماعات', Icon: Headphones },
  { value: 'Laptop', label: 'لابتوب', Icon: Laptop },
  { value: 'Mic', label: 'ميكروفون', Icon: Mic },
];

const COLOR_OPTIONS = [
  { value: 'from-sky-400 to-sky-600', label: 'أزرق سماوي' },
  { value: 'from-indigo-400 to-indigo-600', label: 'نيلي' },
  { value: 'from-amber-400 to-amber-600', label: 'عنبري' },
  { value: 'from-emerald-400 to-emerald-600', label: 'أخضر زمردي' },
  { value: 'from-rose-400 to-rose-600', label: 'وردي' },
  { value: 'from-violet-400 to-violet-600', label: 'بنفسجي' },
  { value: 'from-teal-400 to-teal-600', label: 'أزرق مخضر' },
  { value: 'from-orange-400 to-orange-600', label: 'برتقالي' },
  { value: 'from-cyan-400 to-cyan-600', label: 'سماوي فاتح' },
  { value: 'from-pink-400 to-pink-600', label: 'زهري' },
];

const EMOJI_OPTIONS = ['🛫', '💼', '🍽️', '🛒', '🏥', '🏨', '📚', '🎓', '🌍', '📍', '❤️', '⭐', '☕', '🚗', '🏠', '📱', '🎵', '📷', '🎧', '💻', '🎤', '🏖️', '🎯', '🏢', '🛍️'];

const emptyComparison: Partial<ComparisonItem> = { ours: '', theirs: '', sortOrder: 0, isActive: true };
const emptySituation: Partial<SituationItem> = { emoji: '📚', icon: 'BookOpen', title: '', phrase: '', desc: '', link: '', color: 'from-sky-400 to-sky-600', sortOrder: 0, isActive: true };

export default function WelcomeContent() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'comparisons' | 'situations'>('comparisons');
  const [comparisons, setComparisons] = useState<ComparisonItem[]>([]);
  const [situations, setSituations] = useState<SituationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingComparison, setEditingComparison] = useState<Partial<ComparisonItem> | null>(null);
  const [editingSituation, setEditingSituation] = useState<Partial<SituationItem> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [compRes, sitRes] = await Promise.all([
        fetch('/api/welcome/comparisons/admin/all', { credentials: 'include' }),
        fetch('/api/welcome/situations/admin/all', { credentials: 'include' }),
      ]);
      if (compRes.ok) setComparisons(await compRes.json());
      if (sitRes.ok) setSituations(await sitRes.json());
    } catch (error) {
      console.error('Error fetching welcome content:', error);
      showToast({ type: 'error', title: 'فشل في تحميل المحتوى' });
    }
    setLoading(false);
  };

  const handleCreateComparison = () => {
    setEditingComparison({ ...emptyComparison, sortOrder: comparisons.length + 1 });
    setEditingSituation(null);
    setShowModal(true);
  };

  const handleEditComparison = (item: ComparisonItem) => {
    setEditingComparison({ ...item });
    setEditingSituation(null);
    setShowModal(true);
  };

  const handleCreateSituation = () => {
    setEditingSituation({ ...emptySituation, sortOrder: situations.length + 1 });
    setEditingComparison(null);
    setShowModal(true);
  };

  const handleEditSituation = (item: SituationItem) => {
    setEditingSituation({ ...item });
    setEditingComparison(null);
    setShowModal(true);
  };

  const handleSaveComparison = async () => {
    if (!editingComparison) return;
    setSaving(true);
    try {
      const isNew = !editingComparison.id;
      const url = isNew ? '/api/welcome/comparisons/admin' : `/api/welcome/comparisons/admin/${editingComparison.id}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editingComparison),
      });
      if (res.ok) {
        await fetchData();
        setShowModal(false);
        setEditingComparison(null);
        showToast({ type: 'success', title: isNew ? 'تم إضافة المقارنة بنجاح' : 'تم تعديل المقارنة بنجاح' });
      } else {
        showToast({ type: 'error', title: 'فشل في حفظ المقارنة' });
      }
    } catch (error) {
      console.error('Error saving comparison:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء حفظ المقارنة' });
    }
    setSaving(false);
  };

  const handleSaveSituation = async () => {
    if (!editingSituation) return;
    setSaving(true);
    try {
      const isNew = !editingSituation.id;
      const url = isNew ? '/api/welcome/situations/admin' : `/api/welcome/situations/admin/${editingSituation.id}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editingSituation),
      });
      if (res.ok) {
        await fetchData();
        setShowModal(false);
        setEditingSituation(null);
        showToast({ type: 'success', title: isNew ? 'تم إضافة الموقف بنجاح' : 'تم تعديل الموقف بنجاح' });
      } else {
        showToast({ type: 'error', title: 'فشل في حفظ الموقف' });
      }
    } catch (error) {
      console.error('Error saving situation:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء حفظ الموقف' });
    }
    setSaving(false);
  };

  const handleToggleComparison = async (id: string) => {
    try {
      const res = await fetch(`/api/welcome/comparisons/admin/${id}/toggle`, { method: 'PATCH', credentials: 'include' });
      if (res.ok) {
        await fetchData();
      } else {
        showToast({ type: 'error', title: 'فشل في تغيير حالة المقارنة' });
      }
    } catch (error) {
      console.error('Error toggling comparison:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء تغيير حالة المقارنة' });
    }
  };

  const handleToggleSituation = async (id: string) => {
    try {
      const res = await fetch(`/api/welcome/situations/admin/${id}/toggle`, { method: 'PATCH', credentials: 'include' });
      if (res.ok) {
        await fetchData();
      } else {
        showToast({ type: 'error', title: 'فشل في تغيير حالة الموقف' });
      }
    } catch (error) {
      console.error('Error toggling situation:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء تغيير حالة الموقف' });
    }
  };

  const handleDeleteComparison = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) return;
    try {
      const res = await fetch(`/api/welcome/comparisons/admin/${id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) {
        await fetchData();
        showToast({ type: 'success', title: 'تم حذف المقارنة بنجاح' });
      } else {
        showToast({ type: 'error', title: 'فشل في حذف المقارنة' });
      }
    } catch (error) {
      console.error('Error deleting comparison:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء حذف المقارنة' });
    }
  };

  const handleDeleteSituation = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) return;
    try {
      const res = await fetch(`/api/welcome/situations/admin/${id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) {
        await fetchData();
        showToast({ type: 'success', title: 'تم حذف الموقف بنجاح' });
      } else {
        showToast({ type: 'error', title: 'فشل في حذف الموقف' });
      }
    } catch (error) {
      console.error('Error deleting situation:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء حذف الموقف' });
    }
  };

  const filteredComparisons = comparisons.filter(c =>
    c.ours.includes(search) || c.theirs.includes(search)
  );

  const filteredSituations = situations.filter(s =>
    s.title.includes(search) || s.phrase.toLowerCase().includes(search.toLowerCase()) || s.desc.includes(search)
  );

  const getIconComponent = (iconName: string) => {
    const found = ICON_OPTIONS.find(o => o.value === iconName);
    return found ? found.Icon : BookOpen;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-brand-blue border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="sketch-card p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-sketch-ink dark:text-white font-cairo">
              🏠 محتوى الصفحة الرئيسية
            </h1>
            <p className="text-sketch-muted mt-1">
              إدارة قسم المقارنة وقسم المواقف الحياتية في الصفحة الرئيسية
            </p>
          </div>
          <button
            onClick={activeTab === 'comparisons' ? handleCreateComparison : handleCreateSituation}
            className="flex items-center gap-2 px-4 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-600 transition-colors shadow-[3px_3px_0px_0px_rgba(30,41,59,1)] sketch-border-sm"
          >
            <Plus className="w-5 h-5" />
            {activeTab === 'comparisons' ? 'إضافة مقارنة' : 'إضافة موقف'}
          </button>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('comparisons')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold transition-all sketch-border-sm ${
            activeTab === 'comparisons'
              ? 'bg-brand-blue text-white shadow-[3px_3px_0px_0px_rgba(30,41,59,1)]'
              : 'bg-white dark:bg-slate-800 text-sketch-muted hover:text-sketch-ink dark:hover:text-white shadow-[2px_2px_0px_0px_rgba(30,41,59,0.3)]'
          }`}
        >
          <Table2 className="w-4 h-4" />
          المقارنة ({comparisons.length})
        </button>
        <button
          onClick={() => setActiveTab('situations')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold transition-all sketch-border-sm ${
            activeTab === 'situations'
              ? 'bg-brand-blue text-white shadow-[3px_3px_0px_0px_rgba(30,41,59,1)]'
              : 'bg-white dark:bg-slate-800 text-sketch-muted hover:text-sketch-ink dark:hover:text-white shadow-[2px_2px_0px_0px_rgba(30,41,59,0.3)]'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          المواقف الحياتية ({situations.length})
        </button>
      </div>

      <div className="relative">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-sketch-muted" />
        <input
          type="text"
          placeholder="بحث..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pr-10 pl-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none"
        />
      </div>

      {activeTab === 'comparisons' ? (
        <div className="space-y-3">
          {filteredComparisons.length === 0 ? (
            <div className="sketch-card p-10 text-center text-sketch-muted">
              <AlertTriangle className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p>لا توجد عناصر مقارنة</p>
            </div>
          ) : (
            <div className="sketch-card overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/50 border-b-2 border-slate-200 dark:border-slate-700">
                    <th className="px-4 py-3 text-right text-sm font-bold text-sketch-ink dark:text-white w-12">#</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-emerald-600">✅ طريقتنا</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-red-500">❌ الطريقة التقليدية</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-sketch-ink dark:text-white w-16">الحالة</th>
                    <th className="px-4 py-3 text-right text-sm font-bold text-sketch-ink dark:text-white w-32">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredComparisons.map((item, idx) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors ${!item.isActive ? 'opacity-50' : ''}`}
                    >
                      <td className="px-4 py-3 text-sm text-sketch-muted">{item.sortOrder}</td>
                      <td className="px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400 font-medium">{item.ours}</td>
                      <td className="px-4 py-3 text-sm text-red-600 dark:text-red-400 line-through">{item.theirs}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleToggleComparison(item.id)}
                          className={`p-1.5 rounded-lg transition-colors ${item.isActive ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-50'}`}
                        >
                          {item.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => handleEditComparison(item)} className="p-1.5 text-brand-blue hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteComparison(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filteredSituations.length === 0 ? (
              <div className="col-span-full sketch-card p-10 text-center text-sketch-muted">
                <AlertTriangle className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p>لا توجد مواقف حياتية</p>
              </div>
            ) : (
              filteredSituations.map((item, idx) => {
                const IconComp = getIconComponent(item.icon);
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`sketch-card overflow-hidden ${!item.isActive ? 'opacity-50' : ''}`}
                  >
                    <div className={`bg-gradient-to-l ${item.color} p-4 text-white`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{item.emoji}</span>
                          <span className="font-bold text-lg">{item.title}</span>
                        </div>
                        <IconComp className="w-6 h-6 opacity-80" />
                      </div>
                    </div>
                    <div className="p-4 space-y-3">
                      <p dir="ltr" className="text-sm font-inter text-brand-blue font-medium bg-blue-50 dark:bg-blue-900/20 px-3 py-2 rounded-lg text-left">
                        {item.phrase}
                      </p>
                      <p className="text-sm text-sketch-muted">{item.desc}</p>
                      <div className="flex items-center justify-between text-xs text-sketch-muted">
                        <span className="bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">{item.link}</span>
                        <span>ترتيب: {item.sortOrder}</span>
                      </div>
                      <div className="flex items-center gap-1 pt-2 border-t border-slate-100 dark:border-slate-700">
                        <button
                          onClick={() => handleToggleSituation(item.id)}
                          className={`p-1.5 rounded-lg transition-colors ${item.isActive ? 'text-emerald-600 hover:bg-emerald-50' : 'text-slate-400 hover:bg-slate-50'}`}
                        >
                          {item.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </button>
                        <button onClick={() => handleEditSituation(item)} className="p-1.5 text-brand-blue hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteSituation(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {showModal && (editingComparison || editingSituation) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto sketch-border-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-700">
                <h2 className="text-xl font-bold text-sketch-ink dark:text-white font-cairo">
                  {editingComparison
                    ? (editingComparison.id ? 'تعديل المقارنة' : 'إضافة مقارنة جديدة')
                    : (editingSituation?.id ? 'تعديل الموقف' : 'إضافة موقف جديد')
                  }
                </h2>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                {editingComparison && (
                  <>
                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">✅ طريقتنا</label>
                      <input
                        type="text"
                        value={editingComparison.ours || ''}
                        onChange={(e) => setEditingComparison({ ...editingComparison, ours: e.target.value })}
                        placeholder="مثال: محادثات حقيقية مع مدربين محترفين"
                        className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">❌ الطريقة التقليدية</label>
                      <input
                        type="text"
                        value={editingComparison.theirs || ''}
                        onChange={(e) => setEditingComparison({ ...editingComparison, theirs: e.target.value })}
                        placeholder="مثال: حفظ قواعد مملة من الكتب"
                        className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الترتيب</label>
                        <input
                          type="number"
                          value={editingComparison.sortOrder || 0}
                          onChange={(e) => setEditingComparison({ ...editingComparison, sortOrder: parseInt(e.target.value) || 0 })}
                          className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none"
                        />
                      </div>
                      <div className="flex items-end">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingComparison.isActive !== false}
                            onChange={(e) => setEditingComparison({ ...editingComparison, isActive: e.target.checked })}
                            className="w-5 h-5 rounded text-brand-blue focus:ring-brand-blue"
                          />
                          <span className="text-sm font-bold text-sketch-ink dark:text-white">مفعّل</span>
                        </label>
                      </div>
                    </div>
                  </>
                )}

                {editingSituation && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">العنوان</label>
                        <input
                          type="text"
                          value={editingSituation.title || ''}
                          onChange={(e) => setEditingSituation({ ...editingSituation, title: e.target.value })}
                          placeholder="مثال: في المطار"
                          className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الإيموجي</label>
                        <div className="relative">
                          <select
                            value={editingSituation.emoji || '📚'}
                            onChange={(e) => setEditingSituation({ ...editingSituation, emoji: e.target.value })}
                            className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none text-xl"
                          >
                            {EMOJI_OPTIONS.map((em) => (
                              <option key={em} value={em}>{em}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">العبارة الإنجليزية</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={editingSituation.phrase || ''}
                        onChange={(e) => setEditingSituation({ ...editingSituation, phrase: e.target.value })}
                        placeholder='"Excuse me, where is Gate 5?"'
                        className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none font-inter text-left"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الوصف</label>
                      <textarea
                        value={editingSituation.desc || ''}
                        onChange={(e) => setEditingSituation({ ...editingSituation, desc: e.target.value })}
                        placeholder="تعلم كيف تتنقل وتتواصل بثقة في المطارات"
                        rows={2}
                        className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">رابط الدورة/الخدمة</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={editingSituation.link || ''}
                        onChange={(e) => setEditingSituation({ ...editingSituation, link: e.target.value })}
                        placeholder="/courses/conversation-course"
                        className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none font-mono text-sm text-left"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الأيقونة</label>
                        <select
                          value={editingSituation.icon || 'BookOpen'}
                          onChange={(e) => setEditingSituation({ ...editingSituation, icon: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none"
                        >
                          {ICON_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">اللون</label>
                        <select
                          value={editingSituation.color || 'from-sky-400 to-sky-600'}
                          onChange={(e) => setEditingSituation({ ...editingSituation, color: e.target.value })}
                          className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none"
                        >
                          {COLOR_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-sketch-ink dark:text-white mb-1">الترتيب</label>
                        <input
                          type="number"
                          value={editingSituation.sortOrder || 0}
                          onChange={(e) => setEditingSituation({ ...editingSituation, sortOrder: parseInt(e.target.value) || 0 })}
                          className="w-full px-4 py-2.5 rounded-lg sketch-border-sm bg-white dark:bg-slate-800 text-sketch-ink dark:text-white focus:ring-2 focus:ring-brand-blue outline-none"
                        />
                      </div>
                      <div className="flex items-end">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingSituation.isActive !== false}
                            onChange={(e) => setEditingSituation({ ...editingSituation, isActive: e.target.checked })}
                            className="w-5 h-5 rounded text-brand-blue focus:ring-brand-blue"
                          />
                          <span className="text-sm font-bold text-sketch-ink dark:text-white">مفعّل</span>
                        </label>
                      </div>
                    </div>

                    {editingSituation.icon && (
                      <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/50 sketch-border-sm">
                        <p className="text-xs font-bold text-sketch-muted mb-2">معاينة البطاقة:</p>
                        <div className="overflow-hidden rounded-lg sketch-border-sm">
                          <div className={`bg-gradient-to-l ${editingSituation.color} p-3 text-white flex items-center gap-2`}>
                            <span className="text-xl">{editingSituation.emoji}</span>
                            <span className="font-bold">{editingSituation.title || '...'}</span>
                          </div>
                          <div className="p-3 bg-white dark:bg-slate-900">
                            <p dir="ltr" className="text-sm font-inter text-brand-blue font-medium text-left">
                              {editingSituation.phrase || '"..."'}
                            </p>
                            <p className="text-xs text-sketch-muted mt-1">{editingSituation.desc || '...'}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 p-5 border-t border-slate-200 dark:border-slate-700">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sketch-muted hover:text-sketch-ink dark:hover:text-white transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={editingComparison ? handleSaveComparison : handleSaveSituation}
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2 bg-brand-blue text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 shadow-[3px_3px_0px_0px_rgba(30,41,59,1)] sketch-border-sm"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'جاري الحفظ...' : 'حفظ'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
