import type { Express, Response } from "express";
import crypto from "crypto";
import { db } from "../db";
import {
  studentProfiles,
  registrations,
  discoverySubmissions,
  adventureResults,
  courses,
  ebooks,
  articles,
  payments,
} from "@shared/schema";
import { desc, eq, inArray } from "drizzle-orm";
import { requireStudentAuth } from "./studentAuth";
import { chatWithAI } from "../utils/aiService";
import rateLimit from "express-rate-limit";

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

const ADVENTURE_SKILL_MAP: Record<string, SkillKey> = {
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

function dateKey(d = new Date()): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function hashSeed(s: string): number {
  const h = crypto.createHash("sha256").update(s).digest();
  return h.readUInt32BE(0);
}

function pickWord(email: string): typeof WORD_BANK[number] {
  const seed = hashSeed(`${email}|${dateKey()}`);
  return WORD_BANK[seed % WORD_BANK.length];
}

function clamp(v: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, v));
}

interface AggregatedSources {
  discovery: any | null;
  registrations: any[];
  adventures: any[];
  payments: any[];
}

async function loadSources(email: string): Promise<AggregatedSources> {
  const [discovery, regsList, advList] = await Promise.all([
    db.select().from(discoverySubmissions).where(eq(discoverySubmissions.email, email)).orderBy(desc(discoverySubmissions.createdAt)).limit(1).then((r) => r[0] || null).catch(() => null),
    db.select().from(registrations).where(eq(registrations.email, email)).orderBy(desc(registrations.createdAt)).catch(() => []),
    db.select().from(adventureResults).where(eq(adventureResults.email, email)).orderBy(desc(adventureResults.createdAt)).catch(() => []),
  ]);
  let payList: any[] = [];
  if (regsList.length > 0) {
    const regIds = regsList.map((r: any) => r.id);
    payList = await db.select().from(payments).where(inArray(payments.registrationId, regIds)).orderBy(desc(payments.createdAt)).catch(() => []);
  }
  return { discovery, registrations: regsList, adventures: advList, payments: payList };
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

  // Adventure boost: adjust by score & strengths/weaknesses
  for (const adv of src.adventures) {
    const total = adv.totalQuestions || 1;
    const score = adv.score || 0;
    const accuracy = score / total; // 0..1
    const overallBoost = Math.round((accuracy - 0.5) * 16); // -8..+8
    for (const k of SKILL_KEYS) skills[k] = clamp(skills[k] + overallBoost);

    const strengths: string[] = Array.isArray(adv.strengths) ? adv.strengths : [];
    const weaknesses: string[] = Array.isArray(adv.weaknesses) ? adv.weaknesses : [];
    for (const s of strengths) {
      const k = ADVENTURE_SKILL_MAP[String(s).toLowerCase()] as SkillKey | undefined;
      if (k) skills[k] = clamp(skills[k] + 8);
    }
    for (const w of weaknesses) {
      const k = ADVENTURE_SKILL_MAP[String(w).toLowerCase()] as SkillKey | undefined;
      if (k) skills[k] = clamp(skills[k] - 5);
    }
  }

  // Registration provides confidence boost
  if (src.registrations.length > 0) {
    for (const k of SKILL_KEYS) skills[k] = clamp(skills[k] + 4);
  }
  // Approved payment indicates active learner
  if (src.payments.some((p: any) => p.status === "completed" || p.status === "approved")) {
    for (const k of SKILL_KEYS) skills[k] = clamp(skills[k] + 6);
  }

  for (const k of SKILL_KEYS) skills[k] = clamp(Math.round(skills[k]));
  return skills;
}

