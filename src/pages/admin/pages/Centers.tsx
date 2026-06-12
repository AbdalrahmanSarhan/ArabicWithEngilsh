import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2, Plus, Edit2, Trash2, X, Save, Loader2, MapPin, Phone, Globe,
  CheckCircle, XCircle, Star, BadgeCheck, Image as ImageIcon, Upload, Users, BookOpen, Percent, DollarSign, Handshake,
  TrendingUp, MessageCircle, Mail, Calendar, Target, KeyRound, Trash
} from 'lucide-react';

interface Center {
  id: string;
  slug?: string | null;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string | null;
  descriptionEn?: string | null;
  tagline?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  brandColor?: string | null;
  rating?: number | null;
  country?: string | null;
  city?: string | null;
  address?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  specialties?: string[] | null;
  moneyModel: 'commission' | 'marketing-only';
  commissionPercent?: number | null;
  leadWhatsapp?: string | null;
  leadPhone?: string | null;
  leadEmail?: string | null;
  isActive?: boolean;
  isFeatured?: boolean;
  isVerified?: boolean;
  sortOrder?: number;
  courseCount?: number;
  trainerCount?: number;
  hasLogin?: boolean;
  loginEmail?: string | null;
}

const emptyCenter: Partial<Center> = {
  nameAr: '', nameEn: '', descriptionAr: '', descriptionEn: '', tagline: '',
  logoUrl: '', coverUrl: '', brandColor: '', rating: 0, country: '', city: '', address: '',
  phone: '', whatsapp: '', email: '', website: '', specialties: [],
  moneyModel: 'commission', commissionPercent: 15,
  leadWhatsapp: '', leadPhone: '', leadEmail: '',
  isActive: true, isFeatured: false, isVerified: false, sortOrder: 0, slug: '',
};

interface LeadReportRow {
  centerId: string;
  centerName: string;
  slug?: string | null;
  total: number;
  new: number;
  contacted: number;
  converted: number;
  lost: number;
  whatsapp: number;
  phone: number;
  email: number;
  lastLeadAt?: string | null;
}

interface LeadReport {
  totals: {
    total: number;
    converted: number;
    centersWithLeads: number;
    channels: { whatsapp: number; phone: number; email: number };
  };
  byCenter: LeadReportRow[];
  daily: { date: string; count: number }[];
}

interface Lead {
  id: string;
  centerId: string;
  centerName?: string | null;
  courseName?: string | null;
  contactChannel: string;
  contactName?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  status: string;
  utmSource?: string | null;
  createdAt?: string | null;
}

const STATUS_LABELS: Record<string, string> = {
  new: 'جديد',
  contacted: 'تم التواصل',
  converted: 'تم التحويل',
  lost: 'لم يكتمل',
};
const STATUS_OPTIONS = ['new', 'contacted', 'converted', 'lost'];
const STATUS_COLORS: Record<string, string> = {
  new: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
  contacted: 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400',
  converted: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400',
  lost: 'bg-gray-100 text-gray-600 dark:bg-dark-700 dark:text-gray-400',
};

