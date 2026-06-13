import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  GraduationCap, Tag, CalendarClock, Inbox, LogOut, Save, Loader2,
  AlertCircle, CheckCircle, Mail, Phone, KeyRound, LayoutDashboard,
  Plus, Pencil, Trash2, X, Star, Wallet, TrendingUp, RefreshCw,
  UserCheck, UserX, Ban,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useTrainerAuth } from '../../context/TrainerAuthContext';

type Tab = 'overview' | 'profile' | 'offerings' | 'availability' | 'bookings' | 'account';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'الملخص', icon: LayoutDashboard },
  { id: 'profile', label: 'الملف الشخصي', icon: GraduationCap },
  { id: 'offerings', label: 'العروض والأسعار', icon: Tag },
  { id: 'availability', label: 'أوقات التوفر', icon: CalendarClock },
  { id: 'bookings', label: 'الحجوزات', icon: Inbox },
  { id: 'account', label: 'الحساب', icon: KeyRound },
];

const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

const CATEGORIES: { value: string; label: string }[] = [
  { value: 'conversation', label: 'محادثة' },
  { value: 'foundation', label: 'تأسيس' },
  { value: 'ielts', label: 'آيلتس IELTS' },
  { value: 'toefl', label: 'توفل TOEFL' },
  { value: 'exam', label: 'اختبارات' },
  { value: 'business', label: 'إنجليزية الأعمال' },
  { value: 'kids', label: 'الأطفال' },
  { value: 'embassy', label: 'مقابلة السفارة' },
  { value: 'academic', label: 'أكاديمي' },
  { value: 'general', label: 'عام' },
  { value: 'assessment', label: 'تقييم المستوى' },
];
const FORMATS: { value: string; label: string }[] = [
  { value: 'individual', label: 'فردي' },
  { value: 'duo', label: 'ثنائي' },
  { value: 'group', label: 'جماعي' },
];
const DELIVERY: { value: string; label: string }[] = [
  { value: 'online', label: 'عن بُعد' },
  { value: 'offline', label: 'حضوري' },
];
const labelOf = (list: { value: string; label: string }[], v: string) =>
  list.find((x) => x.value === v)?.label || v;

const BOOKING_STATUS_LABELS: Record<string, string> = {
  pending: 'بانتظار الدفع',
  capturing: 'قيد المعالجة',
  awaiting_review: 'بانتظار المراجعة',
  paid: 'مدفوع',
  confirmed: 'مؤكد',
  completed: 'مكتمل',
  no_show: 'لم يحضر',
  cancelled: 'ملغي',
  expired: 'منتهي',
};
const BOOKING_STATUS_STYLES: Record<string, string> = {
  pending: 'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400',
  capturing: 'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400',
  awaiting_review: 'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400',
  paid: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  confirmed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  completed: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300',
  no_show: 'bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400',
  cancelled: 'bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400',
  expired: 'bg-gray-100 text-gray-600 dark:bg-dark-700 dark:text-gray-400',
};
const StatusPill = ({ status }: { status: string }) => (
  <span className={`text-xs px-2 py-0.5 rounded font-bold whitespace-nowrap ${BOOKING_STATUS_STYLES[status] || BOOKING_STATUS_STYLES.expired}`}>
    {BOOKING_STATUS_LABELS[status] || status}
  </span>
);

async function apiGet(url: string) {
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'فشل الطلب');
  return res.json();
}

async function apiSend(url: string, method: 'POST' | 'PUT' | 'DELETE', body?: any) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    credentials: 'include',
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'فشل الطلب');
  return data;
}

