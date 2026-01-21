import React, { useState, useEffect } from 'react';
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
    }
  };

  const fetchServices = async () => {
    try {
      const res = await fetch('/api/services/admin/all');
      if (res.ok) {
        const data = await res.json();
        setServices(data);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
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
        body: JSON.stringify(editingService),
      });

      if (res.ok) {
        await fetchServices();
        setShowModal(false);
        setEditingService(null);
      } else {
        const error = await res.json();
        alert(error.message || 'حدث خطأ');
      }
    } catch (error) {
      console.error('Error saving service:', error);
      alert('حدث خطأ في الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`/api/services/admin/${id}/toggle`, { method: 'PATCH' });
      if (res.ok) {
        await fetchServices();
      }
    } catch (error) {
      console.error('Error toggling service:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الخدمة؟')) return;
    
    try {
      const res = await fetch(`/api/services/admin/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchServices();
      }
    } catch (error) {
      console.error('Error deleting service:', error);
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">إدارة الخدمات</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            إضافة وتعديل وحذف الخدمات الديناميكية
          </p>
        </div>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          إضافة خدمة جديدة
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="البحث في الخدمات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Services Table */}
      {loading ? (
        <div className="bg-white dark:bg-dark-800 rounded-lg p-8 text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-4 text-gray-500">جاري التحميل...</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-dark-700">
                <tr>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">الترتيب</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">الاسم</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">الرابط (Slug)</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">الحالة</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-dark-600">
                {filteredServices.map((service) => (
                  <tr key={service.id} className="hover:bg-gray-50 dark:hover:bg-dark-700">
                    <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                      {service.sortOrder || 0}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{service.nameAr}</p>
                          {service.nameEn && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">{service.nameEn}</p>
                          )}
                        </div>
                        {service.isFeatured && (
                          <span className="bg-gold-100 text-gold-700 text-xs px-2 py-0.5 rounded">مميز</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-gray-100 dark:bg-dark-600 px-2 py-1 rounded text-primary-600 dark:text-primary-400">
                          /services/{service.slug}
                        </code>
                        <button
                          onClick={() => copySlug(service.slug)}
                          className="text-gray-400 hover:text-gray-600"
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
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggle(service.id)}
                        className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          service.isActive
                            ? 'bg-success-100 text-success-700 hover:bg-success-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {service.isActive ? (
                          <>
                            <Eye className="w-3 h-3" />
                            مفعّل
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" />
                            معطّل
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(service)}
                          className="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(service.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredServices.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      {searchQuery ? 'لا توجد نتائج للبحث' : 'لا توجد خدمات بعد. ابدأ بإضافة خدمة جديدة!'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      <AnimatePresence>
        {showModal && editingService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-dark-800 rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-600">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {editingService.id ? 'تعديل الخدمة' : 'إضافة خدمة جديدة'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-200 dark:border-dark-600 px-4 overflow-x-auto">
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
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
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

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-3 p-4 border-t border-gray-200 dark:border-dark-600">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !editingService.nameAr}
                  className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