function nextStation(src: AggregatedSources, skills: Record<SkillKey, number>): { current: string; next: string; progressPct: number } {
  const goal = src.discovery?.goal as string | undefined;
  const map: Record<string, { current: string; next: string }> = {
    travel: { current: "أساسيات الإنجليزي", next: "محطة السفر بثقة" },
    work: { current: "إنجليزي العمل", next: "محطة المقابلات والاجتماعات" },
    study: { current: "أكاديمي", next: "محطة IELTS / TOEFL" },
    exam: { current: "تحضير الاختبار", next: "محطة الاختبار النهائي" },
    business: { current: "إنجليزي الأعمال", next: "محطة العروض والمفاوضات" },
    fun: { current: "اكتشف اللغة", next: "محطة المحادثة الحرة" },
  };
  const entry = (goal && map[goal]) || { current: "اكتشف اللغة", next: "محطة المحادثة الحرة" };
  const avg = SKILL_KEYS.reduce((s, k) => s + skills[k], 0) / SKILL_KEYS.length;
  return { ...entry, progressPct: Math.round(avg) };
}

function deriveBadges(profile: any, src: AggregatedSources): Array<{ id: string; title: string; desc: string; unlocked: boolean; icon: string }> {
  const hasReg = src.registrations.length > 0;
  const adventuresDone = src.adventures.length;
  const xp = profile?.xp || 0;
  const streak = profile?.streakDays || 0;
  const all = [
    { id: "welcome", title: "بداية الرحلة", desc: "سجلت دخولك للوحة لأول مرة", icon: "Sparkles", unlocked: true },
    { id: "discovery", title: "اكتشفت مستواك", desc: "أكملت اختبار اكتشاف المستوى", icon: "Compass", unlocked: !!src.discovery },
    { id: "adventure_first", title: "أول مغامرة", desc: "أكملت أول مغامرة تعليمية", icon: "Plane", unlocked: adventuresDone >= 1 },
    { id: "adventure_pro", title: "مغامر محترف", desc: "أكملت 3 مغامرات", icon: "Award", unlocked: adventuresDone >= 3 },
    { id: "registered", title: "طالب رسمي", desc: "سجّلت في كورس", icon: "GraduationCap", unlocked: hasReg },
    { id: "xp_100", title: "100 XP", desc: "جمعت أول 100 نقطة", icon: "Star", unlocked: xp >= 100 },
    { id: "xp_500", title: "500 XP", desc: "وصلت إلى 500 نقطة", icon: "Trophy", unlocked: xp >= 500 },
    { id: "streak_3", title: "3 أيام متتالية", desc: "تعلمت 3 أيام بدون توقف", icon: "Flame", unlocked: streak >= 3 },
    { id: "streak_7", title: "أسبوع كامل", desc: "حافظت على 7 أيام متتالية", icon: "Flame", unlocked: streak >= 7 },
  ];
  return all;
}

async function loadRecommendations(src: AggregatedSources, skills: Record<SkillKey, number>) {
  const courseRows = await db.select({
    id: courses.id, slug: courses.slug, nameAr: courses.nameAr, nameEn: courses.nameEn,
    descriptionAr: courses.descriptionAr, level: courses.level, courseType: courses.courseType,
    icon: courses.icon, iconColor: courses.iconColor, isFeatured: courses.isFeatured,
  }).from(courses).where(eq(courses.isActive, true)).limit(20).catch(() => []);

  const ebookRows = await db.select({
    id: ebooks.id, slug: ebooks.slug, titleAr: ebooks.titleAr,
    shortDescriptionAr: ebooks.shortDescriptionAr, icon: ebooks.icon, iconColor: ebooks.iconColor,
  }).from(ebooks).where(eq(ebooks.isActive, true)).orderBy(desc(ebooks.isFeatured)).limit(6).catch(() => []);

  const articleRows = await db.select({
    id: articles.id, slug: articles.slug, titleAr: articles.titleAr,
    excerptAr: articles.excerptAr, coverImage: articles.coverImage, level: articles.level,
    readingTimeMinutes: articles.readingTimeMinutes,
  }).from(articles).where(eq(articles.status, "published")).orderBy(desc(articles.publishedAt)).limit(20).catch(() => []);

  // Score courses by goal/level affinity
  const goal = (src.discovery?.goal as string) || "";
  const level = (src.discovery?.level as string) || "";
  const weakest = SKILL_KEYS.reduce((min, k) => skills[k] < skills[min] ? k : min, SKILL_KEYS[0]);

  const scoredCourses = courseRows.map((c: any) => {
    let score = 0;
    if (goal && c.courseType && c.courseType.toLowerCase().includes(goal)) score += 10;
    if (level && c.level && c.level.toLowerCase() === level) score += 8;
    if (weakest === "conversation" && c.courseType?.toLowerCase().includes("conv")) score += 6;
    if (weakest === "writing" && c.courseType?.toLowerCase().includes("business")) score += 4;
    if (c.isFeatured) score += 2;
    return { ...c, _score: score };
  }).sort((a: any, b: any) => b._score - a._score).slice(0, 4);

  const scoredArticles = articleRows.map((a: any) => {
    let score = 0;
    if (level && (a.level === level || a.level === "all")) score += 5;
    return { ...a, _score: score };
  }).sort((a: any, b: any) => b._score - a._score).slice(0, 4);

  return {
    courses: scoredCourses.map(({ _score, ...c }: any) => c),
    ebooks: ebookRows.slice(0, 4),
    articles: scoredArticles.map(({ _score, ...a }: any) => a),
    weakestSkill: weakest,
  };
}

