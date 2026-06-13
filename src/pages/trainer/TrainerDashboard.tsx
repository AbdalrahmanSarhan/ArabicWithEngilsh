import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  GraduationCap, Tag, CalendarClock, Inbox, LogOut, Save, Loader2,
  AlertCircle, CheckCircle, Mail, Phone, KeyRound,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useTrainerAuth } from '../../context/TrainerAuthContext';

type Tab = 'profile' | 'offerings' | 'availability' | 'bookings' | 'account';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'profile', label: 'الملف الشخصي', icon: GraduationCap },
  { id: 'offerings', label: 'العروض والأسعار', icon: Tag },
  { id: 'availability', label: 'أوقات التوفر', icon: CalendarClock },
  { id: 'bookings', label: 'الحجوزات', icon: Inbox },
  { id: 'account', label: 'الحساب', icon: KeyRound },
];

const DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

async function apiGet(url: string) {
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'فشل الطلب');
  return res.json();
}

export default function TrainerDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { trainer, loading, isAuthenticated, logout, refresh } = useTrainerAuth();
  const [tab, setTab] = useState<Tab>('profile');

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
      const res = await fetch('/api/trainer/me/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'فشل الحفظ');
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

function OfferingsTab() {
  return (
    <Listing
      url="/api/trainer/me/offerings"
      empty="لا توجد عروض بعد — يضيفها مدير المنصة"
      render={(items) => (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((o) => (
            <div key={o.id} className={card}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-sketch-ink dark:text-white">{o.titleAr || o.titleEn || o.category}</h3>
                <Status active={o.isActive} />
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-sketch-pencil dark:text-gray-400">
                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{o.category}</span>
                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{o.format}</span>
                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{o.sessionDurationMinutes} دقيقة</span>
              </div>
              <div className="mt-3 text-sm text-primary-600 dark:text-primary-400 font-bold">
                {typeof o.price === 'number' ? `$${o.price}` : 'السعر غير محدد'}
              </div>
            </div>
          ))}
        </div>
      )}
    />
  );
}

function AvailabilityTab() {
  return (
    <Listing
      url="/api/trainer/me/availability"
      empty="لم تُضبط أوقات التوفر بعد"
      render={(items) => (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((a) => (
            <div key={a.id} className={card}>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sketch-ink dark:text-white">{DAYS[a.dayOfWeek] ?? a.dayOfWeek}</h3>
                <Status active={a.isActive} />
              </div>
              <p className="mt-2 text-sm text-sketch-pencil dark:text-gray-400" dir="ltr">{a.startTime} - {a.endTime}</p>
            </div>
          ))}
        </div>
      )}
    />
  );
}

function BookingsTab() {
  return (
    <Listing
      url="/api/trainer/me/bookings"
      empty="لا توجد حجوزات بعد"
      render={(items) => (
        <div className="space-y-3">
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
                  <span className="text-xs px-2 py-0.5 rounded bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">{b.status}</span>
                  {typeof b.amountUsd === 'number' && <p className="text-sm font-bold text-sketch-ink dark:text-white mt-1">${b.amountUsd}</p>}
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-sketch-pencil dark:text-gray-400">
                <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700" dir="ltr">{b.slotDate} {b.slotStartTime}-{b.slotEndTime}</span>
                {b.category && <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{b.category}</span>}
                {b.paymentMethod && <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{b.paymentMethod}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    />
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
      const res = await fetch('/api/trainer/me/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'فشل تغيير كلمة المرور');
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
