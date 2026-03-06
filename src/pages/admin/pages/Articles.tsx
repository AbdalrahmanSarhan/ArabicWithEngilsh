import React, { useState, useEffect, useRef, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Eye, EyeOff, Search, Save, X,
  Newspaper, Star, Clock, BarChart3, FileText,
  Loader2, Type, Hash, BookOpen, Copy, Check, Tag, GraduationCap
} from 'lucide-react';
import { useToast } from '../../../components/ui/ToastContainer';

interface ArticleCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  icon?: string | null;
  color?: string | null;
}

interface ArticleTag {
  id: string;
  nameAr: string;
  nameEn?: string | null;
  slug: string;
}

interface Article {
  id: string;
  titleAr: string;
  titleEn?: string | null;
  slug: string;
  excerptAr?: string | null;
  excerptEn?: string | null;
  contentAr?: string | null;
  contentEn?: string | null;
  coverImage?: string | null;
  categoryId?: string | null;
  readingTimeMinutes: number;
  level: string;
  isFeatured: boolean;
  status: string;
  views: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string[] | null;
  ogImage?: string | null;
  publishedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  tags?: ArticleTag[];
  tagIds?: string[];
}

interface ArticleWithCategory {
  article: Article;
  category: ArticleCategory | null;
}

const levelLabels: Record<string, string> = {
  all: 'الكل',
  beginner: 'مبتدئ',
  elementary: 'أساسي',
  intermediate: 'متوسط',
  advanced: 'متقدم',
};

const levelColors: Record<string, string> = {
  all: 'bg-gray-50 text-gray-700 dark:bg-gray-900/20 dark:text-gray-300 border-gray-200 dark:border-gray-700',
  beginner: 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300 border-green-200 dark:border-green-800',
  elementary: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  intermediate: 'bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  advanced: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300 border-red-200 dark:border-red-800',
};

const emptyArticle: Partial<Article> = {
  titleAr: '',
  titleEn: '',
  slug: '',
  excerptAr: '',
  excerptEn: '',
  contentAr: '',
  contentEn: '',
  coverImage: '',
  categoryId: '',
  readingTimeMinutes: 5,
  level: 'all',
  isFeatured: false,
  status: 'draft',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: [],
  ogImage: '',
  tagIds: [],
};

const toolbarItems = [
  { label: '📦 صندوق مثال', text: ':::example\nالنص هنا\n:::' },
  { label: '📏 قاعدة نحوية', text: ':::rule\nالقاعدة هنا\n:::' },
  { label: '💡 نصيحة', text: ':::tip\nالنصيحة هنا\n:::' },
  { label: '📊 جدول', text: ':::table\n| العمود 1 | العمود 2 |\n| --- | --- |\n| القيمة 1 | القيمة 2 |\n:::' },
  { label: '🔊 نطق صوتي', text: ':::audio\nHello World\n:::' },
  { label: '❓ سؤال تفاعلي', text: ':::quiz\nالسؤال هنا\n- الإجابة 1\n- الإجابة 2\n* الإجابة الصحيحة\n:::' },
  { label: '🎯 تمرين', text: ':::exercise\nالتمرين هنا\n:::' },
  { label: '⚠️ تحذير', text: ':::warning\nالتحذير هنا\n:::' },
  { label: '💬 محادثة', text: ':::dialogue\nAhmad: Hello, how are you?\nSara: I am fine, thank you!\nAhmad: Nice to meet you.\nSara: Nice to meet you too!\n:::' },
  { label: '# عنوان رئيسي', text: '\n# العنوان هنا\n' },
  { label: '## عنوان فرعي', text: '\n## العنوان الفرعي هنا\n' },
  { label: '**نص عريض**', text: '**النص هنا**' },
];

const formatDate = (d: string | null | undefined) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
};

