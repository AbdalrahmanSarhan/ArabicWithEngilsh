import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass, Flame, Star, Sparkles, Trophy, Award, MapPin, Plane, GraduationCap,
  BookOpen, Target, ChevronLeft, Plus, Volume2, MessageCircle, Send, X, LogOut,
  Loader2, CheckCircle2, Circle, Lightbulb, Calendar, Stamp, RefreshCw,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import { useTheme } from '../context/ThemeContext';
import { useStudentAuth } from '../context/StudentAuthContext';

interface Skill { key: string; label: string; value: number }
interface Quest { id: string; title: string; desc: string; xp: number; href?: string; action?: string; done: boolean }
interface Word { en: string; ar: string; example?: string; at?: string }
interface Badge { id: string; title: string; desc: string; unlocked: boolean; icon: string }
interface RecCourse { id: string; slug: string | null; nameAr: string; nameEn?: string; descriptionAr?: string | null; level?: string; courseType?: string; icon?: string; iconColor?: string }
interface RecEbook { id: string; slug: string; titleAr: string; shortDescriptionAr?: string | null; icon?: string; iconColor?: string }
interface RecArticle { id: string; slug: string; titleAr: string; excerptAr?: string | null; coverImage?: string | null; level?: string; readingTimeMinutes?: number }
interface DashboardData {
  profile: {
    email: string; displayName: string; xp: number; streakDays: number;
    level: { level: number; xpToNext: number; progressPct: number; nextThr: number };
    isOnboarded: boolean; hasDiscovery: boolean; hasAdventure: boolean; hasRegistration: boolean;
  };
  skills: Skill[];
  weakestSkill: { key: string; label: string };
  journey: {
    current: string;
    next: string;
    progressPct: number;
    stations: Array<{ id: string; label: string; href: string; status: 'done' | 'current' | 'next' | 'future' }>;
  };
  badges: Badge[];
  quests: Quest[];
  wordOfDay: { en: string; ar: string; example: string };
  savedWords: Word[];
  continueItem: { type: string; id?: string; slug?: string; title?: string; subtitle?: string; at?: string } | null;
  adventureProgress: { count: number; latest: { id: string; score: number | null; totalQuestions: number | null } | null } | null;
  recommendations: { courses: RecCourse[]; ebooks: RecEbook[]; articles: RecArticle[] };
  passport: { name: string; stamps: Array<{ id: string; location: string; score: number; total: number; date: string }> };
}

const cardSketch = 'bg-white dark:bg-dark-800 border-[2.5px] border-gray-300 dark:border-dark-600 rounded shadow-[4px_4px_0_rgba(44,62,80,0.10)]';
const cardPremium = 'bg-white/85 dark:bg-dark-800/85 backdrop-blur-xl border border-white/40 dark:border-white/10 rounded-2xl shadow-[0_10px_30px_-10px_rgba(52,152,219,0.25)]';

const useCard = () => {
  const { designStyle } = useTheme();
  const isSketch = designStyle === 'sketch';
  return { isSketch, card: isSketch ? cardSketch : cardPremium };
};

