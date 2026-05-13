import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Megaphone, Plus, Trash2, X, Save, Loader2, Edit2,
  Calendar, Share2, Moon, Flame, DollarSign, Target, Lightbulb,
  ToggleLeft, ToggleRight, RefreshCw,
  FileText, Palette, ClipboardCheck, Filter,
  Upload, Image as ImageIcon, File, ExternalLink,
  Eye, Copy, MessageCircle, Send, Twitter, Check
} from 'lucide-react';

type TabKey = 'campaigns' | 'platforms' | 'islamic-events' | 'viral-ideas' | 'budgets' | 'kpis' | 'tips' | 'content' | 'designs' | 'deliveries';

const PLAN_TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: 'campaigns', label: 'التقويم التسويقي', icon: Calendar },
  { key: 'platforms', label: 'السوشال ميديا', icon: Share2 },
  { key: 'islamic-events', label: 'المناسبات الإسلامية', icon: Moon },
  { key: 'viral-ideas', label: 'أفكار فيروسية', icon: Flame },
  { key: 'budgets', label: 'الميزانية', icon: DollarSign },
  { key: 'kpis', label: 'مؤشرات الأداء', icon: Target },
  { key: 'tips', label: 'نصائح تسويقية', icon: Lightbulb },
];

const MGMT_TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: 'content', label: 'إدارة المحتوى', icon: FileText },
  { key: 'designs', label: 'إدارة التصميمات', icon: Palette },
  { key: 'deliveries', label: 'لوحة التسليمات', icon: ClipboardCheck },
];

const CRUD_TABS: TabKey[] = ['campaigns', 'platforms', 'islamic-events', 'viral-ideas', 'budgets', 'kpis', 'tips', 'content', 'designs'];

const CONTENT_TYPE_OPTIONS = [
  { value: 'post', label: 'بوست' },
  { value: 'story', label: 'ستوري' },
  { value: 'reel', label: 'ريلز' },
  { value: 'article', label: 'مقال' },
  { value: 'script', label: 'سكربت' },
  { value: 'caption', label: 'كابشن' },
];

const PLATFORM_OPTIONS = [
  { value: 'instagram', label: 'إنستغرام' },
  { value: 'youtube', label: 'يوتيوب' },
  { value: 'tiktok', label: 'تيك توك' },
  { value: 'facebook', label: 'فيسبوك' },
  { value: 'twitter', label: 'تويتر/X' },
  { value: 'whatsapp', label: 'واتساب' },
  { value: 'website', label: 'الموقع' },
];

const DESIGN_TYPE_OPTIONS = [
  { value: 'post_design', label: 'تصميم بوست' },
  { value: 'story_design', label: 'تصميم ستوري' },
  { value: 'banner', label: 'بانر' },
  { value: 'thumbnail', label: 'صورة مصغرة' },
  { value: 'logo', label: 'شعار' },
  { value: 'ad', label: 'إعلان' },
  { value: 'infographic', label: 'انفوجرافيك' },
  { value: 'carousel', label: 'كاروسيل' },
];

const CONTENT_STATUS_OPTIONS = [
  { value: 'pending', label: 'معلّق' },
  { value: 'in_progress', label: 'قيد العمل' },
  { value: 'review', label: 'مراجعة' },
  { value: 'revision', label: 'تعديلات' },
  { value: 'approved', label: 'مُعتمد' },
  { value: 'published', label: 'منشور' },
];

const DESIGN_STATUS_OPTIONS = [
  { value: 'pending', label: 'معلّق' },
  { value: 'in_progress', label: 'قيد العمل' },
  { value: 'review', label: 'مراجعة' },
  { value: 'revision', label: 'تعديلات' },
  { value: 'approved', label: 'مُعتمد' },
  { value: 'delivered', label: 'مُسلّم' },
];

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'منخفضة' },
  { value: 'medium', label: 'متوسطة' },
  { value: 'high', label: 'عالية' },
  { value: 'urgent', label: 'عاجلة' },
];

const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case 'pending': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
    case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    case 'review': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
    case 'revision': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
    case 'approved': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'published': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
    case 'delivered': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  }
};

const getPriorityBadgeClass = (priority: string) => {
  switch (priority) {
    case 'low': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    case 'medium': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
    case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
  }
};

const getStatusLabel = (status: string) => {
  const all = [...CONTENT_STATUS_OPTIONS, ...DESIGN_STATUS_OPTIONS];
  return all.find(s => s.value === status)?.label || status;
};

const getPriorityLabel = (priority: string) => {
  return PRIORITY_OPTIONS.find(p => p.value === priority)?.label || priority;
};

const getContentTypeLabel = (t: string) => CONTENT_TYPE_OPTIONS.find(o => o.value === t)?.label || t;
const getDesignTypeLabel = (t: string) => DESIGN_TYPE_OPTIONS.find(o => o.value === t)?.label || t;
const getPlatformLabel = (p: string) => PLATFORM_OPTIONS.find(o => o.value === p)?.label || p;

const PRIORITY_ORDER: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 };

