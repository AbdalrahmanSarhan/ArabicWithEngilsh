import type { Express, Response } from "express";
import crypto from "crypto";
import { db } from "../db";
import {
  studentProfiles,
  registrations,
  discoverySubmissions,
  adventureResults,
  adventures,
  courses,
  ebooks,
  articles,
  payments,
} from "@shared/schema";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { requireStudentAuth, type StudentRequest } from "./studentAuth";
import { chatWithAI } from "../utils/aiService";
import rateLimit from "express-rate-limit";
import type { StudentProfile } from "@shared/models/studentAuth";

const SKILL_KEYS = ["vocabulary", "grammar", "listening", "conversation", "reading", "writing"] as const;
type SkillKey = typeof SKILL_KEYS[number];

const SKILL_LABELS: Record<SkillKey, string> = {
  vocabulary: "المفردات",
  grammar: "القواعد",
  listening: "الاستماع",
  conversation: "المحادثة",
  reading: "القراءة",
  writing: "الكتابة",
};

const LEVEL_BASE: Record<string, number> = {
  beginner: 18,
  elementary: 32,
  intermediate: 55,
  advanced: 78,
  fluent: 88,
};

// Map adventure scenario.skillCategories (English keys) → 6-skill compass key
const ADVENTURE_EN_TO_SKILL: Record<string, SkillKey> = {
  vocabulary: "vocabulary",
  grammar: "grammar",
  conversation: "conversation",
  politeness: "conversation",
  negotiation: "conversation",
  emergency: "listening",
  listening: "listening",
  reading: "reading",
  writing: "writing",
};

// Map Arabic labels actually stored in adventure_results.strengths/weaknesses (from server/routes/adventure.ts skillLabels)
const ADVENTURE_AR_TO_SKILL: Record<string, SkillKey> = {
  "القواعد": "grammar",
  "المفردات": "vocabulary",
  "المحادثة": "conversation",
  "الأدب واللباقة": "conversation",
  "التفاوض": "conversation",
  "حالات الطوارئ": "listening",
};

function mapAdventureLabel(label: string): SkillKey | undefined {
  if (!label) return undefined;
  const trimmed = String(label).trim();
  const ar = ADVENTURE_AR_TO_SKILL[trimmed];
  if (ar) return ar;
  return ADVENTURE_EN_TO_SKILL[trimmed.toLowerCase()];
}

interface JourneyStation {
  id: string;
  label: string;
  href: string;
  status: "done" | "current" | "next" | "future";
}

// Real Discovery goal values: career | abroad | conversation | ielts | kids
const GOAL_TO_JOURNEY: Record<string, { current: string; next: string; final: { label: string; href: string } }> = {
  career: { current: "إنجليزي العمل", next: "محطة المقابلات والاجتماعات", final: { label: "وظيفة باللغتين", href: "/services" } },
  abroad: { current: "أكاديمي للسفر", next: "محطة IELTS / TOEFL", final: { label: "السفر بثقة", href: "/services" } },
  conversation: { current: "اكتشف اللغة", next: "محطة المحادثة الحرة", final: { label: "محادث طليق", href: "/services" } },
  ielts: { current: "تحضير IELTS", next: "محطة الاختبار النهائي", final: { label: "نتيجة IELTS عالية", href: "/services" } },
  kids: { current: "تعلم مع الأطفال", next: "محطة القراءة الممتعة", final: { label: "طفل قارئ بالإنجليزية", href: "/services" } },
};

// Real course types: foundation | kids | assessment | business | embassy | ielts | conversation
const GOAL_TO_COURSE_TYPES: Record<string, string[]> = {
  career: ["business", "foundation"],
  abroad: ["ielts", "embassy", "foundation"],
  conversation: ["conversation", "foundation"],
  ielts: ["ielts", "foundation"],
  kids: ["kids"],
};

