import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Save, X, FolderOpen, Loader2, Search
} from 'lucide-react';
import { useToast } from '../../../components/ui/ToastContainer';

interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  icon?: string | null;
  color?: string | null;
  sortOrder: number;
  createdAt?: string | null;
  updatedAt?: string | null;
}

const emptyCategory: Partial<Category> = {
  nameAr: '',
  nameEn: '',
  slug: '',
  descriptionAr: '',
  descriptionEn: '',
  icon: '',
  color: '#3498db',
  sortOrder: 0,
};

const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .replace(/[أإآ]/g, 'a').replace(/[ب]/g, 'b').replace(/[ت]/g, 't')
    .replace(/[ث]/g, 'th').replace(/[ج]/g, 'j').replace(/[ح]/g, 'h')
    .replace(/[خ]/g, 'kh').replace(/[د]/g, 'd').replace(/[ذ]/g, 'th')
    .replace(/[ر]/g, 'r').replace(/[ز]/g, 'z').replace(/[س]/g, 's')
    .replace(/[ش]/g, 'sh').replace(/[ص]/g, 's').replace(/[ض]/g, 'd')
    .replace(/[ط]/g, 't').replace(/[ظ]/g, 'z').replace(/[ع]/g, 'a')
    .replace(/[غ]/g, 'gh').replace(/[ف]/g, 'f').replace(/[ق]/g, 'q')
    .replace(/[ك]/g, 'k').replace(/[ل]/g, 'l').replace(/[م]/g, 'm')
    .replace(/[ن]/g, 'n').replace(/[ه]/g, 'h').replace(/[و]/g, 'w')
    .replace(/[ي]/g, 'y').replace(/[ة]/g, 'h').replace(/[ء]/g, '')
    .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'category';
};

