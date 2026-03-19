import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit, Trash2, Eye, Copy, ExternalLink, BarChart3, X, ChevronDown } from 'lucide-react';
import axios from 'axios';

interface LandingPage {
  id: string;
  titleAr: string;
  slug: string;
  description?: string;
  heroTitle: string;
  heroSubtitle?: string;
  heroCtaText?: string;
  heroCtaLink?: string;
  heroImage?: string;
  heroBgColor?: string;
  sections: any[];
  ctaTitle?: string;
  ctaSubtitle?: string;
  ctaButtonText?: string;
  ctaButtonLink?: string;
  ctaWhatsappNumber?: string;
  showCountdown?: boolean;
  countdownEndDate?: string;
  countdownTitle?: string;
  couponCode?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  ogImage?: string;
  views: number;
  conversions: number;
  isActive: boolean;
  createdAt: string;
}

const sectionTypes = [
  { value: 'features', label: 'مميزات' },
  { value: 'testimonials', label: 'آراء العملاء' },
  { value: 'stats', label: 'إحصائيات' },
  { value: 'text', label: 'نص حر' },
  { value: 'faq', label: 'أسئلة شائعة' },
  { value: 'cta', label: 'دعوة للعمل' },
];

const defaultSectionItems: Record<string, any> = {
  features: { title: '', description: '' },
  testimonials: { name: '', role: '', text: '', rating: 5 },
  stats: { value: '', label: '' },
  faq: { question: '', answer: '' },
  cta: { text: 'سجل الآن', link: '/register' },
};

const emptyPage: Partial<LandingPage> = {
  titleAr: '',
  slug: '',
  description: '',
  heroTitle: '',
  heroSubtitle: '',
  heroCtaText: 'سجل الآن مجاناً',
  heroCtaLink: '/register',
  heroImage: '',
  heroBgColor: '',
  sections: [],
  ctaTitle: '',
  ctaSubtitle: '',
  ctaButtonText: '',
  ctaButtonLink: '/register',
  ctaWhatsappNumber: '',
  showCountdown: false,
  countdownEndDate: '',
  countdownTitle: '',
  couponCode: '',
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: [],
  ogImage: '',
  isActive: true,
};