const WORD_BANK: Array<{ en: string; ar: string; example: string }> = [
  { en: "Adventure", ar: "مغامرة", example: "Every day is a new adventure." },
  { en: "Discover", ar: "يكتشف", example: "Let's discover something new today." },
  { en: "Journey", ar: "رحلة", example: "Learning is a long journey." },
  { en: "Brilliant", ar: "رائع / لامع", example: "What a brilliant idea!" },
  { en: "Confident", ar: "واثق", example: "Speak with a confident voice." },
  { en: "Curious", ar: "فضولي", example: "Stay curious — keep asking questions." },
  { en: "Honest", ar: "صادق", example: "Honest feedback helps us grow." },
  { en: "Patient", ar: "صبور", example: "Be patient with yourself while learning." },
  { en: "Generous", ar: "كريم", example: "He was generous with his time." },
  { en: "Brave", ar: "شجاع", example: "It's brave to speak in another language." },
  { en: "Improve", ar: "يُحسّن", example: "I want to improve my pronunciation." },
  { en: "Practice", ar: "يتمرن", example: "Practice makes progress." },
  { en: "Achieve", ar: "يحقق", example: "You can achieve your goals step by step." },
  { en: "Encourage", ar: "يشجع", example: "Encourage your friends to learn with you." },
  { en: "Celebrate", ar: "يحتفل", example: "Celebrate every small win." },
  { en: "Respond", ar: "يرد", example: "Try to respond in full sentences." },
  { en: "Whisper", ar: "يهمس", example: "She whispered the answer in my ear." },
  { en: "Pronounce", ar: "ينطق", example: "How do you pronounce this word?" },
  { en: "Translate", ar: "يترجم", example: "Don't translate every single word." },
  { en: "Memorize", ar: "يحفظ", example: "Try to memorize five words a day." },
  { en: "Sentence", ar: "جملة", example: "Build one new sentence a day." },
  { en: "Vocabulary", ar: "مفردات", example: "Your vocabulary is growing fast." },
  { en: "Grammar", ar: "قواعد", example: "Grammar gives your words a shape." },
  { en: "Pronunciation", ar: "النطق", example: "Pronunciation improves with listening." },
  { en: "Routine", ar: "روتين", example: "Make English part of your daily routine." },
  { en: "Schedule", ar: "جدول", example: "Add 10 minutes of English to your schedule." },
  { en: "Mistake", ar: "خطأ", example: "Mistakes are proof you are trying." },
  { en: "Progress", ar: "تقدم", example: "Progress, not perfection." },
  { en: "Goal", ar: "هدف", example: "Set a small goal for this week." },
  { en: "Reward", ar: "مكافأة", example: "Give yourself a reward for finishing." },
];

// YYYY-MM-DD in the student's IANA timezone so daily quests refresh at the
// student's local midnight, not UTC.
function dateKey(d: Date = new Date(), timeZone?: string): string {
  if (timeZone) {
    try {
      // 'en-CA' formats dates as YYYY-MM-DD natively
      return new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(d);
    } catch {
      // fall through to UTC
    }
  }
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Pull and sanitize the IANA timezone the client sent (header or query). */
function readClientTimezone(req: StudentRequest): string | undefined {
  const raw = (req.header("x-student-tz") || (req.query?.tz as string) || "").toString().trim();
  if (!raw) return undefined;
  // IANA tz: letters, digits, '/', '_', '+', '-'. Reject anything else.
  if (!/^[A-Za-z0-9_+\-/]{1,64}$/.test(raw)) return undefined;
  return raw;
}

function hashSeed(s: string): number {
  const h = crypto.createHash("sha256").update(s).digest();
  return h.readUInt32BE(0);
}

function pickWord(email: string, tz?: string): typeof WORD_BANK[number] {
  const seed = hashSeed(`${email}|${dateKey(new Date(), tz)}`);
  return WORD_BANK[seed % WORD_BANK.length];
}

function clamp(v: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, v));
}

interface DiscoveryRow {
  id: string;
  email: string;
  name: string | null;
  level: string | null;
  goal: string | null;
  createdAt: Date | null;
}

interface RegistrationRow {
  id: string;
  email: string;
  fullName: string | null;
  courseType: string | null;
  packageType: string | null;
  status: string | null;
  createdAt: Date | null;
}

interface AdventureRow {
  id: string;
  adventureId: string | null;
  email: string | null;
  name: string | null;
  score: number | null;
  totalQuestions: number | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  recommendedCourseIds: string[] | null;
  recommendedEbookIds: string[] | null;
  relatedArticleIds: string[] | null;
  completedAt: Date | null;
  createdAt: Date | null;
}

interface AdventureCatalogRow {
  id: string;
  slug: string;
  titleAr: string;
  toCity: string;
  stampLocationLabel: string;
  heroImage: string | null;
  sortOrder: number;
}

interface PaymentRow {
  id: string;
  registrationId: string | null;
  status: string | null;
  createdAt: Date | null;
}

interface AggregatedSources {
  discovery: DiscoveryRow | null;
  registrations: RegistrationRow[];
  adventures: AdventureRow[];
  payments: PaymentRow[];
  adventureCatalog: AdventureCatalogRow[];
}

