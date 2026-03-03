import React, { useState, useEffect, useRef } from 'react';
import { useToast } from '../../../components/ui/ToastContainer';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, Edit2, Trash2, Eye, EyeOff, Search, Save, X,
  Globe, FileText, BookOpen, Palette, Upload, DollarSign,
  ExternalLink, Copy, Check, Link, Star,
  GraduationCap, Plane, ShoppingBag, UtensilsCrossed,
  Building, Sparkles, Gift, Heart, Music, Camera,
  Coffee, Briefcase, Map, Compass, Award, Zap,
  Lightbulb, Headphones, PenTool, Globe2, Landmark,
  Flag, Trophy, Target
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
  isFree?: boolean;
  price?: string;
  currency?: string;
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
  iconColor: '#3B82F6',
  bgGradient: 'from-blue-500 to-indigo-600',
  accentColor: '#3B82F6',
  pdfPath: '',
  pageCount: '',
  isFree: true,
  price: '',
  currency: 'USD',
  previewContent: [],
  features: [],
  ctaText: '',
  ctaLink: '',
  isActive: true,
  isFeatured: false,
  sortOrder: 0,
};

const iconMap: Record<string, React.ElementType> = {
  BookOpen, GraduationCap, Plane, ShoppingBag, UtensilsCrossed,
  Building, Star, Sparkles, FileText, Gift, Heart, Music, Camera,
  Coffee, Briefcase, Map, Compass, Award, Zap, Lightbulb,
  Headphones, PenTool, Globe2, Landmark, Flag, Trophy, Target
};

const iconOptions = Object.keys(iconMap);

const iconLabels: Record<string, string> = {
  BookOpen: 'كتاب مفتوح',
  GraduationCap: 'قبعة تخرج',
  Plane: 'طائرة',
  ShoppingBag: 'تسوق',
  UtensilsCrossed: 'مطعم',
  Building: 'مبنى',
  Star: 'نجمة',
  Sparkles: 'لمعان',
  FileText: 'ملف',
  Gift: 'هدية',
  Heart: 'قلب',
  Music: 'موسيقى',
  Camera: 'كاميرا',
  Coffee: 'قهوة',
  Briefcase: 'حقيبة عمل',
  Map: 'خريطة',
  Compass: 'بوصلة',
  Award: 'جائزة',
  Zap: 'برق',
  Lightbulb: 'مصباح',
  Headphones: 'سماعات',
  PenTool: 'قلم',
  Globe2: 'كرة أرضية',
  Landmark: 'معلم',
  Flag: 'علم',
  Trophy: 'كأس',
  Target: 'هدف',
};

const gradientPresets = [
  { label: 'أزرق - بنفسجي', value: 'from-blue-500 to-indigo-600', preview: 'from-blue-500 to-indigo-600' },
  { label: 'أخضر - أزرق', value: 'from-emerald-500 to-teal-600', preview: 'from-emerald-500 to-teal-600' },
  { label: 'بنفسجي - وردي', value: 'from-purple-500 to-pink-600', preview: 'from-purple-500 to-pink-600' },
  { label: 'برتقالي - أحمر', value: 'from-orange-500 to-red-600', preview: 'from-orange-500 to-red-600' },
  { label: 'أزرق فاتح - أزرق', value: 'from-cyan-500 to-blue-600', preview: 'from-cyan-500 to-blue-600' },
  { label: 'وردي - بنفسجي', value: 'from-pink-500 to-violet-600', preview: 'from-pink-500 to-violet-600' },
  { label: 'أصفر - برتقالي', value: 'from-amber-400 to-orange-600', preview: 'from-amber-400 to-orange-600' },
  { label: 'أخضر زيتي', value: 'from-lime-500 to-green-600', preview: 'from-lime-500 to-green-600' },
  { label: 'كحلي - أزرق', value: 'from-slate-600 to-blue-700', preview: 'from-slate-600 to-blue-700' },
  { label: 'وردي - أحمر', value: 'from-rose-400 to-red-600', preview: 'from-rose-400 to-red-600' },
];

