import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Eye, EyeOff, Search, Save, X,
  Sparkles, BookOpen, MessageSquare, Gamepad2, Trophy,
  Check, AlertTriangle
} from 'lucide-react';

interface PreviewItem {
  id: string;
  demoType: string;
  labelAr: string;
  labelEn?: string;
  icon: string;
  content: Record<string, any>;
  isActive: boolean;
  sortOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

const demoTypeOptions = [
  { value: 'vocab', label: 'تعلّم الكلمات', icon: BookOpen, description: 'بطاقات تعليمية للمفردات' },
  { value: 'convo', label: 'محادثة تفاعلية', icon: MessageSquare, description: 'محاكاة محادثة مع مدرس' },
  { value: 'game', label: 'ألعاب تعليمية', icon: Gamepad2, description: 'لعبة مطابقة الكلمات' },
  { value: 'quiz', label: 'اختبر نفسك', icon: Trophy, description: 'اختبار قواعد اللغة' },
];

const iconOptions = [
  'BookOpen', 'MessageSquare', 'Gamepad2', 'Trophy', 'Sparkles',
  'Star', 'Zap', 'Target', 'Award', 'GraduationCap',
];

const getIconComponent = (iconName: string) => {
  const icons: Record<string, any> = { BookOpen, MessageSquare, Gamepad2, Trophy, Sparkles };
  return icons[iconName] || Sparkles;
};

const getDefaultContent = (demoType: string): Record<string, any> => {
  switch (demoType) {
    case 'vocab':
      return {
        cards: [
          { en: 'Adventure', ar: 'مغامرة', sentence: 'Life is an adventure!', sentenceAr: 'الحياة مغامرة!' },
          { en: 'Brilliant', ar: 'رائع / لامع', sentence: 'What a brilliant idea!', sentenceAr: 'يا لها من فكرة رائعة!' },
        ]
      };
    case 'convo':
      return {
        messages: [
          { role: 'teacher', text: 'Hello! How are you today? 👋', textAr: 'مرحباً! كيف حالك اليوم؟' },
          { role: 'student', text: "I'm fine, thank you!", textAr: 'أنا بخير، شكراً!' },
        ],
        options: ["I'm fine, thank you!", "I'm doing great!", "Not bad, thanks!"]
      };
    case 'game':
      return {
        questions: [
          { word: '🍎 Apple', correct: 'تفاحة', options: ['برتقالة', 'تفاحة', 'موزة', 'عنب'] },
          { word: '🌙 Moon', correct: 'قمر', options: ['شمس', 'نجمة', 'قمر', 'سماء'] },
        ]
      };
    case 'quiz':
      return {
        questions: [
          { q: 'She ___ to school every day.', options: ['go', 'goes', 'going'], correct: 1, hint: 'فعل مع he/she/it في المضارع البسيط' },
          { q: 'I have ___ been to London.', options: ['ever', 'never', 'always'], correct: 1, hint: 'المضارع التام مع النفي' },
        ]
      };
    default:
      return {};
  }
};

const emptyPreview: Partial<PreviewItem> = {
  demoType: 'vocab',
  labelAr: '',
  labelEn: '',
  icon: 'BookOpen',
  content: getDefaultContent('vocab'),
  isActive: true,
  sortOrder: 0,
};

export default function AdminPreviews() {
  const [previews, setPreviews] = useState<PreviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingPreview, setEditingPreview] = useState<Partial<PreviewItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'content'>('basic');
  const [jsonError, setJsonError] = useState('');
  const [contentText, setContentText] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState('');