async function loadSources(email: string): Promise<AggregatedSources> {
  const [discoveryArr, regsList, advList, advCatalog] = await Promise.all([
    db.select({
      id: discoverySubmissions.id,
      email: discoverySubmissions.email,
      name: discoverySubmissions.name,
      level: discoverySubmissions.level,
      goal: discoverySubmissions.goal,
      createdAt: discoverySubmissions.createdAt,
    }).from(discoverySubmissions).where(eq(discoverySubmissions.email, email)).orderBy(desc(discoverySubmissions.createdAt)).limit(1).catch((): DiscoveryRow[] => []),
    db.select({
      id: registrations.id,
      email: registrations.email,
      fullName: registrations.fullName,
      courseType: registrations.courseType,
      packageType: registrations.packageType,
      status: registrations.status,
      createdAt: registrations.createdAt,
    }).from(registrations).where(eq(registrations.email, email)).orderBy(desc(registrations.createdAt)).catch((): RegistrationRow[] => []),
    db.select({
      id: adventureResults.id,
      adventureId: adventureResults.adventureId,
      email: adventureResults.email,
      name: adventureResults.name,
      score: adventureResults.score,
      totalQuestions: adventureResults.totalQuestions,
      strengths: adventureResults.strengths,
      weaknesses: adventureResults.weaknesses,
      recommendedCourseIds: adventureResults.recommendedCourseIds,
      recommendedEbookIds: adventureResults.recommendedEbookIds,
      relatedArticleIds: adventureResults.relatedArticleIds,
      completedAt: adventureResults.completedAt,
      createdAt: adventureResults.createdAt,
    }).from(adventureResults).where(eq(adventureResults.email, email)).orderBy(desc(adventureResults.createdAt)).catch((): AdventureRow[] => []),
    db.select({
      id: adventures.id,
      slug: adventures.slug,
      titleAr: adventures.titleAr,
      toCity: adventures.toCity,
      stampLocationLabel: adventures.stampLocationLabel,
      heroImage: adventures.heroImage,
      sortOrder: adventures.sortOrder,
    }).from(adventures).where(eq(adventures.isActive, true)).orderBy(asc(adventures.sortOrder)).catch((): AdventureCatalogRow[] => []),
  ]);
  const discovery = discoveryArr[0] || null;
  let payList: PaymentRow[] = [];
  if (regsList.length > 0) {
    const regIds = regsList.map((r) => r.id);
    payList = await db.select({
      id: payments.id,
      registrationId: payments.registrationId,
      status: payments.status,
      createdAt: payments.createdAt,
    }).from(payments).where(inArray(payments.registrationId, regIds)).orderBy(desc(payments.createdAt)).catch((): PaymentRow[] => []);
  }
  return { discovery, registrations: regsList, adventures: advList, payments: payList, adventureCatalog: advCatalog };
}

function computeSkills(src: AggregatedSources): Record<SkillKey, number> {
  const base = src.discovery?.level && LEVEL_BASE[src.discovery.level] !== undefined
    ? LEVEL_BASE[src.discovery.level]
    : 25;
  const skills: Record<SkillKey, number> = {
    vocabulary: base,
    grammar: base,
    listening: base - 4,
    conversation: base - 6,
    reading: base + 4,
    writing: base - 2,
  };

  for (const adv of src.adventures) {
    const total = adv.totalQuestions || 1;
    const score = adv.score || 0;
    const accuracy = score / total; // 0..1
    const overallBoost = Math.round((accuracy - 0.5) * 16); // -8..+8
    for (const k of SKILL_KEYS) skills[k] = clamp(skills[k] + overallBoost);

    const strengths = Array.isArray(adv.strengths) ? adv.strengths : [];
    const weaknesses = Array.isArray(adv.weaknesses) ? adv.weaknesses : [];
    for (const s of strengths) {
      const k = mapAdventureLabel(s);
      if (k) skills[k] = clamp(skills[k] + 8);
    }
    for (const w of weaknesses) {
      const k = mapAdventureLabel(w);
      if (k) skills[k] = clamp(skills[k] - 5);
    }
  }

  if (src.registrations.length > 0) {
    for (const k of SKILL_KEYS) skills[k] = clamp(skills[k] + 4);
  }
  if (src.payments.some((p) => p.status === "completed" || p.status === "approved")) {
    for (const k of SKILL_KEYS) skills[k] = clamp(skills[k] + 6);
  }

  for (const k of SKILL_KEYS) skills[k] = clamp(Math.round(skills[k]));
  return skills;
}

