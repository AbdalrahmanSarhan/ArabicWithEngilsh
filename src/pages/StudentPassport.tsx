import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Stamp, Plane, Loader2, ArrowLeft, RefreshCw, Lock, MapPin, Trophy } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import { useTheme } from '../context/ThemeContext';
import { useStudentAuth } from '../context/StudentAuthContext';

import type {
  StudentPassportPayload as PassportPayload,
} from '@shared/studentDashboardTypes';

const StudentPassport: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useStudentAuth();
  const { designStyle } = useTheme();
  const isSketch = designStyle === 'sketch';

  const [data, setData] = useState<PassportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate('/login', { replace: true });
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/student/dashboard', { credentials: 'include' });
        if (res.status === 401) { navigate('/login', { replace: true }); return; }
        const json = await res.json();
        if (!res.ok) throw new Error(json.message || 'فشل التحميل');
        if (!cancelled) setData(json.passport);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'حدث خطأ');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isAuthenticated, navigate]);

  const card = isSketch
    ? 'bg-white dark:bg-dark-800 border-[2.5px] border-gray-300 dark:border-dark-600 rounded shadow-[4px_4px_0_rgba(44,62,80,0.10)]'
    : 'bg-white/85 dark:bg-dark-800/85 backdrop-blur-xl border border-white/40 dark:border-white/10 rounded-2xl shadow-[0_10px_30px_-10px_rgba(52,152,219,0.25)]';

  const stamps = data?.stamps || [];
  const lockedAdventures = data?.lockedAdventures || [];
  const uniqueCities = new Set(stamps.map((s) => (s.cityName || s.location).toUpperCase()).filter(Boolean));

  if (authLoading || loading) {
    return (
      <div className={`min-h-screen ${isSketch ? 'bg-sketch-paper dark:bg-dark-900' : 'bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-dark-900'}`} dir="rtl">
        <PublicNavbar pageContext="utility" />
        <div className="flex items-center justify-center min-h-[70vh]" data-testid="state-passport-loading">
          <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isSketch ? 'bg-sketch-paper dark:bg-dark-900' : 'bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-dark-900'}`} dir="rtl">
      <PublicNavbar pageContext="utility" showHomeButton />
      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16" data-testid="page-passport">
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm text-primary-600 dark:text-primary-400 hover:underline mb-4">
          <ArrowLeft className="w-4 h-4" /> رجوع للوحة
        </Link>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className={`${card} p-6 sm:p-8 mb-6`}>
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-indigo-700/70 dark:text-indigo-300/70">Travel Passport</div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-sketch-ink dark:text-white font-cairo mt-1">جواز السفر التعليمي</h1>
              <p className="text-sm text-sketch-pencil dark:text-gray-400 mt-1" dir="ltr">{data?.name || ''}</p>
            </div>
            <div className="text-5xl">🛂</div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
            <div className={`p-3 ${isSketch ? 'border-[2px] border-emerald-300 rounded bg-emerald-50/60 dark:bg-emerald-900/20' : 'rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200/60 dark:border-emerald-800/40'}`}>
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <Stamp className="w-4 h-4" />
                <div className="text-[11px] font-bold">أختام</div>
              </div>
              <div className="text-2xl font-extrabold text-sketch-ink dark:text-white mt-1" data-testid="stat-stamps-count">{data?.stamps.length || 0}</div>
            </div>
            <div className={`p-3 ${isSketch ? 'border-[2px] border-amber-300 rounded bg-amber-50/60 dark:bg-amber-900/20' : 'rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200/60 dark:border-amber-800/40'}`}>
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
                <Trophy className="w-4 h-4" />
                <div className="text-[11px] font-bold">إجمالي النقاط</div>
              </div>
              <div className="text-2xl font-extrabold text-sketch-ink dark:text-white mt-1">
                {(data?.stamps || []).reduce((s, x) => s + x.score, 0)}
              </div>
            </div>
            <div className={`p-3 ${isSketch ? 'border-[2px] border-blue-300 rounded bg-blue-50/60 dark:bg-blue-900/20' : 'rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200/60 dark:border-blue-800/40'}`}>
              <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                <MapPin className="w-4 h-4" />
                <div className="text-[11px] font-bold">مدن مفتوحة</div>
              </div>
              <div className="text-2xl font-extrabold text-sketch-ink dark:text-white mt-1" data-testid="stat-cities-count">{uniqueCities.size}</div>
            </div>
            <div className={`p-3 ${isSketch ? 'border-[2px] border-violet-300 rounded bg-violet-50/60 dark:bg-violet-900/20' : 'rounded-xl bg-violet-50 dark:bg-violet-900/20 border border-violet-200/60 dark:border-violet-800/40'}`}>
              <div className="flex items-center gap-2 text-violet-700 dark:text-violet-400">
                <Plane className="w-4 h-4" />
                <div className="text-[11px] font-bold">قادمة قريباً</div>
              </div>
              <div className="text-2xl font-extrabold text-sketch-ink dark:text-white mt-1" data-testid="stat-locked-count">{lockedAdventures.length}</div>
            </div>
          </div>
        </motion.div>

        {error && (
          <div className="p-3 mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-sm text-red-700 dark:text-red-400" data-testid="state-passport-error">
            {error}
          </div>
        )}

        <h2 className="text-lg font-bold text-sketch-ink dark:text-white font-cairo mb-3 mt-2">أختامك المكتسبة</h2>
        {stamps.length === 0 ? (
          <div className={`${card} p-8 text-center`} data-testid="state-stamps-empty">
            <div className="text-5xl mb-2">🛂</div>
            <div className="text-sm text-sketch-pencil dark:text-gray-400 mb-3">لا توجد أختام بعد — ابدأ أول مغامرة!</div>
            <Link to="/adventure" className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-white ${isSketch ? 'bg-primary-500 border-[2px] border-primary-700 rounded' : 'bg-gradient-to-br from-primary-500 to-blue-600 rounded-lg'}`}>
              <Plane className="w-4 h-4" /> ابدأ أول مغامرة
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" data-testid="grid-stamps">
            {stamps.map((s) => {
              const replayHref = s.slug ? `/adventure/${s.slug}` : '/adventure';
              return (
                <motion.div
                  key={s.id}
                  whileHover={{ scale: 1.02 }}
                  className={`${card} overflow-hidden`}
                  data-testid={`stamp-${s.id}`}
                >
                  <div className={`relative w-full h-32 ${isSketch ? 'border-b-[2.5px] border-gray-300 dark:border-dark-600' : ''} bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900/40 dark:to-blue-900/40`}>
                    {s.heroImage ? (
                      <img
                        src={s.heroImage}
                        alt={s.location}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                        data-testid={`stamp-image-${s.id}`}
                        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-5xl">🛂</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    <div className="absolute top-2 right-2">
                      <div className={`text-[10px] font-bold px-2 py-0.5 ${isSketch ? 'border-[1.5px] border-emerald-300 rounded bg-emerald-50 dark:bg-emerald-900/80' : 'rounded-md bg-emerald-50/90 dark:bg-emerald-900/80 border border-emerald-200/60'} text-emerald-700 dark:text-emerald-300`}>
                        مكتمل
                      </div>
                    </div>
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                      <div className="text-xs font-extrabold text-white drop-shadow" dir="ltr">{s.location}</div>
                      <div className="text-2xl drop-shadow">🛂</div>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-sm font-bold text-sketch-ink dark:text-white">{s.title}</div>
                    <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">
                      النتيجة: <span className="font-mono font-bold text-sketch-ink dark:text-white">{s.score}/{s.total}</span>
                    </div>
                    {s.date && (
                      <div className="text-[10px] text-sketch-pencil dark:text-gray-500 mt-1 font-mono" dir="ltr">
                        {new Date(s.date).toISOString().slice(0, 10)}
                      </div>
                    )}
                    <Link
                      to={replayHref}
                      className={`mt-3 w-full py-1.5 text-[11px] font-bold flex items-center justify-center gap-1 ${isSketch ? 'border-[2px] border-primary-300 dark:border-primary-700 rounded text-primary-700 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20' : 'border border-primary-200 dark:border-primary-800 rounded-lg text-primary-700 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20'}`}
                      data-testid={`button-replay-${s.id}`}
                    >
                      <RefreshCw className="w-3 h-3" /> العب مرة أخرى
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        <h2 className="text-lg font-bold text-sketch-ink dark:text-white font-cairo mt-8 mb-3">مغامرات تنتظرك</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" data-testid="grid-locked-adventures">
          {lockedAdventures.map((a) => (
            <div key={a.id} className={`${card} overflow-hidden opacity-95`} data-testid={`locked-adventure-${a.slug}`}>
              <div className={`relative w-full h-32 ${isSketch ? 'border-b-[2.5px] border-gray-300 dark:border-dark-600' : ''} bg-gradient-to-br from-gray-100 to-gray-200 dark:from-dark-700 dark:to-dark-800`}>
                {a.heroImage ? (
                  <img
                    src={a.heroImage}
                    alt={a.location}
                    className="absolute inset-0 w-full h-full object-cover grayscale opacity-70"
                    loading="lazy"
                    data-testid={`locked-image-${a.slug}`}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-5xl opacity-50">🛂</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                <div className="absolute top-2 right-2">
                  <Lock className="w-5 h-5 text-white drop-shadow" />
                </div>
                <div className="absolute bottom-2 left-2 right-2">
                  <div className="text-xs font-extrabold text-white drop-shadow" dir="ltr">{a.location}</div>
                </div>
              </div>
              <div className="p-4">
                <div className="text-sm font-bold text-sketch-ink dark:text-white">{a.title}</div>
                <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-1">أكمل هذه المغامرة لتحصل على ختمها</div>
                <Link
                  to={`/adventure/${a.slug}`}
                  className={`mt-3 inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold text-white ${isSketch ? 'bg-primary-500 border-[2px] border-primary-700 rounded' : 'bg-gradient-to-br from-primary-500 to-blue-600 rounded-lg'}`}
                  data-testid={`button-start-${a.slug}`}
                >
                  <Plane className="w-3 h-3" /> ابدأ الآن
                </Link>
              </div>
            </div>
          ))}
          {lockedAdventures.length === 0 && (
            <div className="col-span-full text-center text-sm text-sketch-pencil dark:text-gray-400" data-testid="state-no-locked-adventures">
              أتممت كل المغامرات المتاحة! المزيد قريباً 🚀
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default StudentPassport;