  const fetchPreviews = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/previews', { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setPreviews(data);
      }
    } catch (error) {
      console.error('Error fetching previews:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPreviews(); }, []);

  const handleCreate = () => {
    const newPreview = { ...emptyPreview, content: getDefaultContent('vocab') };
    setEditingPreview(newPreview);
    setContentText(JSON.stringify(newPreview.content, null, 2));
    setJsonError('');
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleEdit = (preview: PreviewItem) => {
    setEditingPreview({ ...preview });
    setContentText(JSON.stringify(preview.content, null, 2));
    setJsonError('');
    setActiveTab('basic');
    setShowModal(true);
  };

  const handleDemoTypeChange = (demoType: string) => {
    const defaultContent = getDefaultContent(demoType);
    const demoTypeInfo = demoTypeOptions.find(d => d.value === demoType);
    setEditingPreview({
      ...editingPreview,
      demoType,
      icon: demoTypeInfo ? demoTypeInfo.icon.displayName || editingPreview?.icon : editingPreview?.icon,
      content: defaultContent,
    });
    setContentText(JSON.stringify(defaultContent, null, 2));
    setJsonError('');
  };

  const handleSave = async () => {
    if (!editingPreview?.labelAr || !editingPreview?.demoType) return;

    let parsedContent;
    try {
      parsedContent = JSON.parse(contentText);
    } catch {
      setJsonError('صيغة JSON غير صحيحة');
      setActiveTab('content');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        demoType: editingPreview.demoType,
        labelAr: editingPreview.labelAr,
        labelEn: editingPreview.labelEn || '',
        icon: editingPreview.icon || 'BookOpen',
        content: parsedContent,
        isActive: editingPreview.isActive !== false,
        sortOrder: editingPreview.sortOrder || 0,
      };

      const isEditing = !!editingPreview.id;
      const url = isEditing ? `/api/admin/previews/${editingPreview.id}` : '/api/admin/previews';
      const method = isEditing ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowModal(false);
        setEditingPreview(null);
        setSuccessMsg(isEditing ? 'تم التحديث بنجاح' : 'تمت الإضافة بنجاح');
        setTimeout(() => setSuccessMsg(''), 3000);
        await fetchPreviews();
      }
    } catch (error) {
      console.error('Error saving preview:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/previews/${id}/toggle`, {
        method: 'PATCH',
        credentials: 'include',
      });
      if (res.ok) {
        await fetchPreviews();
      }
    } catch (error) {
      console.error('Error toggling preview:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/previews/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        setDeleteConfirm(null);
        setSuccessMsg('تم الحذف بنجاح');
        setTimeout(() => setSuccessMsg(''), 3000);
        await fetchPreviews();
      }
    } catch (error) {
      console.error('Error deleting preview:', error);
    }
  };

  const filtered = previews.filter(p =>
    p.labelAr.includes(searchQuery) ||
    (p.labelEn && p.labelEn.toLowerCase().includes(searchQuery.toLowerCase())) ||
    p.demoType.includes(searchQuery)
  );

  const getContentSummary = (preview: PreviewItem): string => {
    const c = preview.content;
    if (preview.demoType === 'vocab' && c.cards) return `${c.cards.length} بطاقة`;
    if (preview.demoType === 'convo' && c.messages) return `${c.messages.length} رسالة`;
    if (preview.demoType === 'game' && c.questions) return `${c.questions.length} سؤال`;
    if (preview.demoType === 'quiz' && c.questions) return `${c.questions.length} سؤال`;
    return 'محتوى مخصص';
  };

  const getDemoTypeLabel = (type: string): string => {
    return demoTypeOptions.find(d => d.value === type)?.label || type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    );
  }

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
            <Sparkles className="w-7 h-7 text-primary-500" />
            المقتطفات التفاعلية
          </h2>
          <p className="text-sketch-pencil dark:text-gray-400 text-sm mt-1">
            إدارة المقتطفات التفاعلية المعروضة في الصفحة الرئيسية
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCreate}
          className="sketch-button-primary flex items-center gap-2 px-4 py-2"
        >
          <Plus className="w-4 h-4" />
          إضافة مقتطف جديد
        </motion.button>
      </div>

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
          {filtered.length} مقتطف
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 sketch-card">
          <Sparkles className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-lg font-bold text-sketch-ink dark:text-white mb-2">لا توجد مقتطفات</p>
          <p className="text-sketch-pencil dark:text-gray-400 mb-4">ابدأ بإضافة مقتطف تفاعلي جديد</p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCreate}
            className="sketch-button-primary px-4 py-2"
          >
            <Plus className="w-4 h-4 inline ml-1" />
            إضافة مقتطف
          </motion.button>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((preview, index) => {
            const IconComp = getIconComponent(preview.icon);
            return (
              <motion.div
                key={preview.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`sketch-card p-4 ${!preview.isActive ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                      <IconComp className="w-5 h-5 text-primary-500" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sketch-ink dark:text-white truncate">{preview.labelAr}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${preview.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500'}`}>
                          {preview.isActive ? 'مفعّل' : 'معطّل'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-sketch-pencil dark:text-gray-400 mt-1">
                        <span className="sketch-border-sm px-2 py-0.5 bg-gray-50 dark:bg-dark-600">{getDemoTypeLabel(preview.demoType)}</span>
                        <span>{getContentSummary(preview)}</span>
                        <span>ترتيب: {preview.sortOrder}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleToggle(preview.id)}
                      className={`p-2 rounded-lg transition-colors ${preview.isActive ? 'text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'}`}
                      title={preview.isActive ? 'تعطيل' : 'تفعيل'}
                    >
                      {preview.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleEdit(preview)}
                      className="p-2 rounded-lg text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                      title="تعديل"
                    >
                      <Edit2 className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setDeleteConfirm(preview.id)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="حذف"
                    >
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-dark-800 sketch-border p-6 max-w-sm w-full"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h3 className="font-bold text-sketch-ink dark:text-white">تأكيد الحذف</h3>
                  <p className="text-sm text-sketch-pencil dark:text-gray-400">هل أنت متأكد من حذف هذا المقتطف؟</p>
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
        {showModal && editingPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
                  <Sparkles className="w-5 h-5 text-primary-500" />
                  {editingPreview.id ? 'تعديل المقتطف' : 'إضافة مقتطف جديد'}
                </h3>
                <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-dark-600 rounded-lg">
                  <X className="w-5 h-5 text-sketch-pencil" />
                </button>
              </div>

              <div className="flex border-b-2 border-sketch-border dark:border-dark-600">
                {(['basic', 'content'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === tab ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border-b-2 border-primary-500' : 'text-sketch-pencil hover:bg-gray-50 dark:hover:bg-dark-700'}`}
                  >
                    {tab === 'basic' ? 'المعلومات الأساسية' : 'المحتوى'}
                  </button>
                ))}
              </div>

              <div className="p-4 max-h-[60vh] overflow-y-auto">
                {activeTab === 'basic' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">نوع المقتطف *</label>
                      <div className="grid grid-cols-2 gap-2">
                        {demoTypeOptions.map(opt => (
                          <button
                            key={opt.value}
                            onClick={() => handleDemoTypeChange(opt.value)}
                            className={`p-3 sketch-border text-right transition-all ${editingPreview.demoType === opt.value ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-500' : 'bg-white dark:bg-dark-700 hover:bg-gray-50 dark:hover:bg-dark-600'}`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <opt.icon className="w-4 h-4 text-primary-500" />
                              <span className="font-medium text-sm text-sketch-ink dark:text-white">{opt.label}</span>
                            </div>
                            <p className="text-xs text-sketch-pencil dark:text-gray-400">{opt.description}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">العنوان بالعربي *</label>
                      <input
                        type="text"
                        value={editingPreview.labelAr || ''}
                        onChange={(e) => setEditingPreview({ ...editingPreview, labelAr: e.target.value })}
                        className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                        placeholder="مثال: تعلّم الكلمات"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">العنوان بالإنجليزي</label>
                      <input
                        type="text"
                        value={editingPreview.labelEn || ''}
                        onChange={(e) => setEditingPreview({ ...editingPreview, labelEn: e.target.value })}
                        className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                        placeholder="e.g. Learn Words"
                        dir="ltr"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الأيقونة</label>
                      <div className="flex flex-wrap gap-2">
                        {iconOptions.map(icon => (
                          <button
                            key={icon}
                            onClick={() => setEditingPreview({ ...editingPreview, icon })}
                            className={`px-3 py-1.5 sketch-border-sm text-xs ${editingPreview.icon === icon ? 'bg-primary-100 dark:bg-primary-900/30 border-primary-500 text-primary-700 dark:text-primary-300' : 'bg-white dark:bg-dark-700 text-sketch-pencil'}`}
                          >
                            {icon}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">ترتيب العرض</label>
                        <input
                          type="number"
                          value={editingPreview.sortOrder || 0}
                          onChange={(e) => setEditingPreview({ ...editingPreview, sortOrder: parseInt(e.target.value) || 0 })}
                          className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm"
                          min="0"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-sketch-ink dark:text-white mb-1">الحالة</label>
                        <button
                          onClick={() => setEditingPreview({ ...editingPreview, isActive: !editingPreview.isActive })}
                          className={`w-full px-3 py-2 sketch-border text-sm font-medium ${editingPreview.isActive ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-300' : 'bg-gray-50 dark:bg-dark-600 text-gray-500'}`}
                        >
                          {editingPreview.isActive ? '✅ مفعّل' : '⏸️ معطّل'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'content' && (
                  <div className="space-y-4">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 sketch-border-sm text-sm">
                      <p className="font-medium text-blue-700 dark:text-blue-300 mb-1">📝 تعليمات المحتوى</p>
                      {editingPreview.demoType === 'vocab' && (
                        <p className="text-blue-600 dark:text-blue-400 text-xs">
                          أضف بطاقات في مصفوفة "cards" مع حقول: en (الكلمة بالإنجليزي), ar (الترجمة), sentence (جملة إنجليزية), sentenceAr (جملة عربية)
                        </p>
                      )}
                      {editingPreview.demoType === 'convo' && (
                        <p className="text-blue-600 dark:text-blue-400 text-xs">
                          أضف رسائل في "messages" مع حقول: role (teacher/student), text, textAr. وأضف خيارات الرد في "options"
                        </p>
                      )}
                      {editingPreview.demoType === 'game' && (
                        <p className="text-blue-600 dark:text-blue-400 text-xs">
                          أضف أسئلة في "questions" مع حقول: word (الكلمة مع إيموجي), correct (الإجابة الصحيحة), options (4 خيارات)
                        </p>
                      )}
                      {editingPreview.demoType === 'quiz' && (
                        <p className="text-blue-600 dark:text-blue-400 text-xs">
                          أضف أسئلة في "questions" مع حقول: q (السؤال), options (الخيارات), correct (رقم الإجابة الصحيحة من 0), hint (تلميح بالعربي)
                        </p>
                      )}
                    </div>

                    {jsonError && (
                      <div className="bg-red-50 dark:bg-red-900/20 p-3 sketch-border-sm text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        {jsonError}
                      </div>
                    )}

                    <textarea
                      value={contentText}
                      onChange={(e) => {
                        setContentText(e.target.value);
                        setJsonError('');
                      }}
                      className="w-full px-3 py-2 sketch-border bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm font-mono"
                      rows={16}
                      dir="ltr"
                      style={{ tabSize: 2 }}
                    />

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          try {
                            const parsed = JSON.parse(contentText);
                            setContentText(JSON.stringify(parsed, null, 2));
                            setJsonError('');
                          } catch {
                            setJsonError('صيغة JSON غير صحيحة');
                          }
                        }}
                        className="sketch-button-secondary text-xs px-3 py-1.5"
                      >
                        تنسيق JSON
                      </button>
                      <button
                        onClick={() => {
                          const defaultContent = getDefaultContent(editingPreview.demoType || 'vocab');
                          setContentText(JSON.stringify(defaultContent, null, 2));
                          setJsonError('');
                        }}
                        className="sketch-button-secondary text-xs px-3 py-1.5"
                      >
                        إعادة تعيين المحتوى الافتراضي
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-4 border-t-2 border-sketch-border dark:border-dark-600">
                <button onClick={() => setShowModal(false)} className="sketch-button-secondary px-4 py-2 text-sm">
                  إلغاء
                </button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  disabled={saving || !editingPreview.labelAr}
                  className="sketch-button-primary px-6 py-2 text-sm flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'جاري الحفظ...' : 'حفظ'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