function nextStation(src: AggregatedSources, skills: Record<SkillKey, number>): {
  current: string; next: string; progressPct: number;
  stations: JourneyStation[];
} {
  const goal = (src.discovery?.goal || "").toLowerCase();
  const entry = GOAL_TO_JOURNEY[goal] || GOAL_TO_JOURNEY.conversation;
  const avg = SKILL_KEYS.reduce((s, k) => s + skills[k], 0) / SKILL_KEYS.length;

  // Build a clickable, ordered station list reflecting the student's progress.
  const stations: JourneyStation[] = [
    {
      id: "discover",
      label: "اكتشاف المستوى",
      href: "/discover",
      status: src.discovery ? "done" : "current",
    },
    {
      id: "adventure",
      label: "مغامرة لندن",
      href: "/adventure",
      status: src.adventures.length > 0 ? "done" : (src.discovery ? "current" : "next"),
    },
    {
      id: "course",
      label: entry.current,
      href: src.registrations.length > 0 ? "/dashboard" : "/services",
      status: src.registrations.length > 0 ? "current" : "next",
    },
    {
      id: "next-stage",
      label: entry.next,
      href: "/services",
      status: src.registrations.length > 0 ? "next" : "future",
    },
    {
      id: "final",
      label: entry.final.label,
      href: entry.final.href,
      status: "future",
    },
  ];

  return {
    current: entry.current,
    next: entry.next,
    progressPct: Math.round(avg),
    stations,
  };
}

// Maps the badge IDs that `studentProfileSync` writes to `unlocked_badges`
// onto the UI badge IDs surfaced here, so the persisted set is the single
// source of truth and any future sync-only badge stays visible.
const SYNC_TO_UI_BADGE: Record<string, string> = {
  discovery_complete: "discovery",
  first_adventure: "adventure_first",
  adventure_explorer: "adventure_pro",
  enrolled_student: "registered",
};

function deriveBadges(profile: StudentProfile, src: AggregatedSources): Array<{ id: string; title: string; desc: string; unlocked: boolean; icon: string }> {
  const hasReg = src.registrations.length > 0;
  const adventuresDone = src.adventures.length;
  const xp = profile.xp || 0;
  const streak = profile.streakDays || 0;
  const stored = new Set<string>(Array.isArray(profile.unlockedBadges) ? profile.unlockedBadges : []);
  const storedUi = new Set<string>();
  stored.forEach((id) => { storedUi.add(SYNC_TO_UI_BADGE[id] || id); });
  const ui = (id: string, derived: boolean) => derived || storedUi.has(id);
  return [
    { id: "welcome", title: "بداية الرحلة", desc: "سجلت دخولك للوحة لأول مرة", icon: "Sparkles", unlocked: true },
    { id: "discovery", title: "اكتشفت مستواك", desc: "أكملت اختبار اكتشاف المستوى", icon: "Compass", unlocked: ui("discovery", !!src.discovery) },
    { id: "adventure_first", title: "أول مغامرة", desc: "أكملت أول مغامرة تعليمية", icon: "Plane", unlocked: ui("adventure_first", adventuresDone >= 1) },
    { id: "adventure_pro", title: "مغامر محترف", desc: "أكملت 3 مغامرات", icon: "Award", unlocked: ui("adventure_pro", adventuresDone >= 3) },
    { id: "registered", title: "طالب رسمي", desc: "سجّلت في كورس", icon: "GraduationCap", unlocked: ui("registered", hasReg) },
    { id: "xp_100", title: "100 XP", desc: "جمعت أول 100 نقطة", icon: "Star", unlocked: ui("xp_100", xp >= 100) },
    { id: "xp_500", title: "500 XP", desc: "وصلت إلى 500 نقطة", icon: "Trophy", unlocked: ui("xp_500", xp >= 500) },
    { id: "streak_3", title: "3 أيام متتالية", desc: "تعلمت 3 أيام بدون توقف", icon: "Flame", unlocked: ui("streak_3", streak >= 3) },
    { id: "streak_7", title: "أسبوع كامل", desc: "حافظت على 7 أيام متتالية", icon: "Flame", unlocked: ui("streak_7", streak >= 7) },
  ];
}

interface CourseRec {
  id: string; slug: string | null; nameAr: string; nameEn: string;
  descriptionAr: string | null; level: string | null; courseType: string | null;
  icon: string | null; iconColor: string | null; isFeatured: boolean | null;
}
interface EbookRec {
  id: string; slug: string; titleAr: string;
  shortDescriptionAr: string | null; icon: string | null; iconColor: string | null;
}
interface ArticleRec {
  id: string; slug: string; titleAr: string;
  excerptAr: string | null; coverImage: string | null; level: string | null;
  readingTimeMinutes: number | null;
}

