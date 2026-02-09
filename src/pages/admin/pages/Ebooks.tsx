import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Edit2, Trash2, Eye, EyeOff, Search, Save, X,
  Globe, FileText, BookOpen,
  ExternalLink, Copy, Check, Link
} from 'lucide-react';

interface Ebook {
  id: string;
  slug: string;
  titleAr: string;
  titleEn?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  shortDescriptionAr?: string;
  seoTitleAr?: string;
  seoTitleEn?: string;
  seoDescriptionAr?: string;
  seoDescriptionEn?: string;
  seoKeywords?: string[];
  canonicalUrl?: string;
  icon?: string;
  iconColor?: string;
  bgGradient?: string;
  accentColor?: string;
  pdfPath?: string;
  pageCount?: string;
  previewContent?: { en: string; ar: string; tip?: string }[];
  features?: string[];
  ctaText?: string;
  ctaLink?: string;
  isActive: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

const emptyEbook: Partial<Ebook> = {
  titleAr: '',
  titleEn: '',
  slug: '',
  descriptionAr: '',
  descriptionEn: '',
  shortDescriptionAr: '',
  seoTitleAr: '',
  seoTitleEn: '',
  seoDescriptionAr: '',
  seoDescriptionEn: '',
  seoKeywords: [],
  canonicalUrl: '',
  icon: 'BookOpen',
  bgGradient: '',
  accentColor: '',
  pdfPath: '',
  pageCount: '',
  previewContent: [],
  features: [],
  ctaText: 'حمّل الكتاب مجاناً',
  ctaLink: '',
  isActive: true,
  isFeatured: false,
  sortOrder: 0,
};

const iconOptions = [
  'BookOpen', 'GraduationCap', 'Plane', 'ShoppingBag', 'UtensilsCrossed',
  'Building', 'Star', 'Sparkles', 'FileText', 'Gift'
];

const AdminEbooks: React.FC = () => {
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingEbook, setEditingEbook] = useState<Partial<Ebook> | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'seo' | 'content' | 'cta'>('basic');
  const [newFeature, setNewFeature] = useState('');
  const [newKeyword, setNewKeyword] = useState('');
  const [newPhrase, setNewPhrase] = useState({ en: '', ar: '', tip: '' });
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    fetchEbooks();
  }, []);

  const fetchEbooks = async () => {
    try {
      const res = await fetch('/api/ebooks/admin/all', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setEbooks(data);
      }
    } catch (error) {
      console.error('Error fetching ebooks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingEbook({ ...emptyEbook });
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleEdit = (ebook: Ebook) => {
    setEditingEbook({ ...ebook });
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!editingEbook) return;
    
    setSaving(true);
    try {
      const isNew = !editingEbook.id;
      const url = isNew ? '/api/ebooks/admin' : `/api/ebooks/admin/${editingEbook.id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(editingEbook),
      });

      if (res.ok) {
        await fetchEbooks();
        setShowModal(false);
        setEditingEbook(null);
      } else {
        const error = await res.json();
        alert(error.message || 'حدث خطأ');
      }
    } catch (error) {
      console.error('Error saving ebook:', error);
      alert('حدث خطأ في الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`/api/ebooks/admin/${id}/toggle`, { 
        method: 'PATCH',
        credentials: 'include'
      });
      if (res.ok) {
        await fetchEbooks();
      }
    } catch (error) {
      console.error('Error toggling ebook:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الكتاب؟')) return;
    
    try {
      const res = await fetch(`/api/ebooks/admin/${id}`, { 
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        await fetchEbooks();
      }
    } catch (error) {
      console.error('Error deleting ebook:', error);
    }
  };

  const copySlug = (slug: string) => {
    navigator.clipboard.writeText(`/ebooks/${slug}`);
    setCopiedSlug(slug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  const addFeature = () => {
    if (newFeature.trim() && editingEbook) {
      setEditingEbook({
        ...editingEbook,
        features: [...(editingEbook.features || []), newFeature.trim()],
      });
      setNewFeature('');
    }
  };

  const removeFeature = (index: number) => {
    if (editingEbook) {
      setEditingEbook({
        ...editingEbook,
        features: editingEbook.features?.filter((_, i) => i !== index) || [],
      });
    }
  };

  const addKeyword = () => {
    if (newKeyword.trim() && editingEbook) {
      setEditingEbook({
        ...editingEbook,
        seoKeywords: [...(editingEbook.seoKeywords || []), newKeyword.trim()],
      });
      setNewKeyword('');
    }
  };

  const removeKeyword = (index: number) => {
    if (editingEbook) {
      setEditingEbook({
        ...editingEbook,
        seoKeywords: editingEbook.seoKeywords?.filter((_, i) => i !== index) || [],
      });
    }
  };

  const addPhrase = () => {
    if ((newPhrase.en.trim() || newPhrase.ar.trim()) && editingEbook) {
      setEditingEbook({
        ...editingEbook,
        previewContent: [
          ...(editingEbook.previewContent || []),
          { en: newPhrase.en.trim(), ar: newPhrase.ar.trim(), tip: newPhrase.tip.trim() || undefined },
        ],
      });
      setNewPhrase({ en: '', ar: '', tip: '' });
    }
  };

  const removePhrase = (index: number) => {
    if (editingEbook) {
      setEditingEbook({
        ...editingEbook,
        previewContent: editingEbook.previewContent?.filter((_, i) => i !== index) || [],
      });
    }
  };

  const filteredEbooks = ebooks.filter(e => 
    e.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.slug.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (e.titleEn && e.titleEn.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="p-6 font-tajawal" dir="rtl">
      <div className="relative bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 rounded-2xl p-6 mb-6 border-2 border-dark-900 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.5)]">
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-primary-500 rounded-sm rotate-12"></div>
        <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gold-500 rounded-sm -rotate-12"></div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-dark-900 dark:text-white flex items-center gap-3">
              <span className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-md">
                <BookOpen className="w-5 h-5" />
              </span>
              إدارة الكتب المجانية
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 mr-13">
              إضافة وتعديل وحذف الكتب الإلكترونية المجانية
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl transition-all duration-200 border-2 border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)] hover:shadow-[1px_1px_0px_0px_rgba(30,64,175,1)] hover:translate-x-0.5 hover:translate-y-0.5 font-medium"
          >
            <Plus className="w-5 h-5" />
            إضافة كتاب جديد
          </button>
        </div>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="البحث في الكتب..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-12 pl-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.3)] transition-all"
          />
        </div>
      </div>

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
                  <th className="px-5 py-4 text-right text-xs font-bold text-dark-700 dark:text-gray-300 uppercase tracking-wide">العنوان</th>
                  <th className="px-5 py-4 text-right text-xs font-bold text-dark-700 dark:text-gray-300 uppercase tracking-wide">الرابط (Slug)</th>
                  <th className="px-5 py-4 text-right text-xs font-bold text-dark-700 dark:text-gray-300 uppercase tracking-wide">الحالة</th>
                  <th className="px-5 py-4 text-right text-xs font-bold text-dark-700 dark:text-gray-300 uppercase tracking-wide">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-gray-100 dark:divide-dark-700">
                {filteredEbooks.map((ebook) => (
                  <tr key={ebook.id} className="hover:bg-primary-50/30 dark:hover:bg-primary-900/10 transition-colors">
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 bg-gray-100 dark:bg-dark-600 rounded-lg text-sm font-bold text-dark-700 dark:text-gray-300">
                        {ebook.sortOrder || 0}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-bold text-dark-900 dark:text-white">{ebook.titleAr}</p>
                          {ebook.titleEn && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{ebook.titleEn}</p>
                          )}
                        </div>
                        {ebook.isFeatured && (
                          <span className="bg-gradient-to-r from-gold-100 to-gold-200 text-gold-700 text-xs px-2.5 py-1 rounded-lg font-medium border border-gold-300">مميز</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-primary-50 dark:bg-dark-600 px-3 py-1.5 rounded-lg text-primary-700 dark:text-primary-400 font-medium border border-primary-200 dark:border-dark-500">
                          /ebooks/{ebook.slug}
                        </code>
                        <button
                          onClick={() => copySlug(ebook.slug)}
                          className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          {copiedSlug === ebook.slug ? (
                            <Check className="w-4 h-4 text-success-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <a
                          href={`/ebooks/${ebook.slug}`}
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
                        onClick={() => handleToggle(ebook.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border-2 ${
                          ebook.isActive
                            ? 'bg-success-50 text-success-700 border-success-300 hover:bg-success-100 shadow-sm'
                            : 'bg-gray-50 text-gray-600 border-gray-300 hover:bg-gray-100'
                        }`}
                      >
                        {ebook.isActive ? (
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
                          onClick={() => handleEdit(ebook)}
                          className="p-2.5 text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-xl transition-all border border-transparent hover:border-primary-300"
                          title="تعديل"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(ebook.id)}
                          className="p-2.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all border border-transparent hover:border-red-300"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredEbooks.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-gray-100 dark:bg-dark-600 rounded-2xl flex items-center justify-center">
                          <BookOpen className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 font-medium">
                          {searchQuery ? 'لا توجد نتائج للبحث' : 'لا توجد كتب بعد. ابدأ بإضافة كتاب جديد!'}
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

      <AnimatePresence>
        {showModal && editingEbook && (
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
              
              <div className="flex items-center justify-between p-5 border-b-2 border-dark-800 dark:border-dark-600 bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800">
                <h2 className="text-xl font-bold text-dark-900 dark:text-white flex items-center gap-3">
                  <span className="w-9 h-9 bg-primary-500 rounded-xl flex items-center justify-center text-white">
                    {editingEbook.id ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                  {editingEbook.id ? 'تعديل الكتاب' : 'إضافة كتاب جديد'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex border-b-2 border-gray-200 dark:border-dark-600 px-2 overflow-x-auto bg-gray-50 dark:bg-dark-700/50">
                {[
                  { id: 'basic', label: 'معلومات أساسية', icon: FileText },
                  { id: 'seo', label: 'SEO', icon: Globe },
                  { id: 'content', label: 'المحتوى', icon: BookOpen },
                  { id: 'cta', label: 'زر الإجراء', icon: Link },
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

              <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                {activeTab === 'basic' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          العنوان (عربي) *
                        </label>
                        <input
                          type="text"
                          value={editingEbook.titleAr || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, titleAr: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          العنوان (إنجليزي)
                        </label>
                        <input
                          type="text"
                          value={editingEbook.titleEn || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, titleEn: e.target.value })}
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
                        <span className="text-gray-500 text-sm">/ebooks/</span>
                        <input
                          type="text"
                          value={editingEbook.slug || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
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
                        value={editingEbook.shortDescriptionAr || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, shortDescriptionAr: e.target.value })}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          الأيقونة
                        </label>
                        <select
                          value={editingEbook.icon || 'BookOpen'}
                          onChange={(e) => setEditingEbook({ ...editingEbook, icon: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        >
                          {iconOptions.map((icon) => (
                            <option key={icon} value={icon}>{icon}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          تدرج الخلفية (bgGradient)
                        </label>
                        <input
                          type="text"
                          value={editingEbook.bgGradient || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, bgGradient: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          dir="ltr"
                          placeholder="مثال: from-blue-500 to-purple-600"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          اللون المميز (accentColor)
                        </label>
                        <input
                          type="text"
                          value={editingEbook.accentColor || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, accentColor: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          dir="ltr"
                          placeholder="مثال: #3B82F6"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          مسار PDF
                        </label>
                        <input
                          type="text"
                          value={editingEbook.pdfPath || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, pdfPath: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          dir="ltr"
                          placeholder="/ebooks/filename.pdf"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          عدد الصفحات
                        </label>
                        <input
                          type="text"
                          value={editingEbook.pageCount || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, pageCount: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                          placeholder="مثال: 25"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          الترتيب
                        </label>
                        <input
                          type="number"
                          value={editingEbook.sortOrder || 0}
                          onChange={(e) => setEditingEbook({ ...editingEbook, sortOrder: parseInt(e.target.value) || 0 })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        />
                      </div>
                      <div className="flex flex-col justify-end gap-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingEbook.isActive || false}
                            onChange={(e) => setEditingEbook({ ...editingEbook, isActive: e.target.checked })}
                            className="w-4 h-4 text-primary-500 rounded"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">مفعّل</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingEbook.isFeatured || false}
                            onChange={(e) => setEditingEbook({ ...editingEbook, isFeatured: e.target.checked })}
                            className="w-4 h-4 text-primary-500 rounded"
                          />
                          <span className="text-sm text-gray-700 dark:text-gray-300">مميز</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'seo' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        عنوان SEO (عربي)
                      </label>
                      <input
                        type="text"
                        value={editingEbook.seoTitleAr || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, seoTitleAr: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        placeholder="سيستخدم عنوان الكتاب إذا ترك فارغاً"
                      />
                      <p className="text-xs text-gray-500 mt-1">الطول المثالي: 50-60 حرف</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        عنوان SEO (إنجليزي)
                      </label>
                      <input
                        type="text"
                        value={editingEbook.seoTitleEn || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, seoTitleEn: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        وصف SEO (عربي)
                      </label>
                      <textarea
                        value={editingEbook.seoDescriptionAr || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, seoDescriptionAr: e.target.value })}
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
                        value={editingEbook.seoDescriptionEn || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, seoDescriptionEn: e.target.value })}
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
                        {(editingEbook.seoKeywords || []).map((keyword, index) => (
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
                        value={editingEbook.canonicalUrl || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, canonicalUrl: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        dir="ltr"
                        placeholder="سيتم توليده تلقائياً"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'content' && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        الوصف الكامل (عربي)
                      </label>
                      <textarea
                        value={editingEbook.descriptionAr || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, descriptionAr: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        الوصف الكامل (إنجليزي)
                      </label>
                      <textarea
                        value={editingEbook.descriptionEn || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, descriptionEn: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        مميزات الكتاب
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
                        {(editingEbook.features || []).map((feature, index) => (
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
                        {(!editingEbook.features || editingEbook.features.length === 0) && (
                          <p className="text-gray-500 text-center py-4">لم تتم إضافة أي مميزات بعد</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        محتوى المعاينة (عبارات)
                      </label>
                      <div className="bg-gray-50 dark:bg-dark-700 rounded-lg p-4 mb-4 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">English</label>
                            <input
                              type="text"
                              value={newPhrase.en}
                              onChange={(e) => setNewPhrase({ ...newPhrase, en: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-600 text-gray-900 dark:text-white text-sm"
                              dir="ltr"
                              placeholder="English phrase"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">العربية</label>
                            <input
                              type="text"
                              value={newPhrase.ar}
                              onChange={(e) => setNewPhrase({ ...newPhrase, ar: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-600 text-gray-900 dark:text-white text-sm"
                              placeholder="العبارة بالعربية"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">نصيحة (اختياري)</label>
                            <input
                              type="text"
                              value={newPhrase.tip}
                              onChange={(e) => setNewPhrase({ ...newPhrase, tip: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-600 text-gray-900 dark:text-white text-sm"
                              placeholder="Tip"
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={addPhrase}
                          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 text-sm"
                        >
                          <Plus className="w-4 h-4" />
                          إضافة عبارة
                        </button>
                      </div>
                      <div className="space-y-2">
                        {(editingEbook.previewContent || []).map((phrase, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-2 bg-white dark:bg-dark-600 border border-gray-200 dark:border-dark-500 px-4 py-3 rounded-lg"
                          >
                            <div className="flex-1 space-y-1">
                              <p className="text-sm text-gray-900 dark:text-white" dir="ltr">{phrase.en}</p>
                              <p className="text-sm text-gray-700 dark:text-gray-300">{phrase.ar}</p>
                              {phrase.tip && (
                                <p className="text-xs text-primary-600 dark:text-primary-400">💡 {phrase.tip}</p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removePhrase(index)}
                              className="text-red-500 hover:text-red-600 mt-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        {(!editingEbook.previewContent || editingEbook.previewContent.length === 0) && (
                          <p className="text-gray-500 text-center py-4">لم تتم إضافة أي عبارات بعد</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'cta' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        نص الزر (CTA)
                      </label>
                      <input
                        type="text"
                        value={editingEbook.ctaText || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, ctaText: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        placeholder="حمّل الكتاب مجاناً"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        رابط الزر
                      </label>
                      <input
                        type="text"
                        value={editingEbook.ctaLink || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, ctaLink: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white"
                        dir="ltr"
                        placeholder="/ebooks/download/slug"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-5 border-t-2 border-dark-800 dark:border-dark-600 bg-gray-50 dark:bg-dark-700/50">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 font-medium rounded-xl border-2 border-gray-300 dark:border-dark-600 hover:bg-gray-100 dark:hover:bg-dark-600 transition-all"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !editingEbook.titleAr}
                  className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl transition-all duration-200 border-2 border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)] hover:shadow-[1px_1px_0px_0px_rgba(30,64,175,1)] hover:translate-x-0.5 hover:translate-y-0.5 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-5 h-5" />
                  {saving ? 'جاري الحفظ...' : 'حفظ'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminEbooks;
