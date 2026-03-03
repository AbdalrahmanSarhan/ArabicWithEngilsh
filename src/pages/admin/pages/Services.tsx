import React, { useState, useEffect } from 'react';
import { useToast } from '../../../components/ui/ToastContainer';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Edit2, Trash2, Eye, EyeOff, Search, Save, X,
  Globe, FileText, Zap, DollarSign, BookOpen,
  ExternalLink, Copy, Check
} from 'lucide-react';

interface Course {
  id: string;
  nameAr: string;
  nameEn?: string;
  courseType: string;
  isActive: boolean;
}

interface Service {
  id: string;
  slug: string;
  nameAr: string;
  nameEn?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  shortDescriptionAr?: string;
  shortDescriptionEn?: string;
  seoTitleAr?: string;
  seoTitleEn?: string;
  seoDescriptionAr?: string;
  seoDescriptionEn?: string;
  seoKeywords?: string[];
  canonicalUrl?: string;
  serviceType?: string;
  category?: string;
  icon?: string;
  iconColor?: string;
  thumbnailUrl?: string;
  bannerUrl?: string;
  features?: string[];
  showPricing?: boolean;
  priceFrom?: number;
  priceTo?: number;
  currency?: string;
  relatedCourseIds?: string[];
  ctaText?: string;
  ctaLink?: string;
  isActive: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

const emptyService: Partial<Service> = {
  nameAr: '',
  nameEn: '',
  slug: '',
  descriptionAr: '',
  descriptionEn: '',
  shortDescriptionAr: '',
  seoTitleAr: '',
  seoDescriptionAr: '',
  seoKeywords: [],
  serviceType: '',
  category: '',
  icon: 'Sparkles',
  iconColor: 'bg-primary-500 text-white',
  features: [],
  showPricing: false,
  priceFrom: 0,
  priceTo: 0,
  currency: 'USD',
  ctaText: 'سجل الآن',
  ctaLink: '/register',
  isActive: true,
  isFeatured: false,
  sortOrder: 0,
};

const iconOptions = [
  'MessageCircle', 'BookOpen', 'Target', 'Star', 'Building',
  'GraduationCap', 'Zap', 'Sparkles', 'Users', 'Award'
];

const colorOptions = [
  { label: 'أزرق', value: 'bg-primary-500 text-white' },
  { label: 'ذهبي', value: 'bg-gold-500 text-white' },
  { label: 'أخضر', value: 'bg-success-500 text-white' },
  { label: 'برتقالي', value: 'bg-orange-500 text-white' },
  { label: 'بنفسجي', value: 'bg-purple-500 text-white' },
];

const AdminServices: React.FC = () => {
  const { showToast } = useToast();
  const [services, setServices] = useState<Service[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'seo' | 'features' | 'pricing' | 'courses'>('basic');
  const [newFeature, setNewFeature] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    fetchServices();
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch('/api/courses', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      showToast({ type: 'error', title: 'فشل في تحميل الدورات' });
    }
  };

  const fetchServices = async () => {
    try {
      const res = await fetch('/api/services/admin/all', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      showToast({ type: 'error', title: 'فشل في تحميل الخدمات' });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingService({ ...emptyService });
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleEdit = (service: Service) => {
    setEditingService({ ...service });
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!editingService) return;
    
    setSaving(true);
    try {
      const isNew = !editingService.id;
      const url = isNew ? '/api/services/admin' : `/api/services/admin/${editingService.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editingService),
      });

      if (res.ok) {
        await fetchServices();
        setShowModal(false);
        setEditingService(null);
        showToast({ type: 'success', title: isNew ? 'تم إضافة الخدمة بنجاح' : 'تم تعديل الخدمة بنجاح' });
      } else {
        const error = await res.json();
        showToast({ type: 'error', title: error.message || 'حدث خطأ' });
      }
    } catch (error) {
      console.error('Error saving service:', error);
      showToast({ type: 'error', title: 'حدث خطأ في الحفظ' });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`/api/services/admin/${id}/toggle`, { 
        method: 'PATCH',
        credentials: 'include'
      });
      if (res.ok) {
        await fetchServices();
      } else {
        showToast({ type: 'error', title: 'فشل في تغيير حالة الخدمة' });
      }
    } catch (error) {
      console.error('Error toggling service:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء تغيير حالة الخدمة' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الخدمة؟')) return;
    
    try {
      const res = await fetch(`/api/services/admin/${id}`, { 
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        await fetchServices();
        showToast({ type: 'success', title: 'تم حذف الخدمة بنجاح' });
      } else {
        showToast({ type: 'error', title: 'فشل في حذف الخدمة' });
      }
    } catch (error) {
      console.error('Error deleting service:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء حذف الخدمة' });
    }
  };

  const copySlug = (slug: string) => {
    navigator.clipboard.writeText(`/services/${slug}`);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  const addFeature = () => {
    if (newFeature.trim() && editingService) {
      setEditingService({
        ...editingService,
        features: [...(editingService.features || []), newFeature.trim()],
      });
      setNewFeature('');
    }
  };

  const removeFeature = (index: number) => {
    if (editingService) {
      setEditingService({
        ...editingService,
        features: editingService.features?.filter((_, i) => i !== index) || [],
      });
    }
  };

  const addKeyword = () => {
    if (newKeyword.trim() && editingService) {
      setEditingService({
        ...editingService,
        seoKeywords: [...(editingService.seoKeywords || []), newKeyword.trim()],
      });
      setNewKeyword('');
    }
  };

  const removeKeyword = (index: number) => {
    if (editingService) {
      setEditingService({
        ...editingService,
        seoKeywords: editingService.seoKeywords?.filter((_, i) => i !== index) || [],
      });
    }
  };

  const filteredServices = services.filter(s => 
    s.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (s.nameEn && s.nameEn.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-6 font-tajawal" dir="rtl">
      {/* Header with Sketch Style */}
      <div className="relative bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 rounded-2xl p-6 mb-6 border-2 border-dark-900 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.5)]">
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-primary-500 rounded-sm rotate-12"></div>
        <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gold-500 rounded-sm -rotate-12"></div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-dark-900 dark:text-white flex items-center gap-3">
              <span className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-md">
                <Zap className="w-5 h-5" />
              </span>
              إدارة الخدمات
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 mr-13">
              إضافة وتعديل وحذف الخدمات الديناميكية
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl transition-all duration-200 border-2 border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)] hover:shadow-[1px_1px_0px_0px_rgba(30,64,175,1)] hover:translate-x-0.5 hover:translate-y-0.5 font-medium"
          >
            <Plus className="w-5 h-5" />
            إضافة خدمة جديدة
          </button>
        </div>
      </div>

      {/* Search with Sketch Style */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="البحث في الخدمات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-12 pl-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.3)] transition-all"
          />
        </div>
      </div>

      {/* Services Table with Sketch Style */}
      {loading ? (
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-8 text-center border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)]">
          <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-4 text-gray-500 font-medium">جاري التحميل...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-2xl border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-l from-primary-50 to-gray-50 dark:from-primary-900/20 dark:to-dark-700 border-b-2 border-dark-800 dark:border-dark-600">
                <tr>
                  <th className="px-5 py-4 text-right text-xs font-bold text-dark-700 dark:text-gray-300 uppercase tracking-wide">الترتيب</th>
                  <th className="px-5 py-4 text-right text-xs font-bold text-dark-700 dark:text-gray-300 uppercase tracking-wide">الاسم</th>
                  <th className="px-5 py-4 text-right text-xs font-bold text-dark-700 dark:text-gray-300 uppercase tracking-wide">الرابط (Slug)</th>
                  <th className="px-5 py-4 text-right text-xs font-bold text-dark-700 dark:text-gray-300 uppercase tracking-wide">الحالة</th>
                  <th className="px-5 py-4 text-right text-xs font-bold text-dark-700 dark:text-gray-300 uppercase tracking-wide">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-gray-100 dark:divide-dark-700">
                {filteredServices.map((service) => (
                  <tr key={service.id} className="hover:bg-primary-50/30 dark:hover:bg-primary-900/10 transition-colors">
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 bg-gray-100 dark:bg-dark-600 rounded-lg text-sm font-bold text-dark-700 dark:text-gray-300">
                        {service.sortOrder || 0}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-bold text-dark-900 dark:text-white">{service.nameAr}</p>
                          {service.nameEn && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{service.nameEn}</p>
                          )}
                        </div>
                        {service.isFeatured && (
                          <span className="bg-gradient-to-r from-gold-100 to-gold-200 text-gold-700 text-xs px-2.5 py-1 rounded-lg font-medium border border-gold-300">مميز</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-primary-50 dark:bg-dark-600 px-3 py-1.5 rounded-lg text-primary-700 dark:text-primary-400 font-medium border border-primary-200 dark:border-dark-500">
                          /services/{service.slug}
                        </code>
                        <button
                          onClick={() => copySlug(service.slug)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          {copiedSlug === service.slug ? (
                            <Check className="w-4 h-4 text-success-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <a
                          href={`/services/${service.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleToggle(service.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border-2 ${
                          service.isActive
                            ? 'bg-success-50 text-success-700 border-success-300 hover:bg-success-100 shadow-sm'
                            : 'bg-gray-50 text-gray-600 border-gray-300 hover:bg-gray-100'
                        }`}
                      >
                        {service.isActive ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            مفعّل
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            معطّل
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(service)}
                          className="p-2.5 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-xl transition-all border border-transparent hover:border-primary-300"
                          title="تعديل"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(service.id)}
                          className="p-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all border border-transparent hover:border-red-300"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredServices.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-dark-600 rounded-2xl flex items-center justify-center">
                          <Zap className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 font-medium">
                          {searchQuery ? 'لا توجد نتائج للبحث' : 'لا توجد خدمات بعد. ابدأ بإضافة خدمة جديدة!'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal with Sketch Style */}
      <AnimatePresence>
        {showModal && editingService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white dark:bg-dark-800 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden border-2 border-dark-800 dark:border-dark-600 shadow-[6px_6px_0px_0px_rgba(30,41,59,0.8)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute -top-2 -right-2 w-5 h-5 bg-primary-500 rounded-sm rotate-12"></div>
              <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-gold-500 rounded-sm -rotate-12"></div>
              
              {/* Modal Header */}
              <div className="flex items-center justify-between p-5 border-b-2 border-dark-800 dark:border-dark-600 bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800">
                <h2 className="text-xl font-bold text-dark-900 dark:text-white flex items-center gap-3">
                  <span className="w-9 h-9 bg-primary-500 rounded-xl flex items-center justify-center text-white">
                    {editingService.id ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                  {editingService.id ? 'تعديل الخدمة' : 'إضافة خدمة جديدة'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs with Sketch Style */}
              <div className="flex border-b-2 border-gray-200 dark:border-dark-600 px-2 overflow-x-auto bg-gray-50 dark:bg-dark-700/50">
                {[
                  { id: 'basic', label: 'معلومات أساسية', icon: FileText },
                  { id: 'seo', label: 'SEO', icon: Globe },
                  { id: 'features', label: 'المميزات', icon: Zap },
                  { id: 'pricing', label: 'الأسعار', icon: DollarSign },
                  { id: 'courses', label: 'الدورات المرتبطة', icon: BookOpen },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-3.5 text-sm font-bold border-b-3 transition-all ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600 bg-white dark:bg-dark-800 rounded-t-xl'
                        : 'border-transparent text-gray-500 hover:text-primary-600 hover:bg-white/50'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                {/* Basic Tab */}
                {activeTab === 'basic' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          الاسم (عربي) *
                        </label>
                        <input
                          type="text"
                          value={editingService.nameAr || ''}
                          onChange={(e) => setEditingService({ ...editingService, nameAr: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          الاسم (إنجليزي)
                        </label>
                        <input
                          type="text"
                          value={editingService.nameEn || ''}
                          onChange={(e) => setEditingService({ ...editingService, nameEn: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        الرابط (Slug) *
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 text-sm">/services/</span>
                        <input
                          type="text"
                          value={editingService.slug || ''}
                          onChange={(e) => setEditingService({ ...editingService, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          dir="ltr"
                          placeholder="سيتم توليده تلقائياً إذا ترك فارغاً"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        وصف مختصر (للبطاقات)
                      </label>
                      <textarea
                        value={editingService.shortDescriptionAr || ''}
                        onChange={(e) => setEditingService({ ...editingService, shortDescriptionAr: e.target.value })}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        الوصف الكامل (عربي)
                      </label>
                      <textarea
                        value={editingService.descriptionAr || ''}
                        onChange={(e) => setEditingService({ ...editingService, descriptionAr: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          نوع الخدمة
                        </label>
                        <input
                          type="text"
                          value={editingService.serviceType || ''}
                          onChange={(e) => setEditingService({ ...editingService, serviceType: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          placeholder="مثال: conversation, ielts"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          التصنيف
                        </label>
                        <input
                          type="text"
                          value={editingService.category || ''}
                          onChange={(e) => setEditingService({ ...editingService, category: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          placeholder="مثال: دورات عامة"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          الأيقونة
                        </label>
                        <select
                          value={editingService.icon || 'Sparkles'}
                          onChange={(e) => setEditingService({ ...editingService, icon: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        >
                          {iconOptions.map((icon) => (
                            <option key={icon} value={icon}>{icon}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          لون الأيقونة
                        </label>
                        <select
                          value={editingService.iconColor || 'bg-primary-500 text-white'}
                          onChange={(e) => setEditingService({ ...editingService, iconColor: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        >
                          {colorOptions.map((color) => (
                            <option key={color.value} value={color.value}>{color.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          نص الزر (CTA)
                        </label>
                        <input
                          type="text"
                          value={editingService.ctaText || ''}
                          onChange={(e) => setEditingService({ ...editingService, ctaText: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          placeholder="سجل الآن"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          رابط الزر
                        </label>
                        <input
                          type="text"
                          value={editingService.ctaLink || ''}
                          onChange={(e) => setEditingService({ ...editingService, ctaLink: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          dir="ltr"
                          placeholder="/register"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          الترتيب
                        </label>
                        <input
                          type="number"
                          value={editingService.sortOrder || 0}
                          onChange={(e) => setEditingService({ ...editingService, sortOrder: parseInt(e.target.value) || 0 })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        />
                      </div>
                      <div className="flex items-center">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingService.isActive || false}
                            onChange={(e) => setEditingService({ ...editingService, isActive: e.target.checked })}
                            className="w-4 h-4 text-primary-500 rounded"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">مفعّل</span>
                        </label>
                      </div>
                      <div className="flex items-center">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingService.isFeatured || false}
                            onChange={(e) => setEditingService({ ...editingService, isFeatured: e.target.checked })}
                            className="w-4 h-4 text-primary-500 rounded"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">مميز</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {/* SEO Tab */}
                {activeTab === 'seo' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        عنوان SEO (عربي)
                      </label>
                      <input
                        type="text"
                        value={editingService.seoTitleAr || ''}
                        onChange={(e) => setEditingService({ ...editingService, seoTitleAr: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        placeholder="سيستخدم اسم الخدمة إذا ترك فارغاً"
                      />
                      <p className="text-xs text-gray-500 mt-1">الطول المثالي: 50-60 حرف</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        عنوان SEO (إنجليزي)
                      </label>
                      <input
                        type="text"
                        value={editingService.seoTitleEn || ''}
                        onChange={(e) => setEditingService({ ...editingService, seoTitleEn: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        وصف SEO (عربي)
                      </label>
                      <textarea
                        value={editingService.seoDescriptionAr || ''}
                        onChange={(e) => setEditingService({ ...editingService, seoDescriptionAr: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        placeholder="سيستخدم الوصف المختصر إذا ترك فارغاً"
                      />
                      <p className="text-xs text-gray-500 mt-1">الطول المثالي: 150-160 حرف</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        وصف SEO (إنجليزي)
                      </label>
                      <textarea
                        value={editingService.seoDescriptionEn || ''}
                        onChange={(e) => setEditingService({ ...editingService, seoDescriptionEn: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        الكلمات المفتاحية
                      </label>
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={newKeyword}
                          onChange={(e) => setNewKeyword(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          placeholder="أضف كلمة مفتاحية..."
                        />
                        <button
                          type="button"
                          onClick={addKeyword}
                          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(editingService.seoKeywords || []).map((keyword, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 bg-gray-100 dark:bg-dark-600 px-2 py-1 rounded text-sm"
                          >
                            {keyword}
                            <button
                              type="button"
                              onClick={() => removeKeyword(index)}
                              className="text-gray-500 hover:text-red-500"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        الرابط الأساسي (Canonical URL)
                      </label>
                      <input
                        type="text"
                        value={editingService.canonicalUrl || ''}
                        onChange={(e) => setEditingService({ ...editingService, canonicalUrl: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        dir="ltr"
                        placeholder="سيتم توليده تلقائياً"
                      />
                    </div>
                  </div>
                )}

                {/* Features Tab */}
                {activeTab === 'features' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        مميزات الخدمة
                      </label>
                      <div className="flex gap-2 mb-4">
                        <input
                          type="text"
                          value={newFeature}
                          onChange={(e) => setNewFeature(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          placeholder="أضف ميزة جديدة..."
                        />
                        <button
                          type="button"
                          onClick={addFeature}
                          className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="space-y-2">
                        {(editingService.features || []).map((feature, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 bg-gray-50 dark:bg-dark-700 px-3 py-2 rounded-lg"
                          >
                            <Check className="w-4 h-4 text-success-500 flex-shrink-0" />
                            <span className="flex-1 text-gray-700 dark:text-gray-300">{feature}</span>
                            <button
                              type="button"
                              onClick={() => removeFeature(index)}
                              className="text-red-500 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        {(!editingService.features || editingService.features.length === 0) && (
                          <p className="text-gray-500 text-center py-4">لم تتم إضافة أي مميزات بعد</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Pricing Tab */}
                {activeTab === 'pricing' && (
                  <div className="space-y-4">
                    <div className="flex items-center mb-4">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingService.showPricing || false}
                          onChange={(e) => setEditingService({ ...editingService, showPricing: e.target.checked })}
                          className="w-4 h-4 text-primary-500 rounded"
                        />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">عرض الأسعار في الصفحة</span>
                      </label>
                    </div>

                    {editingService.showPricing && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              السعر من
                            </label>
                            <input
                              type="number"
                              value={editingService.priceFrom || 0}
                              onChange={(e) => setEditingService({ ...editingService, priceFrom: parseInt(e.target.value) || 0 })}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              السعر إلى (اختياري)
                            </label>
                            <input
                              type="number"
                              value={editingService.priceTo || 0}
                              onChange={(e) => setEditingService({ ...editingService, priceTo: parseInt(e.target.value) || 0 })}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                              العملة
                            </label>
                            <select
                              value={editingService.currency || 'USD'}
                              onChange={(e) => setEditingService({ ...editingService, currency: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                            >
                              <option value="USD">دولار أمريكي (USD)</option>
                              <option value="EUR">يورو (EUR)</option>
                              <option value="SAR">ريال سعودي (SAR)</option>
                              <option value="AED">درهم إماراتي (AED)</option>
                              <option value="EGP">جنيه مصري (EGP)</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Courses Tab */}
                {activeTab === 'courses' && (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      اختر الدورات التي تريد ربطها بهذه الخدمة. ستظهر هذه الدورات في صفحة الخدمة.
                    </p>
                    
                    {courses.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <BookOpen className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p>لا توجد دورات متاحة</p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {courses.map((course) => {
                          const isSelected = editingService.relatedCourseIds?.includes(course.id) || false;
                          return (
                            <label
                              key={course.id}
                              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700'
                                  : 'bg-white dark:bg-dark-700 border-gray-200 dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-600'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={(e) => {
                                  const currentIds = editingService.relatedCourseIds || [];
                                  if (e.target.checked) {
                                    setEditingService({
                                      ...editingService,
                                      relatedCourseIds: [...currentIds, course.id],
                                    });
                                  } else {
                                    setEditingService({
                                      ...editingService,
                                      relatedCourseIds: currentIds.filter(id => id !== course.id),
                                    });
                                  }
                                }}
                                className="w-4 h-4 text-primary-500 rounded"
                              />
                              <div className="flex-1">
                                <p className="font-medium text-gray-900 dark:text-white">{course.nameAr}</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {course.courseType} {!course.isActive && '(غير نشط)'}
                                </p>
                              </div>
                              {isSelected && (
                                <Check className="w-5 h-5 text-primary-500" />
                              )}
                            </label>
                          );
                        })}
                      </div>
                    )}
                    
                    {(editingService.relatedCourseIds?.length || 0) > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-dark-600">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          الدورات المختارة ({editingService.relatedCourseIds?.length || 0})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {editingService.relatedCourseIds?.map(id => {
                            const course = courses.find(c => c.id === id);
                            return course ? (
                              <span
                                key={id}
                                className="inline-flex items-center gap-1 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-2 py-1 rounded text-sm"
                              >
                                {course.nameAr}
                                <button
                                  onClick={() => {
                                    setEditingService({
                                      ...editingService,
                                      relatedCourseIds: editingService.relatedCourseIds?.filter(cid => cid !== id),
                                    });
                                  }}
                                  className="hover:text-red-500"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ) : null;
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer with Sketch Style */}
              <div className="flex items-center justify-end gap-3 p-5 border-t-2 border-dark-800 dark:border-dark-600 bg-gray-50 dark:bg-dark-700/50">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-600 rounded-xl transition-all font-medium border-2 border-gray-300 dark:border-dark-500"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !editingService.nameAr}
                  className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold border-2 border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)] hover:shadow-[1px_1px_0px_0px_rgba(30,64,175,1)] hover:translate-x-0.5 hover:translate-y-0.5"
                >
                  {saving ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  حفظ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminServices;
