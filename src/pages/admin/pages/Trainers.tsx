import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GraduationCap, Plus, Edit2, Trash2, X, Save, Loader2, MapPin, Star, BadgeCheck,
  Image as ImageIcon, Upload, CheckCircle, Percent, DollarSign, Tag, Calendar,
  Clock, RefreshCw, Building2, Sparkles, BookOpen, ListChecks, KeyRound, XCircle,
  Trophy, Quote, HelpCircle, Mail, Phone, Instagram, Facebook, Youtube, Send, Globe,
  MessageCircle, Music2,
} from 'lucide-react';

interface Offering {
  id: string;
  trainerId: string;
  category: string;
  titleAr?: string | null;
  titleEn?: string | null;
  description?: string | null;
  format: 'individual' | 'duo' | 'group';
  deliveryMode: 'online' | 'offline';
  sessionDurationMinutes?: number | null;
  price: number;
  isActive?: boolean;
  sortOrder?: number;
}

interface Trainer {
  id: string;
  slug?: string | null;
  applicationId?: string | null;
  centerId?: string | null;
  nameAr: string;
  nameEn: string;
  headline?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  brandColor?: string | null;
  specializations?: string[] | null;
  languages?: string[] | null;
  teachingLevels?: string[] | null;
  certifications?: string[] | null;
  achievements?: { value: string; labelAr: string }[] | null;
  testimonials?: { nameAr: string; text: string; rating?: number; role?: string }[] | null;
  faqs?: { q: string; a: string }[] | null;
  contactLinks?: {
    whatsapp?: string; email?: string; phone?: string;
    instagram?: string; facebook?: string; youtube?: string;
    tiktok?: string; telegram?: string; website?: string;
  } | null;
  teachingMethod?: 'online' | 'offline' | 'both';
  yearsExperience?: string | null;
  country?: string | null;
  city?: string | null;
  rating?: number | null;
  ratingCount?: number | null;
  commissionPercent?: number | null;
  isActive?: boolean;
  isPublished?: boolean;
  isFeatured?: boolean;
  isVerified?: boolean;
  sortOrder?: number;
  offeringCount?: number;
  priceRange?: { min: number; max: number } | null;
  hasLogin?: boolean;
  loginEmail?: string | null;
  lastLoginAt?: string | null;
}

interface CenterLite { id: string; nameAr: string; }
interface ApplicationLite { id: string; fullName: string; status: string; }

const CATEGORY_LABELS: Record<string, string> = {
  conversation: 'محادثة',
  foundation: 'تأسيس',
  ielts: 'آيلتس',
  toefl: 'توفل',
  exam: 'اختبارات',
  business: 'أعمال',
  kids: 'أطفال',
  embassy: 'السفارة',
  academic: 'أكاديمي',
  general: 'عام',
  assessment: 'تقييم',
};
const CATEGORY_OPTIONS = Object.keys(CATEGORY_LABELS);
const FORMAT_LABELS: Record<string, string> = { individual: 'فردي', duo: 'ثنائي', group: 'مجموعة' };
const DELIVERY_LABELS: Record<string, string> = { online: 'أونلاين', offline: 'حضوري' };
const METHOD_LABELS: Record<string, string> = { online: 'أونلاين', offline: 'حضوري', both: 'أونلاين وحضوري' };
const DAY_LABELS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

const emptyTrainer: Partial<Trainer> = {
  nameAr: '', nameEn: '', headline: '', bio: '', avatarUrl: '', coverUrl: '', brandColor: '',
  specializations: [], languages: [], teachingLevels: [], certifications: [],
  achievements: [], testimonials: [], faqs: [], contactLinks: {},
  teachingMethod: 'online', yearsExperience: '', country: '', city: '',
  rating: 0, ratingCount: 0, commissionPercent: 15, centerId: null,
  isActive: true, isPublished: false, isFeatured: false, isVerified: false, sortOrder: 0, slug: '',
};

const inputClass = 'w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400';
const labelClass = 'block text-xs font-medium text-sketch-pencil dark:text-gray-400 mb-1';

// ---------------------------------------------------------------------------
// Offerings manager
// ---------------------------------------------------------------------------
const emptyOffering: Partial<Offering> = {
  category: 'conversation', titleAr: '', description: '', format: 'individual',
  deliveryMode: 'online', sessionDurationMinutes: 60, price: 20, isActive: true,
};