function buildDailyQuests(email: string, profile: any, _src: AggregatedSources): Array<{ id: string; title: string; desc: string; xp: number; href?: string; action?: string; done: boolean }> {
  const today = dateKey();
  const completedToday = new Set(
    (profile?.completedQuests || [])
      .filter((q: any) => q.date === today)
      .map((q: any) => q.questId)
  );
  const seed = hashSeed(`${email}|${today}|quests`);

  const word = pickWord(email);
  const pool: Array<{ id: string; title: string; desc: string; xp: number; href?: string; action?: string }> = [
    { id: "word", title: "احفظ كلمة اليوم", desc: `${word.en} = ${word.ar}`, xp: 10, action: "save-word" },
    { id: "read", title: "اقرأ مقالاً قصيراً", desc: "اختر مقالاً من قسم الدليل واقرأه كاملاً", xp: 15, href: "/guide" },
    { id: "adventure", title: "تابع مغامرتك", desc: "أكمل مشهداً واحداً من مغامرة لندن", xp: 20, href: "/adventure" },
    { id: "discover", title: "حدّث اكتشاف مستواك", desc: "أعد اختبار اكتشاف المستوى لتقييم تقدمك", xp: 10, href: "/discover" },
    { id: "speak", title: "تكلم بصوت عالٍ", desc: "كرّر جملة كلمة اليوم 5 مرات بصوت واضح", xp: 10, action: "self-check" },
    { id: "review", title: "راجع كلمة محفوظة", desc: "افتح إحدى كلماتك المحفوظة وابنِ بها جملة", xp: 10, action: "self-check" },
  ];

  // pick 3 deterministic + always include "word"
  const picked: typeof pool = [pool[0]];
  const rest = pool.slice(1);
  for (let i = 0; i < 2; i++) {
    const idx = (seed + i * 7) % rest.length;
    const item = rest.splice(idx % rest.length, 1)[0];
    if (item) picked.push(item);
  }
  return picked.map((q) => ({ ...q, done: completedToday.has(q.id) }));
}