const LandingPages: React.FC = () => {
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingPage, setEditingPage] = useState<Partial<LandingPage>>(emptyPage);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [expandedSection, setExpandedSection] = useState<number | null>(null);

  const fetchPages = async () => {
    try {
      const { data } = await axios.get('/api/landing-pages/admin');
      setPages(data);
    } catch (err) {
      console.error('Error fetching landing pages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPages(); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingId) {
        await axios.put(`/api/landing-pages/admin/${editingId}`, editingPage);
      } else {
        await axios.post('/api/landing-pages/admin', editingPage);
      }
      setShowEditor(false);
      setEditingPage(emptyPage);
      setEditingId(null);
      fetchPages();
    } catch (err: any) {
      alert(err.response?.data?.error || 'خطأ في الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (page: LandingPage) => {
    setEditingPage(page);
    setEditingId(page.id);
    setShowEditor(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الصفحة؟')) return;
    try {
      await axios.delete(`/api/landing-pages/admin/${id}`);
      fetchPages();
    } catch {
      alert('خطأ في الحذف');
    }
  };

  const handleCopyLink = (slug: string) => {
    const url = `${window.location.origin}/l/${slug}`;
    navigator.clipboard.writeText(url);
    alert('تم نسخ الرابط!');
  };

  const addSection = (type: string) => {
    const newSection = {
      type,
      title: '',
      subtitle: '',
      items: [{ ...defaultSectionItems[type] }],
      bgColor: '',
    };
    setEditingPage({
      ...editingPage,
      sections: [...(editingPage.sections || []), newSection],
    });
  };

  const updateSection = (index: number, key: string, value: any) => {
    const sections = [...(editingPage.sections || [])];
    sections[index] = { ...sections[index], [key]: value };
    setEditingPage({ ...editingPage, sections });
  };

  const removeSection = (index: number) => {
    const sections = [...(editingPage.sections || [])];
    sections.splice(index, 1);
    setEditingPage({ ...editingPage, sections });
  };

  const addSectionItem = (sectionIndex: number) => {
    const sections = [...(editingPage.sections || [])];
    const type = sections[sectionIndex].type;
    sections[sectionIndex].items = [
      ...(sections[sectionIndex].items || []),
      { ...defaultSectionItems[type] },
    ];
    setEditingPage({ ...editingPage, sections });
  };

  const updateSectionItem = (sectionIndex: number, itemIndex: number, key: string, value: any) => {
    const sections = [...(editingPage.sections || [])];
    sections[sectionIndex].items[itemIndex] = {
      ...sections[sectionIndex].items[itemIndex],
      [key]: value,
    };
    setEditingPage({ ...editingPage, sections });
  };

  const removeSectionItem = (sectionIndex: number, itemIndex: number) => {
    const sections = [...(editingPage.sections || [])];
    sections[sectionIndex].items.splice(itemIndex, 1);
    setEditingPage({ ...editingPage, sections });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6" dir="rtl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-cairo text-gray-900 dark:text-white">صفحات الهبوط</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">أنشئ صفحات مخصصة لحملاتك الإعلانية مع تتبع UTM</p>
        </div>
        <button
          onClick={() => { setEditingPage(emptyPage); setEditingId(null); setShowEditor(true); }}
          className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2.5 rounded-xl font-bold transition-colors"
        >
          <Plus className="w-5 h-5" />
          صفحة جديدة
        </button>
      </div>

      {pages.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700">
          <div className="text-6xl mb-4">🚀</div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">لا توجد صفحات هبوط بعد</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">أنشئ أول صفحة هبوط لحملاتك الإعلانية</p>
          <button
            onClick={() => { setEditingPage(emptyPage); setEditingId(null); setShowEditor(true); }}
            className="bg-primary-500 hover:bg-primary-600 text-white px-6 py-3 rounded-xl font-bold transition-colors"
          >
            إنشاء صفحة هبوط
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pages.map(page => (
            <motion.div
              key={page.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-100 dark:border-dark-700 overflow-hidden"
            >
              <div className={`h-3 ${page.isActive ? 'bg-green-500' : 'bg-gray-300'}`} />
              <div className="p-5">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 font-cairo">{page.titleAr}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 truncate">/l/{page.slug}</p>

                <div className="flex items-center gap-4 mb-4 text-sm">
                  <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                    <Eye className="w-4 h-4" />
                    <span>{page.views}</span>
                    <span className="text-gray-400">مشاهدة</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                    <BarChart3 className="w-4 h-4" />
                    <span>{page.conversions}</span>
                    <span className="text-gray-400">تحويل</span>
                  </div>
                  {page.views > 0 && (
                    <span className="text-primary-500 font-bold">
                      {((page.conversions / page.views) * 100).toFixed(1)}%
                    </span>
                  )}
                </div>

                {page.utmCampaign && (
                  <div className="text-xs bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 px-3 py-1 rounded-lg inline-block mb-4">
                    حملة: {page.utmCampaign}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button onClick={() => handleEdit(page)} className="flex-1 flex items-center justify-center gap-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-lg text-sm font-bold transition-colors">
                    <Edit className="w-4 h-4" />
                    تعديل
                  </button>
                  <button onClick={() => handleCopyLink(page.slug)} className="flex items-center justify-center gap-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-lg text-sm transition-colors" title="نسخ الرابط">
                    <Copy className="w-4 h-4" />
                  </button>
                  <a href={`/l/${page.slug}`} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-lg text-sm transition-colors" title="معاينة">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  <button onClick={() => handleDelete(page.id)} className="flex items-center justify-center bg-red-50 dark:bg-red-900/20 hover:bg-red-100 text-red-500 px-3 py-2 rounded-lg text-sm transition-colors" title="حذف">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-y-auto py-8 px-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-4xl"
              dir="rtl"
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-dark-700">
                <h2 className="text-xl font-bold font-cairo text-gray-900 dark:text-white">
                  {editingId ? 'تعديل صفحة هبوط' : 'إنشاء صفحة هبوط جديدة'}
                </h2>
                <button onClick={() => setShowEditor(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-6 space-y-8 max-h-[70vh] overflow-y-auto">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-cairo">المعلومات الأساسية</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">عنوان الصفحة</label>
                      <input
                        type="text"
                        value={editingPage.titleAr || ''}
                        onChange={e => setEditingPage({ ...editingPage, titleAr: e.target.value })}
                        className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white"
                        placeholder="مثال: عرض رمضان الخاص"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الرابط (slug)</label>
                      <input
                        type="text"
                        value={editingPage.slug || ''}
                        onChange={e => setEditingPage({ ...editingPage, slug: e.target.value })}
                        className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white"
                        placeholder="ramadan-offer"
                        dir="ltr"
                      />
                      <p className="text-xs text-gray-400 mt-1">سيكون الرابط: /l/{editingPage.slug || 'your-slug'}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">وصف الصفحة</label>
                    <textarea
                      value={editingPage.description || ''}
                      onChange={e => setEditingPage({ ...editingPage, description: e.target.value })}
                      className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white"
                      rows={2}
                      placeholder="وصف مختصر للصفحة (يظهر في نتائج البحث إذا لم يتم تعيين وصف SEO)"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-cairo">قسم البطل (Hero)</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">العنوان الرئيسي</label>
                      <input
                        type="text"
                        value={editingPage.heroTitle || ''}
                        onChange={e => setEditingPage({ ...editingPage, heroTitle: e.target.value })}
                        className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white"
                        placeholder="تعلم الإنجليزية بخصم 40%"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">العنوان الفرعي</label>
                      <textarea
                        value={editingPage.heroSubtitle || ''}
                        onChange={e => setEditingPage({ ...editingPage, heroSubtitle: e.target.value })}
                        className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white"
                        rows={2}
                        placeholder="سجل الآن واحصل على أفضل عرض"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">نص الزر</label>
                        <input
                          type="text"
                          value={editingPage.heroCtaText || ''}
                          onChange={e => setEditingPage({ ...editingPage, heroCtaText: e.target.value })}
                          className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white"
                          placeholder="سجل الآن مجاناً"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">رابط الزر</label>
                        <input
                          type="text"
                          value={editingPage.heroCtaLink || ''}
                          onChange={e => setEditingPage({ ...editingPage, heroCtaLink: e.target.value })}
                          className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white"
                          placeholder="/register"
                          dir="ltr"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-cairo">العد التنازلي</h3>
                  <div className="space-y-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editingPage.showCountdown || false}
                        onChange={e => setEditingPage({ ...editingPage, showCountdown: e.target.checked })}
                        className="rounded"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">إظهار عداد تنازلي</span>
                    </label>
                    {editingPage.showCountdown && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">تاريخ الانتهاء</label>
                          <input
                            type="datetime-local"
                            value={editingPage.countdownEndDate || ''}
                            onChange={e => setEditingPage({ ...editingPage, countdownEndDate: e.target.value })}
                            className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">عنوان العداد</label>
                          <input
                            type="text"
                            value={editingPage.countdownTitle || ''}
                            onChange={e => setEditingPage({ ...editingPage, countdownTitle: e.target.value })}
                            className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white"
                            placeholder="⏰ العرض ينتهي خلال:"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white font-cairo">أقسام الصفحة</h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      {sectionTypes.map(st => (
                        <button
                          key={st.value}
                          onClick={() => addSection(st.value)}
                          className="text-xs bg-gray-100 dark:bg-dark-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(editingPage.sections || []).map((section: any, si: number) => {
                    const sType = sectionTypes.find(s => s.value === section.type);
                    return (
                      <div key={si} className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4 mb-4 border border-gray-200 dark:border-dark-600">
                        <div className="flex items-center justify-between mb-3">
                          <button
                            onClick={() => setExpandedSection(expandedSection === si ? null : si)}
                            className="flex items-center gap-2 text-gray-900 dark:text-white font-bold"
                          >
                            <span>{sType?.label}</span>
                            <span className="text-xs text-gray-400">({section.items?.length || 0} عنصر)</span>
                            <ChevronDown className={`w-4 h-4 transition-transform ${expandedSection === si ? 'rotate-180' : ''}`} />
                          </button>
                          <button onClick={() => removeSection(si)} className="text-red-400 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {expandedSection === si && (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={section.title || ''}
                                onChange={e => updateSection(si, 'title', e.target.value)}
                                className="border border-gray-200 dark:border-dark-500 dark:bg-dark-600 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white"
                                placeholder="عنوان القسم"
                              />
                              <input
                                type="text"
                                value={section.subtitle || ''}
                                onChange={e => updateSection(si, 'subtitle', e.target.value)}
                                className="border border-gray-200 dark:border-dark-500 dark:bg-dark-600 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white"
                                placeholder="وصف القسم"
                              />
                            </div>

                            {section.type === 'text' && (
                              <textarea
                                value={section.content || ''}
                                onChange={e => updateSection(si, 'content', e.target.value)}
                                className="w-full border border-gray-200 dark:border-dark-500 dark:bg-dark-600 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white"
                                rows={4}
                                placeholder="المحتوى..."
                              />
                            )}

                            {section.type !== 'text' && (
                              <div className="space-y-2">
                                {section.items?.map((item: any, ii: number) => (
                                  <div key={ii} className="bg-white dark:bg-dark-800 rounded-lg p-3 border border-gray-100 dark:border-dark-600">
                                    <div className="flex items-start gap-2">
                                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                                        {section.type === 'features' && (
                                          <>
                                            <input type="text" value={item.title || ''} onChange={e => updateSectionItem(si, ii, 'title', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-white" placeholder="العنوان" />
                                            <textarea value={item.description || ''} onChange={e => updateSectionItem(si, ii, 'description', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-white" placeholder="الوصف" rows={2} />
                                          </>
                                        )}
                                        {section.type === 'testimonials' && (
                                          <>
                                            <input type="text" value={item.name || ''} onChange={e => updateSectionItem(si, ii, 'name', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-white" placeholder="الاسم" />
                                            <input type="text" value={item.role || ''} onChange={e => updateSectionItem(si, ii, 'role', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-white" placeholder="الوظيفة" />
                                            <textarea value={item.text || ''} onChange={e => updateSectionItem(si, ii, 'text', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm md:col-span-2 text-gray-900 dark:text-white" placeholder="التقييم" rows={2} />
                                            <select value={item.rating || 5} onChange={e => updateSectionItem(si, ii, 'rating', Number(e.target.value))} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-white">
                                              {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} ★</option>)}
                                            </select>
                                          </>
                                        )}
                                        {section.type === 'stats' && (
                                          <>
                                            <input type="text" value={item.value || ''} onChange={e => updateSectionItem(si, ii, 'value', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-white" placeholder="القيمة (مثل: +500)" />
                                            <input type="text" value={item.label || ''} onChange={e => updateSectionItem(si, ii, 'label', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-white" placeholder="الوصف (مثل: طالب)" />
                                          </>
                                        )}
                                        {section.type === 'faq' && (
                                          <>
                                            <input type="text" value={item.question || ''} onChange={e => updateSectionItem(si, ii, 'question', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm md:col-span-2 text-gray-900 dark:text-white" placeholder="السؤال" />
                                            <textarea value={item.answer || ''} onChange={e => updateSectionItem(si, ii, 'answer', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm md:col-span-2 text-gray-900 dark:text-white" placeholder="الإجابة" rows={2} />
                                          </>
                                        )}
                                        {section.type === 'cta' && (
                                          <>
                                            <input type="text" value={item.text || ''} onChange={e => updateSectionItem(si, ii, 'text', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-white" placeholder="نص الزر" />
                                            <input type="text" value={item.link || ''} onChange={e => updateSectionItem(si, ii, 'link', e.target.value)} className="border border-gray-200 dark:border-dark-500 dark:bg-dark-700 rounded-lg px-3 py-1.5 text-sm text-gray-900 dark:text-white" placeholder="رابط الزر" dir="ltr" />
                                          </>
                                        )}
                                      </div>
                                      <button onClick={() => removeSectionItem(si, ii)} className="text-red-400 hover:text-red-600 mt-1">
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                                {section.type !== 'cta' && (
                                  <button
                                    onClick={() => addSectionItem(si)}
                                    className="text-sm text-primary-500 hover:text-primary-600 font-bold"
                                  >
                                    + إضافة عنصر
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-cairo">CTA النهائي</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" value={editingPage.ctaTitle || ''} onChange={e => setEditingPage({ ...editingPage, ctaTitle: e.target.value })} className="border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="عنوان CTA" />
                    <input type="text" value={editingPage.ctaSubtitle || ''} onChange={e => setEditingPage({ ...editingPage, ctaSubtitle: e.target.value })} className="border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="وصف CTA" />
                    <input type="text" value={editingPage.ctaButtonText || ''} onChange={e => setEditingPage({ ...editingPage, ctaButtonText: e.target.value })} className="border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="نص الزر" />
                    <input type="text" value={editingPage.ctaButtonLink || ''} onChange={e => setEditingPage({ ...editingPage, ctaButtonLink: e.target.value })} className="border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="رابط الزر" dir="ltr" />
                    <input type="text" value={editingPage.ctaWhatsappNumber || ''} onChange={e => setEditingPage({ ...editingPage, ctaWhatsappNumber: e.target.value })} className="border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="رقم واتساب (مثال: 962791234567)" dir="ltr" />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-cairo">كوبون خصم مربوط</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">عند ربط كوبون، سيتم تفعيله تلقائياً لأي زائر لهذه الصفحة</p>
                  <input type="text" value={editingPage.couponCode || ''} onChange={e => setEditingPage({ ...editingPage, couponCode: e.target.value.toUpperCase() })} className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="كود الكوبون (مثال: EID2026)" dir="ltr" />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-cairo">تتبع UTM</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">المصدر (source)</label>
                      <input type="text" value={editingPage.utmSource || ''} onChange={e => setEditingPage({ ...editingPage, utmSource: e.target.value })} className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="instagram" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الوسيط (medium)</label>
                      <input type="text" value={editingPage.utmMedium || ''} onChange={e => setEditingPage({ ...editingPage, utmMedium: e.target.value })} className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="social" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">الحملة (campaign)</label>
                      <input type="text" value={editingPage.utmCampaign || ''} onChange={e => setEditingPage({ ...editingPage, utmCampaign: e.target.value })} className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="ramadan-2026" dir="ltr" />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-cairo">SEO</h3>
                  <div className="space-y-4">
                    <input type="text" value={editingPage.seoTitle || ''} onChange={e => setEditingPage({ ...editingPage, seoTitle: e.target.value })} className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" placeholder="عنوان SEO" />
                    <textarea value={editingPage.seoDescription || ''} onChange={e => setEditingPage({ ...editingPage, seoDescription: e.target.value })} className="w-full border border-gray-200 dark:border-dark-600 dark:bg-dark-700 rounded-xl px-4 py-2.5 text-gray-900 dark:text-white" rows={2} placeholder="وصف SEO" />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editingPage.isActive ?? true}
                      onChange={e => setEditingPage({ ...editingPage, isActive: e.target.checked })}
                      className="rounded"
                    />
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">الصفحة مفعلة</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100 dark:border-dark-700">
                <button
                  onClick={() => setShowEditor(false)}
                  className="px-6 py-2.5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-xl font-bold transition-colors"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !editingPage.titleAr || !editingPage.heroTitle}
                  className="px-6 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
                >
                  {saving ? 'جاري الحفظ...' : editingId ? 'تحديث' : 'إنشاء'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LandingPages;