async function loadRecommendations(src: AggregatedSources, skills: Record<SkillKey, number>) {
  // Skip slugless courses — the public course page is /courses/:slug.
  const courseRowsRaw = await db.select({
    id: courses.id, slug: courses.slug, nameAr: courses.nameAr, nameEn: courses.nameEn,
    descriptionAr: courses.descriptionAr, level: courses.level, courseType: courses.courseType,
    icon: courses.icon, iconColor: courses.iconColor, isFeatured: courses.isFeatured,
  }).from(courses).where(eq(courses.isActive, true)).limit(40).catch((): CourseRec[] => []);
  const courseRows = courseRowsRaw.filter((c) => !!c.slug).slice(0, 20);

  const ebookRows = await db.select({
    id: ebooks.id, slug: ebooks.slug, titleAr: ebooks.titleAr,
    shortDescriptionAr: ebooks.shortDescriptionAr, icon: ebooks.icon, iconColor: ebooks.iconColor,
  }).from(ebooks).where(eq(ebooks.isActive, true)).orderBy(desc(ebooks.isFeatured)).limit(6).catch((): EbookRec[] => []);

  const articleRows = await db.select({
    id: articles.id, slug: articles.slug, titleAr: articles.titleAr,
    excerptAr: articles.excerptAr, coverImage: articles.coverImage, level: articles.level,
    readingTimeMinutes: articles.readingTimeMinutes,
  }).from(articles).where(eq(articles.status, "published")).orderBy(desc(articles.publishedAt)).limit(20).catch((): ArticleRec[] => []);

  const goal = (src.discovery?.goal || "").toLowerCase();
  const level = (src.discovery?.level || "").toLowerCase();
  const weakest = SKILL_KEYS.reduce((min, k) => skills[k] < skills[min] ? k : min, SKILL_KEYS[0]);
  const wantedTypes = GOAL_TO_COURSE_TYPES[goal] || [];

  // Reuse the Adventure recommendation pipeline. Adventure submissions persist
  // recommendedCourseIds / recommendedEbookIds / relatedArticleIds (server/routes/adventure.ts);
  // give those a strong positive boost so the dashboard "smart picks" stay
  // consistent with what the student already saw on /adventure/results.
  const advCourseIds = new Set<string>();
  const advEbookIds = new Set<string>();
  const advArticleIds = new Set<string>();
  for (const a of src.adventures) {
    (a.recommendedCourseIds || []).forEach((id) => advCourseIds.add(id));
    (a.recommendedEbookIds || []).forEach((id) => advEbookIds.add(id));
    (a.relatedArticleIds || []).forEach((id) => advArticleIds.add(id));
  }

  const scoredCourses = courseRows.map((c) => {
    let score = 0;
    if (advCourseIds.has(c.id)) score += 25;
    const ct = (c.courseType || "").toLowerCase();
    if (ct && wantedTypes.includes(ct)) score += 10;
    if (level && c.level && (c.level.toLowerCase() === level || c.level.toLowerCase() === "all")) score += 6;
    if (weakest === "conversation" && ct === "conversation") score += 6;
    if (weakest === "writing" && ct === "business") score += 4;
    if (c.isFeatured) score += 2;
    return { course: c, score };
  }).sort((a, b) => b.score - a.score).slice(0, 4).map((x) => x.course);

  const scoredEbooks = ebookRows.map((e) => {
    let score = advEbookIds.has(e.id) ? 25 : 0;
    return { ebook: e, score };
  }).sort((a, b) => b.score - a.score).slice(0, 4).map((x) => x.ebook);

  const scoredArticles = articleRows.map((a) => {
    let score = advArticleIds.has(a.id) ? 25 : 0;
    if (level && (a.level?.toLowerCase() === level || a.level?.toLowerCase() === "all")) score += 5;
    return { article: a, score };
  }).sort((a, b) => b.score - a.score).slice(0, 4).map((x) => x.article);

  return {
    courses: scoredCourses,
    ebooks: scoredEbooks,
    articles: scoredArticles,
    weakestSkill: weakest,
  };
}

interface DailyQuest { id: string; title: string; desc: string; xp: number; href?: string; action?: string }

function buildDailyQuests(email: string, profile: StudentProfile, _src: AggregatedSources, tz?: string): Array<DailyQuest & { done: boolean }> {
  const today = dateKey(new Date(), tz);
  const completedToday = new Set(
    (profile.completedQuests || [])
      .filter((q) => q.date === today)
      .map((q) => q.questId)
  );
  const seed = hashSeed(`${email}|${today}|quests`);

  const word = pickWord(email, tz);
  const pool: DailyQuest[] = [
    { id: "word", title: "احفظ كلمة اليوم", desc: `${word.en} = ${word.ar}`, xp: 10, action: "save-word" },
    { id: "read", title: "اقرأ مقالاً قصيراً", desc: "اختر مقالاً من قسم الدليل واقرأه كاملاً", xp: 15, href: "/guide" },
    { id: "adventure", title: "تابع مغامرتك", desc: "أكمل مشهداً واحداً من مغامرة لندن", xp: 20, href: "/adventure" },
    { id: "discover", title: "حدّث اكتشاف مستواك", desc: "أعد اختبار اكتشاف المستوى لتقييم تقدمك", xp: 10, href: "/discover" },
    { id: "speak", title: "تكلم بصوت عالٍ", desc: "كرّر جملة كلمة اليوم 5 مرات بصوت واضح", xp: 10, action: "self-check" },
    { id: "review", title: "راجع كلمة محفوظة", desc: "افتح إحدى كلماتك المحفوظة وابنِ بها جملة", xp: 10, action: "self-check" },
  ];

  const picked: DailyQuest[] = [pool[0]];
  const rest = pool.slice(1);
  for (let i = 0; i < 2 && rest.length > 0; i++) {
    const idx = (seed + i * 7) % rest.length;
    const item = rest.splice(idx, 1)[0];
    if (item) picked.push(item);
  }
  return picked.map((q) => ({ ...q, done: completedToday.has(q.id) }));
}