const Articles: React.FC = () => {
  const { showToast } = useToast();
  const [articles, setArticles] = useState<ArticleWithCategory[]>([]);
  const [categories, setCategories] = useState<ArticleCategory[]>([]);
  const [allTags, setAllTags] = useState<ArticleTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterLevel, setFilterLevel] = useState('all');
  const [showEditor, setShowEditor] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Partial<Article> | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'content' | 'seo'>('basic');
  const [newKeyword, setNewKeyword] = useState('');
  const contentArRef = useRef<HTMLTextAreaElement>(null);
  const contentEnRef = useRef<HTMLTextAreaElement>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showTagManager, setShowTagManager] = useState(false);
  const [newTagNameAr, setNewTagNameAr] = useState('');
  const [newTagNameEn, setNewTagNameEn] = useState('');
  const [newTagSlug, setNewTagSlug] = useState('');
  const [savingTag, setSavingTag] = useState(false);

  const contentStats = useMemo(() => {
    if (!editingArticle) return null;
    const content = editingArticle.contentAr || '';
    const words = content.split(/\s+/).filter(w => w.length > 0).length;
    const chars = content.length;
    const blocks = (content.match(/:::\w+/g) || []).length;
    const readTime = Math.max(1, Math.ceil(words / 200));
    return { words, chars, blocks, readTime };
  }, [editingArticle?.contentAr]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [articlesRes, categoriesRes, tagsRes] = await Promise.all([
        axios.get('/api/articles/admin/all', { withCredentials: true }),
        axios.get('/api/article-categories/admin/all', { withCredentials: true }),
        axios.get('/api/article-tags/admin/all', { withCredentials: true }),
      ]);
      setArticles(articlesRes.data);
      setCategories(categoriesRes.data);
      setAllTags(tagsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingArticle({ ...emptyArticle });
    setActiveTab('basic');
    setShowEditor(true);
  };

  const handleEdit = async (id: string) => {
    try {
      const res = await axios.get(`/api/articles/admin/${id}`, { withCredentials: true });
      const articleData = res.data;
      const tagIds = articleData.tags ? articleData.tags.map((t: ArticleTag) => t.id) : [];
      setEditingArticle({ ...articleData, tagIds });
      setActiveTab('basic');
      setShowEditor(true);
    } catch (error) {
      console.error('Error fetching article:', error);
    }
  };

  const handleSave = async () => {
    if (!editingArticle) return;
    setSaving(true);
    try {
      const isNew = !editingArticle.id;
      if (isNew) {
        await axios.post('/api/articles/admin', editingArticle, { withCredentials: true });
      } else {
        await axios.put(`/api/articles/admin/${editingArticle.id}`, editingArticle, { withCredentials: true });
      }
      await fetchData();
      setShowEditor(false);
      setEditingArticle(null);
    } catch (error: any) {
      console.error('Error saving article:', error);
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
    if (!confirm('هل أنت متأكد من حذف هذا المقال؟')) return;
    try {
      await axios.delete(`/api/articles/admin/${id}`, { withCredentials: true });
      await fetchData();
    } catch (error) {
      console.error('Error deleting article:', error);
    }
  };

  const handleTogglePublish = async (id: string) => {
    try {
      await axios.patch(`/api/articles/admin/${id}/publish`, {}, { withCredentials: true });
      await fetchData();
    } catch (error) {
      console.error('Error toggling publish:', error);
    }
  };

  const insertAtCursor = (ref: React.RefObject<HTMLTextAreaElement>, text: string, field: 'contentAr' | 'contentEn') => {
    const textarea = ref.current;
    if (!textarea || !editingArticle) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = (editingArticle[field] as string) || '';
    const newValue = current.substring(0, start) + text + current.substring(end);
    setEditingArticle({ ...editingArticle, [field]: newValue });
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + text.length;
    }, 0);
  };

  const addKeyword = () => {
    if (newKeyword.trim() && editingArticle) {
      setEditingArticle({
        ...editingArticle,
        seoKeywords: [...(editingArticle.seoKeywords || []), newKeyword.trim()],
      });
      setNewKeyword('');
    }
  };

  const removeKeyword = (index: number) => {
    if (editingArticle) {
      setEditingArticle({
        ...editingArticle,
        seoKeywords: editingArticle.seoKeywords?.filter((_, i) => i !== index) || [],
      });
    }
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
      .replace(/^-|-$/g, '') || 'article';
  };

  const handleCreateTag = async () => {
    if (!newTagNameAr.trim()) return;
    setSavingTag(true);
    try {
      await axios.post('/api/article-tags/admin', {
        nameAr: newTagNameAr.trim(),
        nameEn: newTagNameEn.trim() || null,
        slug: newTagSlug.trim() || null,
      }, { withCredentials: true });
      setNewTagNameAr('');
      setNewTagNameEn('');
      setNewTagSlug('');
      await fetchData();
      showToast({ type: 'success', title: 'تم', message: 'تم إضافة الوسم بنجاح' });
    } catch (error: any) {
      showToast({ type: 'error', title: 'خطأ', message: error.response?.data?.message || 'حدث خطأ' });
    } finally {
      setSavingTag(false);
    }
  };

  const handleDeleteTag = async (tagId: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الوسم؟')) return;
    try {
      await axios.delete(`/api/article-tags/admin/${tagId}`, { withCredentials: true });
      await fetchData();
      showToast({ type: 'success', title: 'تم', message: 'تم حذف الوسم' });
    } catch (error) {
      console.error('Error deleting tag:', error);
    }
  };

  const toggleTagSelection = (tagId: string) => {
    if (!editingArticle) return;
    const currentTags = editingArticle.tagIds || [];
    const newTags = currentTags.includes(tagId)
      ? currentTags.filter(id => id !== tagId)
      : [...currentTags, tagId];
    setEditingArticle({ ...editingArticle, tagIds: newTags });
  };

  const filteredArticles = articles.filter(item => {
    const matchesSearch = item.article.titleAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.article.titleEn && item.article.titleEn.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = filterCategory === 'all' || item.article.categoryId === filterCategory;
    const matchesStatus = filterStatus === 'all' || item.article.status === filterStatus;
    const matchesLevel = filterLevel === 'all' || (item.article.level || 'all') === filterLevel;
    return matchesSearch && matchesCategory && matchesStatus && matchesLevel;
  });

  if (showEditor && editingArticle) {
    return (
      <div className="p-4 sm:p-6 font-tajawal" dir="rtl">
        <div className="relative bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 rounded-2xl p-5 sm:p-6 mb-6 border-2 border-dark-900 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.5)]">
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-primary-500 rounded-sm rotate-12"></div>
          <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gold-500 rounded-sm -rotate-12"></div>
          <div className="flex items-center justify-between">
            <h1 className="text-xl sm:text-2xl font-bold text-dark-900 dark:text-white flex items-center gap-3">
              <span className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-md">
                <Newspaper className="w-5 h-5" />
              </span>
              {editingArticle.id ? 'تعديل المقال' : 'إضافة مقال جديد'}
            </h1>
            <button
              onClick={() => { setShowEditor(false); setEditingArticle(null); }}
              className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { id: 'basic' as const, label: 'المعلومات الأساسية', icon: FileText },
            { id: 'content' as const, label: 'المحتوى', icon: Edit2 },
            { id: 'seo' as const, label: 'تحسين محركات البحث', icon: Search },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border-2 ${
                activeTab === tab.id
                  ? 'bg-primary-500 text-white border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)]'
                  : 'bg-white dark:bg-dark-800 text-gray-600 dark:text-gray-400 border-dark-800 dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-dark-800 rounded-2xl p-5 sm:p-6 border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)]">
          {activeTab === 'basic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">العنوان بالعربية *</label>
                  <input
                    type="text"
                    value={editingArticle.titleAr || ''}
                    onChange={(e) => {
                      const titleAr = e.target.value;
                      const updates: Partial<Article> = { ...editingArticle, titleAr };
                      if (!editingArticle.id) {
                        updates.slug = generateSlug(titleAr);
                      }
                      setEditingArticle(updates);
                    }}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">العنوان بالإنجليزية</label>
                  <input
                    type="text"
                    value={editingArticle.titleEn || ''}
                    onChange={(e) => setEditingArticle({ ...editingArticle, titleEn: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الرابط (Slug)</label>
                <input
                  type="text"
                  value={editingArticle.slug || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, slug: e.target.value })}
                  className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-mono"
                  dir="ltr"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">المقتطف بالعربية</label>
                  <textarea
                    value={editingArticle.excerptAr || ''}
                    onChange={(e) => setEditingArticle({ ...editingArticle, excerptAr: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                    dir="rtl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">المقتطف بالإنجليزية</label>
                  <textarea
                    value={editingArticle.excerptEn || ''}
                    onChange={(e) => setEditingArticle({ ...editingArticle, excerptEn: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">التصنيف</label>
                  <select
                    value={editingArticle.categoryId || ''}
                    onChange={(e) => setEditingArticle({ ...editingArticle, categoryId: e.target.value || null })}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  >
                    <option value="">بدون تصنيف</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.nameAr}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1">
                    <GraduationCap className="w-4 h-4" /> المستوى
                  </label>
                  <select
                    value={editingArticle.level || 'all'}
                    onChange={(e) => setEditingArticle({ ...editingArticle, level: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  >
                    <option value="all">الكل</option>
                    <option value="beginner">مبتدئ</option>
                    <option value="elementary">أساسي</option>
                    <option value="intermediate">متوسط</option>
                    <option value="advanced">متقدم</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">وقت القراءة (دقائق)</label>
                  <input
                    type="number"
                    min={1}
                    value={editingArticle.readingTimeMinutes || 5}
                    onChange={(e) => setEditingArticle({ ...editingArticle, readingTimeMinutes: parseInt(e.target.value) || 5 })}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الحالة</label>
                  <select
                    value={editingArticle.status || 'draft'}
                    onChange={(e) => setEditingArticle({ ...editingArticle, status: e.target.value })}
                    className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  >
                    <option value="draft">مسودة</option>
                    <option value="published">منشور</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1">
                  <Tag className="w-4 h-4" /> العلامات (Tags)
                </label>
                <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-dark-700 rounded-xl border border-gray-200 dark:border-dark-600 min-h-[44px]">
                  {allTags.length === 0 ? (
                    <span className="text-xs text-gray-400">لا توجد علامات. أضف علامات من إدارة العلامات.</span>
                  ) : (
                    allTags.map((tag) => {
                      const isSelected = (editingArticle.tagIds || []).includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleTagSelection(tag.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                            isSelected
                              ? 'bg-primary-500 text-white border-primary-700 shadow-sm'
                              : 'bg-white dark:bg-dark-800 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-dark-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-300'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3" />}
                          {tag.nameAr}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingArticle.isFeatured || false}
                    onChange={(e) => setEditingArticle({ ...editingArticle, isFeatured: e.target.checked })}
                    className="w-4 h-4 text-primary-500 rounded border-gray-300 focus:ring-primary-500"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                    <Star className="w-4 h-4 text-amber-500" /> مقال مميز
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">صورة الغلاف (URL)</label>
                <input
                  type="text"
                  value={editingArticle.coverImage || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, coverImage: e.target.value })}
                  className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  dir="ltr"
                  placeholder="https://..."
                />
              </div>
            </div>
          )}

          {activeTab === 'content' && (
            <div className="space-y-6">
              {contentStats && (
                <div className="flex flex-wrap items-center gap-3 p-3 bg-gray-50 dark:bg-dark-700 rounded-xl border border-gray-200 dark:border-dark-600">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400">
                    <Type className="w-3.5 h-3.5" /> {contentStats.words} كلمة
                  </span>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400">
                    <Hash className="w-3.5 h-3.5" /> {contentStats.chars} حرف
                  </span>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400">
                    <BookOpen className="w-3.5 h-3.5" /> {contentStats.blocks} عنصر تفاعلي
                  </span>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400">
                    <Clock className="w-3.5 h-3.5" /> ~{contentStats.readTime} دقيقة قراءة
                  </span>
                  <div className="mr-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(editingArticle.contentAr || '');
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-white dark:bg-dark-800 border border-gray-300 dark:border-dark-500 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors text-gray-600 dark:text-gray-400"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'تم النسخ' : 'نسخ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPreview(!showPreview)}
                      className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium border rounded-lg transition-colors ${
                        showPreview
                          ? 'bg-primary-500 text-white border-primary-700'
                          : 'bg-white dark:bg-dark-800 border-gray-300 dark:border-dark-500 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {showPreview ? 'إخفاء المعاينة' : 'معاينة'}
                    </button>
                  </div>
                </div>
              )}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">المحتوى بالعربية</label>
                <div className="flex flex-wrap gap-1.5 mb-2 p-2 bg-gray-50 dark:bg-dark-700 rounded-xl border border-gray-200 dark:border-dark-600">
                  {toolbarItems.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => insertAtCursor(contentArRef, item.text, 'contentAr')}
                      className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-dark-800 border border-gray-300 dark:border-dark-500 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-300 transition-colors text-gray-700 dark:text-gray-300"
                      title={item.label}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <textarea
                  ref={contentArRef}
                  value={editingArticle.contentAr || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, contentAr: e.target.value })}
                  rows={showPreview ? 12 : 20}
                  className="w-full px-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-mono leading-relaxed"
                  dir="rtl"
                  placeholder="اكتب محتوى المقال هنا..."
                />
              </div>
              {showPreview && editingArticle.contentAr && (
                <div className="border-2 border-dashed border-primary-300 dark:border-primary-700 rounded-xl p-5 bg-white dark:bg-dark-800">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-200 dark:border-dark-600">
                    <Eye className="w-4 h-4 text-primary-500" />
                    <span className="text-sm font-bold text-primary-600 dark:text-primary-400">معاينة المحتوى</span>
                  </div>
                  <div className="prose prose-sm max-w-none" dir="rtl">
                    {editingArticle.contentAr.split('\n').map((line, i) => {
                      const trimmed = line.trim();
                      if (trimmed.startsWith(':::')) {
                        const blockType = trimmed.replace(':::', '');
                        if (blockType) {
                          const blockLabels: Record<string, string> = {
                            example: '📦 صندوق مثال',
                            rule: '📏 قاعدة نحوية',
                            tip: '💡 نصيحة',
                            warning: '⚠️ تحذير',
                            exercise: '🎯 تمرين',
                            table: '📊 جدول',
                            audio: '🔊 نطق صوتي',
                            quiz: '❓ سؤال تفاعلي',
                            dialogue: '💬 محادثة',
                          };
                          return <div key={i} className="inline-block px-2 py-1 my-1 rounded bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-xs font-bold border border-primary-200 dark:border-primary-800">{blockLabels[blockType] || `[${blockType}]`}</div>;
                        }
                        return <div key={i} className="inline-block px-2 py-1 my-1 rounded bg-gray-100 dark:bg-dark-700 text-gray-400 text-xs">نهاية العنصر</div>;
                      }
                      if (trimmed.startsWith('# ')) return <h2 key={i} className="text-lg font-bold mt-4 mb-2 text-sketch-ink dark:text-white font-cairo">{trimmed.slice(2)}</h2>;
                      if (trimmed.startsWith('## ')) return <h3 key={i} className="text-base font-bold mt-3 mb-1 text-sketch-ink dark:text-white font-cairo">{trimmed.slice(3)}</h3>;
                      if (!trimmed) return <div key={i} className="h-2" />;
                      return <p key={i} className="text-sm text-sketch-pencil dark:text-gray-300 leading-relaxed">{trimmed}</p>;
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">المحتوى بالإنجليزية</label>
                <div className="flex flex-wrap gap-1.5 mb-2 p-2 bg-gray-50 dark:bg-dark-700 rounded-xl border border-gray-200 dark:border-dark-600">
                  {toolbarItems.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => insertAtCursor(contentEnRef, item.text, 'contentEn')}
                      className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-dark-800 border border-gray-300 dark:border-dark-500 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:border-primary-300 transition-colors text-gray-700 dark:text-gray-300"
                      title={item.label}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <textarea
                  ref={contentEnRef}
                  value={editingArticle.contentEn || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, contentEn: e.target.value })}
                  rows={15}
                  className="w-full px-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm font-mono leading-relaxed"
                  dir="ltr"
                  placeholder="Write article content in English..."
                />
              </div>
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">عنوان SEO</label>
                <input
                  type="text"
                  value={editingArticle.seoTitle || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, seoTitle: e.target.value })}
                  className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  dir="rtl"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">وصف SEO</label>
                <textarea
                  value={editingArticle.seoDescription || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, seoDescription: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  dir="rtl"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الكلمات المفتاحية</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addKeyword(); } }}
                    className="flex-1 px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                    placeholder="أضف كلمة مفتاحية..."
                    dir="rtl"
                  />
                  <button
                    type="button"
                    onClick={addKeyword}
                    className="px-4 py-2.5 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors text-sm font-medium border-2 border-primary-700"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(editingArticle.seoKeywords || []).map((kw, i) => (
                    <span key={i} className="flex items-center gap-1 px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-lg text-sm border border-primary-200 dark:border-primary-800">
                      {kw}
                      <button onClick={() => removeKeyword(i)} className="hover:text-red-500">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">رابط صورة OG</label>
                <input
                  type="text"
                  value={editingArticle.ogImage || ''}
                  onChange={(e) => setEditingArticle({ ...editingArticle, ogImage: e.target.value })}
                  className="w-full px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                  dir="ltr"
                  placeholder="https://..."
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 mt-6">
          <button
            onClick={() => { setShowEditor(false); setEditingArticle(null); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors font-medium text-sm border-2 border-dark-800 dark:border-dark-600"
          >
            <X className="w-4 h-4" />
            إلغاء
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !editingArticle.titleAr}
            className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-6 py-2.5 rounded-xl transition-all duration-200 border-2 border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)] hover:shadow-[1px_1px_0px_0px_rgba(30,64,175,1)] hover:translate-x-0.5 hover:translate-y-0.5 font-medium disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            <Save className="w-5 h-5" />
            {saving ? 'جاري الحفظ...' : 'حفظ'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 font-tajawal" dir="rtl">
      <div className="relative bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 rounded-2xl p-5 sm:p-6 mb-6 border-2 border-dark-900 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.5)]">
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-primary-500 rounded-sm rotate-12"></div>
        <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gold-500 rounded-sm -rotate-12"></div>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-dark-900 dark:text-white flex items-center gap-3">
              <span className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-md">
                <Newspaper className="w-5 h-5" />
              </span>
              <div>
                <span>الدليل الشامل - المقالات</span>
                <span className="text-xs font-normal text-gray-500 dark:text-gray-400 mr-2">({articles.length})</span>
              </div>
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 mr-13">
              إدارة المقالات والمحتوى التعليمي
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl transition-all duration-200 border-2 border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)] hover:shadow-[1px_1px_0px_0px_rgba(30,64,175,1)] hover:translate-x-0.5 hover:translate-y-0.5 font-medium text-sm"
          >
            <Plus className="w-5 h-5" />
            إضافة مقال جديد
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="البحث في المقالات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-12 pl-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.3)] transition-all text-sm"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
        >
          <option value="all">كل التصنيفات</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.nameAr}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
        >
          <option value="all">كل الحالات</option>
          <option value="draft">مسودة</option>
          <option value="published">منشور</option>
        </select>
        <select
          value={filterLevel}
          onChange={(e) => setFilterLevel(e.target.value)}
          className="px-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
        >
          <option value="all">كل المستويات</option>
          <option value="beginner">مبتدئ</option>
          <option value="elementary">أساسي</option>
          <option value="intermediate">متوسط</option>
          <option value="advanced">متقدم</option>
        </select>
        <button
          onClick={() => setShowTagManager(!showTagManager)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all border-2 ${
            showTagManager
              ? 'bg-primary-500 text-white border-primary-700'
              : 'bg-white dark:bg-dark-800 text-gray-700 dark:text-gray-300 border-dark-800 dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700'
          }`}
        >
          <Tag className="w-4 h-4" />
          إدارة العلامات
        </button>
      </div>

      {showTagManager && (
        <div className="mb-6 bg-white dark:bg-dark-800 rounded-2xl p-5 border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)]">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Tag className="w-5 h-5 text-primary-500" />
            إدارة العلامات (Tags)
          </h3>
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            <input
              type="text"
              value={newTagNameAr}
              onChange={(e) => setNewTagNameAr(e.target.value)}
              placeholder="اسم الوسم بالعربية *"
              className="flex-1 px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
              dir="rtl"
            />
            <input
              type="text"
              value={newTagNameEn}
              onChange={(e) => setNewTagNameEn(e.target.value)}
              placeholder="Name in English"
              className="flex-1 px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
              dir="ltr"
            />
            <input
              type="text"
              value={newTagSlug}
              onChange={(e) => setNewTagSlug(e.target.value)}
              placeholder="slug (optional)"
              className="w-40 px-4 py-2.5 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm font-mono"
              dir="ltr"
            />
            <button
              onClick={handleCreateTag}
              disabled={savingTag || !newTagNameAr.trim()}
              className="flex items-center gap-2 px-4 py-2.5 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors text-sm font-medium border-2 border-primary-700 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              إضافة
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <span key={tag.id} className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 dark:bg-dark-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm border border-gray-200 dark:border-dark-600">
                <span className="font-medium">{tag.nameAr}</span>
                {tag.nameEn && <span className="text-gray-400 text-xs">({tag.nameEn})</span>}
                <span className="text-gray-400 text-xs font-mono">{tag.slug}</span>
                <button
                  onClick={() => handleDeleteTag(tag.id)}
                  className="text-red-400 hover:text-red-600 transition-colors mr-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
            {allTags.length === 0 && (
              <span className="text-sm text-gray-400">لا توجد علامات بعد</span>
            )}
          </div>
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-8 text-center border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)]">
          <Loader2 className="w-10 h-10 text-primary-500 animate-spin mx-auto" />
          <p className="mt-4 text-gray-500 font-medium">جاري التحميل...</p>
        </div>
      ) : filteredArticles.length === 0 ? (
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-12 text-center border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)]">
          <div className="w-16 h-16 bg-gray-100 dark:bg-dark-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Newspaper className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 font-medium">
            {searchQuery || filterCategory !== 'all' || filterStatus !== 'all' ? 'لا توجد نتائج للبحث' : 'لا توجد مقالات بعد. ابدأ بإضافة مقال جديد!'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-800 rounded-2xl border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-dark-700 border-b-2 border-dark-800 dark:border-dark-600">
                  <th className="text-right px-4 py-3 font-bold text-gray-700 dark:text-gray-300">العنوان</th>
                  <th className="text-right px-4 py-3 font-bold text-gray-700 dark:text-gray-300">التصنيف</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">المستوى</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">الحالة</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">المشاهدات</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">وقت القراءة</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">مميز</th>
                  <th className="text-right px-4 py-3 font-bold text-gray-700 dark:text-gray-300">التاريخ</th>
                  <th className="text-center px-4 py-3 font-bold text-gray-700 dark:text-gray-300">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredArticles.map((item, index) => (
                    <motion.tr
                      key={item.article.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="border-b border-gray-100 dark:border-dark-600 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-900 dark:text-white">{item.article.titleAr}</div>
                        {item.article.titleEn && <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5" dir="ltr">{item.article.titleEn}</div>}
                      </td>
                      <td className="px-4 py-3">
                        {item.category ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            {item.category.nameAr}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border ${levelColors[item.article.level || 'all'] || levelColors['all']}`}>
                          {levelLabels[item.article.level || 'all'] || 'الكل'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
                          item.article.status === 'published'
                            ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 border border-green-200 dark:border-green-800'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                        }`}>
                          {item.article.status === 'published' ? 'منشور' : 'مسودة'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="flex items-center justify-center gap-1 text-gray-600 dark:text-gray-400">
                          <BarChart3 className="w-3.5 h-3.5" />
                          {item.article.views || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="flex items-center justify-center gap-1 text-gray-600 dark:text-gray-400">
                          <Clock className="w-3.5 h-3.5" />
                          {item.article.readingTimeMinutes} د
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {item.article.isFeatured && <Star className="w-4 h-4 text-amber-500 mx-auto fill-amber-500" />}
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400 text-xs">
                        {formatDate(item.article.createdAt)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleTogglePublish(item.article.id)}
                            className={`p-1.5 rounded-lg transition-colors border ${
                              item.article.status === 'published'
                                ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 border-green-200 dark:border-green-800'
                                : 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 border-amber-200 dark:border-amber-800'
                            }`}
                            title={item.article.status === 'published' ? 'إلغاء النشر' : 'نشر'}
                          >
                            {item.article.status === 'published' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleEdit(item.article.id)}
                            className="p-1.5 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors border border-primary-200 dark:border-primary-800"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(item.article.id)}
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
    </div>
  );
};

export default Articles;
