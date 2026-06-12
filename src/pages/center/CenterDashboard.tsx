import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2, BookOpen, Users, Inbox, LogOut, Save, Loader2,
  AlertCircle, CheckCircle, Mail, Phone, MapPin,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useCenterAuth } from '../../context/CenterAuthContext';

type Tab = 'profile' | 'courses' | 'trainers' | 'leads';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'profile', label: 'الملف الشخصي', icon: Building2 },
  { id: 'courses', label: 'الدورات', icon: BookOpen },
  { id: 'trainers', label: 'المدربون', icon: Users },
  { id: 'leads', label: 'العملاء المحتملون', icon: Inbox },
];

async function apiGet(url: string) {
  const res = await fetch(url, { credentials: 'include' });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).message || 'فشل الطلب');
  return res.json();
}

export default function CenterDashboard() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { center, loading, isAuthenticated, logout, refresh } = useCenterAuth();
  const [tab, setTab] = useState<Tab>('profile');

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
            {tab === 'profile' && <ProfileTab onSaved={refresh} />}
            {tab === 'courses' && <CoursesTab />}
            {tab === 'trainers' && <TrainersTab />}
            {tab === 'leads' && <LeadsTab />}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

const card = 'sketch-border bg-white dark:bg-dark-800 p-5 shadow-sketch';
const label = 'block text-sm font-bold text-sketch-ink dark:text-white mb-1.5';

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
      const res = await fetch('/api/center/me/profile', {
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

function CoursesTab() {
  return (
    <Listing
      url="/api/center/me/courses"
      empty="لا توجد دورات مرتبطة بمركزك بعد"
      render={(items) => (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((c) => (
            <div key={c.id} className={card}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-sketch-ink dark:text-white">{c.nameAr}</h3>
                <Status active={c.isActive} />
              </div>
              {c.descriptionAr && <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-2 line-clamp-2">{c.descriptionAr}</p>}
              <div className="mt-3 text-sm text-primary-600 dark:text-primary-400 font-bold">
                {(c.adminPrice ?? c.individualPrice) ? `$${c.adminPrice ?? c.individualPrice}` : 'السعر غير محدد'}
              </div>
            </div>
          ))}
        </div>
      )}
    />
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
  return (
    <Listing
      url="/api/center/me/leads"
      empty="لا يوجد عملاء محتملون بعد"
      render={(items) => (
        <div className="space-y-3">
          {items.map((l) => (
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
                  <span className="text-xs px-2 py-0.5 rounded bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300">{l.status || 'جديد'}</span>
                  <p className="text-xs text-sketch-pencil dark:text-gray-500 mt-1">{l.createdAt ? new Date(l.createdAt).toLocaleDateString('ar') : ''}</p>
                </div>
              </div>
              {(l.level || l.courseType || l.goals) && (
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-sketch-pencil dark:text-gray-400">
                  {l.level && <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">المستوى: {l.level}</span>}
                  {l.courseType && <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-dark-700">{l.courseType}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    />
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