export default function MarketingAdmin() {
  const [activeTab, setActiveTab] = useState<TabKey>('campaigns');
  const [data, setData] = useState<Record<string, any[]>>({
    campaigns: [], platforms: [], 'islamic-events': [], 'viral-ideas': [],
    budgets: [], kpis: [], tips: [], content: [], designs: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [deliveriesData, setDeliveriesData] = useState<any>(null);
  const [deliveriesLoading, setDeliveriesLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterAssignee, setFilterAssignee] = useState('all');

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadInfo, setUploadInfo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewItem, setPreviewItem] = useState<any | null>(null);
  const [shareItemId, setShareItemId] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  useEffect(() => {
    setUploadError(null);
    setUploadInfo(null);
  }, [editingItem?.id, showForm]);

  const parseFileUrls = (val: string | null | undefined): string[] => {
    if (!val) return [];
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.filter((u): u is string => typeof u === 'string') : [];
    } catch {
      return typeof val === 'string' && val.startsWith('/') ? [val] : [];
    }
  };

  const getAllItemFiles = (item: any): string[] => {
    const fromArray = parseFileUrls(item?.fileUrls);
    const legacy = typeof item?.fileUrl === 'string' && item.fileUrl ? [item.fileUrl] : [];
    return Array.from(new Set([...legacy, ...fromArray]));
  };

  const isImageUrl = (url: string) => /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(url);

  const absoluteUrl = (url: string): string => {
    if (!url) return '';
    if (/^https?:\/\//i.test(url)) return url;
    if (typeof window !== 'undefined') return `${window.location.origin}${url.startsWith('/') ? '' : '/'}${url}`;
    return url;
  };

  const buildShareUrl = (item: any): string => {
    if (!item?.id) return '';
    if (typeof window === 'undefined') return `/m/c/${item.id}`;
    return `${window.location.origin}/m/c/${item.id}`;
  };

  const buildShareText = (item: any): string => {
    const lines: string[] = [];
    if (item?.title) lines.push(`📌 ${item.title}`);
    if (item?.contentType) lines.push(`النوع: ${getContentTypeLabel(item.contentType)}`);
    if (item?.platform) lines.push(`المنصة: ${getPlatformLabel(item.platform)}`);
    if (item?.body) lines.push('', item.body);
    const url = buildShareUrl(item);
    if (url) lines.push('', `🔗 ${url}`);
    return lines.filter((l) => l !== undefined).join('\n');
  };

  const copyToClipboard = async (text: string, token: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch {}
      document.body.removeChild(ta);
    }
    setCopiedToken(token);
    setTimeout(() => setCopiedToken((c) => (c === token ? null : c)), 2000);
  };

  const handleNativeShare = async (item: any) => {
    const url = buildShareUrl(item);
    try {
      if (typeof navigator !== 'undefined' && (navigator as any).share) {
        await (navigator as any).share({
          title: item?.title || 'محتوى تسويقي',
          text: item?.body?.slice(0, 200) || '',
          url,
        });
        return true;
      }
    } catch {}
    return false;
  };

  const handleFileUpload = async (files: FileList) => {
    setUploading(true);
    setUploadError(null);
    setUploadInfo(null);
    try {
      const formData = new FormData();
      Array.from(files).forEach(f => formData.append('files', f));
      const res = await fetch('/api/upload/marketing', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      let data: any = null;
      try { data = await res.json(); } catch {}

      if (!res.ok || !data?.success) {
        const msg = data?.message || `فشل الرفع (${res.status})`;
        setUploadError(msg);
        return;
      }

      const newUrls: string[] = (data.files || []).map((f: any) => f.url).filter(Boolean);
      const existing = getAllItemFiles(editingItem);
      const combined = Array.from(new Set([...existing, ...newUrls]));
      setEditingItem((prev: any) => ({ ...prev, fileUrls: JSON.stringify(combined), fileUrl: '' }));

      if (data.errors?.length) {
        setUploadInfo(`تم رفع ${newUrls.length} ملف، فشل ${data.errors.length}: ${data.errors.map((e: any) => e.fileName).join('، ')}`);
      } else {
        setUploadInfo(`تم رفع ${newUrls.length} ملف بنجاح`);
        setTimeout(() => setUploadInfo(null), 3000);
      }
    } catch (err: any) {
      console.error('Upload error:', err);
      setUploadError(err?.message || 'تعذر الاتصال بالخادم أثناء الرفع');
    } finally {
      setUploading(false);
    }
  };

  const removeFileUrl = (urlToRemove: string) => {
    const existing = getAllItemFiles(editingItem);
    const updated = existing.filter(u => u !== urlToRemove);
    setEditingItem((prev: any) => ({ ...prev, fileUrls: JSON.stringify(updated), fileUrl: '' }));
  };

  const renderFileUploader = () => {
    const currentFiles = getAllItemFiles(editingItem);
    return (
      <div className="sm:col-span-2">
        <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الملفات والصور</label>
        <div
          className="sketch-border-sm rounded-xl p-4 border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500 transition-colors cursor-pointer text-center"
          onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('border-primary-500', 'bg-primary-50/50', 'dark:bg-primary-900/10'); }}
          onDragLeave={e => { e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50/50', 'dark:bg-primary-900/10'); }}
          onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50/50', 'dark:bg-primary-900/10'); if (e.dataTransfer.files.length) handleFileUpload(e.dataTransfer.files); }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf"
            className="hidden"
            onChange={e => { if (e.target.files?.length) handleFileUpload(e.target.files); e.target.value = ''; }}
          />
          {uploading ? (
            <div className="flex items-center justify-center gap-2 py-2">
              <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
              <span className="text-sm text-primary-600 dark:text-primary-400 font-bold">جارٍ الرفع...</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1.5 py-2">
              <Upload className="w-6 h-6 text-gray-400 dark:text-gray-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">اسحب الملفات هنا أو اضغط للاختيار</span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500">صور (JPG, PNG, GIF, WebP, SVG) أو PDF — حتى 10 ملفات، 50MB لكل ملف</span>
            </div>
          )}
        </div>
        {uploadError && (
          <div className="mt-2 flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/20 px-3 py-2">
            <X className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span className="text-xs text-red-700 dark:text-red-300 font-bold flex-1">{uploadError}</span>
            <button type="button" onClick={() => setUploadError(null)} className="text-red-500 hover:text-red-700 text-xs">×</button>
          </div>
        )}
        {uploadInfo && !uploadError && (
          <div className="mt-2 rounded-lg border border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-2">
            <span className="text-xs text-emerald-700 dark:text-emerald-300 font-bold">{uploadInfo}</span>
          </div>
        )}
        {currentFiles.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {currentFiles.map((url, i) => (
              <div key={i} className="relative group">
                {isImageUrl(url) ? (
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <img src={url} alt="مرفق الحملة التسويقية" loading="lazy" className="w-20 h-20 object-cover rounded-lg border border-gray-200 dark:border-gray-700 hover:opacity-80 transition-opacity" />
                  </a>
                ) : (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="w-20 h-20 rounded-lg border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center gap-1 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <File className="w-6 h-6 text-red-500" />
                    <span className="text-[9px] text-gray-500 dark:text-gray-400">PDF</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={e => { e.stopPropagation(); removeFileUrl(url); }}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    if (activeTab === 'deliveries') fetchDeliveries();
  }, [activeTab]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const results: Record<string, any[]> = {};
      for (const tab of CRUD_TABS) {
        const res = await fetch(`/api/marketing/admin/${tab}`, { credentials: 'include' });
        if (res.ok) results[tab] = await res.json();
        else results[tab] = [];
      }
      setData(results);
    } catch (err) {
      console.error('Error fetching marketing data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDeliveries = async () => {
    setDeliveriesLoading(true);
    try {
      const res = await fetch('/api/marketing/admin/stats', { credentials: 'include' });
      if (res.ok) setDeliveriesData(await res.json());
    } catch (err) {
      console.error('Error fetching deliveries:', err);
    } finally {
      setDeliveriesLoading(false);
    }
  };

  const handleSave = async (item: any) => {
    setSaving(true);
    try {
      const isEdit = !!item.id;
      const url = isEdit 
        ? `/api/marketing/admin/${activeTab}/${item.id}`
        : `/api/marketing/admin/${activeTab}`;
      const method = isEdit ? 'PUT' : 'POST';
      
      const { id, createdAt, updatedAt, ...body } = item;
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      
      if (res.ok) {
        await fetchAll();
        setShowForm(false);
        setEditingItem(null);
      }
    } catch (err) {
      console.error('Error saving:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    try {
      await fetch(`/api/marketing/admin/${activeTab}/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      await fetchAll();
    } catch (err) {
      console.error('Error deleting:', err);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      await fetch(`/api/marketing/admin/${activeTab}/${id}/toggle`, {
        method: 'PATCH',
        credentials: 'include',
      });
      await fetchAll();
    } catch (err) {
      console.error('Error toggling:', err);
    }
  };

  const handleStatusChange = async (taskType: string, id: string, newStatus: string) => {
    try {
      await fetch(`/api/marketing/admin/${taskType}/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus }),
      });
      await fetchDeliveries();
      await fetchAll();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const getEmptyItem = (): any => {
    switch (activeTab) {
      case 'campaigns': return { month: '', monthOrder: 1, event: '', campaign: '', discount: '', coupon: '', isActive: true, sortOrder: 0 };
      case 'platforms': return { platform: '', icon: 'Share2', color: 'blue', frequency: '', content: [''], bestTime: '', goal: '', isActive: true, sortOrder: 0 };
      case 'islamic-events': return { event: '', date: '', color: 'green', ideas: [''], offer: '', isActive: true, sortOrder: 0 };
      case 'viral-ideas': return { title: '', description: '', icon: 'Zap', engagement: '', isActive: true, sortOrder: 0 };
      case 'budgets': return { channel: '', budget: '', percent: '', isActive: true, sortOrder: 0 };
      case 'kpis': return { metric: '', target: '', current: '-', isActive: true, sortOrder: 0 };
      case 'tips': return { tip: '', detail: '', isActive: true, sortOrder: 0 };
      case 'content': return { title: '', contentType: 'post', platform: 'instagram', body: '', assignee: '', status: 'pending', priority: 'medium', month: '', dueDate: '', fileUrls: '', notes: '', isActive: true, sortOrder: 0 };
      case 'designs': return { title: '', designType: 'post_design', platform: 'instagram', dimensions: '', description: '', assignee: '', status: 'pending', priority: 'medium', month: '', dueDate: '', fileUrl: '', fileUrls: '', notes: '', isActive: true, sortOrder: 0 };
      default: return {};
    }
  };

  const renderForm = () => {
    const item = editingItem || getEmptyItem();
    
    const updateField = (field: string, value: any) => {
      setEditingItem((prev: any) => ({ ...(prev || getEmptyItem()), [field]: value }));
    };

    const updateArrayItem = (field: string, index: number, value: string) => {
      const arr = [...(editingItem?.[field] || [])];
      arr[index] = value;
      updateField(field, arr);
    };

    const addArrayItem = (field: string) => {
      const arr = [...(editingItem?.[field] || []), ''];
      updateField(field, arr);
    };

    const removeArrayItem = (field: string, index: number) => {
      const arr = [...(editingItem?.[field] || [])];
      arr.splice(index, 1);
      updateField(field, arr);
    };

    if (!editingItem) {
      setEditingItem(item);
      return null;
    }

    return (
      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
        className="sketch-card p-5 mb-4 space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-gray-800 dark:text-white">{editingItem?.id ? 'تعديل' : 'إضافة جديد'}</h3>
          <button onClick={() => { setShowForm(false); setEditingItem(null); }} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {activeTab === 'campaigns' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الشهر</label>
              <input className="sketch-input w-full py-2" value={editingItem.month || ''} onChange={e => updateField('month', e.target.value)} placeholder="يناير" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">ترتيب الشهر (1-12)</label>
              <input type="number" className="sketch-input w-full py-2" value={editingItem.monthOrder || 1} onChange={e => updateField('monthOrder', parseInt(e.target.value))} min={1} max={12} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">المناسبة</label>
              <input className="sketch-input w-full py-2" value={editingItem.event || ''} onChange={e => updateField('event', e.target.value)} placeholder="🌙 بداية رمضان" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الحملة التسويقية</label>
              <textarea className="sketch-input w-full py-2" rows={2} value={editingItem.campaign || ''} onChange={e => updateField('campaign', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الخصم</label>
              <input className="sketch-input w-full py-2" value={editingItem.discount || ''} onChange={e => updateField('discount', e.target.value)} placeholder="30%" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الكوبون</label>
              <input className="sketch-input w-full py-2" value={editingItem.coupon || ''} onChange={e => updateField('coupon', e.target.value)} placeholder="RAMADAN30" />
            </div>
          </div>
        )}

        {activeTab === 'platforms' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">اسم المنصة</label>
                <input className="sketch-input w-full py-2" value={editingItem.platform || ''} onChange={e => updateField('platform', e.target.value)} placeholder="يوتيوب" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الأيقونة</label>
                <select className="sketch-input w-full py-2" value={editingItem.icon || 'Share2'} onChange={e => updateField('icon', e.target.value)}>
                  <option value="Youtube">يوتيوب</option>
                  <option value="Instagram">إنستغرام</option>
                  <option value="Facebook">فيسبوك</option>
                  <option value="Clapperboard">تيك توك</option>
                  <option value="Phone">واتساب</option>
                  <option value="Hash">تويتر/X</option>
                  <option value="Share2">أخرى</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">اللون</label>
                <select className="sketch-input w-full py-2" value={editingItem.color || 'blue'} onChange={e => updateField('color', e.target.value)}>
                  <option value="red">أحمر</option>
                  <option value="pink">وردي</option>
                  <option value="blue">أزرق</option>
                  <option value="green">أخضر</option>
                  <option value="gray">رمادي</option>
                  <option value="sky">سماوي</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">تكرار النشر</label>
                <input className="sketch-input w-full py-2" value={editingItem.frequency || ''} onChange={e => updateField('frequency', e.target.value)} placeholder="2-3 فيديوهات/أسبوع" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">أفضل وقت</label>
                <input className="sketch-input w-full py-2" value={editingItem.bestTime || ''} onChange={e => updateField('bestTime', e.target.value)} placeholder="2:00 - 5:00 مساءً" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الهدف</label>
                <input className="sketch-input w-full py-2" value={editingItem.goal || ''} onChange={e => updateField('goal', e.target.value)} placeholder="10K مشترك" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">أنواع المحتوى</label>
              {(editingItem.content || []).map((c: string, i: number) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input className="sketch-input flex-1 py-2" value={c} onChange={e => updateArrayItem('content', i, e.target.value)} />
                  <button onClick={() => removeArrayItem('content', i)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
              <button onClick={() => addArrayItem('content')} className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
                <Plus className="w-3 h-3" /> إضافة نوع محتوى
              </button>
            </div>
          </div>
        )}

        {activeTab === 'islamic-events' && (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">المناسبة</label>
                <input className="sketch-input w-full py-2" value={editingItem.event || ''} onChange={e => updateField('event', e.target.value)} placeholder="🌙 رمضان المبارك" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">التاريخ</label>
                <input className="sketch-input w-full py-2" value={editingItem.date || ''} onChange={e => updateField('date', e.target.value)} placeholder="18 فبراير - 19 مارس 2026" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">اللون</label>
                <select className="sketch-input w-full py-2" value={editingItem.color || 'green'} onChange={e => updateField('color', e.target.value)}>
                  <option value="purple">بنفسجي</option>
                  <option value="green">أخضر</option>
                  <option value="teal">أزرق مخضر</option>
                  <option value="emerald">زمردي</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">العرض الخاص</label>
                <input className="sketch-input w-full py-2" value={editingItem.offer || ''} onChange={e => updateField('offer', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">أفكار المحتوى</label>
              {(editingItem.ideas || []).map((idea: string, i: number) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input className="sketch-input flex-1 py-2" value={idea} onChange={e => updateArrayItem('ideas', i, e.target.value)} />
                  <button onClick={() => removeArrayItem('ideas', i)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
              <button onClick={() => addArrayItem('ideas')} className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
                <Plus className="w-3 h-3" /> إضافة فكرة
              </button>
            </div>
          </div>
        )}

        {activeTab === 'viral-ideas' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">العنوان</label>
              <input className="sketch-input w-full py-2" value={editingItem.title || ''} onChange={e => updateField('title', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الأيقونة</label>
              <select className="sketch-input w-full py-2" value={editingItem.icon || 'Zap'} onChange={e => updateField('icon', e.target.value)}>
                <option value="Trophy">كأس</option>
                <option value="Zap">برق</option>
                <option value="TrendingUp">صعود</option>
                <option value="MessageCircle">رسالة</option>
                <option value="Mic">ميكروفون</option>
                <option value="PartyPopper">احتفال</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الوصف</label>
              <textarea className="sketch-input w-full py-2" rows={2} value={editingItem.description || ''} onChange={e => updateField('description', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">مستوى التفاعل</label>
              <input className="sketch-input w-full py-2" value={editingItem.engagement || ''} onChange={e => updateField('engagement', e.target.value)} placeholder="تفاعل عالي" />
            </div>
          </div>
        )}

        {activeTab === 'budgets' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">القناة</label>
              <input className="sketch-input w-full py-2" value={editingItem.channel || ''} onChange={e => updateField('channel', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الميزانية</label>
              <input className="sketch-input w-full py-2" value={editingItem.budget || ''} onChange={e => updateField('budget', e.target.value)} placeholder="$150-300" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">النسبة</label>
              <input className="sketch-input w-full py-2" value={editingItem.percent || ''} onChange={e => updateField('percent', e.target.value)} placeholder="40%" />
            </div>
          </div>
        )}

        {activeTab === 'kpis' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">المؤشر</label>
              <input className="sketch-input w-full py-2" value={editingItem.metric || ''} onChange={e => updateField('metric', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الهدف</label>
              <input className="sketch-input w-full py-2" value={editingItem.target || ''} onChange={e => updateField('target', e.target.value)} placeholder="50,000+" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الحالي</label>
              <input className="sketch-input w-full py-2" value={editingItem.current || ''} onChange={e => updateField('current', e.target.value)} placeholder="0" />
            </div>
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">النصيحة</label>
              <input className="sketch-input w-full py-2" value={editingItem.tip || ''} onChange={e => updateField('tip', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">التفاصيل</label>
              <textarea className="sketch-input w-full py-2" rows={2} value={editingItem.detail || ''} onChange={e => updateField('detail', e.target.value)} />
            </div>
          </div>
        )}

        {activeTab === 'content' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">العنوان *</label>
              <input className="sketch-input w-full py-2" value={editingItem.title || ''} onChange={e => updateField('title', e.target.value)} placeholder="عنوان المحتوى" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">نوع المحتوى *</label>
              <select className="sketch-input w-full py-2" value={editingItem.contentType || 'post'} onChange={e => updateField('contentType', e.target.value)}>
                {CONTENT_TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">المنصة *</label>
              <select className="sketch-input w-full py-2" value={editingItem.platform || 'instagram'} onChange={e => updateField('platform', e.target.value)}>
                {PLATFORM_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">نص المحتوى</label>
              <textarea className="sketch-input w-full py-2" rows={3} value={editingItem.body || ''} onChange={e => updateField('body', e.target.value)} placeholder="نص المحتوى..." />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">المسؤول *</label>
              <input className="sketch-input w-full py-2" value={editingItem.assignee || ''} onChange={e => updateField('assignee', e.target.value)} placeholder="اسم المسؤول" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الحالة</label>
              <select className="sketch-input w-full py-2" value={editingItem.status || 'pending'} onChange={e => updateField('status', e.target.value)}>
                {CONTENT_STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الأولوية</label>
              <select className="sketch-input w-full py-2" value={editingItem.priority || 'medium'} onChange={e => updateField('priority', e.target.value)}>
                {PRIORITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الشهر</label>
              <input className="sketch-input w-full py-2" value={editingItem.month || ''} onChange={e => updateField('month', e.target.value)} placeholder="يناير" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">تاريخ التسليم</label>
              <input className="sketch-input w-full py-2" value={editingItem.dueDate || ''} onChange={e => updateField('dueDate', e.target.value)} placeholder="2026-03-15" />
            </div>
            {renderFileUploader()}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">ملاحظات</label>
              <textarea className="sketch-input w-full py-2" rows={2} value={editingItem.notes || ''} onChange={e => updateField('notes', e.target.value)} placeholder="ملاحظات إضافية..." />
            </div>
          </div>
        )}

        {activeTab === 'designs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">العنوان *</label>
              <input className="sketch-input w-full py-2" value={editingItem.title || ''} onChange={e => updateField('title', e.target.value)} placeholder="عنوان التصميم" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">نوع التصميم *</label>
              <select className="sketch-input w-full py-2" value={editingItem.designType || 'post_design'} onChange={e => updateField('designType', e.target.value)}>
                {DESIGN_TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">المنصة *</label>
              <select className="sketch-input w-full py-2" value={editingItem.platform || 'instagram'} onChange={e => updateField('platform', e.target.value)}>
                {PLATFORM_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الأبعاد</label>
              <input className="sketch-input w-full py-2" value={editingItem.dimensions || ''} onChange={e => updateField('dimensions', e.target.value)} placeholder="1080x1080" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الوصف</label>
              <textarea className="sketch-input w-full py-2" rows={3} value={editingItem.description || ''} onChange={e => updateField('description', e.target.value)} placeholder="وصف التصميم المطلوب..." />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">المصمم *</label>
              <input className="sketch-input w-full py-2" value={editingItem.assignee || ''} onChange={e => updateField('assignee', e.target.value)} placeholder="اسم المصمم" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الحالة</label>
              <select className="sketch-input w-full py-2" value={editingItem.status || 'pending'} onChange={e => updateField('status', e.target.value)}>
                {DESIGN_STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الأولوية</label>
              <select className="sketch-input w-full py-2" value={editingItem.priority || 'medium'} onChange={e => updateField('priority', e.target.value)}>
                {PRIORITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الشهر</label>
              <input className="sketch-input w-full py-2" value={editingItem.month || ''} onChange={e => updateField('month', e.target.value)} placeholder="يناير" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">تاريخ التسليم</label>
              <input className="sketch-input w-full py-2" value={editingItem.dueDate || ''} onChange={e => updateField('dueDate', e.target.value)} placeholder="2026-03-15" />
            </div>
            {renderFileUploader()}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">ملاحظات</label>
              <textarea className="sketch-input w-full py-2" rows={2} value={editingItem.notes || ''} onChange={e => updateField('notes', e.target.value)} placeholder="ملاحظات إضافية..." />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1">الترتيب</label>
            <input type="number" className="sketch-input w-full py-2" value={editingItem.sortOrder || 0} onChange={e => updateField('sortOrder', parseInt(e.target.value) || 0)} />
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <button onClick={() => handleSave(editingItem)} disabled={saving}
            className="px-4 py-2 bg-primary-500 text-white text-sm font-bold rounded-lg hover:bg-primary-600 disabled:opacity-50 flex items-center gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>حفظ</span>
          </button>
          <button onClick={() => { setShowForm(false); setEditingItem(null); }} className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
            إلغاء
          </button>
        </div>
      </motion.div>
    );
  };

  const renderItemCard = (item: any) => {
    const getDisplayFields = (): { label: string; value: any; badge?: string }[] => {
      switch (activeTab) {
        case 'campaigns': return [
          { label: 'الشهر', value: item.month },
          { label: 'المناسبة', value: item.event },
          { label: 'الحملة', value: item.campaign },
          { label: 'الخصم', value: item.discount },
          { label: 'الكوبون', value: item.coupon },
        ];
        case 'platforms': return [
          { label: 'المنصة', value: item.platform },
          { label: 'التكرار', value: item.frequency },
          { label: 'الهدف', value: item.goal },
          { label: 'المحتوى', value: `${(item.content || []).length} نوع` },
        ];
        case 'islamic-events': return [
          { label: 'المناسبة', value: item.event },
          { label: 'التاريخ', value: item.date },
          { label: 'العرض', value: item.offer },
          { label: 'الأفكار', value: `${(item.ideas || []).length} فكرة` },
        ];
        case 'viral-ideas': return [
          { label: 'العنوان', value: item.title },
          { label: 'الوصف', value: item.description },
          { label: 'التفاعل', value: item.engagement },
        ];
        case 'budgets': return [
          { label: 'القناة', value: item.channel },
          { label: 'الميزانية', value: item.budget },
          { label: 'النسبة', value: item.percent },
        ];
        case 'kpis': return [
          { label: 'المؤشر', value: item.metric },
          { label: 'الهدف', value: item.target },
          { label: 'الحالي', value: item.current },
        ];
        case 'tips': return [
          { label: 'النصيحة', value: item.tip },
          { label: 'التفاصيل', value: item.detail },
        ];
        case 'content': return [
          { label: 'العنوان', value: item.title },
          { label: 'نوع المحتوى', value: getContentTypeLabel(item.contentType) },
          { label: 'المنصة', value: getPlatformLabel(item.platform) },
          { label: 'المسؤول', value: item.assignee },
          { label: 'الحالة', value: getStatusLabel(item.status), badge: 'status' },
          { label: 'الأولوية', value: getPriorityLabel(item.priority), badge: 'priority' },
          { label: 'تاريخ التسليم', value: item.dueDate },
        ];
        case 'designs': return [
          { label: 'العنوان', value: item.title },
          { label: 'نوع التصميم', value: getDesignTypeLabel(item.designType) },
          { label: 'المنصة', value: getPlatformLabel(item.platform) },
          { label: 'المصمم', value: item.assignee },
          { label: 'الأبعاد', value: item.dimensions },
          { label: 'الحالة', value: getStatusLabel(item.status), badge: 'status' },
          { label: 'الأولوية', value: getPriorityLabel(item.priority), badge: 'priority' },
          { label: 'تاريخ التسليم', value: item.dueDate },
        ];
        default: return [];
      }
    };

    const itemFiles = getAllItemFiles(item);

    return (
      <motion.div key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className={`sketch-card p-3 sm:p-4 transition-all ${!item.isActive ? 'opacity-50' : ''}`}>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex-1 min-w-0 space-y-1">
            {getDisplayFields().map((field, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 whitespace-nowrap min-w-[50px]">{field.label}:</span>
                {field.badge === 'status' ? (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadgeClass(item.status)}`}>{field.value}</span>
                ) : field.badge === 'priority' ? (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getPriorityBadgeClass(item.priority)}`}>{field.value}</span>
                ) : (
                  <span className="text-xs text-gray-700 dark:text-gray-300 truncate">{field.value}</span>
                )}
              </div>
            ))}
            {itemFiles.length > 0 && (
              <div className="flex items-center gap-1.5 pt-1">
                <ImageIcon className="w-3 h-3 text-gray-400" />
                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500">{itemFiles.length} ملف</span>
                <div className="flex gap-1">
                  {itemFiles.slice(0, 4).map((url, i) => (
                    isImageUrl(url) ? (
                      <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                        <img src={url} alt="مرفق" loading="lazy" className="w-8 h-8 object-cover rounded border border-gray-200 dark:border-gray-700 hover:opacity-80" />
                      </a>
                    ) : (
                      <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800">
                        <File className="w-3.5 h-3.5 text-red-500" />
                      </a>
                    )
                  ))}
                  {itemFiles.length > 4 && (
                    <span className="w-8 h-8 rounded border border-gray-200 dark:border-gray-700 flex items-center justify-center text-[9px] font-bold text-gray-500">+{itemFiles.length - 4}</span>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 flex-wrap justify-end border-t sm:border-t-0 border-gray-100 dark:border-gray-800 pt-2 sm:pt-0 -mx-1 sm:mx-0">
            {activeTab === 'content' && (
              <>
                <button onClick={() => setPreviewItem(item)} className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20" title="معاينة">
                  <Eye className="w-4 h-4 text-blue-500" />
                </button>
                <div className="relative">
                  <button
                    onClick={async () => {
                      const handled = await handleNativeShare(item);
                      if (!handled) setShareItemId((id) => (id === item.id ? null : item.id));
                    }}
                    className="p-1.5 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                    title="مشاركة"
                  >
                    <Share2 className="w-4 h-4 text-emerald-500" />
                  </button>
                  {shareItemId === item.id && (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setShareItemId(null)} />
                      <div className="absolute z-40 top-full mt-1 right-0 w-56 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg p-1.5">
                        <button
                          onClick={() => copyToClipboard(buildShareUrl(item), `link-${item.id}`)}
                          className="w-full flex items-center gap-2 px-2 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                        >
                          {copiedToken === `link-${item.id}` ? <Check className="w-4 h-4 text-green-500" /> : <ExternalLink className="w-4 h-4 text-emerald-500" />}
                          <span>{copiedToken === `link-${item.id}` ? 'تم نسخ الرابط' : 'نسخ رابط المشاركة'}</span>
                        </button>
                        <button
                          onClick={() => copyToClipboard(buildShareText(item), `text-${item.id}`)}
                          className="w-full flex items-center gap-2 px-2 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                        >
                          {copiedToken === `text-${item.id}` ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-500" />}
                          <span>{copiedToken === `text-${item.id}` ? 'تم النسخ' : 'نسخ النص + الرابط'}</span>
                        </button>
                        <a
                          href={buildShareUrl(item)} target="_blank" rel="noopener noreferrer"
                          onClick={() => setShareItemId(null)}
                          className="w-full flex items-center gap-2 px-2 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                        >
                          <Eye className="w-4 h-4 text-blue-500" />
                          <span>فتح صفحة المشاركة</span>
                        </a>
                        <div className="my-1 border-t border-gray-100 dark:border-gray-800" />
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(buildShareText(item))}`}
                          target="_blank" rel="noopener noreferrer"
                          onClick={() => setShareItemId(null)}
                          className="w-full flex items-center gap-2 px-2 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                        >
                          <MessageCircle className="w-4 h-4 text-green-500" />
                          <span>واتساب</span>
                        </a>
                        <a
                          href={`https://t.me/share/url?url=${encodeURIComponent(absoluteUrl(getAllItemFiles(item)[0] || (typeof window !== 'undefined' ? window.location.href : '')))}&text=${encodeURIComponent(buildShareText(item))}`}
                          target="_blank" rel="noopener noreferrer"
                          onClick={() => setShareItemId(null)}
                          className="w-full flex items-center gap-2 px-2 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                        >
                          <Send className="w-4 h-4 text-sky-500" />
                          <span>تيليغرام</span>
                        </a>
                        <a
                          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(buildShareText(item))}`}
                          target="_blank" rel="noopener noreferrer"
                          onClick={() => setShareItemId(null)}
                          className="w-full flex items-center gap-2 px-2 py-2 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                        >
                          <Twitter className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                          <span>X / تويتر</span>
                        </a>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
            <button onClick={() => handleToggle(item.id)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" title={item.isActive ? 'تعطيل' : 'تفعيل'}>
              {item.isActive ? <ToggleRight className="w-5 h-5 text-green-500" /> : <ToggleLeft className="w-5 h-5 text-gray-400" />}
            </button>
            <button onClick={() => { setEditingItem({...item}); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" title="تعديل">
              <Edit2 className="w-4 h-4 text-primary-500" />
            </button>
            <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20" title="حذف">
              <Trash2 className="w-4 h-4 text-red-500" />
            </button>
          </div>
        </div>
      </motion.div>
    );
  };

  const renderPreviewModal = () => {
    if (!previewItem) return null;
    const files = getAllItemFiles(previewItem);
    const platformLabel = getPlatformLabel(previewItem.platform);
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 p-5 border-b border-gray-200 dark:border-gray-800">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1">
                  <Eye className="w-3 h-3" />
                  <span>معاينة المحتوى</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">{previewItem.title || 'بدون عنوان'}</h3>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">
                    {getContentTypeLabel(previewItem.contentType)}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                    {platformLabel}
                  </span>
                  {previewItem.status && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadgeClass(previewItem.status)}`}>
                      {getStatusLabel(previewItem.status)}
                    </span>
                  )}
                  {previewItem.priority && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getPriorityBadgeClass(previewItem.priority)}`}>
                      {getPriorityLabel(previewItem.priority)}
                    </span>
                  )}
                </div>
              </div>
              <button onClick={() => setPreviewItem(null)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 shrink-0">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-2 text-xs">
                {previewItem.assignee && (
                  <div><span className="font-bold text-gray-400">المسؤول:</span> <span className="text-gray-700 dark:text-gray-300">{previewItem.assignee}</span></div>
                )}
                {previewItem.dueDate && (
                  <div><span className="font-bold text-gray-400">تاريخ التسليم:</span> <span className="text-gray-700 dark:text-gray-300">{previewItem.dueDate}</span></div>
                )}
                {previewItem.month && (
                  <div><span className="font-bold text-gray-400">الشهر:</span> <span className="text-gray-700 dark:text-gray-300">{previewItem.month}</span></div>
                )}
              </div>

              {previewItem.body && (
                <div>
                  <div className="text-[10px] font-bold text-gray-400 mb-1.5">نص المحتوى</div>
                  <div className="rounded-xl bg-gray-50 dark:bg-gray-800/50 p-4 text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                    {previewItem.body}
                  </div>
                </div>
              )}

              {previewItem.notes && (
                <div>
                  <div className="text-[10px] font-bold text-gray-400 mb-1.5">ملاحظات</div>
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 p-3 text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                    {previewItem.notes}
                  </div>
                </div>
              )}

              {files.length > 0 && (
                <div>
                  <div className="text-[10px] font-bold text-gray-400 mb-1.5">المرفقات ({files.length})</div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {files.map((url, i) => (
                      isImageUrl(url) ? (
                        <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="block rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:opacity-90 transition-opacity">
                          <img src={url} alt={`مرفق ${i+1}`} loading="lazy" className="w-full h-32 object-cover" />
                        </a>
                      ) : (
                        <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center gap-1 h-32 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                          <File className="w-8 h-8 text-red-500" />
                          <span className="text-[10px] font-bold text-gray-500">PDF</span>
                          <span className="text-[9px] text-gray-400 truncate max-w-[90%]">{url.split('/').pop()}</span>
                        </a>
                      )
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 pb-3">
              <div className="text-[10px] font-bold text-gray-400 mb-1.5">رابط المشاركة العام</div>
              <div className="flex items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-2">
                <code className="flex-1 text-[11px] text-gray-700 dark:text-gray-300 truncate" dir="ltr">{buildShareUrl(previewItem)}</code>
                <button
                  onClick={() => copyToClipboard(buildShareUrl(previewItem), `preview-link-${previewItem.id}`)}
                  className="px-2 py-1 text-[11px] font-bold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 flex items-center gap-1 shrink-0"
                >
                  {copiedToken === `preview-link-${previewItem.id}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedToken === `preview-link-${previewItem.id}` ? 'تم' : 'نسخ'}</span>
                </button>
                <a href={buildShareUrl(previewItem)} target="_blank" rel="noopener noreferrer"
                  className="px-2 py-1 text-[11px] font-bold rounded-lg bg-blue-500 text-white hover:bg-blue-600 flex items-center gap-1 shrink-0">
                  <ExternalLink className="w-3 h-3" /><span>فتح</span>
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
              <button
                onClick={() => copyToClipboard(buildShareText(previewItem), `preview-text-${previewItem.id}`)}
                className="px-3 py-2 text-xs font-bold rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                {copiedToken === `preview-text-${previewItem.id}` ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-gray-500" />}
                <span>{copiedToken === `preview-text-${previewItem.id}` ? 'تم النسخ' : 'نسخ النص + الرابط'}</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(buildShareText(previewItem))}`}
                target="_blank" rel="noopener noreferrer"
                className="px-3 py-2 text-xs font-bold rounded-lg bg-green-500 text-white hover:bg-green-600 flex items-center gap-2"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>مشاركة على واتساب</span>
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(buildShareUrl(previewItem))}&text=${encodeURIComponent(previewItem.title || '')}`}
                target="_blank" rel="noopener noreferrer"
                className="px-3 py-2 text-xs font-bold rounded-lg bg-sky-500 text-white hover:bg-sky-600 flex items-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>تيليغرام</span>
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(previewItem.title || '')}&url=${encodeURIComponent(buildShareUrl(previewItem))}`}
                target="_blank" rel="noopener noreferrer"
                className="px-3 py-2 text-xs font-bold rounded-lg bg-gray-900 text-white hover:bg-black flex items-center gap-2"
              >
                <Twitter className="w-3.5 h-3.5" />
                <span>X</span>
              </a>
              <button
                onClick={() => { setPreviewItem(null); setEditingItem({...previewItem}); setShowForm(true); }}
                className="ms-auto px-3 py-2 text-xs font-bold rounded-lg bg-primary-500 text-white hover:bg-primary-600 flex items-center gap-2"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>تعديل</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  };

  const renderDeliveriesDashboard = () => {
    if (deliveriesLoading || !deliveriesData) {
      return (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
        </div>
      );
    }

    const { contentStats, designStats, allTasks } = deliveriesData;

    const completedContent = contentStats.approved + contentStats.published;
    const completedDesigns = designStats.approved + designStats.delivered;

    const assignees = [...new Set(allTasks.map((t: any) => t.assignee))].filter(Boolean) as string[];

    let filteredTasks = [...allTasks];
    if (filterStatus !== 'all') filteredTasks = filteredTasks.filter((t: any) => t.status === filterStatus);
    if (filterType !== 'all') filteredTasks = filteredTasks.filter((t: any) => t.taskType === filterType);
    if (filterAssignee !== 'all') filteredTasks = filteredTasks.filter((t: any) => t.assignee === filterAssignee);

    filteredTasks.sort((a: any, b: any) => {
      const pa = PRIORITY_ORDER[a.priority] ?? 99;
      const pb = PRIORITY_ORDER[b.priority] ?? 99;
      if (pa !== pb) return pa - pb;
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      return 0;
    });

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          <div className="sketch-card p-3 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{contentStats.total}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">إجمالي المحتوى</div>
          </div>
          <div className="sketch-card p-3 text-center">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">{designStats.total}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">إجمالي التصميمات</div>
          </div>
          <div className="sketch-card p-3 text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">{completedContent}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">محتوى مكتمل</div>
          </div>
          <div className="sketch-card p-3 text-center">
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{completedDesigns}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">تصميمات مكتملة</div>
          </div>
          <div className="sketch-card p-3 text-center">
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{contentStats.pending}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">محتوى معلّق</div>
          </div>
          <div className="sketch-card p-3 text-center">
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{designStats.pending}</div>
            <div className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">تصميمات معلّقة</div>
          </div>
        </div>

        <div className="sketch-card p-3">
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-xs font-bold text-gray-600 dark:text-gray-400">تصفية</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1">الحالة</label>
              <select className="sketch-input py-1 text-xs" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                <option value="all">الكل</option>
                <option value="pending">معلّق</option>
                <option value="in_progress">قيد العمل</option>
                <option value="review">مراجعة</option>
                <option value="revision">تعديلات</option>
                <option value="approved">مُعتمد</option>
                <option value="published">منشور</option>
                <option value="delivered">مُسلّم</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1">النوع</label>
              <select className="sketch-input py-1 text-xs" value={filterType} onChange={e => setFilterType(e.target.value)}>
                <option value="all">الكل</option>
                <option value="content">محتوى</option>
                <option value="design">تصميم</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-500 dark:text-gray-400 mb-1">المسؤول</label>
              <select className="sketch-input py-1 text-xs" value={filterAssignee} onChange={e => setFilterAssignee(e.target.value)}>
                <option value="all">الكل</option>
                {assignees.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-500 dark:text-gray-400">{filteredTasks.length} مهمة</p>

        <div className="space-y-3">
          {filteredTasks.map((task: any) => {
            const isContent = task.taskType === 'content';
            const statusOptions = isContent ? CONTENT_STATUS_OPTIONS : DESIGN_STATUS_OPTIONS;
            return (
              <motion.div key={`${task.taskType}-${task.id}`} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="sketch-card p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isContent ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'}`}>
                        {isContent ? 'محتوى' : 'تصميم'}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusBadgeClass(task.status)}`}>
                        {getStatusLabel(task.status)}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getPriorityBadgeClass(task.priority)}`}>
                        {getPriorityLabel(task.priority)}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-gray-800 dark:text-white">{task.title}</div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      <span className="text-[10px] text-gray-500 dark:text-gray-400">
                        <span className="font-bold">المسؤول:</span> {task.assignee}
                      </span>
                      <span className="text-[10px] text-gray-500 dark:text-gray-400">
                        <span className="font-bold">المنصة:</span> {getPlatformLabel(task.platform)}
                      </span>
                      {task.dueDate && (
                        <span className="text-[10px] text-gray-500 dark:text-gray-400">
                          <span className="font-bold">التسليم:</span> {task.dueDate}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <select
                      className="sketch-input py-1 px-2 text-[10px] font-bold"
                      value={task.status}
                      onChange={e => handleStatusChange(task.taskType, task.id, e.target.value)}
                    >
                      {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                </div>
                {(() => {
                  const taskFiles = getAllItemFiles(task);
                  if (taskFiles.length === 0) return null;
                  return (
                    <div className="flex items-center gap-2 pt-1 border-t border-gray-100 dark:border-gray-800 mt-2">
                      <ImageIcon className="w-3 h-3 text-gray-400" />
                      <span className="text-[10px] font-bold text-gray-400">{taskFiles.length} ملف مرفق</span>
                      <div className="flex gap-1.5">
                        {taskFiles.slice(0, 5).map((url: string, fi: number) => (
                          isImageUrl(url) ? (
                            <a key={fi} href={url} target="_blank" rel="noopener noreferrer">
                              <img src={url} alt="مرفق" loading="lazy" className="w-10 h-10 object-cover rounded-lg border border-gray-200 dark:border-gray-700 hover:opacity-80 transition-opacity" />
                            </a>
                          ) : (
                            <a key={fi} href={url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center gap-0.5 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                              <File className="w-4 h-4 text-red-500" />
                              <span className="text-[8px] text-gray-400">PDF</span>
                            </a>
                          )
                        ))}
                        {taskFiles.length > 5 && (
                          <span className="w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center text-[10px] font-bold text-gray-500">+{taskFiles.length - 5}</span>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </motion.div>
            );
          })}
          {filteredTasks.length === 0 && (
            <div className="text-center py-10 text-gray-400 dark:text-gray-500">
              <ClipboardCheck className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">لا توجد مهام مطابقة</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  const isDeliveriesTab = activeTab === 'deliveries';

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-green-600 dark:text-green-400" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">الخطة التسويقية 2026</h2>
        </div>
        <button onClick={() => { fetchAll(); if (activeTab === 'deliveries') fetchDeliveries(); }} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" title="تحديث">
          <RefreshCw className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      <div className="space-y-2">
        <div>
          <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1.5">الخطة</p>
          <div className="flex gap-2 flex-wrap">
            {PLAN_TABS.map(tab => (
              <button key={tab.key} onClick={() => { setActiveTab(tab.key); setShowForm(false); setEditingItem(null); }}
                className={`px-3 py-1.5 text-xs font-bold sketch-border-sm transition-all flex items-center gap-1.5 ${
                  activeTab === tab.key
                    ? 'bg-primary-500 text-white border-primary-600'
                    : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
                }`}>
                <tab.icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  activeTab === tab.key ? 'bg-white/20' : 'bg-gray-200 dark:bg-gray-600'
                }`}>{data[tab.key]?.length || 0}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1.5">الإدارة</p>
          <div className="flex gap-2 flex-wrap">
            {MGMT_TABS.map(tab => (
              <button key={tab.key} onClick={() => { setActiveTab(tab.key); setShowForm(false); setEditingItem(null); }}
                className={`px-3 py-1.5 text-xs font-bold sketch-border-sm transition-all flex items-center gap-1.5 ${
                  activeTab === tab.key
                    ? 'bg-primary-500 text-white border-primary-600'
                    : 'bg-white dark:bg-dark-700 text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600'
                }`}>
                <tab.icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.key !== 'deliveries' && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    activeTab === tab.key ? 'bg-white/20' : 'bg-gray-200 dark:bg-gray-600'
                  }`}>{data[tab.key]?.length || 0}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isDeliveriesTab ? (
        renderDeliveriesDashboard()
      ) : (
        <>
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {data[activeTab]?.length || 0} عنصر
            </p>
            <button onClick={() => { setEditingItem(null); setShowForm(true); }}
              className="px-3 py-1.5 bg-green-500 text-white text-xs font-bold rounded-lg hover:bg-green-600 flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /><span>إضافة جديد</span>
            </button>
          </div>

          <AnimatePresence>
            {showForm && renderForm()}
          </AnimatePresence>

          <div className="space-y-3">
            {(data[activeTab] || []).map((item: any) => renderItemCard(item))}
            {(data[activeTab] || []).length === 0 && (
              <div className="text-center py-10 text-gray-400 dark:text-gray-500">
                <Megaphone className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">لا توجد بيانات بعد</p>
              </div>
            )}
          </div>
        </>
      )}
      {renderPreviewModal()}
    </motion.div>
  );
}