export default function TrainerDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { trainer, loading, isAuthenticated, logout, refresh } = useTrainerAuth();
  const [tab, setTab] = useState<Tab>('overview');

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/trainer/login', { replace: true });
    }
  }, [loading, isAuthenticated, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/trainer/login', { replace: true });
  };

  if (loading || !trainer) {
    return (
      <div className={theme === 'dark' ? 'dark' : ''}>
        <div className="min-h-screen bg-sketch-paper dark:bg-dark-900 flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className="min-h-screen bg-sketch-paper dark:bg-dark-900" dir="rtl">
        <header className="border-b-2 border-sketch-ink/10 dark:border-white/10 bg-white dark:bg-dark-800">
          <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {trainer.avatarUrl ? (
                <img src={trainer.avatarUrl} alt="" className="w-11 h-11 rounded-lg object-cover sketch-border" />
              ) : (
                <div className="w-11 h-11 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-primary-500" />
                </div>
              )}
              <div>
                <h1 className="font-bold text-sketch-ink dark:text-white font-cairo leading-tight">{trainer.nameAr}</h1>
                <p className="text-xs text-sketch-pencil dark:text-gray-400">لوحة إدارة المدرب</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm sketch-border bg-white dark:bg-dark-700 text-accent-600 dark:text-accent-400 hover:bg-accent-50 dark:hover:bg-accent-900/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              خروج
            </button>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex flex-wrap gap-2 mb-6">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-bold transition-colors sketch-border ${
                    active
                      ? 'bg-primary-500 text-white'
                      : 'bg-white dark:bg-dark-800 text-sketch-ink dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            {tab === 'overview' && <OverviewTab onGoto={setTab} />}
            {tab === 'profile' && <ProfileTab onSaved={refresh} />}
            {tab === 'offerings' && <OfferingsTab />}
            {tab === 'availability' && <AvailabilityTab />}
            {tab === 'bookings' && <BookingsTab />}
            {tab === 'account' && <AccountTab loginEmail={trainer.loginEmail} lastLoginAt={trainer.lastLoginAt} />}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

const card = 'sketch-border bg-white dark:bg-dark-800 p-5 shadow-sketch';
const labelCls = 'block text-sm font-bold text-sketch-ink dark:text-white mb-1.5';

function toList(v: any): string {
  return Array.isArray(v) ? v.join('، ') : '';
}
function fromList(s: string): string[] {
  return s.split(/[،,]/).map((x) => x.trim()).filter(Boolean);
}

function OverviewTab({ onGoto }: { onGoto: (t: Tab) => void }) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/api/trainer/me/overview').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <EmptyState icon={AlertCircle} text={error} />;
  if (!data) return <Spinner />;

  const t = data.totals || {};
  const e = data.earnings || {};
  const byStatus: Record<string, number> = data.bookingsByStatus || {};
  const kpis = [
    { icon: Inbox, label: 'إجمالي الحجوزات', value: t.bookings ?? 0, color: 'text-primary-600' },
    { icon: CalendarClock, label: 'حجوزات قادمة', value: t.upcoming ?? 0, color: 'text-gold-600' },
    { icon: Tag, label: 'عروض نشطة', value: `${t.activeOfferings ?? 0}/${t.offerings ?? 0}`, color: 'text-secondary-600' },
    { icon: Wallet, label: 'إجمالي الأرباح', value: `$${e.grossUsd ?? 0}`, color: 'text-green-600' },
    { icon: TrendingUp, label: 'صافي الأرباح (بعد العمولة)', value: `$${e.netUsd ?? 0}`, color: 'text-green-600' },
    { icon: Star, label: 'التقييم', value: `${(data.rating ?? 0)} (${data.ratingCount ?? 0})`, color: 'text-gold-600' },
  ];

  const statusEntries = Object.entries(byStatus).filter(([, n]) => (n as number) > 0);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className={card}>
              <Icon className={`w-5 h-5 mb-2 ${k.color}`} />
              <div className={`text-2xl font-bold ${k.color}`}>{k.value}</div>
              <div className="text-sm text-sketch-pencil dark:text-gray-400 mt-0.5">{k.label}</div>
            </div>
          );
        })}
      </div>

      <div className={card}>
        <h3 className="font-bold text-sketch-ink dark:text-white mb-3">الحجوزات حسب الحالة</h3>
        {statusEntries.length === 0 ? (
          <p className="text-sm text-sketch-pencil dark:text-gray-400">لا توجد حجوزات بعد.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {statusEntries.map(([s, n]) => (
              <span key={s} className={`text-sm px-3 py-1 rounded font-bold ${BOOKING_STATUS_STYLES[s] || BOOKING_STATUS_STYLES.expired}`}>
                {BOOKING_STATUS_LABELS[s] || s}: {n as number}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => onGoto('offerings')} className="sketch-button-primary px-5 py-2.5 flex items-center gap-2">
          <Tag className="w-4 h-4" /> إدارة العروض
        </button>
        <button onClick={() => onGoto('availability')} className="px-5 py-2.5 flex items-center gap-2 sketch-border bg-white dark:bg-dark-800 text-sketch-ink dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-700">
          <CalendarClock className="w-4 h-4" /> ضبط أوقات التوفر
        </button>
        <button onClick={() => onGoto('bookings')} className="px-5 py-2.5 flex items-center gap-2 sketch-border bg-white dark:bg-dark-800 text-sketch-ink dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-700">
          <Inbox className="w-4 h-4" /> الحجوزات
        </button>
      </div>
    </div>
  );
}

function ProfileTab({ onSaved }: { onSaved: () => void }) {
  const [form, setForm] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    apiGet('/api/trainer/me/profile')
      .then(setForm)
      .catch((e) => setMsg({ type: 'err', text: e.message }))
      .finally(() => setLoading(false));
  }, []);

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const data = await apiSend('/api/trainer/me/profile', 'PUT', form);
      setForm(data);
      setMsg({ type: 'ok', text: 'تم حفظ الملف الشخصي بنجاح' });
      onSaved();
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;
  if (!form) return <EmptyState icon={AlertCircle} text="تعذر تحميل الملف الشخصي" />;

  return (
    <div className={card}>
      {msg && <Banner msg={msg} />}
      <div className="grid md:grid-cols-2 gap-4">
        <Field label="الاسم (عربي)"><input className="sketch-input w-full" value={form.nameAr || ''} onChange={(e) => set('nameAr', e.target.value)} /></Field>
        <Field label="الاسم (إنجليزي)"><input className="sketch-input w-full" dir="ltr" value={form.nameEn || ''} onChange={(e) => set('nameEn', e.target.value)} /></Field>
        <Field label="العنوان المهني (Headline)"><input className="sketch-input w-full" value={form.headline || ''} onChange={(e) => set('headline', e.target.value)} /></Field>
        <Field label="رابط الصورة (Avatar URL)"><input className="sketch-input w-full" dir="ltr" value={form.avatarUrl || ''} onChange={(e) => set('avatarUrl', e.target.value)} /></Field>
        <div className="md:col-span-2">
          <Field label="نبذة تعريفية"><textarea className="sketch-input w-full" rows={3} value={form.bio || ''} onChange={(e) => set('bio', e.target.value)} /></Field>
        </div>
        <Field label="طريقة التدريس">
          <select className="sketch-input w-full" value={form.teachingMethod || 'online'} onChange={(e) => set('teachingMethod', e.target.value)}>
            <option value="online">عن بُعد</option>
            <option value="offline">حضوري</option>
            <option value="both">عن بُعد + حضوري</option>
          </select>
        </Field>
        <Field label="سنوات الخبرة"><input className="sketch-input w-full" value={form.yearsExperience || ''} onChange={(e) => set('yearsExperience', e.target.value)} /></Field>
        <Field label="الدولة"><input className="sketch-input w-full" value={form.country || ''} onChange={(e) => set('country', e.target.value)} /></Field>
        <Field label="المدينة"><input className="sketch-input w-full" value={form.city || ''} onChange={(e) => set('city', e.target.value)} /></Field>
        <Field label="التخصصات (افصل بفاصلة)"><input className="sketch-input w-full" value={toList(form.specializations)} onChange={(e) => set('specializations', fromList(e.target.value))} /></Field>
        <Field label="اللغات (افصل بفاصلة)"><input className="sketch-input w-full" value={toList(form.languages)} onChange={(e) => set('languages', fromList(e.target.value))} /></Field>
        <Field label="المستويات (افصل بفاصلة)"><input className="sketch-input w-full" value={toList(form.teachingLevels)} onChange={(e) => set('teachingLevels', fromList(e.target.value))} /></Field>
        <Field label="الشهادات (افصل بفاصلة)"><input className="sketch-input w-full" value={toList(form.certifications)} onChange={(e) => set('certifications', fromList(e.target.value))} /></Field>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <button onClick={save} disabled={saving} className="sketch-button-primary px-6 py-2.5 flex items-center gap-2 disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          حفظ التغييرات
        </button>
      </div>
    </div>
  );
}