const LeadsReport: React.FC = () => {
  const [report, setReport] = useState<LeadReport | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const [rRes, lRes] = await Promise.all([
        fetch(`/api/admin/centers/leads/report${qs}`, { credentials: 'include' }),
        fetch('/api/admin/centers/leads?limit=100', { credentials: 'include' }),
      ]);
      if (rRes.ok) setReport(await rRes.json());
      if (lRes.ok) setLeads(await lRes.json());
    } catch (e) {
      console.error('Failed to load leads report', e);
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  const updateStatus = async (lead: Lead, status: string) => {
    setLeads(prev => prev.map(l => (l.id === lead.id ? { ...l, status } : l)));
    try {
      await fetch(`/api/admin/centers/leads/${lead.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status }),
      });
      load();
    } catch (e) {
      console.error('Failed to update lead', e);
    }
  };

  const conversionRate = report && report.totals.total > 0
    ? Math.round((report.totals.converted / report.totals.total) * 100)
    : 0;

  const maxDaily = report ? Math.max(1, ...report.daily.map(d => d.count)) : 1;

  const channelIcon = (ch: string) =>
    ch === 'whatsapp' ? <MessageCircle className="w-3.5 h-3.5 text-green-500" />
    : ch === 'phone' ? <Phone className="w-3.5 h-3.5 text-primary-500" />
    : <Mail className="w-3.5 h-3.5 text-blue-500" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3 bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-600 p-4">
        <div>
          <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">من تاريخ</label>
          <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-sm text-sketch-ink dark:text-white" />
        </div>
        <div>
          <label className="block text-xs text-sketch-pencil dark:text-gray-400 mb-1">إلى تاريخ</label>
          <input type="date" value={to} onChange={e => setTo(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-sm text-sketch-ink dark:text-white" />
        </div>
        <button onClick={load} className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium">تطبيق</button>
        {(from || to) && (
          <button onClick={() => { setFrom(''); setTo(''); setTimeout(load, 0); }} className="text-sm text-sketch-pencil dark:text-gray-400 px-2 py-2 hover:text-sketch-ink dark:hover:text-white">مسح</button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 text-primary-500 animate-spin" /></div>
      ) : !report ? (
        <div className="text-center py-20 text-sketch-pencil dark:text-gray-400">تعذّر تحميل التقرير</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: 'إجمالي العملاء المحتملين', value: report.totals.total, icon: Target, color: 'text-primary-500' },
              { label: 'تم تحويلهم', value: report.totals.converted, icon: CheckCircle, color: 'text-emerald-500' },
              { label: 'معدل التحويل', value: `${conversionRate}%`, icon: TrendingUp, color: 'text-amber-500' },
              { label: 'مراكز مستفيدة', value: report.totals.centersWithLeads, icon: Building2, color: 'text-blue-500' },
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

          {report.daily.length > 0 && (
            <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-600 p-4">
              <h3 className="text-sm font-bold text-sketch-ink dark:text-white mb-4 flex items-center gap-2"><Calendar className="w-4 h-4 text-primary-500" />العملاء المحتملون عبر الزمن</h3>
              <div className="flex items-end gap-1.5 h-32 overflow-x-auto">
                {report.daily.map(d => (
                  <div key={d.date} className="flex flex-col items-center gap-1 min-w-[28px] flex-1">
                    <span className="text-[10px] text-sketch-pencil dark:text-gray-400">{d.count}</span>
                    <div className="w-full bg-primary-400 dark:bg-primary-500 rounded-t" style={{ height: `${(d.count / maxDaily) * 100}%`, minHeight: '4px' }} title={`${d.date}: ${d.count}`} />
                    <span className="text-[9px] text-sketch-pencil dark:text-gray-400 whitespace-nowrap">{d.date.slice(5)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-600 overflow-hidden">
            <h3 className="text-sm font-bold text-sketch-ink dark:text-white p-4 border-b border-gray-100 dark:border-dark-700">العملاء المحتملون حسب المركز</h3>
            {report.byCenter.length === 0 ? (
              <p className="text-center py-10 text-sketch-pencil dark:text-gray-400 text-sm">لا توجد عملاء محتملون بعد.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-sketch-pencil dark:text-gray-400 border-b border-gray-100 dark:border-dark-700">
                      <th className="text-right font-medium px-4 py-2.5">المركز</th>
                      <th className="text-center font-medium px-2 py-2.5">الإجمالي</th>
                      <th className="text-center font-medium px-2 py-2.5">واتساب</th>
                      <th className="text-center font-medium px-2 py-2.5">هاتف</th>
                      <th className="text-center font-medium px-2 py-2.5">بريد</th>
                      <th className="text-center font-medium px-2 py-2.5">تم التحويل</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.byCenter.map(r => (
                      <tr key={r.centerId} className="border-b border-gray-50 dark:border-dark-700/50 last:border-0">
                        <td className="px-4 py-2.5 font-medium text-sketch-ink dark:text-white">{r.centerName}</td>
                        <td className="text-center px-2 py-2.5 font-bold text-primary-600 dark:text-primary-400">{r.total}</td>
                        <td className="text-center px-2 py-2.5 text-sketch-ink dark:text-gray-300">{r.whatsapp}</td>
                        <td className="text-center px-2 py-2.5 text-sketch-ink dark:text-gray-300">{r.phone}</td>
                        <td className="text-center px-2 py-2.5 text-sketch-ink dark:text-gray-300">{r.email}</td>
                        <td className="text-center px-2 py-2.5 text-emerald-600 dark:text-emerald-400 font-medium">{r.converted}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-600 overflow-hidden">
            <h3 className="text-sm font-bold text-sketch-ink dark:text-white p-4 border-b border-gray-100 dark:border-dark-700">آخر العملاء المحتملين</h3>
            {leads.length === 0 ? (
              <p className="text-center py-10 text-sketch-pencil dark:text-gray-400 text-sm">لا توجد سجلات.</p>
            ) : (
              <div className="divide-y divide-gray-50 dark:divide-dark-700/50">
                {leads.map(l => (
                  <div key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <div className="flex items-center gap-2 shrink-0">{channelIcon(l.contactChannel)}</div>
                    <div className="flex-1 min-w-[160px]">
                      <div className="font-medium text-sm text-sketch-ink dark:text-white">{l.contactName || 'بدون اسم'}</div>
                      <div className="text-xs text-sketch-pencil dark:text-gray-400">
                        {l.centerName || '—'}{l.courseName ? ` · ${l.courseName}` : ''}
                      </div>
                    </div>
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 hidden md:block min-w-[120px]" dir="ltr">
                      {l.contactPhone || l.contactEmail || ''}
                    </div>
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 hidden sm:block">
                      {l.createdAt ? new Date(l.createdAt).toLocaleDateString('ar') : ''}
                    </div>
                    <select
                      value={l.status}
                      onChange={e => updateStatus(l, e.target.value)}
                      className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer focus:outline-none ${STATUS_COLORS[l.status] || ''}`}
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

const Centers: React.FC = () => {
  const [view, setView] = useState<'centers' | 'leads'>('centers');
  const [centers, setCenters] = useState<Center[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Center | null>(null);
  const [form, setForm] = useState<Partial<Center>>(emptyCenter);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [specialtyInput, setSpecialtyInput] = useState('');
  const [uploading, setUploading] = useState<'logo' | 'cover' | null>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const [credCenter, setCredCenter] = useState<Center | null>(null);
  const [credEmail, setCredEmail] = useState('');
  const [credPassword, setCredPassword] = useState('');
  const [credSaving, setCredSaving] = useState(false);
  const [credMsg, setCredMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const openCredentials = (c: Center) => {
    setCredCenter(c);
    setCredEmail(c.loginEmail || '');
    setCredPassword('');
    setCredMsg(null);
  };

  const saveCredentials = async () => {
    if (!credCenter) return;
    setCredSaving(true);
    setCredMsg(null);
    try {
      const res = await fetch(`/api/admin/centers/${credCenter.id}/credentials`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ loginEmail: credEmail.trim(), password: credPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'فشل الحفظ');
      setCredMsg({ type: 'ok', text: data.message || 'تم الحفظ' });
      setCredPassword('');
      await fetchCenters();
    } catch (e: any) {
      setCredMsg({ type: 'err', text: e.message });
    } finally {
      setCredSaving(false);
    }
  };

  const clearCredentials = async () => {
    if (!credCenter) return;
    if (!confirm('هل تريد إلغاء حساب دخول هذا المركز؟ لن يتمكن من تسجيل الدخول بعد ذلك.')) return;
    setCredSaving(true);
    setCredMsg(null);
    try {
      const res = await fetch(`/api/admin/centers/${credCenter.id}/credentials`, {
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
      await fetchCenters();
    } catch (e: any) {
      setCredMsg({ type: 'err', text: e.message });
    } finally {
      setCredSaving(false);
    }
  };

  const fetchCenters = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/centers', { credentials: 'include' });
      if (res.ok) {
        const text = await res.text();
        setCenters(text ? JSON.parse(text) : []);
      }
    } catch (e) {
      console.error('Failed to fetch centers', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCenters(); }, []);

  const stats = useMemo(() => ({
    total: centers.length,
    active: centers.filter(c => c.isActive).length,
    commission: centers.filter(c => c.moneyModel === 'commission').length,
    marketing: centers.filter(c => c.moneyModel === 'marketing-only').length,
  }), [centers]);

  const openNew = () => { setEditing(null); setForm({ ...emptyCenter }); setError(null); setShowModal(true); };
  const openEdit = (c: Center) => { setEditing(c); setForm({ ...c, specialties: c.specialties || [] }); setError(null); setShowModal(true); };

  const set = (k: keyof Center, v: any) => setForm(prev => ({ ...prev, [k]: v }));

  const handleUpload = async (file: File, kind: 'logo' | 'cover') => {
    setUploading(kind);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload/center-image', { method: 'POST', body: fd, credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        set(kind === 'logo' ? 'logoUrl' : 'coverUrl', data.url);
      } else {
        setError('فشل رفع الصورة');
      }
    } catch {
      setError('فشل رفع الصورة');
    } finally {
      setUploading(null);
    }
  };

  const addSpecialty = () => {
    const v = specialtyInput.trim();
    if (!v) return;
    set('specialties', [...(form.specialties || []), v]);
    setSpecialtyInput('');
  };

  const handleSave = async () => {
    if (!form.nameAr || form.nameAr.trim().length < 2) { setError('اسم المركز مطلوب'); return; }
    setSaving(true); setError(null);
    try {
      const url = editing ? `/api/admin/centers/${editing.id}` : '/api/admin/centers';
      const method = editing ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'فشل الحفظ');
      }
      await fetchCenters();
      setShowModal(false);
    } catch (e: any) {
      setError(e.message || 'حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Center) => {
    if (!confirm(`هل تريد حذف المركز "${c.nameAr}"؟ سيتم فصل الدورات والمدربين عنه.`)) return;
    try {
      const res = await fetch(`/api/admin/centers/${c.id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) await fetchCenters();
    } catch (e) {
      console.error('Delete failed', e);
    }
  };

  const inputClass = 'w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-700 text-sketch-ink dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-400';
  const labelClass = 'block text-xs font-medium text-sketch-pencil dark:text-gray-400 mb-1';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-sketch-ink dark:text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-primary-500" /> المراكز التعليمية
          </h1>
          <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1">إدارة جميع المراكز في السوق التعليمي</p>
        </div>
        {view === 'centers' && (
          <button onClick={openNew} className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors">
            <Plus className="w-4 h-4" /> إضافة مركز
          </button>
        )}
      </div>

      <div className="flex gap-1 bg-gray-100 dark:bg-dark-700 rounded-xl p-1 w-fit">
        <button
          onClick={() => setView('centers')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${view === 'centers' ? 'bg-white dark:bg-dark-800 text-sketch-ink dark:text-white shadow-sm' : 'text-sketch-pencil dark:text-gray-400'}`}
        >
          <Building2 className="w-4 h-4" /> المراكز
        </button>
        <button
          onClick={() => setView('leads')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${view === 'leads' ? 'bg-white dark:bg-dark-800 text-sketch-ink dark:text-white shadow-sm' : 'text-sketch-pencil dark:text-gray-400'}`}
        >
          <TrendingUp className="w-4 h-4" /> تقرير العملاء المحتملين
        </button>
      </div>

      {view === 'leads' ? (
        <LeadsReport />
      ) : (
      <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'إجمالي المراكز', value: stats.total, icon: Building2, color: 'text-primary-500' },
          { label: 'نشطة', value: stats.active, icon: CheckCircle, color: 'text-emerald-500' },
          { label: 'عمولة', value: stats.commission, icon: Percent, color: 'text-amber-500' },
          { label: 'تسويق فقط', value: stats.marketing, icon: Handshake, color: 'text-blue-500' },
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
      ) : centers.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-dark-800 rounded-xl border border-dashed border-gray-300 dark:border-dark-600">
          <Building2 className="w-12 h-12 text-gray-300 dark:text-dark-500 mx-auto mb-3" />
          <p className="text-sketch-pencil dark:text-gray-400">لا توجد مراكز بعد. أضف أول مركز.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {centers.map(c => (
            <div key={c.id} className="bg-white dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-600 overflow-hidden">
              <div className="h-24 bg-gradient-to-br from-primary-100 to-primary-50 dark:from-dark-700 dark:to-dark-700 relative">
                {c.coverUrl && <img src={c.coverUrl} alt="" className="w-full h-full object-cover" />}
                <div className="absolute top-2 left-2 flex gap-1">
                  {c.isFeatured && <span className="bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full flex items-center gap-0.5"><Star className="w-3 h-3" />مميز</span>}
                  {!c.isActive && <span className="bg-gray-500 text-white text-[10px] px-2 py-0.5 rounded-full">معطل</span>}
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start gap-3 -mt-10 mb-2">
                  <div className="w-14 h-14 rounded-xl bg-white dark:bg-dark-700 border border-gray-200 dark:border-dark-600 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                    {c.logoUrl ? <img src={c.logoUrl} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-6 h-6 text-primary-400" />}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sketch-ink dark:text-white truncate">{c.nameAr}</h3>
                  {c.isVerified && <BadgeCheck className="w-4 h-4 text-blue-500 shrink-0" />}
                </div>
                {c.tagline && <p className="text-xs text-sketch-pencil dark:text-gray-400 line-clamp-1 mt-0.5">{c.tagline}</p>}
                <div className="flex items-center gap-3 text-xs text-sketch-pencil dark:text-gray-400 mt-2">
                  {(c.city || c.country) && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{[c.city, c.country].filter(Boolean).join('، ')}</span>}
                </div>
                <div className="flex items-center gap-3 text-xs mt-2">
                  <span className="flex items-center gap-1 text-sketch-ink dark:text-gray-300"><BookOpen className="w-3 h-3 text-primary-400" />{c.courseCount || 0} دورة</span>
                  <span className="flex items-center gap-1 text-sketch-ink dark:text-gray-300"><Users className="w-3 h-3 text-primary-400" />{c.trainerCount || 0} مدرب</span>
                </div>
                <div className="mt-2">
                  {c.moneyModel === 'commission' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full"><Percent className="w-3 h-3" />عمولة {c.commissionPercent || 0}%</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full"><Handshake className="w-3 h-3" />تسويق فقط</span>
                  )}
                </div>
                <div className="mt-2">
                  {c.hasLogin ? (
                    <span className="inline-flex items-center gap-1 text-[11px] bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full"><KeyRound className="w-3 h-3" />لديه حساب دخول</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] bg-gray-100 dark:bg-dark-700 text-gray-500 dark:text-gray-400 px-2 py-0.5 rounded-full"><KeyRound className="w-3 h-3" />لا يوجد حساب دخول</span>
                  )}
                </div>
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-dark-700">
                  <button onClick={() => openEdit(c)} className="flex-1 flex items-center justify-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 py-1.5 rounded-lg transition-colors"><Edit2 className="w-3.5 h-3.5" />تعديل</button>
                  <button onClick={() => openCredentials(c)} className="flex items-center justify-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 px-3 py-1.5 rounded-lg transition-colors"><KeyRound className="w-3.5 h-3.5" />الدخول</button>
                  <button onClick={() => handleDelete(c)} className="flex items-center justify-center gap-1 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50" onClick={() => !saving && setShowModal(false)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-600 px-5 py-4 flex items-center justify-between z-10">
                <h2 className="font-bold text-lg text-sketch-ink dark:text-white">{editing ? 'تعديل المركز' : 'مركز جديد'}</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-5 space-y-4">
                {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-3 py-2 rounded-lg">{error}</div>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>الاسم بالعربية *</label>
                    <input className={inputClass} value={form.nameAr || ''} onChange={e => set('nameAr', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>الاسم بالإنجليزية</label>
                    <input className={inputClass} value={form.nameEn || ''} onChange={e => set('nameEn', e.target.value)} dir="ltr" />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>الشعار النصي (Tagline)</label>
                  <input className={inputClass} value={form.tagline || ''} onChange={e => set('tagline', e.target.value)} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>الوصف بالعربية</label>
                    <textarea className={inputClass} rows={3} value={form.descriptionAr || ''} onChange={e => set('descriptionAr', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>الوصف بالإنجليزية</label>
                    <textarea className={inputClass} rows={3} value={form.descriptionEn || ''} onChange={e => set('descriptionEn', e.target.value)} dir="ltr" />
                  </div>
                </div>

                {/* Images */}
                <div className="grid grid-cols-2 gap-4">
                  {(['logo', 'cover'] as const).map(kind => {
                    const url = kind === 'logo' ? form.logoUrl : form.coverUrl;
                    const ref = kind === 'logo' ? logoRef : coverRef;
                    return (
                      <div key={kind}>
                        <label className={labelClass}>{kind === 'logo' ? 'الشعار' : 'صورة الغلاف'}</label>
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

                {/* Location & contact */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div><label className={labelClass}>الدولة</label><input className={inputClass} value={form.country || ''} onChange={e => set('country', e.target.value)} /></div>
                  <div><label className={labelClass}>المدينة</label><input className={inputClass} value={form.city || ''} onChange={e => set('city', e.target.value)} /></div>
                  <div><label className={labelClass}>الرابط (slug)</label><input className={inputClass} value={form.slug || ''} onChange={e => set('slug', e.target.value)} dir="ltr" placeholder="my-center" /></div>
                </div>
                <div><label className={labelClass}>العنوان</label><input className={inputClass} value={form.address || ''} onChange={e => set('address', e.target.value)} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>التقييم (0 - 5)</label>
                    <input type="number" min={0} max={5} step={0.1} className={inputClass} value={form.rating ?? 0} onChange={e => set('rating', Number(e.target.value))} dir="ltr" />
                  </div>
                  <div>
                    <label className={labelClass}>لون الهوية</label>
                    <div className="flex items-center gap-2">
                      <input type="color" className="h-10 w-12 rounded-lg border border-gray-200 dark:border-dark-600 bg-transparent cursor-pointer" value={form.brandColor || '#2563eb'} onChange={e => set('brandColor', e.target.value)} />
                      <input className={inputClass} value={form.brandColor || ''} onChange={e => set('brandColor', e.target.value)} dir="ltr" placeholder="#2563eb" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div><label className={labelClass}>الهاتف</label><input className={inputClass} value={form.phone || ''} onChange={e => set('phone', e.target.value)} dir="ltr" /></div>
                  <div><label className={labelClass}>واتساب</label><input className={inputClass} value={form.whatsapp || ''} onChange={e => set('whatsapp', e.target.value)} dir="ltr" /></div>
                  <div><label className={labelClass}>البريد</label><input className={inputClass} value={form.email || ''} onChange={e => set('email', e.target.value)} dir="ltr" /></div>
                  <div><label className={labelClass}>الموقع</label><input className={inputClass} value={form.website || ''} onChange={e => set('website', e.target.value)} dir="ltr" /></div>
                </div>

                {/* Specialties */}
                <div>
                  <label className={labelClass}>التخصصات</label>
                  <div className="flex gap-2">
                    <input className={inputClass} value={specialtyInput} onChange={e => setSpecialtyInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSpecialty(); } }} placeholder="مثال: محادثة، آيلتس" />
                    <button type="button" onClick={addSpecialty} className="bg-gray-100 dark:bg-dark-700 px-3 rounded-lg text-sketch-ink dark:text-white"><Plus className="w-4 h-4" /></button>
                  </div>
                  {(form.specialties || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {(form.specialties || []).map((s, i) => (
                        <span key={i} className="inline-flex items-center gap-1 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 text-xs px-2 py-1 rounded-full">
                          {s}<button onClick={() => set('specialties', (form.specialties || []).filter((_, idx) => idx !== i))}><X className="w-3 h-3" /></button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Money model */}
                <div className="bg-gray-50 dark:bg-dark-700/50 rounded-xl p-4 space-y-3">
                  <label className={labelClass}>نموذج التعامل المالي</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button type="button" onClick={() => set('moneyModel', 'commission')} className={`p-3 rounded-lg border text-right transition-colors ${form.moneyModel === 'commission' ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-dark-600'}`}>
                      <div className="flex items-center gap-1.5 font-medium text-sm text-sketch-ink dark:text-white"><Percent className="w-4 h-4 text-amber-500" />عمولة</div>
                      <p className="text-[11px] text-sketch-pencil dark:text-gray-400 mt-1">المنصة تحصّل الدفع وتأخذ نسبة</p>
                    </button>
                    <button type="button" onClick={() => set('moneyModel', 'marketing-only')} className={`p-3 rounded-lg border text-right transition-colors ${form.moneyModel === 'marketing-only' ? 'border-primary-400 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-dark-600'}`}>
                      <div className="flex items-center gap-1.5 font-medium text-sm text-sketch-ink dark:text-white"><Handshake className="w-4 h-4 text-blue-500" />تسويق فقط</div>
                      <p className="text-[11px] text-sketch-pencil dark:text-gray-400 mt-1">المركز يحصّل الدفع، المنصة تجلب العملاء</p>
                    </button>
                  </div>
                  {form.moneyModel === 'commission' ? (
                    <div>
                      <label className={labelClass}>نسبة العمولة (%)</label>
                      <input type="number" min={0} max={100} className={inputClass} value={form.commissionPercent ?? 0} onChange={e => set('commissionPercent', Number(e.target.value))} />
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div><label className={labelClass}>واتساب الاستفسارات</label><input className={inputClass} value={form.leadWhatsapp || ''} onChange={e => set('leadWhatsapp', e.target.value)} dir="ltr" /></div>
                      <div><label className={labelClass}>هاتف الاستفسارات</label><input className={inputClass} value={form.leadPhone || ''} onChange={e => set('leadPhone', e.target.value)} dir="ltr" /></div>
                      <div><label className={labelClass}>بريد الاستفسارات</label><input className={inputClass} value={form.leadEmail || ''} onChange={e => set('leadEmail', e.target.value)} dir="ltr" /></div>
                    </div>
                  )}
                </div>

                {/* Toggles */}
                <div className="flex flex-wrap gap-4">
                  {([['isActive', 'نشط'], ['isFeatured', 'مميز'], ['isVerified', 'موثّق']] as const).map(([k, label]) => (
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
      </>
      )}

      <AnimatePresence>
        {credCenter && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50" onClick={() => !credSaving && setCredCenter(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-md" onClick={e => e.stopPropagation()}
            >
              <div className="border-b border-gray-200 dark:border-dark-600 px-5 py-4 flex items-center justify-between">
                <h2 className="font-bold text-lg text-sketch-ink dark:text-white flex items-center gap-2"><KeyRound className="w-5 h-5 text-indigo-500" />حساب دخول المركز</h2>
                <button onClick={() => setCredCenter(null)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-sm text-sketch-pencil dark:text-gray-400">
                  {credCenter.nameAr} — {credCenter.hasLogin ? 'لديه حساب دخول حالياً' : 'لا يوجد حساب دخول'}
                </p>

                {credMsg && (
                  <div className={`flex items-center gap-2 p-3 rounded-lg border ${credMsg.type === 'ok' ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400'}`}>
                    {credMsg.type === 'ok' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    <span className="text-sm">{credMsg.text}</span>
                  </div>
                )}

                <div>
                  <label className={labelClass}>البريد الإلكتروني للدخول</label>
                  <input type="email" dir="ltr" className={inputClass} value={credEmail} onChange={e => setCredEmail(e.target.value)} placeholder="center@example.com" />
                </div>
                <div>
                  <label className={labelClass}>{credCenter.hasLogin ? 'كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)' : 'كلمة المرور (6 أحرف على الأقل)'}</label>
                  <input type="password" dir="ltr" className={inputClass} value={credPassword} onChange={e => setCredPassword(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
                  <p className="text-[11px] text-sketch-pencil dark:text-gray-500 mt-1">شارك هذه البيانات مع المركز ليدخل عبر /center/login</p>
                </div>
              </div>
              <div className="border-t border-gray-200 dark:border-dark-600 px-5 py-4 flex justify-between gap-2">
                {credCenter.hasLogin ? (
                  <button onClick={clearCredentials} disabled={credSaving} className="flex items-center gap-1 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-2 rounded-xl disabled:opacity-60"><Trash className="w-4 h-4" />إلغاء الحساب</button>
                ) : <span />}
                <div className="flex gap-2">
                  <button onClick={() => setCredCenter(null)} className="px-4 py-2 rounded-xl text-sm text-sketch-ink dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-700">إغلاق</button>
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

export default Centers;