const ArticleCategories: React.FC = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/api/article-categories/admin/all', { withCredentials: true });
      setCategories(res.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingCategory({ ...emptyCategory });
    setShowModal(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory({ ...category });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!editingCategory) return;
    setSaving(true);
    try {
      const isNew = !editingCategory.id;
      if (isNew) {
        await axios.post('/api/article-categories/admin', editingCategory, { withCredentials: true });
      } else {
        await axios.put(`/api/article-categories/admin/${editingCategory.id}`, editingCategory, { withCredentials: true });
      }
      await fetchCategories();
      setShowModal(false);
      setEditingCategory(null);
    } catch (error: any) {
      console.error('Error saving category:', error);
      showToast({
        type: 'error',
        title: 'خطأ',
        message: error.response?.data?.message || 'حدث خطأ في الحفظ'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا التصنيف؟')) return;
    try {
      await axios.delete(`/api/article-categories/admin/${id}`, { withCredentials: true });
      await fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const filteredCategories = categories.filter(c =>
    c.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.nameEn.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 font-tajawal" dir="rtl">
      <div className="relative bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 rounded-2xl p-5 sm:p-6 mb-6 border-2 border-dark-900 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.5)]">
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-primary-500 rounded-sm rotate-12"></div>
        <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gold-500 rounded-sm -rotate-12"></div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-dark-900 dark:text-white flex items-center gap-3">
              <span className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-md">
                <FolderOpen className="w-5 h-5" />
              </span>
              <div>
                <span>تصنيفات المقالات</span>
                <span className="text-xs font-normal text-gray-500 dark:text-gray-400 mr-2">({categories.length})</span>
              </div>
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 mr-13">
              إدارة تصنيفات المقالات والمحتوى التعليمي
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl transition-all duration-200 border-2 border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)] hover:shadow-[1px_1px_0px_0px_rgba(30,64,175,1)] hover:translate-x-0.5 hover:translate-y-0.5 font-medium text-sm"
          >
            <Plus className="w-5 h-5" />
            إضافة تصنيف جديد
          </button>
        </div>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="البحث في التصنيفات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-12 pl-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.3)] transition-all text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-8 text-center border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)]">
          <Loader2 className="w-10 h-10 text-primary-500 animate-spin mx-auto" />
          <p className="mt-4 text-gray-500 font-medium">جاري التحميل...</p>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-12 text-center border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)]">
          <div className="w-16 h-16 bg-gray-100 dark:bg-dark-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FolderOpen className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 font-medium">
            {searchQuery ? 'لا توجد نتائج للبحث' : 'لا توجد تصنيفات بعد. ابدأ بإضافة تصنيف جديد!'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-2xl border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-dark-700 border-b-2 border-dark-800 dark:border-dark-600">
                  <th className="text-right px-4 py-3 font-bold text-gray-700 dark:text-gray-300">الاسم بالعربية</th>
                  <th className="text-right px-4 py-3 font-bold text-gray-700 dark:text-gray-300">الاسم بالإنجليزية</th>
                  <th className="text-right px-4 py-3 font-bold text-gray-700 dark:text-gray-300">الرابط</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">الأيقونة</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">اللون</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">الترتيب</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredCategories.map((cat, index) => (
                    <motion.tr
                      key={cat.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b border-gray-100 dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{cat.nameAr}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400" dir="ltr">{cat.nameEn || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 font-mono text-xs" dir="ltr">{cat.slug}</td>
                      <td className="px-4 py-3 text-center text-gray-600 dark:text-gray-400 text-xs">{cat.icon || '—'}</td>
                      <td className="px-4 py-3 text-center">
                        <div
                          className="w-6 h-6 rounded-lg border border-gray-300 dark:border-dark-500 mx-auto"
                          style={{ backgroundColor: cat.color || '#3498db' }}
                        />
                      </td>
                      <td className="px-4 py-3 text-center text-gray-600 dark:text-gray-400">{cat.sortOrder}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleEdit(cat)}
                            className="p-1.5 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors border border-primary-200 dark:border-primary-800"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(cat.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors border border-red-200 dark:border-red-800"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      )}

      <AnimatePresence>
        {showModal && editingCategory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4"
            onClick={() => { setShowModal(false); setEditingCategory(null); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white dark:bg-dark-800 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border-2 border-dark-800 dark:border-dark-600 shadow-[6px_6px_0px_0px_rgba(30,41,59,0.8)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute -top-2 -right-2 w-5 h-5 bg-primary-500 rounded-sm rotate-12"></div>
              <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-gold-500 rounded-sm -rotate-12"></div>

              <div className="flex items-center justify-between p-4 sm:p-5 border-b-2 border-dark-800 dark:border-dark-600 bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800">
                <h2 className="text-lg sm:text-xl font-bold text-dark-900 dark:text-white flex items-center gap-2">
                  <FolderOpen className="w-5 h-5 text-primary-500" />
                  {editingCategory.id ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
                </h2>
                <button
                  onClick={() => { setShowModal(false); setEditingCategory(null); }}
                  className="p-1.5 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="p-4 sm:p-5 space-y-4" dir="rtl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الاسم بالعربية *</label>
                    <input
                      type="text"
                      value={editingCategory.nameAr || ''}
                      onChange={(e) => {
                        const nameAr = e.target.value;
                        const updates: Partial<Category> = { ...editingCategory, nameAr };
                        if (!editingCategory.id) {
                          updates.slug = generateSlug(nameAr);
                        }
                        setEditingCategory(updates);
                      }}
                      className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                      dir="rtl"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الاسم بالإنجليزية</label>
                    <input
                      type="text"
                      value={editingCategory.nameEn || ''}
                      onChange={(e) => setEditingCategory({ ...editingCategory, nameEn: e.target.value })}
                      className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                      dir="ltr"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الرابط (Slug)</label>
                  <input
                    type="text"
                    value={editingCategory.slug || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-mono"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الوصف بالعربية</label>
                  <textarea
                    value={editingCategory.descriptionAr || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, descriptionAr: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                    dir="rtl"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الوصف بالإنجليزية</label>
                  <textarea
                    value={editingCategory.descriptionEn || ''}
                    onChange={(e) => setEditingCategory({ ...editingCategory, descriptionEn: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                    dir="ltr"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الأيقونة (Lucide)</label>
                    <input
                      type="text"
                      value={editingCategory.icon || ''}
                      onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                      className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                      dir="ltr"
                      placeholder="BookOpen"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">اللون</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={editingCategory.color || '#3498db'}
                        onChange={(e) => setEditingCategory({ ...editingCategory, color: e.target.value })}
                        className="w-10 h-10 rounded-lg border-2 border-dark-800 dark:border-dark-600 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={editingCategory.color || '#3498db'}
                        onChange={(e) => setEditingCategory({ ...editingCategory, color: e.target.value })}
                        className="flex-1 px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-mono"
                        dir="ltr"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الترتيب</label>
                    <input
                      type="number"
                      value={editingCategory.sortOrder || 0}
                      onChange={(e) => setEditingCategory({ ...editingCategory, sortOrder: parseInt(e.target.value) || 0 })}
                      className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 p-4 sm:p-5 border-t-2 border-dark-800 dark:border-dark-600">
                <button
                  onClick={() => { setShowModal(false); setEditingCategory(null); }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors font-medium text-sm border-2 border-dark-800 dark:border-dark-600"
                >
                  <X className="w-4 h-4" />
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !editingCategory.nameAr}
                  className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl transition-all duration-200 border-2 border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)] hover:shadow-[1px_1px_0px_0px_rgba(30,64,175,1)] hover:translate-x-0.5 hover:translate-y-0.5 font-medium disabled:opacity-50 disabled:cursor-not-allowed text-sm"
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

export default ArticleCategories;
