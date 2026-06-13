import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2, BookOpen, Users, Inbox, LogOut, Save, Loader2,
  AlertCircle, CheckCircle, Mail, Phone, MapPin, LayoutDashboard,
  KeyRound, Wallet, MessageCircle, Plus, Pencil, Trash2, X, Clock,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCenterAuth } from '../../context/CenterAuthContext';

type Tab = 'overview' | 'profile' | 'courses' | 'trainers' | 'leads' | 'account';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'الملخص', icon: LayoutDashboard },
  { id: 'profile', label: 'الملف الشخصي', icon: Building2 },
  { id: 'courses', label: 'الدورات', icon: BookOpen },
  { id: 'trainers', label: 'المدربون', icon: Users },
  { id: 'leads', label: 'العملاء المحتملون', icon: Inbox },
  { id: 'account', label: 'الحساب', icon: KeyRound },
];

const LEAD_STATUSES: { value: string; label: string; style: string }[] = [
  { value: 'new', label: 'جديد', style: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300' },
  { value: 'contacted', label: 'تم التواصل', style: 'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400' },
  { value: 'qualified', label: 'مؤهَّل', style: 'bg-secondary-100 text-secondary-700 dark:bg-secondary-900/30 dark:text-secondary-300' },
  { value: 'converted', label: 'تم التحويل', style: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  { value: 'lost', label: 'مفقود', style: 'bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400' },
];
const leadLabel = (v?: string | null) => LEAD_STATUSES.find((s) => s.value === v)?.label || 'جديد';
const leadStyle = (v?: string | null) => LEAD_STATUSES.find((s) => s.value === v)?.style || LEAD_STATUSES[0].style;

const COURSE_TYPES: { value: string; label: string }[] = [
  { value: 'general', label: 'عام' },
  { value: 'conversation', label: 'محادثة' },
  { value: 'foundation', label: 'تأسيس' },
  { value: 'ielts', label: 'IELTS' },
  { value: 'kids', label: 'أطفال' },
  { value: 'embassy', label: 'سفارة' },
  { value: 'exam', label: 'اختبارات' },
  { value: 'business', label: 'أعمال' },
  { value: 'assessment', label: 'تحديد مستوى' },
];
const COURSE_LEVELS: { value: string; label: string }[] = [
  { value: 'all', label: 'جميع المستويات' },
  { value: 'beginner', label: 'مبتدئ' },
  { value: 'elementary', label: 'أساسي' },
  { value: 'intermediate', label: 'متوسط' },
  { value: 'advanced', label: 'متقدم' },
];
const courseTypeLabel = (v?: string) => COURSE_TYPES.find((t) => t.value === v)?.label || v || 'عام';

const APPROVAL: Record<string, { label: string; style: string }> = {
  pending: { label: 'قيد المراجعة', style: 'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400' },
  approved: { label: 'معتمدة', style: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  rejected: { label: 'مرفوضة', style: 'bg-accent-100 text-accent-700 dark:bg-accent-900/30 dark:text-accent-400' },
};
function ApprovalBadge({ status }: { status?: string }) {
  const s = APPROVAL[status || 'pending'] || APPROVAL.pending;
  return <span className={`text-xs px-2 py-0.5 rounded font-bold ${s.style}`}>{s.label}</span>;
}

async function apiGet(url: string) {
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'فشل الطلب');
  return res.json();
}

async function apiSend(url: string, method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', body?: any) {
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

export default function CenterDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { center, loading, isAuthenticated, logout, refresh } = useCenterAuth();
  const [tab, setTab] = useState<Tab>('overview');

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate('/center/login', { replace: true });
    }
  }, [loading, isAuthenticated, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/center/login', { replace: true });
  };

  if (loading || !center) {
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
              {center.logoUrl ? (
                <img src={center.logoUrl} alt="" className="w-11 h-11 rounded-lg object-cover sketch-border" />
              ) : (
                <div className="w-11 h-11 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-primary-500" />
                </div>
              )}
              <div>
                <h1 className="font-bold text-sketch-ink dark:text-white font-cairo leading-tight">{center.nameAr}</h1>
                <p className="text-xs text-sketch-pencil dark:text-gray-400">لوحة إدارة المركز</p>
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
            {tab === 'courses' && <CoursesTab />}
            {tab === 'trainers' && <TrainersTab />}
            {tab === 'leads' && <LeadsTab />}
            {tab === 'account' && <AccountTab loginEmail={center.loginEmail} lastLoginAt={center.lastLoginAt} />}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

const card = 'sketch-border bg-white dark:bg-dark-800 p-5 shadow-sketch';
const label = 'block text-sm font-bold text-sketch-ink dark:text-white mb-1.5';

function OverviewTab({ onGoto }: { onGoto: (t: Tab) => void }) {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiGet('/api/center/me/overview').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <EmptyState icon={AlertCircle} text={error} />;
  if (!data) return <Spinner />;

  const t = data.totals || {};
  const byStatus: Record<string, number> = data.leadsByStatus || {};
  const kpis = [
    { icon: BookOpen, label: 'الدورات النشطة', value: `${t.activeCourses ?? 0}/${t.courses ?? 0}`, color: 'text-primary-600' },
    { icon: Clock, label: 'دورات قيد المراجعة', value: t.pendingCourses ?? 0, color: 'text-gold-600' },
    { icon: Users, label: 'المدربون المعتمدون', value: `${t.approvedTrainers ?? 0}/${t.trainers ?? 0}`, color: 'text-secondary-600' },
    { icon: Inbox, label: 'العملاء المحتملون', value: t.leads ?? 0, color: 'text-gold-600' },
    { icon: CheckCircle, label: 'عملاء مدفوعون', value: t.paidLeads ?? 0, color: 'text-green-600' },
    { icon: Wallet, label: 'الإيرادات (مدفوعة)', value: `$${data.revenueUsd ?? 0}`, color: 'text-green-600' },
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
        <h3 className="font-bold text-sketch-ink dark:text-white mb-3">العملاء حسب الحالة</h3>
        {statusEntries.length === 0 ? (
          <p className="text-sm text-sketch-pencil dark:text-gray-400">لا يوجد عملاء محتملون بعد.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {statusEntries.map(([s, n]) => (
              <span key={s} className={`text-sm px-3 py-1 rounded font-bold ${leadStyle(s)}`}>
                {leadLabel(s)}: {n as number}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => onGoto('leads')} className="sketch-button-primary px-5 py-2.5 flex items-center gap-2">
          <Inbox className="w-4 h-4" /> متابعة العملاء
        </button>
        <button onClick={() => onGoto('courses')} className="px-5 py-2.5 flex items-center gap-2 sketch-border bg-white dark:bg-dark-800 text-sketch-ink dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-700">
          <BookOpen className="w-4 h-4" /> الدورات
        </button>
        <button onClick={() => onGoto('trainers')} className="px-5 py-2.5 flex items-center gap-2 sketch-border bg-white dark:bg-dark-800 text-sketch-ink dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-700">
          <Users className="w-4 h-4" /> المدربون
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
    apiGet('/api/center/me/profile')
      .then(setForm)
      .catch((e) => setMsg({ type: 'err', text: e.message }))
      .finally(() => setLoading(false));
  }, []);

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const data = await apiSend('/api/center/me/profile', 'PUT', form);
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
        <Field label="اسم المركز (عربي)"><input className="sketch-input w-full" value={form.nameAr || ''} onChange={(e) => set('nameAr', e.target.value)} /></Field>
        <Field label="اسم المركز (إنجليزي)"><input className="sketch-input w-full" dir="ltr" value={form.nameEn || ''} onChange={(e) => set('nameEn', e.target.value)} /></Field>
        <Field label="الشعار/الوصف المختصر"><input className="sketch-input w-full" value={form.tagline || ''} onChange={(e) => set('tagline', e.target.value)} /></Field>
        <Field label="رابط الشعار (Logo URL)"><input className="sketch-input w-full" dir="ltr" value={form.logoUrl || ''} onChange={(e) => set('logoUrl', e.target.value)} /></Field>
        <div className="md:col-span-2">
          <Field label="الوصف (عربي)"><textarea className="sketch-input w-full" rows={3} value={form.descriptionAr || ''} onChange={(e) => set('descriptionAr', e.target.value)} /></Field>
        </div>
        <Field label="الدولة"><input className="sketch-input w-full" value={form.country || ''} onChange={(e) => set('country', e.target.value)} /></Field>
        <Field label="المدينة"><input className="sketch-input w-full" value={form.city || ''} onChange={(e) => set('city', e.target.value)} /></Field>
        <Field label="العنوان"><input className="sketch-input w-full" value={form.address || ''} onChange={(e) => set('address', e.target.value)} /></Field>
        <Field label="الهاتف"><input className="sketch-input w-full" dir="ltr" value={form.phone || ''} onChange={(e) => set('phone', e.target.value)} /></Field>
        <Field label="واتساب"><input className="sketch-input w-full" dir="ltr" value={form.whatsapp || ''} onChange={(e) => set('whatsapp', e.target.value)} /></Field>
        <Field label="البريد الإلكتروني"><input className="sketch-input w-full" dir="ltr" value={form.email || ''} onChange={(e) => set('email', e.target.value)} /></Field>
        <Field label="الموقع الإلكتروني"><input className="sketch-input w-full" dir="ltr" value={form.website || ''} onChange={(e) => set('website', e.target.value)} /></Field>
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

const emptyCourse = () => ({
  nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '',
  courseType: 'general', level: 'all', individualPrice: '', duoPrice: '', groupPrice: '',
  sessionsPerPackage: 12, sessionDurationMinutes: 40, pricingType: 'duration-based',
});

function CoursesTab() {
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>(emptyCourse());
  const [saving, setSaving] = useState(false);
  const [formErr, setFormErr] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(() => {
    setError('');
    apiGet('/api/center/me/courses').then(setItems).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const setF = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));

  const openCreate = () => { setEditing(null); setForm(emptyCourse()); setFormErr(''); setModalOpen(true); };
  const openEdit = (c: any) => {
    setEditing(c);
    setForm({
      nameAr: c.nameAr || '', nameEn: c.nameEn || '', descriptionAr: c.descriptionAr || '', descriptionEn: c.descriptionEn || '',
      courseType: c.courseType || 'general', level: String(c.level || 'all').split(',')[0],
      individualPrice: c.individualPrice ?? '', duoPrice: c.duoPrice ?? '', groupPrice: c.groupPrice ?? '',
      sessionsPerPackage: c.sessionsPerPackage ?? 12, sessionDurationMinutes: c.sessionDurationMinutes ?? 40,
      pricingType: c.pricingType || 'duration-based',
    });
    setFormErr(''); setModalOpen(true);
  };

  const submit = async () => {
    setFormErr('');
    if (!form.nameAr.trim() || form.nameAr.trim().length < 2) { setFormErr('اسم الدورة مطلوب (حرفان على الأقل)'); return; }
    if (!form.descriptionAr.trim() || form.descriptionAr.trim().length < 10) { setFormErr('وصف الدورة مطلوب (10 أحرف على الأقل)'); return; }
    if (!form.individualPrice || Number(form.individualPrice) <= 0) { setFormErr('السعر الفردي يجب أن يكون رقماً موجباً'); return; }
    setSaving(true);
    const payload = {
      nameAr: form.nameAr, nameEn: form.nameEn, descriptionAr: form.descriptionAr, descriptionEn: form.descriptionEn,
      courseType: form.courseType, level: form.level, individualPrice: Number(form.individualPrice),
      duoPrice: form.duoPrice ? Number(form.duoPrice) : 0, groupPrice: form.groupPrice ? Number(form.groupPrice) : 0,
      sessionsPerPackage: Number(form.sessionsPerPackage) || 12, sessionDurationMinutes: Number(form.sessionDurationMinutes) || 40,
      pricingType: form.pricingType,
    };
    try {
      if (editing) await apiSend(`/api/center/me/courses/${editing.id}`, 'PUT', payload);
      else await apiSend('/api/center/me/courses', 'POST', payload);
      setModalOpen(false);
      setMsg({ type: 'ok', text: editing ? 'تم تحديث الدورة وإرسالها للمراجعة من جديد' : 'تم إنشاء الدورة وإرسالها لمراجعة الإدارة' });
      load();
    } catch (e: any) {
      setFormErr(e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c: any) => {
    if (!confirm(`حذف الدورة "${c.nameAr}"؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
    setBusyId(c.id); setMsg(null);
    try {
      await apiSend(`/api/center/me/courses/${c.id}`, 'DELETE');
      setItems((rows) => (rows || []).filter((r) => r.id !== c.id));
      setMsg({ type: 'ok', text: 'تم حذف الدورة' });
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setBusyId(null);
    }
  };

  if (error) return <EmptyState icon={AlertCircle} text={error} />;
  if (!items) return <Spinner />;

  return (
    <div className="space-y-4">
      {msg && <Banner msg={msg} />}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p className="text-sm text-sketch-pencil dark:text-gray-400">
          أضف دورات مركزك. تُراجَع كل دورة من إدارة المنصة قبل ظهورها للطلاب.
        </p>
        <button onClick={openCreate} className="sketch-button-primary px-4 py-2 flex items-center gap-2">
          <Plus className="w-4 h-4" /> إضافة دورة
        </button>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={BookOpen} text="لا توجد دورات بعد. ابدأ بإضافة دورتك الأولى." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((c) => (
            <div key={c.id} className={card}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-sketch-ink dark:text-white">{c.nameAr}</h3>
                <ApprovalBadge status={c.approvalStatus} />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-300">{courseTypeLabel(c.courseType)}</span>
                <Status active={c.isActive} />
              </div>
              {c.descriptionAr && <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-2 line-clamp-2">{c.descriptionAr}</p>}
              <div className="mt-3 text-sm text-primary-600 dark:text-primary-400 font-bold">
                {c.individualPrice ? `$${c.individualPrice}` : 'السعر غير محدد'}
              </div>
              {c.approvalStatus === 'pending' && (
                <p className="mt-2 text-xs text-gold-600 dark:text-gold-400">بانتظار موافقة الإدارة قبل الظهور للطلاب.</p>
              )}
              {c.approvalStatus === 'rejected' && c.reviewNotes && (
                <div className="mt-2 p-2 rounded bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-800 text-xs text-accent-700 dark:text-accent-400">
                  <span className="font-bold">سبب الرفض: </span>{c.reviewNotes}
                </div>
              )}
              <div className="mt-3 flex items-center gap-2 border-t border-dashed border-sketch-ink/10 dark:border-dark-600 pt-3">
                <button onClick={() => openEdit(c)} className="sketch-border px-3 py-1.5 text-sm flex items-center gap-1.5 text-sketch-ink dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-dark-700">
                  <Pencil className="w-3.5 h-3.5" /> تعديل
                </button>
                <button onClick={() => remove(c)} disabled={busyId === c.id} className="sketch-border px-3 py-1.5 text-sm flex items-center gap-1.5 text-accent-600 dark:text-accent-400 hover:bg-accent-50 dark:hover:bg-accent-900/20 disabled:opacity-50">
                  {busyId === c.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />} حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <CourseFormModal
          editing={!!editing}
          form={form}
          setF={setF}
          saving={saving}
          error={formErr}
          onClose={() => setModalOpen(false)}
          onSubmit={submit}
        />
      )}
    </div>
  );
}

function CourseFormModal({ editing, form, setF, saving, error, onClose, onSubmit }: {
  editing: boolean; form: any; setF: (k: string, v: any) => void; saving: boolean; error: string;
  onClose: () => void; onSubmit: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-lg bg-white dark:bg-dark-800 sketch-border shadow-sketch overflow-y-auto max-h-[90vh]" dir="rtl" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b-2 border-dashed border-sketch-ink/10 dark:border-dark-600 flex items-center justify-between sticky top-0 bg-white dark:bg-dark-800 z-10">
          <h3 className="font-bold text-sketch-ink dark:text-white">{editing ? 'تعديل الدورة' : 'إضافة دورة جديدة'}</h3>
          <button onClick={onClose} className="w-8 h-8 sketch-border-sm flex items-center justify-center hover:bg-gray-100 dark:hover:bg-dark-700"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-4 space-y-3">
          {error && <Banner msg={{ type: 'err', text: error }} />}
          <p className="text-xs text-gold-600 dark:text-gold-400">
            {editing ? 'بعد التعديل ستعود الدورة لحالة "قيد المراجعة" حتى توافق الإدارة.' : 'ستُرسَل الدورة لمراجعة الإدارة قبل نشرها للطلاب.'}
          </p>
          <Field label="اسم الدورة (عربي) *"><input className="sketch-input w-full" value={form.nameAr} onChange={(e) => setF('nameAr', e.target.value)} /></Field>
          <Field label="اسم الدورة (إنجليزي)"><input className="sketch-input w-full" dir="ltr" value={form.nameEn} onChange={(e) => setF('nameEn', e.target.value)} /></Field>
          <Field label="الوصف (عربي) *"><textarea className="sketch-input w-full" rows={3} value={form.descriptionAr} onChange={(e) => setF('descriptionAr', e.target.value)} /></Field>
          <Field label="الوصف (إنجليزي)"><textarea className="sketch-input w-full" dir="ltr" rows={2} value={form.descriptionEn} onChange={(e) => setF('descriptionEn', e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="نوع الدورة"><select className="sketch-input w-full" value={form.courseType} onChange={(e) => setF('courseType', e.target.value)}>{COURSE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></Field>
            <Field label="المستوى"><select className="sketch-input w-full" value={form.level} onChange={(e) => setF('level', e.target.value)}>{COURSE_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}</select></Field>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="السعر الفردي ($) *"><input type="number" min="0" className="sketch-input w-full" dir="ltr" value={form.individualPrice} onChange={(e) => setF('individualPrice', e.target.value)} /></Field>
            <Field label="سعر الثنائي ($)"><input type="number" min="0" className="sketch-input w-full" dir="ltr" value={form.duoPrice} onChange={(e) => setF('duoPrice', e.target.value)} /></Field>
            <Field label="سعر المجموعة ($)"><input type="number" min="0" className="sketch-input w-full" dir="ltr" value={form.groupPrice} onChange={(e) => setF('groupPrice', e.target.value)} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="عدد الجلسات"><input type="number" min="1" className="sketch-input w-full" dir="ltr" value={form.sessionsPerPackage} onChange={(e) => setF('sessionsPerPackage', e.target.value)} /></Field>
            <Field label="مدة الجلسة (دقيقة)"><input type="number" min="15" className="sketch-input w-full" dir="ltr" value={form.sessionDurationMinutes} onChange={(e) => setF('sessionDurationMinutes', e.target.value)} /></Field>
          </div>
        </div>
        <div className="p-4 border-t-2 border-dashed border-sketch-ink/10 dark:border-dark-600 flex items-center gap-2 sticky bottom-0 bg-white dark:bg-dark-800">
          <button onClick={onSubmit} disabled={saving} className="sketch-button-primary px-6 py-2.5 flex items-center gap-2 disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {editing ? 'حفظ وإرسال للمراجعة' : 'إنشاء وإرسال للمراجعة'}
          </button>
          <button onClick={onClose} className="px-4 py-2.5 sketch-border text-sketch-ink dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-700">إلغاء</button>
        </div>
      </div>
    </div>
  );
}

function TrainersTab() {
  return (
    <Listing
      url="/api/center/me/trainers"
      empty="لا يوجد مدربون مرتبطون بمركزك بعد"
      render={(items) => (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((t) => (
            <div key={t.id} className={card}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-sketch-ink dark:text-white">{t.fullName}</h3>
                <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700 text-sketch-pencil dark:text-gray-300">{t.status}</span>
              </div>
              {(t.city || t.country) && (
                <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {[t.city, t.country].filter(Boolean).join('، ')}
                </p>
              )}
              {t.bio && <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-2 line-clamp-3">{t.bio}</p>}
            </div>
          ))}
        </div>
      )}
    />
  );
}

function LeadsTab() {
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(() => {
    setError('');
    apiGet('/api/center/me/leads').then(setItems).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  const setStatus = async (lead: any, centerLeadStatus: string) => {
    setBusyId(lead.id);
    setMsg(null);
    try {
      await apiSend(`/api/center/me/leads/${lead.id}`, 'PATCH', { centerLeadStatus });
      setItems((rows) => (rows || []).map((r) => (r.id === lead.id ? { ...r, centerLeadStatus } : r)));
    } catch (e: any) {
      setMsg({ type: 'err', text: e.message });
    } finally {
      setBusyId(null);
    }
  };

  const waLink = (lead: any) => {
    const raw = String(lead.whatsapp || lead.phone || '').replace(/[^\d]/g, '');
    if (!raw) return null;
    const text = encodeURIComponent(`مرحباً ${lead.fullName || ''}، نتواصل معك من المركز بخصوص استفسارك عن دورات اللغة الإنجليزية.`);
    return `https://wa.me/${raw}?text=${text}`;
  };

  if (error) return <EmptyState icon={AlertCircle} text={error} />;
  if (!items) return <Spinner />;
  if (items.length === 0) return <EmptyState icon={Inbox} text="لا يوجد عملاء محتملون بعد" />;

  return (
    <div className="space-y-3">
      {msg && <Banner msg={msg} />}
      {items.map((l) => {
        const wa = waLink(l);
        return (
          <div key={l.id} className={card}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-bold text-sketch-ink dark:text-white">{l.fullName}</h3>
                <div className="mt-1 flex flex-wrap gap-3 text-sm text-sketch-pencil dark:text-gray-400">
                  {l.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{l.email}</span>}
                  {l.phone && <span className="flex items-center gap-1" dir="ltr"><Phone className="w-3.5 h-3.5" />{l.phone}</span>}
                </div>
              </div>
              <div className="text-left">
                <span className={`text-xs px-2 py-0.5 rounded font-bold ${leadStyle(l.centerLeadStatus)}`}>{leadLabel(l.centerLeadStatus)}</span>
                <p className="text-xs text-sketch-pencil dark:text-gray-500 mt-1">{l.createdAt ? new Date(l.createdAt).toLocaleDateString('ar') : ''}</p>
              </div>
            </div>
            {(l.level || l.courseType || l.goals) && (
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-sketch-pencil dark:text-gray-400">
                {l.level && <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">المستوى: {l.level}</span>}
                {l.courseType && <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{l.courseType}</span>}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-dashed border-sketch-ink/10 dark:border-dark-600 pt-3">
              <label className="text-xs text-sketch-pencil dark:text-gray-400">الحالة:</label>
              <select
                className="sketch-input py-1.5 text-sm"
                value={l.centerLeadStatus || 'new'}
                disabled={busyId === l.id}
                onChange={(e) => setStatus(l, e.target.value)}
              >
                {LEAD_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              {busyId === l.id && <Loader2 className="w-4 h-4 animate-spin text-primary-500" />}
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ms-auto sketch-border px-3 py-1.5 text-sm flex items-center gap-1.5 text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20"
                >
                  <MessageCircle className="w-4 h-4" /> تواصل عبر واتساب
                </a>
              )}
            </div>
          </div>
        );
      })}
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
      await apiSend('/api/center/me/password', 'PUT', { currentPassword: current, newPassword: next });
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

function Listing({ url, empty, render }: { url: string; empty: string; render: (items: any[]) => React.ReactNode }) {
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    apiGet(url).then(setItems).catch((e) => setError(e.message));
  }, [url]);

  useEffect(() => { load(); }, [load]);

  if (error) return <EmptyState icon={AlertCircle} text={error} />;
  if (!items) return <Spinner />;
  if (items.length === 0) return <EmptyState icon={Inbox} text={empty} />;
  return <>{render(items)}</>;
}

function Field({ label: l, children }: { label: string; children: React.ReactNode }) {
  return <div><label className={label}>{l}</label>{children}</div>;
}

function Status({ active }: { active?: boolean }) {
  return (
    <span className={`text-xs px-2 py-0.5 rounded ${active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-dark-700 text-sketch-pencil'}`}>
      {active ? 'مفعّلة' : 'متوقفة'}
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