function nextLevelInfo(xp: number) {
  // Levels: 0-99 = 1, 100-249 = 2, 250-499 = 3, then +250 each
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

export function registerStudentDashboardRoutes(app: Express): void {
  app.get("/api/student/dashboard", requireStudentAuth as any, async (req: any, res: Response) => {
    try {
      const email: string = req.studentEmail;
      const [profile] = await db.select().from(studentProfiles).where(eq(studentProfiles.email, email));
      if (!profile) return res.status(404).json({ message: "الملف غير موجود" });

      const src = await loadSources(email);
      const skills = computeSkills(src);
      const journey = nextStation(src, skills);
      const badges = deriveBadges(profile, src);
      const recs = await loadRecommendations(src, skills);
      const quests = buildDailyQuests(email, profile, src);
      const level = nextLevelInfo(profile.xp || 0);
      const word = pickWord(email);

      // Continue learning: prefer last seen, else last registration's course, else first recommendation
      let continueItem: any = profile.lastSeenContent || null;
      if (!continueItem && src.registrations[0]) {
        const reg = src.registrations[0];
        continueItem = {
          type: "course",
          id: "",
          slug: "",
          title: reg.courseType ? `كورس ${reg.courseType}` : "كورسك المسجَّل",
          subtitle: `الباقة: ${reg.packageType || ""}`,
        };
      }
      if (!continueItem && recs.courses[0]) {
        const c = recs.courses[0];
        continueItem = { type: "course", id: c.id, slug: c.slug, title: c.nameAr };
      }

      // Adventure progress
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
        weakestSkill: { key: recs.weakestSkill, label: SKILL_LABELS[recs.weakestSkill as SkillKey] },
        journey,
        badges,
        quests,
        wordOfDay: word,
        savedWords: (profile.savedWords || []).slice(0, 12),
        continueItem,
        adventureProgress: advProgress,
        recommendations: { courses: recs.courses, ebooks: recs.ebooks, articles: recs.articles },
        passport: {
          name: profile.displayName,
          stamps: src.adventures.map((a: any) => ({
            id: a.id,
            location: "LONDON",
            score: a.score,
            total: a.totalQuestions,
            date: a.completedAt || a.createdAt,
          })),
        },
        meta: { fetchedAt: new Date().toISOString() },
      });
    } catch (e) {
      console.error("[student-dashboard] error:", e);
      res.status(500).json({ message: "حدث خطأ في تحميل اللوحة" });
    }
  });

  app.post("/api/student/quests/complete", requireStudentAuth as any, async (req: any, res: Response) => {
    try {
      const email: string = req.studentEmail;
      const questId = String(req.body?.questId || "").slice(0, 50);
      if (!questId) return res.status(400).json({ message: "معرف المهمة مطلوب" });

      const [profile] = await db.select().from(studentProfiles).where(eq(studentProfiles.email, email));
      if (!profile) return res.status(404).json({ message: "الملف غير موجود" });

      const today = dateKey();
      const existing = (profile.completedQuests || []) as any[];
      if (existing.some((q) => q.date === today && q.questId === questId)) {
        return res.json({ message: "تم بالفعل اليوم", xp: profile.xp, streakDays: profile.streakDays });
      }

      // determine xp from quest pool — re-build to get xp for this quest
      const quests = buildDailyQuests(email, profile, await loadSources(email));
      const q = quests.find((x) => x.id === questId);
      const xpGain = q?.xp || 5;

      const newCompleted = [...existing, { date: today, questId, xp: xpGain }].slice(-200);

      // Streak: last active was yesterday → +1; today already → unchanged; else reset to 1
      let streak = profile.streakDays || 0;
      const last = profile.lastActiveOn || "";
      if (last === today) {
        // already counted today
      } else {
        const yesterday = dateKey(new Date(Date.now() - 24 * 60 * 60 * 1000));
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

  app.post("/api/student/words/save", requireStudentAuth as any, async (req: any, res: Response) => {
    try {
      const email: string = req.studentEmail;
      const en = String(req.body?.en || "").slice(0, 80);
      const ar = String(req.body?.ar || "").slice(0, 200);
      const example = String(req.body?.example || "").slice(0, 300);
      if (!en || !ar) return res.status(400).json({ message: "الكلمة مطلوبة" });

      const [profile] = await db.select().from(studentProfiles).where(eq(studentProfiles.email, email));
      if (!profile) return res.status(404).json({ message: "الملف غير موجود" });
      const saved = (profile.savedWords || []) as any[];
      if (saved.some((w) => w.en.toLowerCase() === en.toLowerCase())) {
        return res.json({ message: "محفوظة مسبقاً", savedWords: saved });
      }
      const next = [{ en, ar, example, at: new Date().toISOString() }, ...saved].slice(0, 100);
      await db.update(studentProfiles).set({ savedWords: next, updatedAt: new Date() }).where(eq(studentProfiles.email, email));
      res.json({ message: "تمت الإضافة", savedWords: next.slice(0, 12) });
    } catch (e) {
      console.error("[student-dashboard] save-word error:", e);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.post("/api/student/mentor/chat", aiLimiter, requireStudentAuth as any, async (req: any, res: Response) => {
    try {
      const email: string = req.studentEmail;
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
        `أضعف مهارة: ${SKILL_LABELS[weakest as SkillKey]}`,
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