const colorPresets = [
  '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#EF4444',
  '#F97316', '#EAB308', '#22C55E', '#14B8A6', '#06B6D4',
  '#0EA5E9', '#64748B', '#1E293B',
];

const AdminEbooks: React.FC = () => {
  const { showToast } = useToast();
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
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        showToast({ type: 'error', title: error.message || 'حدث خطأ' });
      }
    } catch (error) {
      console.error('Error saving ebook:', error);
      showToast({ type: 'error', title: 'حدث خطأ في الحفظ' });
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

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingEbook) return;

    if (file.type !== 'application/pdf') {
      showToast({ type: 'error', title: 'يجب اختيار ملف PDF فقط' });
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      showToast({ type: 'error', title: 'حجم الملف يجب أن لا يتجاوز 20 ميغابايت' });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload/ebook-pdf', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setEditingEbook({
          ...editingEbook,
          pdfPath: data.url,
        });
      } else {
        showToast({ type: 'error', title: 'فشل رفع الملف' });
      }
    } catch (error) {
      console.error('Error uploading PDF:', error);
      showToast({ type: 'error', title: 'حدث خطأ أثناء رفع الملف' });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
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

  const renderIconPreview = (iconName?: string, iconColor?: string, gradient?: string, size: 'sm' | 'md' | 'lg' = 'md') => {
    const IconComp = iconName && iconMap[iconName] ? iconMap[iconName] : BookOpen;
    const sizeClasses = size === 'sm' ? 'w-8 h-8' : size === 'md' ? 'w-10 h-10' : 'w-14 h-14';
    const iconSizeClasses = size === 'sm' ? 'w-4 h-4' : size === 'md' ? 'w-5 h-5' : 'w-7 h-7';
    
    return (
      <div className={`${sizeClasses} rounded-xl flex items-center justify-center bg-gradient-to-br ${gradient || 'from-blue-500 to-indigo-600'} shadow-md`}>
        <IconComp className={iconSizeClasses} style={{ color: iconColor || '#FFFFFF' }} />
      </div>
    );
  };

  return (
    <div className="p-4 sm:p-6 font-tajawal" dir="rtl">
      <div className="relative bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800 rounded-2xl p-5 sm:p-6 mb-6 border-2 border-dark-900 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,1)] dark:shadow-[4px_4px_0px_0px_rgba(100,116,139,0.5)]">
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-primary-500 rounded-sm rotate-12"></div>
        <div className="absolute -bottom-2 -left-2 w-3 h-3 bg-gold-500 rounded-sm -rotate-12"></div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-dark-900 dark:text-white flex items-center gap-3">
              <span className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center text-white shadow-md">
                <BookOpen className="w-5 h-5" />
              </span>
              <div>
                <span>الكتب المجانية</span>
                <span className="text-xs font-normal text-gray-500 dark:text-gray-400 mr-2">({ebooks.length})</span>
              </div>
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 mr-13">
              إضافة وتعديل الكتب الإلكترونية مع الأيقونات والألوان المخصصة
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl transition-all duration-200 border-2 border-primary-700 shadow-[3px_3px_0px_0px_rgba(30,64,175,1)] hover:shadow-[1px_1px_0px_0px_rgba(30,64,175,1)] hover:translate-x-0.5 hover:translate-y-0.5 font-medium text-sm"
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
            className="w-full pr-12 pl-4 py-3 border-2 border-dark-800 dark:border-dark-600 rounded-xl bg-white dark:bg-dark-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-[3px_3px_0px_0px_rgba(30,41,59,0.3)] transition-all text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-dark-800 rounded-2xl p-8 text-center border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)]">
          <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="mt-4 text-gray-500 font-medium">جاري التحميل...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredEbooks.map((ebook, index) => {
            const IconComp = ebook.icon && iconMap[ebook.icon] ? iconMap[ebook.icon] : BookOpen;
            return (
              <motion.div
                key={ebook.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`bg-white dark:bg-dark-800 rounded-2xl border-2 ${ebook.isActive ? 'border-dark-800 dark:border-dark-600' : 'border-red-300 dark:border-red-800'} shadow-[3px_3px_0px_0px_rgba(30,41,59,0.3)] overflow-hidden group hover:shadow-[5px_5px_0px_0px_rgba(30,41,59,0.4)] transition-all`}
              >
                <div className={`bg-gradient-to-br ${ebook.bgGradient || 'from-blue-500 to-indigo-600'} p-4 relative overflow-hidden`}>
                  <div className="absolute inset-0">
                    <div className="absolute top-1 right-1 text-white/10 text-2xl font-bold rotate-12 select-none">ABC</div>
                    <div className="absolute bottom-1 left-1 text-white/10 text-xl font-bold -rotate-6 select-none">PDF</div>
                  </div>
                  <div className="flex items-center gap-3 relative z-10">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg">
                      <IconComp className="w-6 h-6" style={{ color: ebook.iconColor || '#FFFFFF' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-white text-sm truncate">{ebook.titleAr}</h3>
                      {ebook.titleEn && <p className="text-white/70 text-xs truncate">{ebook.titleEn}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 mt-3 relative z-10 flex-wrap">
                    {ebook.isFeatured && (
                      <span className="bg-white/25 text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                        <Star className="w-2.5 h-2.5" /> مميز
                      </span>
                    )}
                    <span className={`text-white text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${ebook.isFree !== false ? 'bg-green-500/40' : 'bg-amber-500/40'}`}>
                      {ebook.isFree !== false ? (
                        <><Gift className="w-2.5 h-2.5" /> مجاني</>
                      ) : (
                        <><DollarSign className="w-2.5 h-2.5" /> {ebook.price} {ebook.currency || 'USD'}</>
                      )}
                    </span>
                    {ebook.pageCount && (
                      <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full">
                        {ebook.pageCount}
                      </span>
                    )}
                    {ebook.pdfPath && (
                      <span className="bg-white/20 text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        <FileText className="w-2.5 h-2.5" /> PDF
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-3">
                  <div className="flex items-center gap-1.5 mb-3">
                    <button
                      onClick={() => copySlug(ebook.slug)}
                      className="flex-1 flex items-center gap-1 text-[10px] text-gray-500 hover:text-primary-500 bg-gray-50 dark:bg-dark-700 rounded-lg px-2 py-1.5 transition-colors truncate"
                      title={`/ebooks/${ebook.slug}`}
                    >
                      {copiedSlug === ebook.slug ? (
                        <Check className="w-3 h-3 text-green-500 flex-shrink-0" />
                      ) : (
                        <Copy className="w-3 h-3 flex-shrink-0" />
                      )}
                      <span className="truncate" dir="ltr">/ebooks/{ebook.slug}</span>
                    </button>
                    <a
                      href={`/ebooks/${ebook.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-gray-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleToggle(ebook.id)}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-xs font-medium transition-all border ${
                        ebook.isActive
                          ? 'bg-green-50 text-green-600 border-green-200 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800'
                          : 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
                      }`}
                    >
                      {ebook.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {ebook.isActive ? 'مفعّل' : 'معطّل'}
                    </button>
                    <button
                      onClick={() => handleEdit(ebook)}
                      className="p-2 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors border border-primary-200 dark:border-primary-800"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(ebook.id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors border border-red-200 dark:border-red-800"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {filteredEbooks.length === 0 && (
            <div className="col-span-full bg-white dark:bg-dark-800 rounded-2xl p-12 text-center border-2 border-dark-800 dark:border-dark-600 shadow-[4px_4px_0px_0px_rgba(30,41,59,0.3)]">
              <div className="w-16 h-16 bg-gray-100 dark:bg-dark-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">
                {searchQuery ? 'لا توجد نتائج للبحث' : 'لا توجد كتب بعد. ابدأ بإضافة كتاب جديد!'}
              </p>
            </div>
          )}
        </div>
      )}

      <AnimatePresence>
        {showModal && editingEbook && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4"
            onClick={() => { setShowModal(false); setShowIconPicker(false); }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative bg-white dark:bg-dark-800 rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-hidden border-2 border-dark-800 dark:border-dark-600 shadow-[6px_6px_0px_0px_rgba(30,41,59,0.8)]"
              onClick={(e) => { e.stopPropagation(); setShowIconPicker(false); }}
            >
              <div className="absolute -top-2 -right-2 w-5 h-5 bg-primary-500 rounded-sm rotate-12"></div>
              <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-gold-500 rounded-sm -rotate-12"></div>
              
              <div className="flex items-center justify-between p-4 sm:p-5 border-b-2 border-dark-800 dark:border-dark-600 bg-gradient-to-l from-primary-50 to-white dark:from-primary-900/20 dark:to-dark-800">
                <div className="flex items-center gap-3">
                  {renderIconPreview(editingEbook.icon, editingEbook.iconColor, editingEbook.bgGradient)}
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-dark-900 dark:text-white">
                      {editingEbook.id ? 'تعديل الكتاب' : 'إضافة كتاب جديد'}
                    </h2>
                    <p className="text-xs text-gray-500">{editingEbook.titleAr || 'بدون عنوان'}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex border-b-2 border-gray-200 dark:border-dark-600 px-2 overflow-x-auto bg-gray-50 dark:bg-dark-700/50">
                {[
                  { id: 'basic', label: 'الأساسيات', icon: FileText },
                  { id: 'seo', label: 'SEO', icon: Globe },
                  { id: 'content', label: 'المحتوى', icon: BookOpen },
                  { id: 'cta', label: 'زر الإجراء', icon: Link },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-3 transition-all whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600 bg-white dark:bg-dark-800 rounded-t-xl'
                        : 'border-transparent text-gray-500 hover:text-primary-600 hover:bg-white/50'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(92vh-220px)]">
                {activeTab === 'basic' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                          العنوان (عربي) *
                        </label>
                        <input
                          type="text"
                          value={editingEbook.titleAr || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, titleAr: e.target.value })}
                          className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                          العنوان (إنجليزي)
                        </label>
                        <input
                          type="text"
                          value={editingEbook.titleEn || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, titleEn: e.target.value })}
                          className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        الرابط (Slug)
                      </label>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500 text-sm font-mono">/ebooks/</span>
                        <input
                          type="text"
                          value={editingEbook.slug || ''}
                          onChange={(e) => setEditingEbook({ ...editingEbook, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                          className="flex-1 px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                          dir="ltr"
                          placeholder="يتم توليده تلقائياً"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        وصف مختصر (للبطاقات)
                      </label>
                      <textarea
                        value={editingEbook.shortDescriptionAr || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, shortDescriptionAr: e.target.value })}
                        rows={2}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                      />
                    </div>

                    <div className="bg-gradient-to-br from-gray-50 to-primary-50/30 dark:from-dark-700 dark:to-primary-900/10 rounded-xl p-4 border-2 border-gray-200 dark:border-dark-600">
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                        <Palette className="w-4 h-4 text-primary-500" />
                        الأيقونة والمظهر
                      </h3>
                      
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex flex-col items-center gap-2">
                          <label className="text-xs text-gray-500">المعاينة</label>
                          {renderIconPreview(editingEbook.icon, editingEbook.iconColor, editingEbook.bgGradient, 'lg')}
                        </div>
                        
                        <div className="flex-1 space-y-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                              اختر الأيقونة
                            </label>
                            <div className="relative">
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); setShowIconPicker(!showIconPicker); }}
                                className="w-full flex items-center justify-between px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white hover:border-primary-400 transition-colors"
                              >
                                <span className="flex items-center gap-2">
                                  {(() => { const IC = editingEbook.icon && iconMap[editingEbook.icon] ? iconMap[editingEbook.icon] : BookOpen; return <IC className="w-4 h-4" />; })()}
                                  <span className="text-sm">{editingEbook.icon ? (iconLabels[editingEbook.icon] || editingEbook.icon) : 'اختر أيقونة'}</span>
                                </span>
                                <span className="text-gray-400 text-xs">{iconOptions.length} أيقونة</span>
                              </button>
                              
                              {showIconPicker && (
                                <div 
                                  className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-dark-700 border-2 border-gray-300 dark:border-dark-500 rounded-xl shadow-xl z-50 p-3 max-h-48 overflow-y-auto"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-1.5">
                                    {iconOptions.map((name) => {
                                      const IC = iconMap[name];
                                      const isSelected = editingEbook.icon === name;
                                      return (
                                        <button
                                          key={name}
                                          type="button"
                                          onClick={() => { setEditingEbook({ ...editingEbook, icon: name }); setShowIconPicker(false); }}
                                          className={`flex flex-col items-center gap-0.5 p-2 rounded-lg transition-all ${
                                            isSelected
                                              ? 'bg-primary-100 dark:bg-primary-900/40 border-2 border-primary-500 text-primary-600'
                                              : 'hover:bg-gray-100 dark:hover:bg-dark-600 border-2 border-transparent text-gray-600 dark:text-gray-400'
                                          }`}
                                          title={iconLabels[name] || name}
                                        >
                                          <IC className="w-5 h-5" />
                                          <span className="text-[8px] leading-tight truncate w-full text-center">{iconLabels[name] || name}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                            تدرج الخلفية
                          </label>
                          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 mb-2">
                            {gradientPresets.map((preset) => (
                              <button
                                key={preset.value}
                                type="button"
                                onClick={() => setEditingEbook({ ...editingEbook, bgGradient: preset.value })}
                                className={`h-8 rounded-lg bg-gradient-to-br ${preset.preview} border-2 transition-all ${
                                  editingEbook.bgGradient === preset.value
                                    ? 'border-dark-800 dark:border-white scale-105 shadow-md'
                                    : 'border-transparent hover:border-gray-400 hover:scale-105'
                                }`}
                                title={preset.label}
                              />
                            ))}
                          </div>
                          <input
                            type="text"
                            value={editingEbook.bgGradient || ''}
                            onChange={(e) => setEditingEbook({ ...editingEbook, bgGradient: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-xs"
                            dir="ltr"
                            placeholder="from-blue-500 to-indigo-600"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                            لون الأيقونة
                          </label>
                          <div className="flex items-center gap-2">
                            <div className="flex gap-1 flex-wrap">
                              {colorPresets.map((color) => (
                                <button
                                  key={color}
                                  type="button"
                                  onClick={() => setEditingEbook({ ...editingEbook, iconColor: color, accentColor: color })}
                                  className={`w-6 h-6 rounded-full border-2 transition-all ${
                                    editingEbook.iconColor === color || editingEbook.accentColor === color
                                      ? 'border-dark-800 dark:border-white scale-110 shadow-md'
                                      : 'border-gray-300 dark:border-gray-600 hover:scale-110'
                                  }`}
                                  style={{ backgroundColor: color }}
                                />
                              ))}
                            </div>
                            <input
                              type="color"
                              value={editingEbook.iconColor || editingEbook.accentColor || '#3B82F6'}
                              onChange={(e) => setEditingEbook({ ...editingEbook, iconColor: e.target.value, accentColor: e.target.value })}
                              className="w-8 h-8 rounded-lg border-2 border-gray-300 dark:border-gray-600 cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-gray-50 to-blue-50/30 dark:from-dark-700 dark:to-blue-900/10 rounded-xl p-4 border-2 border-gray-200 dark:border-dark-600">
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                        <Upload className="w-4 h-4 text-primary-500" />
                        ملف PDF
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept=".pdf"
                            onChange={handlePdfUpload}
                            className="hidden"
                            id="pdf-upload"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              disabled={uploading}
                              className="flex items-center gap-2 px-4 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl transition-all border-2 border-primary-600 text-sm font-medium disabled:opacity-50"
                            >
                              <Upload className="w-4 h-4" />
                              {uploading ? 'جاري الرفع...' : 'رفع ملف PDF'}
                            </button>
                            <span className="text-xs text-gray-500">الحد الأقصى: 20 ميغابايت</span>
                          </div>
                        </div>
                        {editingEbook.pdfPath && (
                          <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/10 rounded-xl p-2.5 border border-green-200 dark:border-green-800">
                            <FileText className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span className="text-sm text-green-700 dark:text-green-300 truncate flex-1" dir="ltr">
                              {editingEbook.pdfPath}
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditingEbook({ ...editingEbook, pdfPath: '' })}
                              className="text-red-400 hover:text-red-600 p-1"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        <div>
                          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                            أو أدخل المسار يدوياً
                          </label>
                          <input
                            type="text"
                            value={editingEbook.pdfPath || ''}
                            onChange={(e) => setEditingEbook({ ...editingEbook, pdfPath: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-xs"
                            dir="ltr"
                            placeholder="/ebooks/filename.pdf"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-amber-50 to-orange-50/30 dark:from-dark-700 dark:to-amber-900/10 rounded-xl p-4 border-2 border-amber-200 dark:border-dark-600">
                      <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-amber-500" />
                        التسعير
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center gap-4">
                          <label className="flex items-center gap-2 cursor-pointer bg-white dark:bg-dark-700 p-2.5 rounded-xl border-2 border-green-200 dark:border-green-800 flex-1">
                            <input
                              type="radio"
                              name="pricing"
                              checked={editingEbook.isFree !== false}
                              onChange={() => setEditingEbook({ ...editingEbook, isFree: true, price: '' })}
                              className="w-4 h-4 text-green-500"
                            />
                            <Gift className="w-4 h-4 text-green-500" />
                            <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">مجاني</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer bg-white dark:bg-dark-700 p-2.5 rounded-xl border-2 border-amber-200 dark:border-amber-800 flex-1">
                            <input
                              type="radio"
                              name="pricing"
                              checked={editingEbook.isFree === false}
                              onChange={() => setEditingEbook({ ...editingEbook, isFree: false })}
                              className="w-4 h-4 text-amber-500"
                            />
                            <DollarSign className="w-4 h-4 text-amber-500" />
                            <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">مدفوع</span>
                          </label>
                        </div>
                        {editingEbook.isFree === false && (
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">السعر</label>
                              <input
                                type="text"
                                value={editingEbook.price || ''}
                                onChange={(e) => setEditingEbook({ ...editingEbook, price: e.target.value })}
                                className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                                placeholder="مثال: 9.99"
                                dir="ltr"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">العملة</label>
                              <select
                                value={editingEbook.currency || 'USD'}
                                onChange={(e) => setEditingEbook({ ...editingEbook, currency: e.target.value })}
                                className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-700 text-gray-900 dark:text-white text-sm"
                              >
                                <option value="USD">USD - دولار</option>
                                <option value="EUR">EUR - يورو</option>
                                <option value="GBP">GBP - جنيه</option>
                                <option value="SAR">SAR - ريال</option>
                                <option value="AED">AED - درهم</option>
                                <option value="EGP">EGP - جنيه مصري</option>
                                <option value="KWD">KWD - دينار كويتي</option>
                                <option value="QAR">QAR - ريال قطري</option>
                                <option value="BHD">BHD - دينار بحريني</option>
                                <option value="OMR">OMR - ريال عماني</option>
                                <option value="JOD">JOD - دينار أردني</option>
                                <option value="IQD">IQD - دينار عراقي</option>
                              </select>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        عدد الصفحات
                      </label>
                      <input
                        type="text"
                        value={editingEbook.pageCount || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, pageCount: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                        placeholder="مثال: 6 صفحات"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                          الترتيب
                        </label>
                        <input
                          type="number"
                          value={editingEbook.sortOrder || 0}
                          onChange={(e) => setEditingEbook({ ...editingEbook, sortOrder: parseInt(e.target.value) || 0 })}
                          className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-colors"
                        />
                      </div>
                      <div className="flex flex-col justify-end">
                        <label className="flex items-center gap-2 cursor-pointer bg-gray-50 dark:bg-dark-700 p-2.5 rounded-xl border border-gray-200 dark:border-dark-600">
                          <input
                            type="checkbox"
                            checked={editingEbook.isActive || false}
                            onChange={(e) => setEditingEbook({ ...editingEbook, isActive: e.target.checked })}
                            className="w-4 h-4 text-primary-500 rounded"
                          />
                          <Eye className="w-4 h-4 text-green-500" />
                          <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">مفعّل</span>
                        </label>
                      </div>
                      <div className="flex flex-col justify-end">
                        <label className="flex items-center gap-2 cursor-pointer bg-gray-50 dark:bg-dark-700 p-2.5 rounded-xl border border-gray-200 dark:border-dark-600">
                          <input
                            type="checkbox"
                            checked={editingEbook.isFeatured || false}
                            onChange={(e) => setEditingEbook({ ...editingEbook, isFeatured: e.target.checked })}
                            className="w-4 h-4 text-primary-500 rounded"
                          />
                          <Star className="w-4 h-4 text-gold-500" />
                          <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">مميز</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'seo' && (
                  <div className="space-y-4">
                    <div className="bg-blue-50 dark:bg-blue-900/10 p-3 rounded-xl border border-blue-200 dark:border-blue-800">
                      <p className="text-xs text-blue-600 dark:text-blue-400 flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        حقول SEO تساعد في تحسين ظهور الكتاب في محركات البحث
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        عنوان SEO (عربي)
                      </label>
                      <input
                        type="text"
                        value={editingEbook.seoTitleAr || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, seoTitleAr: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                        placeholder="سيستخدم عنوان الكتاب إذا ترك فارغاً"
                      />
                      <p className="text-xs text-gray-500 mt-1">الطول المثالي: 50-60 حرف ({(editingEbook.seoTitleAr || '').length})</p>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        عنوان SEO (إنجليزي)
                      </label>
                      <input
                        type="text"
                        value={editingEbook.seoTitleEn || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, seoTitleEn: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        وصف SEO (عربي)
                      </label>
                      <textarea
                        value={editingEbook.seoDescriptionAr || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, seoDescriptionAr: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                        placeholder="سيستخدم الوصف المختصر إذا ترك فارغاً"
                      />
                      <p className="text-xs text-gray-500 mt-1">الطول المثالي: 150-160 حرف ({(editingEbook.seoDescriptionAr || '').length})</p>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        وصف SEO (إنجليزي)
                      </label>
                      <textarea
                        value={editingEbook.seoDescriptionEn || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, seoDescriptionEn: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        الكلمات المفتاحية
                      </label>
                      <div className="flex gap-2 mb-2">
                        <input
                          type="text"
                          value={newKeyword}
                          onChange={(e) => setNewKeyword(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())}
                          className="flex-1 px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                          placeholder="أضف كلمة مفتاحية..."
                        />
                        <button
                          type="button"
                          onClick={addKeyword}
                          className="px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 border-2 border-primary-600"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(editingEbook.seoKeywords || []).map((keyword, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center gap-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-2.5 py-1 rounded-lg text-sm border border-primary-200 dark:border-primary-800"
                          >
                            {keyword}
                            <button
                              type="button"
                              onClick={() => removeKeyword(index)}
                              className="text-primary-400 hover:text-red-500 mr-0.5"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        الرابط الأساسي (Canonical URL)
                      </label>
                      <input
                        type="text"
                        value={editingEbook.canonicalUrl || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, canonicalUrl: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                        dir="ltr"
                        placeholder="سيتم توليده تلقائياً"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'content' && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        الوصف الكامل (عربي)
                      </label>
                      <textarea
                        value={editingEbook.descriptionAr || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, descriptionAr: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        الوصف الكامل (إنجليزي)
                      </label>
                      <textarea
                        value={editingEbook.descriptionEn || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, descriptionEn: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                        مميزات الكتاب
                      </label>
                      <div className="flex gap-2 mb-3">
                        <input
                          type="text"
                          value={newFeature}
                          onChange={(e) => setNewFeature(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                          className="flex-1 px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                          placeholder="أضف ميزة جديدة..."
                        />
                        <button
                          type="button"
                          onClick={addFeature}
                          className="px-4 py-2 bg-green-500 text-white rounded-xl hover:bg-green-600 border-2 border-green-600"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {(editingEbook.features || []).map((feature, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 bg-green-50 dark:bg-green-900/10 px-3 py-2.5 rounded-xl border border-green-200 dark:border-green-800"
                          >
                            <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                            <span className="flex-1 text-gray-700 dark:text-gray-300 text-sm">{feature}</span>
                            <button
                              type="button"
                              onClick={() => removeFeature(index)}
                              className="text-red-400 hover:text-red-600 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        {(!editingEbook.features || editingEbook.features.length === 0) && (
                          <p className="text-gray-400 text-center py-6 text-sm">لم تتم إضافة أي مميزات بعد</p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                        محتوى المعاينة (عبارات نموذجية)
                      </label>
                      <div className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4 mb-3 space-y-3 border border-gray-200 dark:border-dark-600">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">English</label>
                            <input
                              type="text"
                              value={newPhrase.en}
                              onChange={(e) => setNewPhrase({ ...newPhrase, en: e.target.value })}
                              className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-600 text-gray-900 dark:text-white text-sm"
                              dir="ltr"
                              placeholder="Hello"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">العربية</label>
                            <input
                              type="text"
                              value={newPhrase.ar}
                              onChange={(e) => setNewPhrase({ ...newPhrase, ar: e.target.value })}
                              className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-600 text-gray-900 dark:text-white text-sm"
                              placeholder="مرحبا"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">نصيحة</label>
                            <input
                              type="text"
                              value={newPhrase.tip}
                              onChange={(e) => setNewPhrase({ ...newPhrase, tip: e.target.value })}
                              className="w-full px-3 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-600 text-gray-900 dark:text-white text-sm"
                              placeholder="اختياري"
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={addPhrase}
                          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 text-sm border-2 border-primary-600"
                        >
                          <Plus className="w-4 h-4" />
                          إضافة عبارة
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {(editingEbook.previewContent || []).map((phrase, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-2 bg-white dark:bg-dark-600 border-2 border-gray-200 dark:border-dark-500 px-3 py-2.5 rounded-xl"
                          >
                            <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-xs font-bold text-primary-600">{index + 1}</span>
                            </div>
                            <div className="flex-1 space-y-0.5 min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-white" dir="ltr">{phrase.en}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-300">{phrase.ar}</p>
                              {phrase.tip && (
                                <p className="text-xs text-primary-600 dark:text-primary-400">{phrase.tip}</p>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => removePhrase(index)}
                              className="text-red-400 hover:text-red-600 p-1 mt-0.5"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        {(!editingEbook.previewContent || editingEbook.previewContent.length === 0) && (
                          <p className="text-gray-400 text-center py-6 text-sm">لم تتم إضافة أي عبارات بعد</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'cta' && (
                  <div className="space-y-4">
                    <div className="bg-amber-50 dark:bg-amber-900/10 p-3 rounded-xl border border-amber-200 dark:border-amber-800">
                      <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-2">
                        <Link className="w-4 h-4" />
                        زر الإجراء يظهر في صفحة الكتاب لتشجيع التسجيل
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        نص الزر (CTA)
                      </label>
                      <input
                        type="text"
                        value={editingEbook.ctaText || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, ctaText: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                        placeholder="حمّل الكتاب مجاناً"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        رابط الزر
                      </label>
                      <input
                        type="text"
                        value={editingEbook.ctaLink || ''}
                        onChange={(e) => setEditingEbook({ ...editingEbook, ctaLink: e.target.value })}
                        className="w-full px-3 py-2.5 border-2 border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-dark-700 text-gray-900 dark:text-white focus:border-primary-500 transition-colors"
                        dir="ltr"
                        placeholder="/register"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-4 sm:p-5 border-t-2 border-dark-800 dark:border-dark-600 bg-gray-50 dark:bg-dark-700/50">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 font-medium rounded-xl border-2 border-gray-300 dark:border-dark-600 hover:bg-gray-100 dark:hover:bg-dark-600 transition-all text-sm"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !editingEbook.titleAr}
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

export default AdminEbooks;