const OfferingsManager: React.FC<{ trainer: Trainer; onClose: () => void }> = ({ trainer, onClose }) => {
  const [offerings, setOfferings] = useState<Offering[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Offering | null>(null);
  const [form, setForm] = useState<Partial<Offering>>(emptyOffering);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/trainers/${trainer.id}/offerings`, { credentials: 'include' });
      if (res.ok) setOfferings(await res.json());
    } catch (e) {
      console.error('Failed to load offerings', e);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof Offering, v: any) => setForm(prev => ({ ...prev, [k]: v }));
  const startNew = () => { setEditing(null); setForm({ ...emptyOffering }); setError(null); };
  const startEdit = (o: Offering) => { setEditing(o); setForm({ ...o }); setError(null); };

  const save = async () => {
    if (form.price == null || Number(form.price) < 0) { setError('السعر مطلوب'); return; }
    setSaving(true); setError(null);
    try {
      const url = editing
        ? `/api/admin/trainers/${trainer.id}/offerings/${editing.id}`
        : `/api/admin/trainers/${trainer.id}/offerings`;
      const res = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || 'فشل الحفظ'); }
      setForm({ ...emptyOffering }); setEditing(null);
      await load();
    } catch (e: any) {
      setError(e.message || 'حدث خطأ');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (o: Offering) => {
    if (!confirm('حذف هذا العرض؟')) return;
    try {
      const res = await fetch(`/api/admin/trainers/${trainer.id}/offerings/${o.id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) await load();
    } catch (e) { console.error(e); }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-600 px-5 py-4 flex items-center justify-between z-10">
          <h2 className="font-bold text-lg text-sketch-ink dark:text-white flex items-center gap-2"><DollarSign className="w-5 h-5 text-primary-500" />عروض {trainer.nameAr}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          {/* Form */}
          <div className="bg-gray-50 dark:bg-dark-700/50 rounded-xl p-4 space-y-3">
            <div className="text-sm font-medium text-sketch-ink dark:text-white">{editing ? 'تعديل عرض' : 'إضافة عرض جديد'}</div>
            {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-3 py-2 rounded-lg">{error}</div>}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>الفئة</label>
                <select className={inputClass} value={form.category} onChange={e => set('category', e.target.value)}>
                  {CATEGORY_OPTIONS.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>النمط</label>
                <select className={inputClass} value={form.format} onChange={e => set('format', e.target.value)}>
                  {Object.keys(FORMAT_LABELS).map(f => <option key={f} value={f}>{FORMAT_LABELS[f]}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>طريقة التقديم</label>
                <select className={inputClass} value={form.deliveryMode} onChange={e => set('deliveryMode', e.target.value)}>
                  {Object.keys(DELIVERY_LABELS).map(d => <option key={d} value={d}>{DELIVERY_LABELS[d]}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>السعر (دولار)</label>
                <input type="number" min={0} className={inputClass} value={form.price ?? 0} onChange={e => set('price', Number(e.target.value))} dir="ltr" />
              </div>
              <div>
                <label className={labelClass}>مدة الجلسة (دقيقة)</label>
                <input type="number" min={15} max={480} step={15} className={inputClass} value={form.sessionDurationMinutes ?? 60} onChange={e => set('sessionDurationMinutes', Number(e.target.value))} dir="ltr" />
              </div>
              <div>
                <label className={labelClass}>عنوان (اختياري)</label>
                <input className={inputClass} value={form.titleAr || ''} onChange={e => set('titleAr', e.target.value)} />
              </div>
            </div>
            <div>
              <label className={labelClass}>وصف مختصر (اختياري)</label>
              <textarea rows={2} className={inputClass} value={form.description || ''} onChange={e => set('description', e.target.value)} />
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={!!form.isActive} onChange={e => set('isActive', e.target.checked)} className="w-4 h-4 rounded text-primary-500" />
                <span className="text-sm text-sketch-ink dark:text-gray-300">نشط</span>
              </label>
              <div className="flex gap-2">
                {editing && <button onClick={startNew} className="px-3 py-2 rounded-lg text-sm text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700">إلغاء التعديل</button>}
                <button onClick={save} disabled={saving} className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}{editing ? 'تحديث' : 'إضافة'}
                </button>
              </div>
            </div>
          </div>

          {/* List */}
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-primary-500 animate-spin" /></div>
          ) : offerings.length === 0 ? (
            <p className="text-center py-8 text-sketch-pencil dark:text-gray-400 text-sm">لا توجد عروض بعد.</p>
          ) : (
            <div className="space-y-2">
              {offerings.map(o => (
                <div key={o.id} className="flex flex-wrap items-center gap-2 border border-gray-200 dark:border-dark-600 rounded-lg px-3 py-2.5">
                  <span className="inline-flex items-center gap-1 text-[11px] bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 px-2 py-0.5 rounded-full"><Tag className="w-3 h-3" />{CATEGORY_LABELS[o.category] || o.category}</span>
                  <span className="text-xs text-sketch-pencil dark:text-gray-400">{FORMAT_LABELS[o.format]} · {DELIVERY_LABELS[o.deliveryMode]} · {o.sessionDurationMinutes} د</span>
                  {o.titleAr && <span className="text-xs text-sketch-ink dark:text-gray-300">— {o.titleAr}</span>}
                  {!o.isActive && <span className="text-[10px] bg-gray-200 dark:bg-dark-600 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">معطل</span>}
                  <span className="ms-auto font-bold text-sketch-ink dark:text-white">${o.price}</span>
                  <button onClick={() => startEdit(o)} className="text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 p-1.5 rounded-lg"><Edit2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => remove(o)} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Availability manager
// ---------------------------------------------------------------------------
interface AvailRow { dayOfWeek: number; startTime: string; endTime: string; slotDurationMinutes: number; isActive: boolean; }

const AvailabilityManager: React.FC<{ trainer: Trainer; onClose: () => void }> = ({ trainer, onClose }) => {
  const [rows, setRows] = useState<AvailRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/trainers/${trainer.id}/availability`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setRows((data || []).map((r: any) => ({
          dayOfWeek: r.dayOfWeek, startTime: r.startTime, endTime: r.endTime,
          slotDurationMinutes: r.slotDurationMinutes || 60, isActive: r.isActive !== false,
        })));
      }
    } catch (e) {
      console.error('Failed to load availability', e);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const addRow = () => setRows(prev => [...prev, { dayOfWeek: 1, startTime: '16:00', endTime: '20:00', slotDurationMinutes: 60, isActive: true }]);
  const updateRow = (i: number, patch: Partial<AvailRow>) => setRows(prev => prev.map((r, idx) => idx === i ? { ...r, ...patch } : r));
  const removeRow = (i: number) => setRows(prev => prev.filter((_, idx) => idx !== i));

  const save = async () => {
    setSaving(true); setMsg(null);
    try {
      const res = await fetch(`/api/admin/trainers/${trainer.id}/availability`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ template: rows }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'فشل الحفظ');
      setMsg(`تم الحفظ — تم توليد ${data.slotsGenerated ?? 0} موعد متاح`);
    } catch (e: any) {
      setMsg(e.message || 'حدث خطأ');
    } finally {
      setSaving(false);
    }
  };

  const regenerate = async () => {
    setSaving(true); setMsg(null);
    try {
      const res = await fetch(`/api/admin/trainers/${trainer.id}/slots/regenerate`, { method: 'POST', credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'فشل التوليد');
      setMsg(`تم توليد ${data.slotsGenerated ?? 0} موعد متاح`);
    } catch (e: any) {
      setMsg(e.message || 'حدث خطأ');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-600 px-5 py-4 flex items-center justify-between z-10">
          <h2 className="font-bold text-lg text-sketch-ink dark:text-white flex items-center gap-2"><Calendar className="w-5 h-5 text-primary-500" />الجدول الأسبوعي — {trainer.nameAr}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          <p className="text-xs text-sketch-pencil dark:text-gray-400">حدّد أيام وأوقات التوفر الأسبوعية. عند الحفظ يتم توليد المواعيد المتاحة للأسابيع القادمة تلقائياً (تبقى المواعيد المحجوزة كما هي).</p>
          {msg && <div className="bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 text-sm px-3 py-2 rounded-lg flex items-center gap-2"><CheckCircle className="w-4 h-4" />{msg}</div>}

          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 text-primary-500 animate-spin" /></div>
          ) : (
            <div className="space-y-2">
              {rows.length === 0 && <p className="text-center py-6 text-sketch-pencil dark:text-gray-400 text-sm">لا توجد فترات. أضف فترة توفر.</p>}
              {rows.map((r, i) => (
                <div key={i} className="grid grid-cols-2 md:grid-cols-5 gap-2 items-end border border-gray-200 dark:border-dark-600 rounded-lg p-3">
                  <div>
                    <label className={labelClass}>اليوم</label>
                    <select className={inputClass} value={r.dayOfWeek} onChange={e => updateRow(i, { dayOfWeek: Number(e.target.value) })}>
                      {DAY_LABELS.map((d, idx) => <option key={idx} value={idx}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>من</label>
                    <input type="time" className={inputClass} value={r.startTime} onChange={e => updateRow(i, { startTime: e.target.value })} dir="ltr" />
                  </div>
                  <div>
                    <label className={labelClass}>إلى</label>
                    <input type="time" className={inputClass} value={r.endTime} onChange={e => updateRow(i, { endTime: e.target.value })} dir="ltr" />
                  </div>
                  <div>
                    <label className={labelClass}>مدة الموعد (د)</label>
                    <input type="number" min={15} max={480} step={15} className={inputClass} value={r.slotDurationMinutes} onChange={e => updateRow(i, { slotDurationMinutes: Number(e.target.value) })} dir="ltr" />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input type="checkbox" checked={r.isActive} onChange={e => updateRow(i, { isActive: e.target.checked })} className="w-4 h-4 rounded text-primary-500" />
                      <span className="text-xs text-sketch-ink dark:text-gray-300">مفعّل</span>
                    </label>
                    <button onClick={() => removeRow(i)} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 rounded-lg"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
              <button onClick={addRow} className="flex items-center gap-1.5 text-sm text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 px-3 py-2 rounded-lg"><Plus className="w-4 h-4" />إضافة فترة</button>
            </div>
          )}
        </div>
        <div className="sticky bottom-0 bg-white dark:bg-dark-800 border-t border-gray-200 dark:border-dark-600 px-5 py-4 flex justify-between gap-2">
          <button onClick={regenerate} disabled={saving} className="flex items-center gap-2 text-sm text-sketch-ink dark:text-gray-300 border border-gray-200 dark:border-dark-600 px-4 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-dark-700 disabled:opacity-60"><RefreshCw className="w-4 h-4" />إعادة توليد المواعيد</button>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-xl text-sm text-sketch-ink dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700">إغلاق</button>
            <button onClick={save} disabled={saving} className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2 rounded-xl text-sm font-medium disabled:opacity-60">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}حفظ وتوليد
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Tag editor helper
// ---------------------------------------------------------------------------
const TagField: React.FC<{ label: string; values: string[]; onChange: (v: string[]) => void; placeholder?: string }> = ({ label, values, onChange, placeholder }) => {
  const [input, setInput] = useState('');
  const add = () => { const v = input.trim(); if (!v) return; onChange([...(values || []), v]); setInput(''); };
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="flex gap-2">
        <input className={inputClass} value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} placeholder={placeholder} />
        <button type="button" onClick={add} className="bg-gray-100 dark:bg-dark-700 px-3 rounded-lg text-sketch-ink dark:text-white"><Plus className="w-4 h-4" /></button>
      </div>
      {(values || []).length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {(values || []).map((s, i) => (
            <span key={i} className="inline-flex items-center gap-1 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 text-xs px-2 py-1 rounded-full">
              {s}<button onClick={() => onChange((values || []).filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Rama-style landing-page content editors
// ---------------------------------------------------------------------------
type AchievementItem = { value: string; labelAr: string };
type TestimonialItem = { nameAr: string; text: string; rating?: number; role?: string };
type FaqItem = { q: string; a: string };
type ContactLinksValue = NonNullable<Trainer['contactLinks']>;

const AchievementsEditor: React.FC<{ values: AchievementItem[]; onChange: (v: AchievementItem[]) => void }> = ({ values, onChange }) => {
  const list = values || [];
  const update = (i: number, patch: Partial<AchievementItem>) => onChange(list.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className={labelClass}><Trophy className="w-3.5 h-3.5 inline text-amber-500" /> الإنجازات والأرقام</label>
        <button type="button" onClick={() => onChange([...list, { value: '', labelAr: '' }])} className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1"><Plus className="w-3.5 h-3.5" />إضافة</button>
      </div>
      <div className="space-y-2">
        {list.map((a, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input className={`${inputClass} w-28`} value={a.value} onChange={e => update(i, { value: e.target.value })} placeholder="+500" dir="ltr" />
            <input className={inputClass} value={a.labelAr} onChange={e => update(i, { labelAr: e.target.value })} placeholder="طالب وطالبة" />
            <button type="button" onClick={() => onChange(list.filter((_, idx) => idx !== i))} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg shrink-0"><X className="w-4 h-4" /></button>
          </div>
        ))}
        {list.length === 0 && <p className="text-xs text-sketch-pencil dark:text-gray-500">أضف أرقاماً مثل "+500 / طالب" أو "5 / سنوات خبرة".</p>}
      </div>
    </div>
  );
};

const TestimonialsEditor: React.FC<{ values: TestimonialItem[]; onChange: (v: TestimonialItem[]) => void }> = ({ values, onChange }) => {
  const list = values || [];
  const update = (i: number, patch: Partial<TestimonialItem>) => onChange(list.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className={labelClass}><Quote className="w-3.5 h-3.5 inline text-primary-500" /> آراء الطلاب</label>
        <button type="button" onClick={() => onChange([...list, { nameAr: '', text: '', rating: 5, role: '' }])} className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1"><Plus className="w-3.5 h-3.5" />إضافة</button>
      </div>
      <div className="space-y-3">
        {list.map((t, i) => (
          <div key={i} className="rounded-lg border border-gray-200 dark:border-dark-600 p-3 space-y-2">
            <div className="flex gap-2">
              <input className={inputClass} value={t.nameAr} onChange={e => update(i, { nameAr: e.target.value })} placeholder="اسم الطالب" />
              <input className={inputClass} value={t.role || ''} onChange={e => update(i, { role: e.target.value })} placeholder="صفة (اختياري)" />
              <select className={`${inputClass} w-24`} value={t.rating ?? 5} onChange={e => update(i, { rating: Number(e.target.value) })} dir="ltr">
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n}★</option>)}
              </select>
              <button type="button" onClick={() => onChange(list.filter((_, idx) => idx !== i))} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg shrink-0"><X className="w-4 h-4" /></button>
            </div>
            <textarea rows={2} className={inputClass} value={t.text} onChange={e => update(i, { text: e.target.value })} placeholder="نص الرأي" />
          </div>
        ))}
        {list.length === 0 && <p className="text-xs text-sketch-pencil dark:text-gray-500">أضف شهادات الطلاب عن المدرب.</p>}
      </div>
    </div>
  );
};

const FaqsEditor: React.FC<{ values: FaqItem[]; onChange: (v: FaqItem[]) => void }> = ({ values, onChange }) => {
  const list = values || [];
  const update = (i: number, patch: Partial<FaqItem>) => onChange(list.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className={labelClass}><HelpCircle className="w-3.5 h-3.5 inline text-primary-500" /> الأسئلة الشائعة</label>
        <button type="button" onClick={() => onChange([...list, { q: '', a: '' }])} className="text-xs text-primary-600 dark:text-primary-400 flex items-center gap-1"><Plus className="w-3.5 h-3.5" />إضافة</button>
      </div>
      <div className="space-y-3">
        {list.map((f, i) => (
          <div key={i} className="rounded-lg border border-gray-200 dark:border-dark-600 p-3 space-y-2">
            <div className="flex gap-2">
              <input className={inputClass} value={f.q} onChange={e => update(i, { q: e.target.value })} placeholder="السؤال" />
              <button type="button" onClick={() => onChange(list.filter((_, idx) => idx !== i))} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg shrink-0"><X className="w-4 h-4" /></button>
            </div>
            <textarea rows={2} className={inputClass} value={f.a} onChange={e => update(i, { a: e.target.value })} placeholder="الإجابة" />
          </div>
        ))}
        {list.length === 0 && <p className="text-xs text-sketch-pencil dark:text-gray-500">أضف أسئلة يكررها الطلاب وإجاباتها.</p>}
      </div>
    </div>
  );
};

const CONTACT_FIELDS: { key: keyof ContactLinksValue; label: string; placeholder: string; Icon: any }[] = [
  { key: 'whatsapp', label: 'واتساب', placeholder: '+9627...', Icon: MessageCircle },
  { key: 'email', label: 'البريد', placeholder: 'name@email.com', Icon: Mail },
  { key: 'phone', label: 'هاتف', placeholder: '+9627...', Icon: Phone },
  { key: 'instagram', label: 'إنستغرام', placeholder: 'https://instagram.com/...', Icon: Instagram },
  { key: 'facebook', label: 'فيسبوك', placeholder: 'https://facebook.com/...', Icon: Facebook },
  { key: 'youtube', label: 'يوتيوب', placeholder: 'https://youtube.com/@...', Icon: Youtube },
  { key: 'tiktok', label: 'تيك توك', placeholder: 'https://tiktok.com/@...', Icon: Music2 },
  { key: 'telegram', label: 'تيليجرام', placeholder: 'https://t.me/...', Icon: Send },
  { key: 'website', label: 'الموقع', placeholder: 'https://...', Icon: Globe },
];

const ContactLinksEditor: React.FC<{ value: ContactLinksValue; onChange: (v: ContactLinksValue) => void }> = ({ value, onChange }) => {
  const v = value || {};
  return (
    <div>
      <label className={labelClass}><MessageCircle className="w-3.5 h-3.5 inline text-primary-500" /> روابط التواصل</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {CONTACT_FIELDS.map(({ key, label, placeholder, Icon }) => (
          <div key={key} className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-primary-500 shrink-0" />
            <input className={inputClass} value={v[key] || ''} onChange={e => onChange({ ...v, [key]: e.target.value })} placeholder={placeholder} dir="ltr" title={label} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
const Trainers: React.FC = () => {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [centers, setCenters] = useState<CenterLite[]>([]);
  const [applications, setApplications] = useState<ApplicationLite[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Trainer | null>(null);
  const [form, setForm] = useState<Partial<Trainer>>(emptyTrainer);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<'avatar' | 'cover' | null>(null);
  const [publishingApp, setPublishingApp] = useState('');
  const avatarRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const [offeringsTrainer, setOfferingsTrainer] = useState<Trainer | null>(null);
  const [availTrainer, setAvailTrainer] = useState<Trainer | null>(null);

  const [credTrainer, setCredTrainer] = useState<Trainer | null>(null);
  const [credEmail, setCredEmail] = useState('');
  const [credPassword, setCredPassword] = useState('');
  const [credSaving, setCredSaving] = useState(false);
  const [credMsg, setCredMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const openCredentials = (t: Trainer) => {
    setCredTrainer(t);
    setCredEmail(t.loginEmail || '');
    setCredPassword('');
    setCredMsg(null);
  };

  const saveCredentials = async () => {
    if (!credTrainer) return;
    setCredSaving(true);
    setCredMsg(null);
    try {
      const res = await fetch(`/api/admin/trainers/${credTrainer.id}/credentials`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ loginEmail: credEmail.trim(), password: credPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'فشل الحفظ');
      setCredMsg({ type: 'ok', text: data.message || 'تم الحفظ' });
      setCredPassword('');
      await fetchTrainers();
    } catch (e: any) {
      setCredMsg({ type: 'err', text: e.message });
    } finally {
      setCredSaving(false);
    }
  };

  const clearCredentials = async () => {
    if (!credTrainer) return;
    if (!confirm('هل تريد إلغاء حساب دخول هذا المدرب؟ لن يتمكن من تسجيل الدخول بعد ذلك.')) return;
    setCredSaving(true);
    setCredMsg(null);
    try {
      const res = await fetch(`/api/admin/trainers/${credTrainer.id}/credentials`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ clear: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'فشل الإلغاء');
      setCredMsg({ type: 'ok', text: data.message || 'تم الإلغاء' });
      setCredEmail('');
      setCredPassword('');
      await fetchTrainers();
    } catch (e: any) {
      setCredMsg({ type: 'err', text: e.message });
    } finally {
      setCredSaving(false);
    }
  };

  const fetchTrainers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/trainers', { credentials: 'include' });
      if (res.ok) { const t = await res.text(); setTrainers(t ? JSON.parse(t) : []); }
    } catch (e) {
      console.error('Failed to fetch trainers', e);
    } finally {
      setLoading(false);
    }
  };

  const fetchExtras = async () => {
    try {
      const [cRes, aRes] = await Promise.all([
        fetch('/api/admin/centers', { credentials: 'include' }),
        fetch('/api/admin/trainer-applications', { credentials: 'include' }),
      ]);
      if (cRes.ok) { const c = await cRes.json(); setCenters((c || []).map((x: any) => ({ id: x.id, nameAr: x.nameAr }))); }
      if (aRes.ok) { const a = await aRes.json(); setApplications((a || []).filter((x: any) => x.status === 'approved').map((x: any) => ({ id: x.id, fullName: x.fullName, status: x.status }))); }
    } catch (e) {
      console.error('Failed to fetch extras', e);
    }
  };

  useEffect(() => { fetchTrainers(); fetchExtras(); }, []);

  const stats = useMemo(() => ({
    total: trainers.length,
    published: trainers.filter(t => t.isPublished).length,
    featured: trainers.filter(t => t.isFeatured).length,
    independent: trainers.filter(t => !t.centerId).length,
  }), [trainers]);

  const openNew = () => { setEditing(null); setForm({ ...emptyTrainer }); setError(null); setShowModal(true); };
  const openEdit = (t: Trainer) => {
    setEditing(t);
    setForm({
      ...t,
      specializations: t.specializations || [], languages: t.languages || [],
      teachingLevels: t.teachingLevels || [], certifications: t.certifications || [],
    });
    setError(null); setShowModal(true);
  };

  const set = (k: keyof Trainer, v: any) => setForm(prev => ({ ...prev, [k]: v }));

  const handleUpload = async (file: File, kind: 'avatar' | 'cover') => {
    setUploading(kind);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload/center-image', { method: 'POST', body: fd, credentials: 'include' });
      if (res.ok) { const data = await res.json(); set(kind === 'avatar' ? 'avatarUrl' : 'coverUrl', data.url); }
      else setError('فشل رفع الصورة');
    } catch {
      setError('فشل رفع الصورة');
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async () => {
    if (!form.nameAr || form.nameAr.trim().length < 2) { setError('اسم المدرب مطلوب'); return; }
    setSaving(true); setError(null);
    try {
      const url = editing ? `/api/admin/trainers/${editing.id}` : '/api/admin/trainers';
      const res = await fetch(url, {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || 'فشل الحفظ'); }
      await fetchTrainers();
      setShowModal(false);
    } catch (e: any) {
      setError(e.message || 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (t: Trainer) => {
    if (!confirm(`حذف المدرب "${t.nameAr}"؟ سيتم حذف عروضه ومواعيده.`)) return;
    try {
      const res = await fetch(`/api/admin/trainers/${t.id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) await fetchTrainers();
    } catch (e) { console.error('Delete failed', e); }
  };

  const publishFromApplication = async () => {
    if (!publishingApp) return;
    setSaving(true); setError(null);
    try {
      const res = await fetch(`/api/admin/trainers/from-application/${publishingApp}`, { method: 'POST', credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'فشل الإنشاء');
      setPublishingApp('');
      await fetchTrainers();
      openEdit(data);
    } catch (e: any) {
      alert(e.message || 'حدث خطأ');
    } finally {
      setSaving(false);
    }
  };

  const centerName = (id?: string | null) => centers.find(c => c.id === id)?.nameAr;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-sketch-ink dark:text-white flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-primary-500" /> المدربون
          </h1>
          <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">إدارة ملفات المدربين في السوق التعليمي — العروض، الأسعار، والمواعيد</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors">
          <Plus className="w-4 h-4" /> إضافة مدرب
        </button>
      </div>

      {/* Publish from application */}
      {applications.length > 0 && (
        <div className="flex flex-wrap items-end gap-3 bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-600 p-4">
          <div className="flex-1 min-w-[220px]">
            <label className={labelClass}><Sparkles className="w-3.5 h-3.5 inline text-amber-500" /> إنشاء ملف مدرب من طلب مقبول</label>
            <select className={inputClass} value={publishingApp} onChange={e => setPublishingApp(e.target.value)}>
              <option value="">— اختر طلباً مقبولاً —</option>
              {applications.map(a => <option key={a.id} value={a.id}>{a.fullName} ({a.status})</option>)}
            </select>
          </div>
          <button onClick={publishFromApplication} disabled={!publishingApp || saving} className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-60">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}إنشاء ملف
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي المدربين', value: stats.total, icon: GraduationCap, color: 'text-primary-500' },
          { label: 'منشورون', value: stats.published, icon: CheckCircle, color: 'text-emerald-500' },
          { label: 'مميزون', value: stats.featured, icon: Star, color: 'text-amber-500' },
          { label: 'مستقلون', value: stats.independent, icon: Building2, color: 'text-blue-500' },
        ].map((s, i) => (
          <div key={i} className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-600 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-sketch-pencil dark:text-gray-400">{s.label}</span>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <div className="text-2xl font-bold text-sketch-ink dark:text-white mt-1">{s.value}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>
      ) : trainers.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-dark-800 rounded-xl border border-dashed border-gray-300 dark:border-dark-600">
          <GraduationCap className="w-12 h-12 text-gray-300 dark:text-dark-500 mx-auto mb-3" />
          <p className="text-sketch-pencil dark:text-gray-400">لا يوجد مدربون بعد. أضف أول مدرب أو أنشئ ملفاً من طلب تقديم.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {trainers.map(t => (
            <div key={t.id} className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-600 overflow-hidden">
              <div className="h-24 bg-gradient-to-br from-primary-100 to-primary-50 dark:from-dark-700 dark:to-dark-700 relative">
                {t.coverUrl && <img src={t.coverUrl} alt="" className="w-full h-full object-cover" />}
                <div className="absolute top-2 left-2 flex gap-1">
                  {t.isFeatured && <span className="bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-0.5"><Star className="w-3 h-3" />مميز</span>}
                  {t.isPublished ? <span className="bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full">منشور</span> : <span className="bg-gray-500 text-white text-[10px] px-2 py-0.5 rounded-full">مسودة</span>}
                  {!t.isActive && <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full">معطل</span>}
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start gap-3 -mt-10 mb-2">
                  <div className="w-14 h-14 rounded-xl bg-white dark:bg-dark-700 border border-gray-200 dark:border-dark-600 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                    {t.avatarUrl ? <img src={t.avatarUrl} alt="" className="w-full h-full object-cover" /> : <GraduationCap className="w-6 h-6 text-primary-400" />}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sketch-ink dark:text-white truncate">{t.nameAr}</h3>
                  {t.isVerified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
                </div>
                {t.headline && <p className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-1 mt-0.5">{t.headline}</p>}
                <div className="flex items-center flex-wrap gap-3 text-xs text-sketch-pencil dark:text-gray-400 mt-2">
                  {(t.city || t.country) && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{[t.city, t.country].filter(Boolean).join('، ')}</span>}
                  {t.rating ? <span className="flex items-center gap-1"><Star className="w-3 h-3 text-amber-400" />{t.rating}</span> : null}
                  {t.centerId && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" />{centerName(t.centerId) || 'مركز'}</span>}
                </div>
                <div className="flex items-center gap-3 text-xs mt-2">
                  <span className="flex items-center gap-1 text-sketch-ink dark:text-gray-300"><BookOpen className="w-3 h-3 text-primary-400" />{t.offeringCount || 0} عرض</span>
                  {t.priceRange && <span className="flex items-center gap-1 text-sketch-ink dark:text-gray-300"><DollarSign className="w-3 h-3 text-primary-400" />{t.priceRange.min === t.priceRange.max ? `$${t.priceRange.min}` : `$${t.priceRange.min}–$${t.priceRange.max}`}</span>}
                  <span className="inline-flex items-center gap-1 text-[11px] bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full"><Percent className="w-3 h-3" />{t.commissionPercent || 0}%</span>
                </div>
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-dark-700">
                  <button onClick={() => openEdit(t)} className="flex-1 flex items-center justify-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 py-1.5 rounded-lg transition-colors"><Edit2 className="w-3.5 h-3.5" />تعديل</button>
                  <button onClick={() => setOfferingsTrainer(t)} className="flex items-center justify-center gap-1 text-sm text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 px-3 py-1.5 rounded-lg transition-colors"><DollarSign className="w-3.5 h-3.5" />العروض</button>
                  <button onClick={() => setAvailTrainer(t)} className="flex items-center justify-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 px-3 py-1.5 rounded-lg transition-colors"><Clock className="w-3.5 h-3.5" />المواعيد</button>
                  <button onClick={() => openCredentials(t)} className={`flex items-center justify-center gap-1 text-sm px-3 py-1.5 rounded-lg transition-colors ${t.hasLogin ? 'text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20' : 'text-sketch-pencil dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700'}`} title={t.hasLogin ? `حساب الدخول: ${t.loginEmail || ''}` : 'لا يوجد حساب دخول'}><KeyRound className="w-3.5 h-3.5" />الدخول</button>
                  <button onClick={() => handleDelete(t)} className="flex items-center justify-center gap-1 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Profile modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50" onClick={() => !saving && setShowModal(false)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-600 px-5 py-4 flex items-center justify-between z-10">
                <h2 className="font-bold text-lg text-sketch-ink dark:text-white">{editing ? 'تعديل المدرب' : 'مدرب جديد'}</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-5 space-y-4">
                {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-3 py-2 rounded-lg">{error}</div>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><label className={labelClass}>الاسم بالعربية *</label><input className={inputClass} value={form.nameAr || ''} onChange={e => set('nameAr', e.target.value)} /></div>
                  <div><label className={labelClass}>الاسم بالإنجليزية</label><input className={inputClass} value={form.nameEn || ''} onChange={e => set('nameEn', e.target.value)} dir="ltr" /></div>
                </div>

                <div><label className={labelClass}>العنوان المختصر (Headline)</label><input className={inputClass} value={form.headline || ''} onChange={e => set('headline', e.target.value)} placeholder="مثال: مدرب آيلتس معتمد بخبرة 8 سنوات" /></div>
                <div><label className={labelClass}>نبذة</label><textarea className={inputClass} rows={3} value={form.bio || ''} onChange={e => set('bio', e.target.value)} /></div>

                {/* Images */}
                <div className="grid grid-cols-2 gap-4">
                  {(['avatar', 'cover'] as const).map(kind => {
                    const url = kind === 'avatar' ? form.avatarUrl : form.coverUrl;
                    const ref = kind === 'avatar' ? avatarRef : coverRef;
                    return (
                      <div key={kind}>
                        <label className={labelClass}>{kind === 'avatar' ? 'الصورة الشخصية' : 'صورة الغلاف'}</label>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-16 rounded-lg border border-gray-200 dark:border-dark-600 bg-gray-50 dark:bg-dark-700 flex items-center justify-center overflow-hidden shrink-0">
                            {url ? <img src={url} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-gray-300" />}
                          </div>
                          <input ref={ref} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, kind); }} />
                          <button type="button" onClick={() => ref.current?.click()} disabled={uploading === kind} className="flex items-center gap-1 text-xs border border-gray-200 dark:border-dark-600 px-3 py-2 rounded-lg text-sketch-ink dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-700">
                            {uploading === kind ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />} رفع
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Location + meta */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div><label className={labelClass}>الدولة</label><input className={inputClass} value={form.country || ''} onChange={e => set('country', e.target.value)} /></div>
                  <div><label className={labelClass}>المدينة</label><input className={inputClass} value={form.city || ''} onChange={e => set('city', e.target.value)} /></div>
                  <div><label className={labelClass}>سنوات الخبرة</label><input className={inputClass} value={form.yearsExperience || ''} onChange={e => set('yearsExperience', e.target.value)} placeholder="مثال: 8" /></div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>طريقة التدريس</label>
                    <select className={inputClass} value={form.teachingMethod || 'online'} onChange={e => set('teachingMethod', e.target.value)}>
                      {Object.keys(METHOD_LABELS).map(m => <option key={m} value={m}>{METHOD_LABELS[m]}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>المركز التابع له</label>
                    <select className={inputClass} value={form.centerId || ''} onChange={e => set('centerId', e.target.value || null)}>
                      <option value="">مستقل (بدون مركز)</option>
                      {centers.map(c => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
                    </select>
                  </div>
                  <div><label className={labelClass}>الرابط (slug)</label><input className={inputClass} value={form.slug || ''} onChange={e => set('slug', e.target.value)} dir="ltr" placeholder="trainer-name" /></div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div><label className={labelClass}>التقييم (0 - 5)</label><input type="number" min={0} max={5} step={0.1} className={inputClass} value={form.rating ?? 0} onChange={e => set('rating', Number(e.target.value))} dir="ltr" /></div>
                  <div><label className={labelClass}>عدد التقييمات</label><input type="number" min={0} className={inputClass} value={form.ratingCount ?? 0} onChange={e => set('ratingCount', Number(e.target.value))} dir="ltr" /></div>
                  <div>
                    <label className={labelClass}>لون الهوية</label>
                    <div className="flex items-center gap-2">
                      <input type="color" className="h-10 w-12 rounded-lg border border-gray-200 dark:border-dark-600 bg-transparent cursor-pointer" value={form.brandColor || '#2563eb'} onChange={e => set('brandColor', e.target.value)} />
                      <input className={inputClass} value={form.brandColor || ''} onChange={e => set('brandColor', e.target.value)} dir="ltr" placeholder="#2563eb" />
                    </div>
                  </div>
                </div>

                {/* Tag fields */}
                <TagField label="التخصصات" values={form.specializations || []} onChange={v => set('specializations', v)} placeholder="مثال: آيلتس، محادثة" />
                <TagField label="اللغات" values={form.languages || []} onChange={v => set('languages', v)} placeholder="مثال: العربية، الإنجليزية" />
                <TagField label="المستويات" values={form.teachingLevels || []} onChange={v => set('teachingLevels', v)} placeholder="مثال: مبتدئ، متوسط" />
                <TagField label="الشهادات" values={form.certifications || []} onChange={v => set('certifications', v)} placeholder="مثال: CELTA، TESOL" />

                {/* Rama-style public landing-page content */}
                <div className="pt-3 mt-1 border-t border-gray-100 dark:border-dark-700 space-y-4">
                  <p className="text-sm font-bold text-sketch-ink dark:text-white flex items-center gap-2"><Sparkles className="w-4 h-4 text-amber-500" />محتوى صفحة المدرب العامة</p>
                  <AchievementsEditor values={form.achievements || []} onChange={v => set('achievements', v)} />
                  <TestimonialsEditor values={form.testimonials || []} onChange={v => set('testimonials', v)} />
                  <FaqsEditor values={form.faqs || []} onChange={v => set('faqs', v)} />
                  <ContactLinksEditor value={form.contactLinks || {}} onChange={v => set('contactLinks', v)} />
                </div>

                {/* Commission */}
                <div className="bg-gray-50 dark:bg-dark-700/50 rounded-xl p-4">
                  <label className={labelClass}>نسبة عمولة المنصة (%)</label>
                  <input type="number" min={0} max={100} className={inputClass} value={form.commissionPercent ?? 0} onChange={e => set('commissionPercent', Number(e.target.value))} />
                </div>

                {/* Toggles */}
                <div className="flex flex-wrap gap-4">
                  {([['isPublished', 'منشور'], ['isActive', 'نشط'], ['isFeatured', 'مميز'], ['isVerified', 'موثّق']] as const).map(([k, label]) => (
                    <label key={k} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={!!form[k]} onChange={e => set(k, e.target.checked)} className="w-4 h-4 rounded text-primary-500" />
                      <span className="text-sm text-sketch-ink dark:text-gray-300">{label}</span>
                    </label>
                  ))}
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-sketch-pencil dark:text-gray-400">الترتيب</span>
                    <input type="number" className="w-20 px-2 py-1 rounded border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-sm text-sketch-ink dark:text-white" value={form.sortOrder ?? 0} onChange={e => set('sortOrder', Number(e.target.value))} />
                  </div>
                </div>

                {editing && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100 dark:border-dark-700">
                    <button type="button" onClick={() => { setOfferingsTrainer(editing); }} className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 px-3 py-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20"><DollarSign className="w-4 h-4" />إدارة العروض</button>
                    <button type="button" onClick={() => { setAvailTrainer(editing); }} className="flex items-center gap-1.5 text-sm text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 px-3 py-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20"><ListChecks className="w-4 h-4" />إدارة المواعيد</button>
                  </div>
                )}
              </div>
              <div className="sticky bottom-0 bg-white dark:bg-dark-800 border-t border-gray-200 dark:border-dark-600 px-5 py-4 flex justify-end gap-2">
                <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-xl text-sm text-sketch-ink dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700">إلغاء</button>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2 rounded-xl text-sm font-medium disabled:opacity-60">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}حفظ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {offeringsTrainer && <OfferingsManager trainer={offeringsTrainer} onClose={() => { setOfferingsTrainer(null); fetchTrainers(); }} />}
      </AnimatePresence>
      <AnimatePresence>
        {availTrainer && <AvailabilityManager trainer={availTrainer} onClose={() => setAvailTrainer(null)} />}
      </AnimatePresence>

      <AnimatePresence>
        {credTrainer && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50" onClick={() => !credSaving && setCredTrainer(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-md" onClick={e => e.stopPropagation()}
            >
              <div className="border-b border-gray-200 dark:border-dark-600 px-5 py-4 flex items-center justify-between">
                <h2 className="font-bold text-lg text-sketch-ink dark:text-white flex items-center gap-2"><KeyRound className="w-5 h-5 text-amber-500" />حساب دخول المدرب</h2>
                <button onClick={() => setCredTrainer(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-sm text-sketch-pencil dark:text-gray-400">
                  {credTrainer.nameAr} — {credTrainer.hasLogin ? 'لديه حساب دخول حالياً' : 'لا يوجد حساب دخول'}
                </p>
                {credTrainer.hasLogin && credTrainer.lastLoginAt && (
                  <p className="text-[11px] text-sketch-pencil dark:text-gray-500">آخر دخول: {new Date(credTrainer.lastLoginAt).toLocaleString('ar')}</p>
                )}

                {credMsg && (
                  <div className={`flex items-center gap-2 p-3 rounded-lg border ${credMsg.type === 'ok' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'}`}>
                    {credMsg.type === 'ok' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    <span className="text-sm">{credMsg.text}</span>
                  </div>
                )}

                <div>
                  <label className={labelClass}>البريد الإلكتروني للدخول</label>
                  <input type="email" dir="ltr" className={inputClass} value={credEmail} onChange={e => setCredEmail(e.target.value)} placeholder="trainer@example.com" />
                </div>
                <div>
                  <label className={labelClass}>{credTrainer.hasLogin ? 'كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)' : 'كلمة المرور (6 أحرف على الأقل)'}</label>
                  <input type="password" dir="ltr" className={inputClass} value={credPassword} onChange={e => setCredPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
                  <p className="text-[11px] text-sketch-pencil dark:text-gray-500 mt-1">شارك هذه البيانات مع المدرب ليدخل عبر /trainer/login</p>
                </div>
              </div>
              <div className="border-t border-gray-200 dark:border-dark-600 px-5 py-4 flex justify-between gap-2">
                {credTrainer.hasLogin ? (
                  <button onClick={clearCredentials} disabled={credSaving} className="flex items-center gap-1 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-2 rounded-xl disabled:opacity-60"><Trash2 className="w-4 h-4" />إلغاء الحساب</button>
                ) : <span />}
                <div className="flex gap-2">
                  <button onClick={() => setCredTrainer(null)} className="px-4 py-2 rounded-xl text-sm text-sketch-ink dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700">إغلاق</button>
                  <button onClick={saveCredentials} disabled={credSaving} className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2 rounded-xl text-sm font-medium disabled:opacity-60">
                    {credSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}حفظ
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Trainers;