// ---------------- Welcome Card ----------------
const WelcomeCard: React.FC<{ data: DashboardData; onLogout: () => void }> = ({ data, onLogout }) => {
  const { isSketch, card } = useCard();
  const greet = useMemo(() => {
    const h = new Date().getHours();
    if (h < 5) return 'ليلة هادئة';
    if (h < 12) return 'صباح الخير';
    if (h < 18) return 'مساء النور';
    return 'مساء الخير';
  }, []);
  const { profile } = data;
  const lvl = profile.level;
  return (
    <div className={`${card} p-5 sm:p-7 relative overflow-hidden`} data-testid="card-welcome">
      {!isSketch && (
        <div className="absolute -top-12 -left-12 w-48 h-48 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />
      )}
      <div className="flex items-start justify-between gap-3 relative">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-400 mb-1">{greet} 👋</p>
          <h2 className="text-xl sm:text-2xl font-bold text-sketch-ink dark:text-white font-cairo truncate" data-testid="text-display-name">{profile.displayName}</h2>
          <p className="text-xs sm:text-sm text-sketch-pencil dark:text-gray-500 mt-1">جاهز نتعلم شيء جديد اليوم؟</p>
        </div>
        <button
          onClick={onLogout}
          title="تسجيل الخروج"
          aria-label="تسجيل الخروج"
          data-testid="button-logout"
          className={`shrink-0 w-9 h-9 flex items-center justify-center text-gray-500 hover:text-red-500 transition-colors ${isSketch ? 'border-[2px] border-gray-300 dark:border-dark-600 rounded' : 'border border-gray-200 dark:border-dark-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20'}`}
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
        <div className={`flex items-center gap-2 p-2.5 sm:p-3 ${isSketch ? 'border-[2px] border-amber-300 dark:border-amber-600 rounded bg-amber-50/60 dark:bg-amber-900/20' : 'rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200/60 dark:border-amber-800/40'}`}>
          <Flame className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-extrabold text-sketch-ink dark:text-white leading-none" data-testid="stat-streak">{profile.streakDays}</div>
            <div className="text-[10px] sm:text-[11px] text-sketch-pencil dark:text-gray-400">يوم متتالٍ</div>
          </div>
        </div>
        <div className={`flex items-center gap-2 p-2.5 sm:p-3 ${isSketch ? 'border-[2px] border-blue-300 dark:border-blue-700 rounded bg-blue-50/60 dark:bg-blue-900/20' : 'rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200/60 dark:border-blue-800/40'}`}>
          <Star className="w-5 h-5 text-blue-600 shrink-0" />
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-extrabold text-sketch-ink dark:text-white leading-none" data-testid="stat-xp">{profile.xp}</div>
            <div className="text-[10px] sm:text-[11px] text-sketch-pencil dark:text-gray-400">نقطة XP</div>
          </div>
        </div>
        <div className={`flex items-center gap-2 p-2.5 sm:p-3 ${isSketch ? 'border-[2px] border-emerald-300 dark:border-emerald-700 rounded bg-emerald-50/60 dark:bg-emerald-900/20' : 'rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200/60 dark:border-emerald-800/40'}`}>
          <Trophy className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="min-w-0">
            <div className="text-base sm:text-lg font-extrabold text-sketch-ink dark:text-white leading-none" data-testid="stat-level">{lvl.level}</div>
            <div className="text-[10px] sm:text-[11px] text-sketch-pencil dark:text-gray-400">المستوى</div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-[11px] text-sketch-pencil dark:text-gray-400 mb-1.5">
          <span>التقدم نحو المستوى {lvl.level + 1}</span>
          <span className="font-mono">{lvl.xpToNext} XP باقية</span>
        </div>
        <div className={`h-2.5 ${isSketch ? 'border-[1.5px] border-gray-300 dark:border-dark-600 rounded' : 'rounded-full'} bg-gray-100 dark:bg-dark-700 overflow-hidden`}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${lvl.progressPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-primary-400 to-blue-600"
          />
        </div>
      </div>
    </div>
  );
};

// ---------------- Onboarding Banner ----------------
const OnboardingBanner: React.FC<{ data: DashboardData }> = ({ data }) => {
  const { isSketch } = useCard();
  const { profile } = data;
  if (profile.hasDiscovery && profile.hasAdventure) return null;
  const steps = [
    { done: profile.hasDiscovery, label: 'اكتشف مستواك', href: '/discover', cta: 'ابدأ الاكتشاف' },
    { done: profile.hasAdventure, label: 'جرّب مغامرة لندن', href: '/adventure', cta: 'ابدأ المغامرة' },
    { done: profile.hasRegistration, label: 'سجّل في كورس', href: '/register', cta: 'سجل الآن' },
  ];
  const next = steps.find((s) => !s.done);
  if (!next) return null;
  return (
    <div className={`${isSketch ? 'bg-gradient-to-l from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-[2.5px] border-amber-300 dark:border-amber-700 rounded shadow-[3px_3px_0_rgba(180,120,30,0.15)]' : 'bg-gradient-to-l from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200 dark:border-amber-800/50 rounded-2xl'} p-4 sm:p-5 flex items-center gap-3`} data-testid="banner-onboarding">
      <div className={`shrink-0 w-12 h-12 flex items-center justify-center ${isSketch ? 'bg-white border-[2px] border-amber-400 rounded' : 'bg-white dark:bg-dark-800 rounded-xl shadow-sm'}`}>
        <Lightbulb className="w-6 h-6 text-amber-600" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-bold text-sketch-ink dark:text-white">أكمل إعدادات حسابك</div>
        <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-0.5">{next.label} لتحصل على توصيات أدق وXP إضافية</div>
        <div className="flex gap-1.5 mt-2">
          {steps.map((s, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded ${s.done ? 'bg-amber-500' : 'bg-amber-200 dark:bg-amber-800'}`} />
          ))}
        </div>
      </div>
      <Link to={next.href} className={`shrink-0 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold text-white whitespace-nowrap ${isSketch ? 'bg-amber-500 hover:bg-amber-600 border-[2px] border-amber-700 rounded shadow-[2px_2px_0_rgba(44,62,80,0.18)]' : 'bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl shadow'}`}>
        {next.cta}
      </Link>
    </div>
  );
};

// ---------------- Skills Compass ----------------
const SkillsCompass: React.FC<{ data: DashboardData; selectedSkill: string | null; onSelectSkill: (key: string) => void }> = ({ data, selectedSkill, onSelectSkill }) => {
  const { isSketch, card } = useCard();
  const skills = data.skills;
  const focusRecommendations = (skillKey: string) => {
    onSelectSkill(skillKey);
    const target = document.getElementById('card-recommendations');
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 90;
  const n = skills.length;
  const points = skills.map((s, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = (s.value / 100) * maxR;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, angle, label: s.label, value: s.value, key: s.key };
  });
  const polygonPoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const labelPoints = skills.map((s, i) => {
    const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
    const r = maxR + 20;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, label: s.label, value: s.value };
  });

  return (
    <div className={`${card} p-5 sm:p-6`} data-testid="card-skills-compass">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-primary-500" />
          <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white font-cairo">بوصلة المهارات</h3>
        </div>
        <div className="text-[10px] sm:text-xs text-sketch-pencil dark:text-gray-400">من 100</div>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <svg viewBox={`0 0 ${size} ${size}`} width="220" height="220" className="shrink-0">
          {[0.25, 0.5, 0.75, 1].map((r) => (
            <polygon
              key={r}
              points={Array.from({ length: n }).map((_, i) => {
                const a = (Math.PI * 2 * i) / n - Math.PI / 2;
                return `${cx + Math.cos(a) * maxR * r},${cy + Math.sin(a) * maxR * r}`;
              }).join(' ')}
              fill="none"
              stroke={isSketch ? '#cbd2d8' : '#e5e7eb'}
              strokeWidth={isSketch ? 1.5 : 1}
              strokeDasharray={isSketch ? '4 3' : ''}
            />
          ))}
          {Array.from({ length: n }).map((_, i) => {
            const a = (Math.PI * 2 * i) / n - Math.PI / 2;
            return (
              <line
                key={i}
                x1={cx} y1={cy}
                x2={cx + Math.cos(a) * maxR}
                y2={cy + Math.sin(a) * maxR}
                stroke={isSketch ? '#cbd2d8' : '#e5e7eb'}
                strokeWidth="1"
              />
            );
          })}
          <motion.polygon
            points={polygonPoints}
            fill="rgba(52,152,219,0.25)"
            stroke="#3498db"
            strokeWidth={isSketch ? 2.5 : 2}
            initial={{ opacity: 0, scale: 0.7, transformOrigin: `${cx}px ${cy}px` }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          />
          {points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="3.5" fill="#3498db" />
          ))}
          {labelPoints.map((p, i) => (
            <text
              key={i}
              x={p.x}
              y={p.y}
              fontSize="10"
              fill={isSketch ? '#2c3e50' : '#475569'}
              textAnchor={p.x > cx + 5 ? 'start' : p.x < cx - 5 ? 'end' : 'middle'}
              dominantBaseline="middle"
              fontWeight="600"
            >
              {p.label}
            </text>
          ))}
        </svg>
        <div className="flex-1 w-full space-y-2">
          {skills.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => focusRecommendations(s.key)}
              data-testid={`skill-${s.key}`}
              aria-label={`اقتراحات لمهارة ${s.label}`}
              aria-pressed={selectedSkill === s.key}
              className={`w-full flex items-center gap-2 text-xs text-right rounded px-1 py-0.5 transition-colors ${selectedSkill === s.key ? 'bg-primary-100 dark:bg-primary-900/30 ring-1 ring-primary-400' : 'hover:bg-primary-50/60 dark:hover:bg-primary-900/20'}`}
            >
              <span className="w-16 sm:w-20 shrink-0 text-sketch-ink dark:text-gray-200">{s.label}</span>
              <div className={`flex-1 h-2 ${isSketch ? 'border-[1.5px] border-gray-300 dark:border-dark-600 rounded' : 'rounded-full'} bg-gray-100 dark:bg-dark-700 overflow-hidden`}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${s.value}%` }}
                  transition={{ duration: 0.7, delay: 0.1 }}
                  className="h-full bg-gradient-to-r from-primary-400 to-primary-600"
                />
              </div>
              <span className="w-8 text-left font-mono text-sketch-pencil dark:text-gray-400">{s.value}</span>
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => focusRecommendations(data.weakestSkill.key)}
        data-testid="link-weakest-skill"
        className="mt-4 w-full text-right text-[11px] text-sketch-pencil dark:text-gray-500 leading-relaxed hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
      >
        💡 أضعف نقطة الآن: <strong className="text-sketch-ink dark:text-white">{data.weakestSkill.label}</strong> — اضغط لرؤية تمارين تركّز عليها.
      </button>
    </div>
  );
};

// ---------------- Journey Map ----------------
const STATION_STYLE: Record<'done' | 'current' | 'next' | 'future', {
  bullet: string; label: string; icon: React.ReactNode;
}> = {
  done: {
    bullet: 'bg-emerald-500 text-white border-emerald-700',
    label: 'text-sketch-ink dark:text-white',
    icon: <span className="text-xs">✓</span>,
  },
  current: {
    bullet: 'bg-amber-400 text-amber-900 border-amber-600 ring-4 ring-amber-200 dark:ring-amber-900/40 animate-pulse',
    label: 'text-amber-700 dark:text-amber-300 font-extrabold',
    icon: <Plane className="w-4 h-4" />,
  },
  next: {
    bullet: 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 border-dashed border-primary-400',
    label: 'text-primary-600 dark:text-primary-400',
    icon: <ChevronLeft className="w-4 h-4" />,
  },
  future: {
    bullet: 'bg-gray-100 dark:bg-dark-700 text-gray-400 border-gray-300 dark:border-dark-600',
    label: 'text-sketch-pencil dark:text-gray-500',
    icon: <Star className="w-3.5 h-3.5" />,
  },
};

const JourneyMap: React.FC<{ data: DashboardData }> = ({ data }) => {
  const { isSketch, card } = useCard();
  const { journey, adventureProgress } = data;
  const stations = journey.stations || [];
  return (
    <div className={`${card} p-5 sm:p-6`} data-testid="card-journey">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-5 h-5 text-emerald-500" />
        <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white font-cairo">خريطة رحلتك</h3>
      </div>

      <ol className="relative space-y-1" data-testid="list-stations">
        {stations.map((s, idx) => {
          const style = STATION_STYLE[s.status];
          const isLast = idx === stations.length - 1;
          return (
            <li key={s.id} className="flex items-stretch gap-3" data-testid={`station-${s.id}`} data-status={s.status}>
              <div className="flex flex-col items-center shrink-0">
                <Link
                  to={s.href}
                  aria-label={`${s.label} — ${s.status === 'done' ? 'مكتمل' : s.status === 'current' ? 'محطتك الحالية' : 'قادم'}`}
                  className={`w-9 h-9 flex items-center justify-center font-bold text-xs border-[2px] ${isSketch ? 'rounded' : 'rounded-xl'} ${style.bullet} hover:scale-110 transition-transform`}
                  data-testid={`station-bullet-${s.id}`}
                >
                  {style.icon}
                </Link>
                {!isLast && <div className="flex-1 my-1 w-0.5 border-r-2 border-dashed border-gray-300 dark:border-dark-600 min-h-[18px]" />}
              </div>
              <Link
                to={s.href}
                className="flex-1 min-w-0 py-1.5 hover:translate-x-[-2px] transition-transform"
                data-testid={`station-link-${s.id}`}
              >
                <div className="text-[10px] uppercase tracking-wider text-sketch-pencil dark:text-gray-500">
                  {s.status === 'done' ? 'مكتمل' : s.status === 'current' ? 'الآن' : s.status === 'next' ? 'القادم' : 'لاحقاً'}
                </div>
                <div className={`text-sm truncate ${style.label}`}>{s.label}</div>
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 pt-4 border-t border-dashed border-gray-300 dark:border-dark-600">
        <div className="flex items-center justify-between text-[11px] text-sketch-pencil dark:text-gray-400 mb-1.5">
          <span>إجمالي التقدم</span>
          <span className="font-mono">{journey.progressPct}%</span>
        </div>
        <div className={`h-2 ${isSketch ? 'border-[1.5px] border-gray-300 dark:border-dark-600 rounded' : 'rounded-full'} bg-gray-100 dark:bg-dark-700 overflow-hidden`}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${journey.progressPct}%` }} transition={{ duration: 0.8 }} className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600" />
        </div>
        {adventureProgress && (
          <div className="mt-3 text-xs text-sketch-pencil dark:text-gray-400">
            🎒 أكملت <strong className="text-sketch-ink dark:text-white">{adventureProgress.count}</strong> مغامرة — استمر!
          </div>
        )}
      </div>
    </div>
  );
};

// ---------------- Daily Quests ----------------
const DailyQuests: React.FC<{ data: DashboardData; onComplete: (q: Quest) => Promise<void>; pending: string | null }> = ({ data, onComplete, pending }) => {
  const { isSketch, card } = useCard();
  const navigate = useNavigate();
  const remaining = data.quests.filter((q) => !q.done).length;

  return (
    <div className={`${card} p-5 sm:p-6`} data-testid="card-daily-quests">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-rose-500" />
          <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white font-cairo">مهام اليوم</h3>
        </div>
        <span className="text-[11px] text-sketch-pencil dark:text-gray-400">{remaining} متبقية</span>
      </div>
      <div className="space-y-2.5">
        {data.quests.map((q) => (
          <div key={q.id} className={`flex items-start gap-3 p-3 transition-all ${isSketch ? 'border-[2px] border-gray-200 dark:border-dark-600 rounded' : 'border border-gray-200/60 dark:border-dark-600 rounded-xl'} ${q.done ? 'bg-emerald-50/60 dark:bg-emerald-900/10 opacity-80' : 'bg-gray-50/60 dark:bg-dark-900/40'}`} data-testid={`quest-${q.id}`}>
            <button
              onClick={() => !q.done && onComplete(q)}
              disabled={q.done || pending === q.id}
              aria-label={q.done ? 'مهمة مكتملة' : 'وضع علامة مكتمل'}
              className="shrink-0 mt-0.5"
            >
              {q.done ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : pending === q.id ? <Loader2 className="w-5 h-5 animate-spin text-primary-500" /> : <Circle className="w-5 h-5 text-gray-400 hover:text-primary-500" />}
            </button>
            <div className="flex-1 min-w-0">
              <div className={`text-sm font-bold ${q.done ? 'line-through text-sketch-pencil dark:text-gray-500' : 'text-sketch-ink dark:text-white'}`}>{q.title}</div>
              <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-0.5">{q.desc}</div>
              {q.href && !q.done && (
                <button onClick={() => navigate(q.href!)} className="mt-1.5 text-xs text-primary-600 dark:text-primary-400 font-bold hover:underline inline-flex items-center gap-1">
                  ابدأ الآن <ChevronLeft className="w-3 h-3" />
                </button>
              )}
            </div>
            <div className={`shrink-0 px-2 py-1 text-[10px] font-bold ${isSketch ? 'border-[1.5px] border-amber-300 dark:border-amber-700 rounded bg-amber-50 dark:bg-amber-900/30' : 'rounded-md bg-amber-50 dark:bg-amber-900/30 border border-amber-200/60 dark:border-amber-800/50'} text-amber-700 dark:text-amber-300`}>
              +{q.xp} XP
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------- Word of the Day ----------------
const WordOfDay: React.FC<{ data: DashboardData; onSave: (w: { en: string; ar: string; example: string }) => void; saving: boolean }> = ({ data, onSave, saving }) => {
  const { isSketch, card } = useCard();
  const w = data.wordOfDay;
  const speak = () => {
    try {
      const u = new SpeechSynthesisUtterance(w.en);
      u.lang = 'en-US';
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {}
  };
  return (
    <div className={`${card} p-5 sm:p-6`} data-testid="card-word-of-day">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-violet-500" />
          <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white font-cairo">كلمة اليوم</h3>
        </div>
        <Calendar className="w-4 h-4 text-sketch-pencil dark:text-gray-500" />
      </div>
      <div className={`p-4 ${isSketch ? 'border-[2px] border-violet-300 dark:border-violet-700 rounded bg-violet-50/40 dark:bg-violet-900/20' : 'rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20 border border-violet-200/50 dark:border-violet-800/30'}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="text-2xl sm:text-3xl font-extrabold text-violet-700 dark:text-violet-300" dir="ltr" data-testid="text-word-en">{w.en}</div>
          <button
            onClick={speak}
            aria-label="استمع للكلمة"
            data-testid="button-speak-word"
            className={`shrink-0 w-9 h-9 flex items-center justify-center text-violet-600 dark:text-violet-400 ${isSketch ? 'border-[2px] border-violet-400 dark:border-violet-600 rounded bg-white dark:bg-dark-800' : 'bg-white dark:bg-dark-800 rounded-lg shadow-sm hover:shadow'}`}
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
        <div className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white mt-1" data-testid="text-word-ar">{w.ar}</div>
        <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-2 italic" dir="ltr">"{w.example}"</div>
      </div>
      <button
        onClick={() => onSave(w)}
        disabled={saving}
        data-testid="button-save-word"
        className={`mt-3 w-full py-2 text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${isSketch ? 'border-[2px] border-violet-300 dark:border-violet-700 rounded text-violet-700 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20' : 'border border-violet-200 dark:border-violet-800 rounded-lg text-violet-700 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/20'}`}
      >
        {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
        حفظ في قاموسي
      </button>
      {data.savedWords.length > 0 && (
        <div className="mt-4 pt-4 border-t border-dashed border-gray-200 dark:border-dark-600">
          <div className="text-[11px] text-sketch-pencil dark:text-gray-400 mb-2">آخر كلمات حفظتها</div>
          <div className="flex flex-wrap gap-1.5">
            {data.savedWords.slice(0, 6).map((sw) => (
              <div key={sw.en} className="text-[11px] px-2 py-1 bg-gray-100 dark:bg-dark-700 rounded text-sketch-ink dark:text-gray-200" title={sw.ar} dir="ltr">
                {sw.en}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ---------------- Continue Learning ----------------
type IconComponent = React.ComponentType<{ className?: string }>;

interface ContinueMeta {
  href: (slug: string, id: string) => string;
  label: string;
  icon: IconComponent;
  bgGrad: string;
  bgSketch: string;
  hoverSketch: string;
  hoverPremium: string;
}

const CONTINUE_TYPE_META: Record<string, ContinueMeta> = {
  course: {
    href: (slug) => slug ? `/courses/${slug}` : '/services',
    label: 'كورسك',
    icon: GraduationCap,
    bgGrad: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
    bgSketch: 'bg-emerald-500 border-[2px] border-emerald-700 rounded',
    hoverSketch: 'hover:border-emerald-400 hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10',
    hoverPremium: 'hover:border-emerald-300 hover:bg-emerald-50/30 dark:hover:bg-emerald-900/10',
  },
  ebook: {
    href: (slug) => slug ? `/ebooks/${slug}` : '/ebooks',
    label: 'كتابك الإلكتروني',
    icon: BookOpen,
    bgGrad: 'bg-gradient-to-br from-blue-400 to-blue-600',
    bgSketch: 'bg-blue-500 border-[2px] border-blue-700 rounded',
    hoverSketch: 'hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-900/10',
    hoverPremium: 'hover:border-blue-300 hover:bg-blue-50/30 dark:hover:bg-blue-900/10',
  },
  article: {
    href: (slug) => slug ? `/guide/${slug}` : '/guide',
    label: 'مقالك',
    icon: BookOpen,
    bgGrad: 'bg-gradient-to-br from-purple-400 to-purple-600',
    bgSketch: 'bg-purple-500 border-[2px] border-purple-700 rounded',
    hoverSketch: 'hover:border-purple-400 hover:bg-purple-50/30 dark:hover:bg-purple-900/10',
    hoverPremium: 'hover:border-purple-300 hover:bg-purple-50/30 dark:hover:bg-purple-900/10',
  },
  adventure: {
    href: (slug) => slug ? `/adventure/${slug}` : '/adventure',
    label: 'مغامرتك',
    icon: Plane,
    bgGrad: 'bg-gradient-to-br from-primary-400 to-blue-600',
    bgSketch: 'bg-primary-500 border-[2px] border-primary-700 rounded',
    hoverSketch: 'hover:border-primary-400 hover:bg-primary-50/30 dark:hover:bg-primary-900/10',
    hoverPremium: 'hover:border-primary-300 hover:bg-primary-50/30 dark:hover:bg-primary-900/10',
  },
};

const ContinueLearning: React.FC<{ data: DashboardData }> = ({ data }) => {
  const { isSketch, card } = useCard();
  const { continueItem, adventureProgress } = data;
  const meta = continueItem ? CONTINUE_TYPE_META[continueItem.type] : null;
  const ContinueIcon = meta?.icon || GraduationCap;

  return (
    <div className={`${card} p-5 sm:p-6`} data-testid="card-continue">
      <div className="flex items-center gap-2 mb-3">
        <BookOpen className="w-5 h-5 text-blue-500" />
        <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white font-cairo">تابع من حيث توقفت</h3>
      </div>
      <div className="space-y-3">
        {adventureProgress ? (
          <Link to="/adventure" data-testid="link-continue-adventure-progress" className={`flex items-center gap-3 p-3 transition-all ${isSketch ? 'border-[2px] border-gray-200 dark:border-dark-600 rounded hover:border-primary-400 hover:bg-primary-50/30 dark:hover:bg-primary-900/10' : 'border border-gray-200/60 dark:border-dark-600 rounded-xl hover:border-primary-300 hover:bg-primary-50/30 dark:hover:bg-primary-900/10'}`}>
            <div className={`shrink-0 w-12 h-12 flex items-center justify-center text-white ${isSketch ? 'bg-primary-500 border-[2px] border-primary-700 rounded' : 'bg-gradient-to-br from-primary-400 to-blue-600 rounded-xl'}`}>
              <Plane className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-sketch-ink dark:text-white">مغامرة لندن</div>
              <div className="text-xs text-sketch-pencil dark:text-gray-400">آخر نتيجة: {adventureProgress.latest?.score}/{adventureProgress.latest?.totalQuestions}</div>
            </div>
            <ChevronLeft className="w-4 h-4 text-sketch-pencil dark:text-gray-500" />
          </Link>
        ) : (
          <Link to="/adventure" data-testid="link-continue-adventure-empty" className={`flex items-center gap-3 p-3 transition-all ${isSketch ? 'border-[2px] border-dashed border-gray-300 dark:border-dark-600 rounded hover:border-primary-400' : 'border border-dashed border-gray-300 dark:border-dark-600 rounded-xl hover:border-primary-300'}`}>
            <div className={`shrink-0 w-12 h-12 flex items-center justify-center text-primary-600 dark:text-primary-400 ${isSketch ? 'bg-primary-50 border-[2px] border-primary-300 rounded' : 'bg-primary-50 dark:bg-primary-900/30 rounded-xl'}`}>
              <Plane className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-sketch-ink dark:text-white">جرّب أول مغامرة</div>
              <div className="text-xs text-sketch-pencil dark:text-gray-400">5 دقائق فقط — مغامرة لندن</div>
            </div>
            <ChevronLeft className="w-4 h-4 text-sketch-pencil dark:text-gray-500" />
          </Link>
        )}

        {continueItem && meta && (
          <Link
            to={meta.href(continueItem.slug || '', continueItem.id || '')}
            data-testid={`link-continue-${continueItem.type}`}
            className={`flex items-center gap-3 p-3 transition-all ${isSketch ? `border-[2px] border-gray-200 dark:border-dark-600 rounded ${meta.hoverSketch}` : `border border-gray-200/60 dark:border-dark-600 rounded-xl ${meta.hoverPremium}`}`}
          >
            <div className={`shrink-0 w-12 h-12 flex items-center justify-center text-white ${isSketch ? meta.bgSketch : `${meta.bgGrad} rounded-xl`}`}>
              <ContinueIcon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-semibold text-sketch-pencil dark:text-gray-400 uppercase tracking-wider mb-0.5">{meta.label}</div>
              <div className="text-sm font-bold text-sketch-ink dark:text-white truncate">{continueItem.title || meta.label}</div>
              {continueItem.subtitle && <div className="text-xs text-sketch-pencil dark:text-gray-400 truncate">{continueItem.subtitle}</div>}
            </div>
            <ChevronLeft className="w-4 h-4 text-sketch-pencil dark:text-gray-500" />
          </Link>
        )}

        {!data.profile.hasDiscovery && (
          <Link to="/discover" className={`flex items-center gap-3 p-3 transition-all ${isSketch ? 'border-[2px] border-dashed border-amber-300 dark:border-amber-700 rounded hover:border-amber-500 bg-amber-50/30 dark:bg-amber-900/10' : 'border border-dashed border-amber-300 dark:border-amber-700 rounded-xl hover:border-amber-500 bg-amber-50/30 dark:bg-amber-900/10'}`}>
            <div className={`shrink-0 w-12 h-12 flex items-center justify-center text-amber-600 dark:text-amber-400 ${isSketch ? 'bg-amber-100 border-[2px] border-amber-400 rounded' : 'bg-amber-100 dark:bg-amber-900/30 rounded-xl'}`}>
              <Compass className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-bold text-sketch-ink dark:text-white">اكتشف مستواك أولاً</div>
              <div className="text-xs text-sketch-pencil dark:text-gray-400">3 أسئلة تختصر طريقك</div>
            </div>
            <ChevronLeft className="w-4 h-4 text-sketch-pencil dark:text-gray-500" />
          </Link>
        )}
      </div>
    </div>
  );
};

// ---------------- Achievements Wall ----------------
const ICONS: Record<string, IconComponent> = {
  Sparkles, Compass, Plane, Award, GraduationCap, Star, Trophy, Flame,
};
const AchievementsWall: React.FC<{ data: DashboardData }> = ({ data }) => {
  const { isSketch, card } = useCard();
  const unlocked = data.badges.filter((b) => b.unlocked);
  return (
    <div className={`${card} p-5 sm:p-6`} data-testid="card-achievements">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-500" />
          <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white font-cairo">إنجازاتك</h3>
        </div>
        <span className="text-[11px] text-sketch-pencil dark:text-gray-400">{unlocked.length} / {data.badges.length}</span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
        {data.badges.map((b) => {
          const Icon = ICONS[b.icon] || Star;
          return (
            <div
              key={b.id}
              data-testid={`badge-${b.id}`}
              title={`${b.title} — ${b.desc}`}
              className={`p-2.5 flex flex-col items-center text-center transition-all ${isSketch ? 'border-[2px] rounded' : 'border rounded-xl'} ${b.unlocked ? (isSketch ? 'border-amber-400 bg-amber-50/60 dark:bg-amber-900/20 dark:border-amber-700' : 'border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 dark:border-amber-800/50') : 'border-gray-200 dark:border-dark-600 bg-gray-50/40 dark:bg-dark-900/40 opacity-50'}`}
            >
              <div className={`w-9 h-9 flex items-center justify-center mb-1 ${b.unlocked ? 'text-amber-600' : 'text-gray-400'}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div className="text-[10px] font-bold text-sketch-ink dark:text-white leading-tight line-clamp-2">{b.title}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------------- Passport Preview ----------------
const PassportPreview: React.FC<{ data: DashboardData }> = ({ data }) => {
  const { isSketch, card } = useCard();
  const stamps = data.passport.stamps;
  return (
    <div className={`${card} p-5 sm:p-6`} data-testid="card-passport">
      <div className="flex items-center gap-2 mb-3">
        <Stamp className="w-5 h-5 text-indigo-500" />
        <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white font-cairo">جواز سفرك</h3>
      </div>
      <div className={`p-4 ${isSketch ? 'border-[2px] border-indigo-300 dark:border-indigo-700 rounded bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/30 dark:to-blue-900/30' : 'rounded-xl bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-50 dark:from-indigo-900/20 dark:via-blue-900/20 dark:to-cyan-900/20 border border-indigo-200/40 dark:border-indigo-800/30'}`}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-indigo-700/70 dark:text-indigo-300/70">Passport</div>
            <div className="text-base font-extrabold text-indigo-900 dark:text-indigo-200" dir="ltr">{data.passport.name || data.profile.displayName}</div>
          </div>
          <div className="text-3xl">🛂</div>
        </div>
        {stamps.length === 0 ? (
          <div className="py-3 text-center text-xs text-sketch-pencil dark:text-gray-400">
            لا أختام بعد — أكمل أول مغامرة لتحصل على ختم 🇬🇧
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {stamps.slice(0, 6).map((s) => (
              <div key={s.id} className={`p-2 text-center ${isSketch ? 'border-[2px] border-dashed border-indigo-400 rounded bg-white/50 dark:bg-dark-800/50' : 'rounded-lg border border-dashed border-indigo-300 dark:border-indigo-700 bg-white/40 dark:bg-dark-800/30'}`}>
                <div className="text-2xl">🛂</div>
                <div className="text-[9px] font-bold text-indigo-700 dark:text-indigo-300 mt-0.5" dir="ltr">{s.location}</div>
                <div className="text-[9px] text-sketch-pencil dark:text-gray-400 font-mono">{s.score}/{s.total}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link to="/passport" data-testid="link-full-passport" className={`py-2 text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${isSketch ? 'border-[2px] border-indigo-300 dark:border-indigo-700 rounded text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20' : 'border border-indigo-200 dark:border-indigo-800 rounded-lg text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'}`}>
          <Stamp className="w-3.5 h-3.5" />
          الجواز الكامل
        </Link>
        <Link to="/adventure" className={`py-2 text-xs font-bold transition-all flex items-center justify-center gap-1.5 text-white ${isSketch ? 'bg-indigo-500 border-[2px] border-indigo-700 rounded' : 'bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg'}`}>
          <Plane className="w-3.5 h-3.5" />
          ختم جديد
        </Link>
      </div>
    </div>
  );
};

// ---------------- Smart Picks ----------------
const SKILL_TO_COURSE_TYPES: Record<string, string[]> = {
  conversation: ['conversation', 'speaking'],
  grammar: ['grammar'],
  writing: ['business', 'writing'],
  listening: ['conversation', 'listening'],
  vocabulary: ['general', 'vocabulary'],
  reading: ['business', 'general'],
};

const SmartPicks: React.FC<{ data: DashboardData; selectedSkill: string | null; onClearSkill: () => void }> = ({ data, selectedSkill, onClearSkill }) => {
  const { isSketch, card } = useCard();
  const { ebooks } = data.recommendations;
  const skillLabel = selectedSkill ? data.skills.find((s) => s.key === selectedSkill)?.label : null;
  const wantedTypes = selectedSkill ? (SKILL_TO_COURSE_TYPES[selectedSkill] || []) : [];

  const courses = useMemo(() => {
    const list = [...data.recommendations.courses];
    if (!selectedSkill) return list;
    return list.sort((a, b) => {
      const aMatch = a.courseType && wantedTypes.includes(a.courseType.toLowerCase()) ? 1 : 0;
      const bMatch = b.courseType && wantedTypes.includes(b.courseType.toLowerCase()) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [data.recommendations.courses, selectedSkill, wantedTypes]);

  const articles = useMemo(() => {
    const list = [...data.recommendations.articles];
    if (!selectedSkill) return list;
    const skillKeyword = (skillLabel || '').toLowerCase();
    return list.sort((a, b) => {
      const aHit = (a.titleAr + ' ' + (a.excerptAr || '')).toLowerCase().includes(skillKeyword) ? 1 : 0;
      const bHit = (b.titleAr + ' ' + (b.excerptAr || '')).toLowerCase().includes(skillKeyword) ? 1 : 0;
      return bHit - aHit;
    });
  }, [data.recommendations.articles, selectedSkill, skillLabel]);

  return (
    <div className={`${card} p-5 sm:p-6`} data-testid="card-recommendations">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-yellow-500" />
          <h3 className="text-base sm:text-lg font-bold text-sketch-ink dark:text-white font-cairo">مختارات لك</h3>
        </div>
        {selectedSkill && skillLabel && (
          <button
            type="button"
            onClick={onClearSkill}
            data-testid="badge-skill-filter"
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300 hover:bg-primary-200 transition-colors"
          >
            تركيز: {skillLabel} <X className="w-3 h-3" />
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {courses.slice(0, 2).map((c) => (
          <Link key={c.id} to={c.slug ? `/courses/${c.slug}` : '/services'} className={`p-3 transition-all ${isSketch ? 'border-[2px] border-gray-200 dark:border-dark-600 rounded hover:border-primary-400' : 'border border-gray-200/60 dark:border-dark-600 rounded-xl hover:border-primary-300 hover:shadow-md'}`} data-testid={`rec-course-${c.id}`}>
            <div className="flex items-center gap-2 mb-1.5">
              <GraduationCap className="w-4 h-4 text-primary-500" />
              <span className="text-[10px] uppercase tracking-wider text-primary-600 dark:text-primary-400 font-bold">كورس</span>
            </div>
            <div className="text-sm font-bold text-sketch-ink dark:text-white line-clamp-2">{c.nameAr}</div>
            {c.descriptionAr && <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-1 line-clamp-2">{c.descriptionAr}</div>}
          </Link>
        ))}
        {ebooks.slice(0, 2).map((e) => (
          <Link key={e.id} to={`/ebooks/${e.slug}`} className={`p-3 transition-all ${isSketch ? 'border-[2px] border-gray-200 dark:border-dark-600 rounded hover:border-emerald-400' : 'border border-gray-200/60 dark:border-dark-600 rounded-xl hover:border-emerald-300 hover:shadow-md'}`} data-testid={`rec-ebook-${e.id}`}>
            <div className="flex items-center gap-2 mb-1.5">
              <BookOpen className="w-4 h-4 text-emerald-500" />
              <span className="text-[10px] uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">كتاب</span>
            </div>
            <div className="text-sm font-bold text-sketch-ink dark:text-white line-clamp-2">{e.titleAr}</div>
            {e.shortDescriptionAr && <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-1 line-clamp-2">{e.shortDescriptionAr}</div>}
          </Link>
        ))}
        {articles.slice(0, 2).map((a) => (
          <Link key={a.id} to={`/guide/${a.slug}`} className={`p-3 transition-all ${isSketch ? 'border-[2px] border-gray-200 dark:border-dark-600 rounded hover:border-violet-400' : 'border border-gray-200/60 dark:border-dark-600 rounded-xl hover:border-violet-300 hover:shadow-md'}`} data-testid={`rec-article-${a.id}`}>
            <div className="flex items-center gap-2 mb-1.5">
              <BookOpen className="w-4 h-4 text-violet-500" />
              <span className="text-[10px] uppercase tracking-wider text-violet-600 dark:text-violet-400 font-bold">مقالة</span>
              {a.readingTimeMinutes && <span className="text-[10px] text-sketch-pencil dark:text-gray-500">· {a.readingTimeMinutes} د</span>}
            </div>
            <div className="text-sm font-bold text-sketch-ink dark:text-white line-clamp-2">{a.titleAr}</div>
            {a.excerptAr && <div className="text-xs text-sketch-pencil dark:text-gray-400 mt-1 line-clamp-2">{a.excerptAr}</div>}
          </Link>
        ))}
      </div>
    </div>
  );
};

// ---------------- Floating Mentor ----------------
function buildDailyTip(data: DashboardData): string {
  const name = (data.profile.displayName || '').split(' ')[0] || 'صديقي';
  const streak = data.profile.streakDays || 0;
  const weakest = data.skills.find((s) => s.key === data.weakestSkill?.key) || null;
  const nextCourse = data.recommendations?.courses?.[0];
  const parts: string[] = [`أهلاً ${name}!`];
  if (streak > 0) parts.push(`سلسلتك الآن ${streak} ${streak === 1 ? 'يوم' : 'أيام'} متتالية — حافظ عليها 🔥`);
  if (weakest && weakest.value < 60) parts.push(`نصيحة اليوم: ركّز على مهارة "${weakest.label}" — مستواك فيها ${weakest.value}%.`);
  if (nextCourse?.nameAr) parts.push(`اقترح أن تبدأ بـ: ${nextCourse.nameAr}.`);
  parts.push('اسألني عن أي كلمة أو قاعدة، أو خطتك القادمة.');
  return parts.join(' ');
}

const FloatingMentor: React.FC<{ data: DashboardData }> = ({ data }) => {
  const { isSketch } = useCard();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  const [chat, setChat] = useState<Array<{ role: 'user' | 'bot'; text: string }>>(() => [
    { role: 'bot', text: buildDailyTip(data) },
  ]);
  const [loading, setLoading] = useState(false);
  const [tipFetched, setTipFetched] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Replace the local fallback tip with a real AI-generated daily tip from
  // the server. Runs once on mount; falls back silently to the local tip.
  useEffect(() => {
    if (tipFetched) return;
    setTipFetched(true);
    (async () => {
      try {
        const res = await fetch('/api/student/mentor/daily-tip', { credentials: 'include' });
        if (!res.ok) return;
        const json = await res.json();
        if (json?.reply) {
          setChat((c) => [{ role: 'bot', text: json.reply }, ...c.slice(1)]);
        }
      } catch {}
    })();
  }, [tipFetched]);

  const send = async () => {
    const text = msg.trim();
    if (!text || loading) return;
    setMsg('');
    setChat((c) => [...c, { role: 'user', text }]);
    setLoading(true);
    try {
      const res = await fetch('/api/student/mentor/chat', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'تعذر الرد');
      setChat((c) => [...c, { role: 'bot', text: data.reply || '...' }]);
    } catch {
      setChat((c) => [...c, { role: 'bot', text: 'عذراً، صار خطأ. حاول مرة أخرى بعد قليل.' }]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }), 80);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="افتح المرشد الذكي"
        data-testid="button-open-mentor"
        className={`fixed bottom-6 left-6 z-40 w-14 h-14 flex items-center justify-center text-white shadow-xl hover:scale-105 transition-all ${isSketch ? 'bg-primary-500 border-[2.5px] border-primary-700 rounded shadow-[3px_3px_0_rgba(44,62,80,0.25)]' : 'bg-gradient-to-br from-primary-500 to-blue-600 rounded-full shadow-[0_8px_24px_-4px_rgba(52,152,219,0.5)]'}`}
      >
        <MessageCircle className="w-6 h-6" />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/30 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 60, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 60, scale: 0.95 }}
              className={`fixed bottom-6 left-6 right-6 sm:left-6 sm:right-auto sm:w-[380px] z-50 ${isSketch ? 'bg-white dark:bg-dark-800 border-[2.5px] border-gray-300 dark:border-dark-600 rounded shadow-[6px_6px_0_rgba(44,62,80,0.20)]' : 'bg-white dark:bg-dark-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-dark-600'} flex flex-col max-h-[70vh]`}
              dir="rtl"
              data-testid="panel-mentor"
            >
              <div className={`flex items-center justify-between p-4 ${isSketch ? 'border-b-[2.5px] border-gray-300 dark:border-dark-600' : 'border-b border-gray-200 dark:border-dark-600'}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-9 h-9 flex items-center justify-center text-white ${isSketch ? 'bg-primary-500 border-[2px] border-primary-700 rounded' : 'bg-gradient-to-br from-primary-500 to-blue-600 rounded-lg'}`}>
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-sketch-ink dark:text-white">ساعد — مرشدك الذكي</div>
                    <div className="text-[10px] text-emerald-600">متاح الآن</div>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} aria-label="إغلاق" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
                {chat.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[85%] px-3 py-2 text-sm ${m.role === 'user' ? (isSketch ? 'bg-primary-500 text-white border-[2px] border-primary-700 rounded' : 'bg-primary-500 text-white rounded-2xl rounded-bl-sm') : (isSketch ? 'bg-gray-100 dark:bg-dark-700 text-sketch-ink dark:text-gray-100 border-[2px] border-gray-300 dark:border-dark-600 rounded' : 'bg-gray-100 dark:bg-dark-700 text-sketch-ink dark:text-gray-100 rounded-2xl rounded-br-sm')}`}>
                      <div className="whitespace-pre-wrap leading-relaxed">{m.text}</div>
                      {m.role === 'bot' && typeof window !== 'undefined' && 'speechSynthesis' in window && (
                        <button
                          type="button"
                          onClick={() => {
                            try {
                              window.speechSynthesis.cancel();
                              const u = new SpeechSynthesisUtterance(m.text);
                              u.lang = 'ar-SA';
                              u.rate = 0.95;
                              window.speechSynthesis.speak(u);
                            } catch {}
                          }}
                          aria-label="استمع للرد"
                          data-testid={`button-mentor-tts-${i}`}
                          className="mt-1 text-[10px] inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 dark:text-primary-400"
                        >
                          <Volume2 className="w-3 h-3" /> استمع
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex justify-end">
                    <div className={`px-3 py-2 ${isSketch ? 'bg-gray-100 border-[2px] border-gray-300 rounded' : 'bg-gray-100 dark:bg-dark-700 rounded-2xl'}`}>
                      <Loader2 className="w-4 h-4 animate-spin text-primary-500" />
                    </div>
                  </div>
                )}
              </div>

              <div className={`p-3 ${isSketch ? 'border-t-[2.5px] border-gray-300 dark:border-dark-600' : 'border-t border-gray-200 dark:border-dark-600'} flex items-center gap-2`}>
                <input
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                  placeholder="اكتب سؤالك..."
                  data-testid="input-mentor-message"
                  className={`flex-1 px-3 py-2 text-sm bg-gray-50 dark:bg-dark-900 outline-none ${isSketch ? 'border-[2px] border-gray-300 dark:border-dark-600 rounded focus:border-primary-500' : 'border border-gray-200 dark:border-dark-600 rounded-lg focus:border-primary-500'}`}
                />
                <button
                  onClick={send}
                  disabled={loading || !msg.trim()}
                  data-testid="button-send-mentor"
                  className={`shrink-0 w-9 h-9 flex items-center justify-center text-white disabled:opacity-50 ${isSketch ? 'bg-primary-500 border-[2px] border-primary-700 rounded' : 'bg-primary-500 rounded-lg'}`}
                  aria-label="إرسال"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

// ---------------- Main Page ----------------
const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading, logout } = useStudentAuth();
  const { isSketch } = useCard();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [questPending, setQuestPending] = useState<string | null>(null);
  const [savingWord, setSavingWord] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Send the student's IANA timezone so daily quests roll over at LOCAL midnight,
  // not UTC midnight. Falls back to undefined on older browsers (server then uses UTC).
  const studentTz = useMemo(() => {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; }
  }, []);

  const tzHeaders = (extra?: Record<string, string>): Record<string, string> => ({
    ...(extra || {}),
    ...(studentTz ? { 'x-student-tz': studentTz } : {}),
  });

  const fetchDashboard = async () => {
    try {
      setError('');
      const res = await fetch('/api/student/dashboard', { credentials: 'include', headers: tzHeaders() });
      if (res.status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'فشل تحميل اللوحة');
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchDashboard();
  }, [isAuthenticated]);

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 2400);
  };

  const completeQuest = async (q: Quest) => {
    if (q.done) return;
    setQuestPending(q.id);
    try {
      const res = await fetch('/api/student/quests/complete', {
        method: 'POST',
        credentials: 'include',
        headers: tzHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ questId: q.id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      showToast(`+${json.xpGained || q.xp} XP — أحسنت!`);
      await fetchDashboard();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'تعذر تسجيل المهمة');
    } finally {
      setQuestPending(null);
    }
  };

  const saveWord = async (w: { en: string; ar: string; example: string }) => {
    setSavingWord(true);
    try {
      const res = await fetch('/api/student/words/save', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(w),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message);
      showToast('تمت إضافة الكلمة لقاموسك');
      await fetchDashboard();
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'تعذر الحفظ');
    } finally {
      setSavingWord(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  if (authLoading || loading) {
    return (
      <div className={`min-h-screen ${isSketch ? 'bg-sketch-paper dark:bg-dark-900' : 'bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-dark-900 dark:via-dark-900 dark:to-dark-800'}`} dir="rtl">
        <PublicNavbar pageContext="utility" />
        <div className="flex items-center justify-center min-h-[70vh]" data-testid="state-loading">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-primary-500" />
            <span className="text-sm text-sketch-pencil dark:text-gray-400">جاري تحميل لوحتك...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`min-h-screen ${isSketch ? 'bg-sketch-paper dark:bg-dark-900' : 'bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-dark-900'}`} dir="rtl">
        <PublicNavbar pageContext="utility" />
        <div className="flex items-center justify-center min-h-[70vh] px-4" data-testid="state-error">
          <div className="text-center max-w-md">
            <div className="text-5xl mb-3">😕</div>
            <div className="text-lg font-bold text-sketch-ink dark:text-white mb-2">{error || 'تعذر تحميل البيانات'}</div>
            <button onClick={fetchDashboard} className="px-4 py-2 bg-primary-500 text-white rounded font-bold inline-flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> حاول مرة أخرى
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isSketch ? 'bg-sketch-paper dark:bg-dark-900' : 'bg-gradient-to-br from-blue-50/40 via-white to-indigo-50/40 dark:from-dark-900 dark:via-dark-900 dark:to-dark-800'}`} dir="rtl" data-testid="page-student-dashboard">
      <PublicNavbar pageContext="utility" showRegisterButton={false} showHomeButton />
      <main className="pt-20 pb-24 px-3 sm:px-4 max-w-6xl mx-auto" id="main-content">
        <div className="space-y-4 sm:space-y-5">
          <OnboardingBanner data={data} />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
            <div className="lg:col-span-2 space-y-4 sm:space-y-5">
              <WelcomeCard data={data} onLogout={handleLogout} />
              <SkillsCompass data={data} selectedSkill={selectedSkill} onSelectSkill={setSelectedSkill} />
              <DailyQuests data={data} onComplete={completeQuest} pending={questPending} />
              <SmartPicks data={data} selectedSkill={selectedSkill} onClearSkill={() => setSelectedSkill(null)} />
            </div>
            <div className="space-y-4 sm:space-y-5">
              <JourneyMap data={data} />
              <WordOfDay data={data} onSave={saveWord} saving={savingWord} />
              <PassportPreview data={data} />
              <AchievementsWall data={data} />
              <ContinueLearning data={data} />
            </div>
          </div>
        </div>
      </main>

      <FloatingMentor data={data} />

      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast-wrap"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50"
            data-testid="toast"
          >
            <div className={`relative px-4 py-2.5 text-sm font-bold text-white shadow-xl ${isSketch ? 'bg-emerald-500 border-[2px] border-emerald-700 rounded shadow-[3px_3px_0_rgba(44,62,80,0.20)]' : 'bg-emerald-500 rounded-xl shadow-[0_10px_30px_-5px_rgba(16,185,129,0.5)]'}`}>
              {toast}
              {toast.includes('XP') && (
                <span className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5].map((i) => {
                    const angle = (i / 6) * Math.PI * 2;
                    const dx = Math.cos(angle) * 60;
                    const dy = Math.sin(angle) * 40;
                    return (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, opacity: 1, scale: 0.6 }}
                        animate={{ x: dx, y: dy, opacity: 0, scale: 1.2 }}
                        transition={{ duration: 0.9, ease: 'easeOut' }}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-amber-300"
                      >
                        <Sparkles className="w-4 h-4 drop-shadow" />
                      </motion.span>
                    );
                  })}
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StudentDashboard;