const emptyOffering = () => ({
  category: 'conversation',
  titleAr: '',
  titleEn: '',
  description: '',
  format: 'individual',
  deliveryMode: 'online',
  sessionDurationMinutes: 60,
  price: 0,
  isActive: true,
});

function OfferingsTab() {
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<any | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(() => {
    setError('');
    apiGet('/api/trainer/me/offerings').then(setItems).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const remove = async (o: any) => {
    if (!confirm('هل تريد حذف هذا العرض؟')) return;
    setMsg(null);
    try {
      const res = await apiSend(`/api/trainer/me/offerings/${o.id}`, 'DELETE');
      setMsg({ type: 'ok', text: res.softDisabled ? res.message : 'تم حذف العرض' });
      load();
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    }
  };

  if (error) return <EmptyState icon={AlertCircle} text={error} />;
  if (!items) return <Spinner />;

  return (
    <div className="space-y-4">
      {msg && <Banner msg={msg} />}
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-sketch-ink dark:text-white">العروض والأسعار</h2>
        <button onClick={() => setEditing(emptyOffering())} className="sketch-button-primary px-4 py-2 flex items-center gap-2">
          <Plus className="w-4 h-4" /> إضافة عرض
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={Tag} text="لا توجد عروض بعد — أضف أول عرض" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((o) => (
            <div key={o.id} className={card}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-sketch-ink dark:text-white">{o.titleAr || o.titleEn || labelOf(CATEGORIES, o.category)}</h3>
                <Status active={o.isActive} />
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-sketch-pencil dark:text-gray-400">
                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{labelOf(CATEGORIES, o.category)}</span>
                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{labelOf(FORMATS, o.format)}</span>
                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{labelOf(DELIVERY, o.deliveryMode)}</span>
                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{o.sessionDurationMinutes} دقيقة</span>
              </div>
              <div className="mt-3 text-sm text-primary-600 dark:text-primary-400 font-bold">
                {typeof o.price === 'number' ? `$${o.price}` : 'السعر غير محدد'}
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => setEditing(o)} className="flex-1 sketch-border py-1.5 text-sm flex items-center justify-center gap-1 text-sketch-ink dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-700">
                  <Pencil className="w-3.5 h-3.5" /> تعديل
                </button>
                <button onClick={() => remove(o)} className="sketch-border px-3 py-1.5 text-sm flex items-center justify-center gap-1 text-accent-600 dark:text-accent-400 hover:bg-accent-50 dark:hover:bg-accent-900/20">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <OfferingForm
          offering={editing}
          onClose={() => setEditing(null)}
          onSaved={(t) => { setEditing(null); setMsg({ type: 'ok', text: t }); load(); }}
        />
      )}
    </div>
  );
}

function OfferingForm({ offering, onClose, onSaved }: { offering: any; onClose: () => void; onSaved: (msg: string) => void }) {
  const [form, setForm] = useState<any>({ ...emptyOffering(), ...offering });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const isNew = !offering.id;
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    setErr('');
    try {
      const payload = {
        category: form.category,
        titleAr: form.titleAr,
        titleEn: form.titleEn,
        description: form.description,
        format: form.format,
        deliveryMode: form.deliveryMode,
        sessionDurationMinutes: Number(form.sessionDurationMinutes),
        price: Number(form.price),
        isActive: !!form.isActive,
      };
      if (isNew) await apiSend('/api/trainer/me/offerings', 'POST', payload);
      else await apiSend(`/api/trainer/me/offerings/${offering.id}`, 'PUT', payload);
      onSaved(isNew ? 'تمت إضافة العرض' : 'تم تحديث العرض');
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className="w-full max-w-lg bg-white dark:bg-dark-800 sketch-border shadow-sketch my-8" onClick={(e) => e.stopPropagation()} dir="rtl">
        <div className="p-4 border-b-2 border-dashed border-sketch-ink/10 dark:border-dark-600 flex items-center justify-between">
          <h3 className="font-bold text-sketch-ink dark:text-white">{isNew ? 'إضافة عرض جديد' : 'تعديل العرض'}</h3>
          <button onClick={onClose} className="w-8 h-8 sketch-border flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 space-y-3">
          {err && <Banner msg={{ type: 'err', text: err }} />}
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="التصنيف">
              <select className="sketch-input w-full" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </Field>
            <Field label="الصيغة">
              <select className="sketch-input w-full" value={form.format} onChange={(e) => set('format', e.target.value)}>
                {FORMATS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </Field>
            <Field label="نمط التقديم">
              <select className="sketch-input w-full" value={form.deliveryMode} onChange={(e) => set('deliveryMode', e.target.value)}>
                {DELIVERY.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </Field>
            <Field label="مدة الجلسة (دقيقة)">
              <input type="number" min={15} max={480} className="sketch-input w-full" dir="ltr" value={form.sessionDurationMinutes} onChange={(e) => set('sessionDurationMinutes', e.target.value)} />
            </Field>
            <Field label="العنوان (عربي)"><input className="sketch-input w-full" value={form.titleAr || ''} onChange={(e) => set('titleAr', e.target.value)} /></Field>
            <Field label="العنوان (إنجليزي)"><input className="sketch-input w-full" dir="ltr" value={form.titleEn || ''} onChange={(e) => set('titleEn', e.target.value)} /></Field>
            <Field label="السعر (دولار)"><input type="number" min={0} className="sketch-input w-full" dir="ltr" value={form.price} onChange={(e) => set('price', e.target.value)} /></Field>
            <Field label="الحالة">
              <label className="flex items-center gap-2 mt-2 text-sm text-sketch-ink dark:text-gray-300 cursor-pointer">
                <input type="checkbox" checked={!!form.isActive} onChange={(e) => set('isActive', e.target.checked)} />
                مفعّل ومعروض للطلاب
              </label>
            </Field>
          </div>
          <Field label="الوصف"><textarea className="sketch-input w-full" rows={2} value={form.description || ''} onChange={(e) => set('description', e.target.value)} /></Field>
        </div>
        <div className="p-4 border-t-2 border-dashed border-sketch-ink/10 dark:border-dark-600 flex gap-2">
          <button onClick={save} disabled={saving} className="sketch-button-primary px-5 py-2 flex items-center gap-2 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            حفظ
          </button>
          <button onClick={onClose} className="sketch-border px-5 py-2 text-sketch-ink dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700">إلغاء</button>
        </div>
      </div>
    </div>
  );
}

function AvailabilityTab() {
  const [rows, setRows] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(() => {
    setError('');
    apiGet('/api/trainer/me/availability')
      .then((data) =>
        setRows(
          (Array.isArray(data) ? data : []).map((a: any) => ({
            dayOfWeek: a.dayOfWeek,
            startTime: (a.startTime || '09:00').slice(0, 5),
            endTime: (a.endTime || '12:00').slice(0, 5),
            slotDurationMinutes: a.slotDurationMinutes || 60,
            isActive: a.isActive !== false,
          })),
        ),
      )
      .catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const setRow = (i: number, k: string, v: any) =>
    setRows((rs) => (rs || []).map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));
  const addRow = () =>
    setRows((rs) => [...(rs || []), { dayOfWeek: 1, startTime: '09:00', endTime: '12:00', slotDurationMinutes: 60, isActive: true }]);
  const removeRow = (i: number) => setRows((rs) => (rs || []).filter((_, idx) => idx !== i));

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await apiSend('/api/trainer/me/availability', 'PUT', { template: rows });
      setMsg({ type: 'ok', text: `تم الحفظ — تم توليد ${res.slotsGenerated ?? 0} موعداً للأسابيع القادمة` });
      load();
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setSaving(false);
    }
  };

  const regenerate = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await apiSend('/api/trainer/me/slots/regenerate', 'POST');
      setMsg({ type: 'ok', text: `تم توليد ${res.slotsGenerated ?? 0} موعداً` });
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setSaving(false);
    }
  };

  if (error) return <EmptyState icon={AlertCircle} text={error} />;
  if (!rows) return <Spinner />;

  return (
    <div className="space-y-4">
      {msg && <Banner msg={msg} />}
      <div className={card}>
        <div className="flex items-center justify-between mb-1">
          <h2 className="font-bold text-sketch-ink dark:text-white">جدول التوفر الأسبوعي</h2>
          <button onClick={addRow} className="sketch-button-primary px-4 py-2 flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> إضافة فترة
          </button>
        </div>
        <p className="text-xs text-sketch-pencil dark:text-gray-400 mb-4">
          حدّد أيام وأوقات توفرك. عند الحفظ يتم توليد المواعيد القابلة للحجز تلقائياً (تُحفظ المواعيد المحجوزة كما هي).
        </p>

        {rows.length === 0 ? (
          <p className="text-sm text-sketch-pencil dark:text-gray-400 py-6 text-center">لم تُضِف أي فترات بعد. اضغط «إضافة فترة».</p>
        ) : (
          <div className="space-y-3">
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-2 md:grid-cols-12 gap-2 items-end p-3 sketch-border bg-gray-50 dark:bg-dark-700/40">
                <div className="md:col-span-3">
                  <label className={labelCls}>اليوم</label>
                  <select className="sketch-input w-full" value={r.dayOfWeek} onChange={(e) => setRow(i, 'dayOfWeek', Number(e.target.value))}>
                    {DAYS.map((d, idx) => <option key={idx} value={idx}>{d}</option>)}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>من</label>
                  <input type="time" className="sketch-input w-full" dir="ltr" value={r.startTime} onChange={(e) => setRow(i, 'startTime', e.target.value)} />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>إلى</label>
                  <input type="time" className="sketch-input w-full" dir="ltr" value={r.endTime} onChange={(e) => setRow(i, 'endTime', e.target.value)} />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>مدة الموعد</label>
                  <input type="number" min={15} max={480} className="sketch-input w-full" dir="ltr" value={r.slotDurationMinutes} onChange={(e) => setRow(i, 'slotDurationMinutes', Number(e.target.value))} />
                </div>
                <div className="md:col-span-2 flex items-center gap-1">
                  <label className="flex items-center gap-1.5 text-sm text-sketch-ink dark:text-gray-300 cursor-pointer">
                    <input type="checkbox" checked={r.isActive} onChange={(e) => setRow(i, 'isActive', e.target.checked)} />
                    مفعّل
                  </label>
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button onClick={() => removeRow(i)} className="sketch-border p-2 text-accent-600 dark:text-accent-400 hover:bg-accent-50 dark:hover:bg-accent-900/20" title="حذف">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={save} disabled={saving} className="sketch-button-primary px-6 py-2.5 flex items-center gap-2 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            حفظ وتوليد المواعيد
          </button>
          <button onClick={regenerate} disabled={saving} className="sketch-border px-5 py-2.5 flex items-center gap-2 text-sketch-ink dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-700 disabled:opacity-50">
            <RefreshCw className="w-4 h-4" /> إعادة توليد المواعيد فقط
          </button>
        </div>
      </div>
    </div>
  );
}

function BookingsTab() {
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(() => {
    setError('');
    apiGet('/api/trainer/me/bookings').then(setItems).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const act = async (b: any, status: 'completed' | 'no_show' | 'cancelled') => {
    if (status === 'cancelled' && !confirm('هل تريد إلغاء هذا الحجز؟ سيُحرَّر الموعد للحجز من جديد.')) return;
    setBusyId(b.id);
    setMsg(null);
    try {
      await apiSend(`/api/trainer/me/bookings/${b.id}/status`, 'POST', { status });
      setMsg({ type: 'ok', text: 'تم تحديث حالة الحجز' });
      load();
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <EmptyState icon={AlertCircle} text={error} />;
  if (!items) return <Spinner />;
  if (items.length === 0) return <EmptyState icon={Inbox} text="لا توجد حجوزات بعد" />;

  return (
    <div className="space-y-3">
      {msg && <Banner msg={msg} />}
      {items.map((b) => (
        <div key={b.id} className={card}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-sketch-ink dark:text-white">{b.studentName}</h3>
              <div className="mt-1 flex flex-wrap gap-3 text-sm text-sketch-pencil dark:text-gray-400">
                {b.studentEmail && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{b.studentEmail}</span>}
                {b.studentPhone && <span className="flex items-center gap-1" dir="ltr"><Phone className="w-3.5 h-3.5" />{b.studentPhone}</span>}
              </div>
            </div>
            <div className="text-left">
              <StatusPill status={b.status} />
              {typeof b.amountUsd === 'number' && <p className="text-sm font-bold text-sketch-ink dark:text-white mt-1">${b.amountUsd}</p>}
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-sketch-pencil dark:text-gray-400">
            <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700" dir="ltr">{b.slotDate} {b.slotStartTime}-{b.slotEndTime}</span>
            {b.category && <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{labelOf(CATEGORIES, b.category)}</span>}
            {b.paymentMethod && <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{b.paymentMethod}</span>}
          </div>

          {b.status === 'confirmed' && (
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => act(b, 'completed')} disabled={busyId === b.id} className="sketch-border px-3 py-1.5 text-sm flex items-center gap-1 text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 disabled:opacity-50">
                {busyId === b.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserCheck className="w-3.5 h-3.5" />} تم الحضور
              </button>
              <button onClick={() => act(b, 'no_show')} disabled={busyId === b.id} className="sketch-border px-3 py-1.5 text-sm flex items-center gap-1 text-gold-700 dark:text-gold-400 hover:bg-gold-50 dark:hover:bg-gold-900/20 disabled:opacity-50">
                <UserX className="w-3.5 h-3.5" /> لم يحضر
              </button>
              <button onClick={() => act(b, 'cancelled')} disabled={busyId === b.id} className="sketch-border px-3 py-1.5 text-sm flex items-center gap-1 text-accent-600 dark:text-accent-400 hover:bg-accent-50 dark:hover:bg-accent-900/20 disabled:opacity-50">
                <Ban className="w-3.5 h-3.5" /> إلغاء
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function AccountTab({ loginEmail, lastLoginAt }: { loginEmail?: string | null; lastLoginAt?: any }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const submit = async () => {
    setMsg(null);
    if (next.length < 6) { setMsg({ type: 'err', text: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل' }); return; }
    if (next !== confirm) { setMsg({ type: 'err', text: 'تأكيد كلمة المرور غير مطابق' }); return; }
    setSaving(true);
    try {
      await apiSend('/api/trainer/me/password', 'PUT', { currentPassword: current, newPassword: next });
      setMsg({ type: 'ok', text: 'تم تغيير كلمة المرور بنجاح' });
      setCurrent(''); setNext(''); setConfirm('');
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className={card}>
        <h3 className="font-bold text-sketch-ink dark:text-white mb-3">معلومات الحساب</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-sketch-pencil dark:text-gray-400">البريد الإلكتروني للدخول</span>
            <span className="font-bold text-sketch-ink dark:text-white" dir="ltr">{loginEmail || '—'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sketch-pencil dark:text-gray-400">آخر دخول</span>
            <span className="text-sketch-ink dark:text-white">{lastLoginAt ? new Date(lastLoginAt).toLocaleString('ar') : '—'}</span>
          </div>
        </div>
        <p className="text-xs text-sketch-pencil dark:text-gray-500 mt-3">
          لتغيير بريد الدخول تواصل مع إدارة المنصة.
        </p>
      </div>

      <div className={card}>
        <h3 className="font-bold text-sketch-ink dark:text-white mb-3">تغيير كلمة المرور</h3>
        {msg && <Banner msg={msg} />}
        <div className="space-y-3">
          <Field label="كلمة المرور الحالية"><input type="password" className="sketch-input w-full" dir="ltr" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" /></Field>
          <Field label="كلمة المرور الجديدة"><input type="password" className="sketch-input w-full" dir="ltr" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></Field>
          <Field label="تأكيد كلمة المرور"><input type="password" className="sketch-input w-full" dir="ltr" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" /></Field>
        </div>
        <button onClick={submit} disabled={saving || !current || !next} className="sketch-button-primary mt-4 px-6 py-2.5 flex items-center gap-2 disabled:opacity-50">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
          تحديث كلمة المرور
        </button>
      </div>
    </div>
  );
}

function Field({ label: l, children }: { label: string; children: React.ReactNode }) {
  return <div><label className={labelCls}>{l}</label>{children}</div>;
}

function Status({ active }: { active?: boolean }) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded ${active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-dark-700 text-sketch-pencil'}`}>
      {active ? 'مفعّل' : 'متوقف'}
    </span>
  );
}

function Banner({ msg }: { msg: { type: 'ok' | 'err'; text: string } }) {
  const ok = msg.type === 'ok';
  return (
    <div className={`flex items-center gap-2 p-3 mb-4 rounded-lg border-2 ${ok ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400' : 'bg-accent-50 dark:bg-accent-900/20 border-accent-200 dark:border-accent-800 text-accent-700 dark:text-accent-400'}`}>
      {ok ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
      <span className="text-sm">{msg.text}</span>
    </div>
  );
}

function Spinner() {
  return <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 text-primary-500 animate-spin" /></div>;
}

function EmptyState({ icon: Icon, text }: { icon: React.ElementType; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-sketch-pencil dark:text-gray-400">
      <Icon className="w-10 h-10 mb-3 opacity-50" />
      <p>{text}</p>
    </div>
  );
}
