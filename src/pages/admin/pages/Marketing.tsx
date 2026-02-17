import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Megaphone, Plus, Trash2, X, Save, Loader2, Edit2,
  Calendar, Share2, Moon, Flame, DollarSign, Target, Lightbulb,
  ToggleLeft, ToggleRight, ChevronDown, ChevronUp, RefreshCw
} from 'lucide-react';

type TabKey = 'campaigns' | 'platforms' | 'islamic-events' | 'viral-ideas' | 'budgets' | 'kpis' | 'tips';

const TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: 'campaigns', label: 'التقويم التسويقي', icon: Calendar },
  { key: 'platforms', label: 'السوشال ميديا', icon: Share2 },
  { key: 'islamic-events', label: 'المناسبات الإسلامية', icon: Moon },
  { key: 'viral-ideas', label: 'أفكار فيروسية', icon: Flame },
  { key: 'budgets', label: 'الميزانية', icon: DollarSign },
  { key: 'kpis', label: 'مؤشرات الأداء', icon: Target },
  { key: 'tips', label: 'نصائح تسويقية', icon: Lightbulb },
];

export default function MarketingAdmin() {
  const [activeTab, setActiveTab] = useState<TabKey>('campaigns');
  const [data, setData] = useState<Record<TabKey, any[]>>({
    campaigns: [], platforms: [], 'islamic-events': [], 'viral-ideas': [],
    budgets: [], kpis: [], tips: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const results: Record<string, any[]> = {};
      for (const tab of TABS) {
        const res = await fetch(`/api/marketing/admin/${tab.key}`, { credentials: 'include' });
        if (res.ok) results[tab.key] = await res.json();
        else results[tab.key] = [];
      }
      setData(results as any);
    } catch (err) {
      console.error('Error fetching marketing data:', err);
    } finally {
      setLoading(false);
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
        body: JSON.stringify(isEdit ? body : body),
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

  const getEmptyItem = (): any => {
    switch (activeTab) {
      case 'campaigns': return { month: '', monthOrder: 1, event: '', campaign: '', discount: '', coupon: '', isActive: true, sortOrder: 0 };
      case 'platforms': return { platform: '', icon: 'Share2', color: 'blue', frequency: '', content: [''], bestTime: '', goal: '', isActive: true, sortOrder: 0 };
      case 'islamic-events': return { event: '', date: '', color: 'green', ideas: [''], offer: '', isActive: true, sortOrder: 0 };
      case 'viral-ideas': return { title: '', description: '', icon: 'Zap', engagement: '', isActive: true, sortOrder: 0 };
      case 'budgets': return { channel: '', budget: '', percent: '', isActive: true, sortOrder: 0 };
      case 'kpis': return { metric: '', target: '', current: '-', isActive: true, sortOrder: 0 };
      case 'tips': return { tip: '', detail: '', isActive: true, sortOrder: 0 };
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
    const getDisplayFields = (): { label: string; value: string }[] => {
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
        default: return [];
      }
    };

    return (
      <motion.div key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        className={`sketch-card p-4 transition-all ${!item.isActive ? 'opacity-50' : ''}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0 space-y-1">
            {getDisplayFields().map((field, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 whitespace-nowrap min-w-[50px]">{field.label}:</span>
                <span className="text-xs text-gray-700 dark:text-gray-300 truncate">{field.value}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-green-600 dark:text-green-400" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">الخطة التسويقية 2026</h2>
        </div>
        <button onClick={fetchAll} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" title="تحديث">
          <RefreshCw className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {TABS.map(tab => (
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
    </motion.div>
  );
}