function nextLevelInfo(xp: number) {
  const thresholds = [0, 100, 250, 500, 750, 1000, 1300, 1600, 2000, 2500];
  let level = 1;
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i]) level = i + 1;
  }
  const nextThr = thresholds[level] ?? thresholds[thresholds.length - 1] + 500;
  const prevThr = thresholds[level - 1] ?? 0;
  const pct = Math.round(((xp - prevThr) / Math.max(1, nextThr - prevThr)) * 100);
  return { level, xpToNext: Math.max(0, nextThr - xp), progressPct: clamp(pct, 0, 100), nextThr };
}

const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 8, message: { message: "كثير من الطلبات للمرشد" } });

const VALID_CONTENT_TYPES = new Set(["course", "ebook", "article", "adventure"]);

export function registerStudentDashboardRoutes(app: Express): void {
  app.get("/api/student/dashboard", requireStudentAuth, async (req: StudentRequest, res: Response) => {
    try {
      const email = req.studentEmail!;
      const [profile] = await db.select().from(studentProfiles).where(eq(studentProfiles.email, email));
      if (!profile) return res.status(404).json({ message: "الملف غير موجود" });

      const tz = readClientTimezone(req);
      const src = await loadSources(email);
      const skills = computeSkills(src);
      const journey = nextStation(src, skills);
      const badges = deriveBadges(profile, src);
      const recs = await loadRecommendations(src, skills);
      const quests = buildDailyQuests(email, profile, src, tz);
      const level = nextLevelInfo(profile.xp || 0);
      const word = pickWord(email, tz);

      // Continue learning: real lastSeenContent first, else last registration's course
      // (resolve to a real course slug, never to the bare /services list), else first recommendation.
      let continueItem: { type: string; id: string; slug?: string; title?: string; subtitle?: string; at?: string } | null = profile.lastSeenContent || null;
      if (!continueItem && src.registrations[0]) {
        const reg = src.registrations[0];
        const matchingCourse = reg.courseType
          ? recs.courses.find((c) => (c.courseType || "").toLowerCase() === reg.courseType!.toLowerCase())
          : null;
        if (matchingCourse) {
          continueItem = {
            type: "course",
            id: matchingCourse.id,
            slug: matchingCourse.slug || "",
            title: matchingCourse.nameAr,
            subtitle: reg.packageType ? `الباقة: ${reg.packageType}` : undefined,
          };
        }
      }
      if (!continueItem && recs.courses[0]) {
        const c = recs.courses[0];
        continueItem = { type: "course", id: c.id, slug: c.slug || "", title: c.nameAr };
      }

      const advProgress = src.adventures.length > 0 ? {
        count: src.adventures.length,
        latest: src.adventures[0],
      } : null;

      res.json({
        profile: {
          email: profile.email,
          displayName: profile.displayName,
          xp: profile.xp,
          streakDays: profile.streakDays,
          level,
          isOnboarded: !!src.discovery || !!src.adventures.length || !!src.registrations.length,
          hasDiscovery: !!src.discovery,
          hasAdventure: src.adventures.length > 0,
          hasRegistration: src.registrations.length > 0,
        },
        skills: SKILL_KEYS.map((k) => ({ key: k, label: SKILL_LABELS[k], value: skills[k] })),
        skillLabels: SKILL_LABELS,
        weakestSkill: { key: recs.weakestSkill, label: SKILL_LABELS[recs.weakestSkill] },
        journey,
        badges,
        quests,
        wordOfDay: word,
        savedWords: (profile.savedWords || []).slice(0, 12),
        continueItem,
        adventureProgress: advProgress,
        recommendations: { courses: recs.courses, ebooks: recs.ebooks, articles: recs.articles },
        passport: (() => {
          const catalogById = new Map(src.adventureCatalog.map((c) => [c.id, c]));
          const completedAdventureIds = new Set(
            src.adventures.map((a) => a.adventureId).filter((id): id is string => !!id),
          );
          const stamps = src.adventures.map((a) => {
            const cat = a.adventureId ? catalogById.get(a.adventureId) : undefined;
            return {
              id: a.id,
              adventureId: a.adventureId,
              slug: cat?.slug || null,
              title: cat?.titleAr || "مغامرة",
              cityName: cat?.toCity || "",
              location: cat?.stampLocationLabel || "ADVENTURE",
              score: a.score || 0,
              total: a.totalQuestions || 0,
              date: a.completedAt || a.createdAt,
              heroImage: cat?.heroImage || null,
            };
          });
          const lockedAdventures = src.adventureCatalog
            .filter((c) => !completedAdventureIds.has(c.id))
            .map((c) => ({
              id: c.id,
              slug: c.slug,
              title: c.titleAr,
              cityName: c.toCity,
              location: c.stampLocationLabel,
              heroImage: c.heroImage || null,
            }));
          return { name: profile.displayName, stamps, lockedAdventures };
        })(),
        meta: { fetchedAt: new Date().toISOString() },
      });
    } catch (e) {
      console.error("[student-dashboard] error:", e);
      res.status(500).json({ message: "حدث خطأ في تحميل اللوحة" });
    }
  });

  app.post("/api/student/quests/complete", requireStudentAuth, async (req: StudentRequest, res: Response) => {
    try {
      const email = req.studentEmail!;
      const questId = String(req.body?.questId || "").slice(0, 50);
      if (!questId) return res.status(400).json({ message: "معرف المهمة مطلوب" });

      const [profile] = await db.select().from(studentProfiles).where(eq(studentProfiles.email, email));
      if (!profile) return res.status(404).json({ message: "الملف غير موجود" });

      const tz = readClientTimezone(req);
      const today = dateKey(new Date(), tz);
      const existing = profile.completedQuests || [];
      if (existing.some((q) => q.date === today && q.questId === questId)) {
        return res.json({ message: "تم بالفعل اليوم", xp: profile.xp, streakDays: profile.streakDays });
      }

      const quests = buildDailyQuests(email, profile, await loadSources(email), tz);
      const q = quests.find((x) => x.id === questId);
      if (!q) return res.status(400).json({ message: "المهمة غير موجودة لليوم" });
      const xpGain = q.xp;

      const newCompleted = [...existing, { date: today, questId, xp: xpGain }].slice(-200);

      let streak = profile.streakDays || 0;
      const last = profile.lastActiveOn || "";
      if (last !== today) {
        const yesterday = dateKey(new Date(Date.now() - 24 * 60 * 60 * 1000), tz);
        streak = last === yesterday ? streak + 1 : 1;
      }

      const newXp = (profile.xp || 0) + xpGain;
      await db.update(studentProfiles).set({
        completedQuests: newCompleted,
        xp: newXp,
        streakDays: streak,
        lastActiveOn: today,
        updatedAt: new Date(),
      }).where(eq(studentProfiles.email, email));

      res.json({ message: "أحسنت!", xpGained: xpGain, xp: newXp, streakDays: streak });
    } catch (e) {
      console.error("[student-dashboard] complete-quest error:", e);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.post("/api/student/words/save", requireStudentAuth, async (req: StudentRequest, res: Response) => {
    try {
      const email = req.studentEmail!;
      const en = String(req.body?.en || "").slice(0, 80);
      const ar = String(req.body?.ar || "").slice(0, 200);
      const example = String(req.body?.example || "").slice(0, 300);
      if (!en || !ar) return res.status(400).json({ message: "الكلمة مطلوبة" });

      const [profile] = await db.select().from(studentProfiles).where(eq(studentProfiles.email, email));
      if (!profile) return res.status(404).json({ message: "الملف غير موجود" });
      const saved = profile.savedWords || [];
      if (saved.some((w) => w.en.toLowerCase() === en.toLowerCase())) {
        return res.json({ message: "محفوظة مسبقاً", savedWords: saved.slice(0, 12) });
      }
      const next = [{ en, ar, example, at: new Date().toISOString() }, ...saved].slice(0, 100);
      await db.update(studentProfiles).set({ savedWords: next, updatedAt: new Date() }).where(eq(studentProfiles.email, email));
      res.json({ message: "تمت الإضافة", savedWords: next.slice(0, 12) });
    } catch (e) {
      console.error("[student-dashboard] save-word error:", e);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  // Real "continue from where you left off" tracking — pages POST here on view
  app.post("/api/student/track-content", requireStudentAuth, async (req: StudentRequest, res: Response) => {
    try {
      const email = req.studentEmail!;
      const type = String(req.body?.type || "").trim().toLowerCase();
      const id = String(req.body?.id || "").slice(0, 100);
      const slug = String(req.body?.slug || "").slice(0, 200);
      const title = String(req.body?.title || "").slice(0, 200);
      if (!VALID_CONTENT_TYPES.has(type)) {
        return res.status(400).json({ message: "نوع المحتوى غير صالح" });
      }
      if (!id && !slug) {
        return res.status(400).json({ message: "id أو slug مطلوب" });
      }
      const lastSeenContent = { type, id, slug, title, at: new Date().toISOString() };
      await db.update(studentProfiles)
        .set({ lastSeenContent, updatedAt: new Date() })
        .where(eq(studentProfiles.email, email));
      res.json({ message: "ok", lastSeenContent });
    } catch (e) {
      console.error("[student-dashboard] track-content error:", e);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.get("/api/student/mentor/daily-tip", aiLimiter, requireStudentAuth, async (req: StudentRequest, res: Response) => {
    try {
      const email = req.studentEmail!;
      const src = await loadSources(email);
      const [profile] = await db.select().from(studentProfiles).where(eq(studentProfiles.email, email));
      const skills = computeSkills(src);
      const weakest = SKILL_KEYS.reduce((min, k) => skills[k] < skills[min] ? k : min, SKILL_KEYS[0]);
      const recs = await loadRecommendations(src, skills);
      const topCourse = recs.courses[0]?.nameAr || "";

      const context = [
        `اسم الطالب: ${profile?.displayName || ""}`,
        `المستوى: ${src.discovery?.level || "غير محدد"}`,
        `الهدف: ${src.discovery?.goal || "غير محدد"}`,
        `XP: ${profile?.xp || 0}`,
        `أيام متتالية: ${profile?.streakDays || 0}`,
        `أضعف مهارة: ${SKILL_LABELS[weakest]} (${skills[weakest]}%)`,
        `أعلى توصية: ${topCourse}`,
      ].join("\n");

      const prompt = `بناءً على بيانات الطالب التالية، اكتب نصيحة يومية واحدة قصيرة (3-4 أسطر) تحييه باسمه، تذكر سلسلة أيامه إن وُجدت، تقترح خطوة تركز على أضعف مهارة، وتختم بسؤال تحفيزي. لا تستخدم قوائم.\n\n${context}`;
      const systemBoost = `أنت "ساعد"، مرشد دافئ ومشجع لطلاب منصة "عربي مع إنجليزي". تتحدث بالعربية بأسلوب ودود قصير وعملي.`;
      const reply = await chatWithAI(prompt, systemBoost);
      res.json({ reply });
    } catch (e) {
      console.error("[student-dashboard] daily-tip error:", e);
      res.status(500).json({ message: "تعذر تحميل نصيحة اليوم" });
    }
  });

  app.post("/api/student/mentor/chat", aiLimiter, requireStudentAuth, async (req: StudentRequest, res: Response) => {
    try {
      const email = req.studentEmail!;
      const message = String(req.body?.message || "").slice(0, 1500);
      if (!message) return res.status(400).json({ message: "الرسالة مطلوبة" });

      const src = await loadSources(email);
      const [profile] = await db.select().from(studentProfiles).where(eq(studentProfiles.email, email));
      const skills = computeSkills(src);
      const weakest = SKILL_KEYS.reduce((min, k) => skills[k] < skills[min] ? k : min, SKILL_KEYS[0]);

      const context = [
        `اسم الطالب: ${profile?.displayName || ""}`,
        `المستوى المعلن: ${src.discovery?.level || "غير محدد"}`,
        `الهدف من الإنجليزي: ${src.discovery?.goal || "غير محدد"}`,
        `XP الحالي: ${profile?.xp || 0}`,
        `أيام متتالية: ${profile?.streakDays || 0}`,
        `أضعف مهارة: ${SKILL_LABELS[weakest]}`,
        `عدد المغامرات المكتملة: ${src.adventures.length}`,
        `هل سجل في كورس: ${src.registrations.length > 0 ? "نعم" : "لا"}`,
      ].join("\n");

      const systemBoost = `أنت "ساعد"، مرشد لطيف ومشجع لطلاب منصة "عربي مع إنجليزي". تتحدث بالعربية بأسلوب ودود قصير وعملي. ركز على التشجيع والخطوات الصغيرة. لا تتجاوز 6 أسطر إلا إذا طُلب التفصيل.`;
      const reply = await chatWithAI(message, `${systemBoost}\n\n--- بيانات الطالب ---\n${context}`);
      res.json({ reply });
    } catch (e) {
      console.error("[student-dashboard] mentor error:", e);
      res.status(500).json({ message: "حدث خطأ في المرشد" });
    }
  });
}
