import type { Express, RequestHandler } from "express";
import { db } from "../db";
import { adventures, adventureScenarios, adventureResults, adventureStarts, courses, ebooks, articles } from "@shared/schema";
import { syncStudentProfileBackground } from "../services/studentProfileSync";
import type { AdventureOption } from "@shared/schema";
import { desc, eq, asc, sql, count, and, isNull } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";
import { autoAddToCrm } from "../utils/crmAutoAdd";
import { pool } from "../db";
import { textToSpeech } from "../replit_integrations/audio/client";
import { createHash } from "crypto";
import { existsSync, mkdirSync, writeFileSync, readFileSync } from "fs";
import { join } from "path";

interface SubmittedAnswer {
  scenarioId: string;
  selectedOption: number;
  isCorrect?: boolean;
  category?: string;
}

async function resolveAdventure(slug?: string) {
  if (slug && slug.trim()) {
    const [adv] = await db.select().from(adventures).where(eq(adventures.slug, slug.trim()));
    if (adv) return adv;
  }
  const [defaultAdv] = await db.select().from(adventures).where(eq(adventures.isDefault, true)).limit(1);
  if (defaultAdv) return defaultAdv;
  const [first] = await db.select().from(adventures).where(eq(adventures.isActive, true)).orderBy(asc(adventures.sortOrder)).limit(1);
  return first || null;
}

export function registerAdventureRoutes(app: Express): void {

  const handleConfig: RequestHandler = async (req, res) => {
    try {
      const adv = await resolveAdventure(req.params.slug);
      if (!adv) {
        return res.status(404).json({ message: "Adventure not found" });
      }
      const scenarios = await db.select().from(adventureScenarios)
        .where(and(eq(adventureScenarios.isActive, true), eq(adventureScenarios.adventureId, adv.id)))
        .orderBy(asc(adventureScenarios.sortOrder));

      const sanitized = scenarios.map(s => ({
        ...s,
        options: (s.options as AdventureOption[]).map(({ isCorrect, ...opt }) => opt),
      }));
      res.json({ adventure: adv, scenarios: sanitized });
    } catch (error) {
      console.error("Error fetching adventure config:", error);
      res.status(500).json({ message: "Failed to fetch adventure" });
    }
  };
  app.get("/api/adventure/config", handleConfig);
  app.get("/api/adventure/config/:slug", handleConfig);

  app.get("/api/adventure/scenarios", async (req, res) => {
    try {
      const slug = typeof req.query.slug === "string" ? req.query.slug : undefined;
      const adv = await resolveAdventure(slug);
      const where = adv
        ? and(eq(adventureScenarios.isActive, true), eq(adventureScenarios.adventureId, adv.id))
        : eq(adventureScenarios.isActive, true);
      const scenarios = await db.select().from(adventureScenarios)
        .where(where)
        .orderBy(asc(adventureScenarios.sortOrder));

      const sanitized = scenarios.map(s => ({
        ...s,
        options: (s.options as AdventureOption[]).map(({ isCorrect, ...opt }) => opt),
      }));
      res.json(sanitized);
    } catch (error) {
      console.error("Error fetching adventure scenarios:", error);
      res.status(500).json({ message: "Failed to fetch scenarios" });
    }
  });

  app.post("/api/adventure/check", async (req, res) => {
    try {
      const { scenarioId, selectedOption, typedAnswer, selfAttest } = req.body;
      if (!scenarioId) {
        return res.status(400).json({ message: "Missing fields" });
      }
      const [scenario] = await db.select().from(adventureScenarios).where(eq(adventureScenarios.id, scenarioId));
      if (!scenario) {
        return res.status(404).json({ message: "Scenario not found" });
      }
      const opts = scenario.options as AdventureOption[];
      const qType = (scenario.questionType || "mcq") as string;
      const correctIndex = opts.findIndex(o => o.isCorrect);
      const correctOpt = opts[correctIndex];

      const norm = (s: string) =>
        String(s || "")
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s]/gu, "")
          .replace(/\s+/g, " ")
          .trim();

      if (qType === "writing") {
        const expected = norm(scenario.expectedAnswerEn || correctOpt?.textEn || "");
        const got = norm(String(typedAnswer || ""));
        if (!got) return res.status(400).json({ message: "Missing answer" });
        // Require either exact match OR very-close match: same word count and
        // ≥80% shared word overlap — prevents trivially short answers like "I"
        // from passing via substring fallback.
        let isCorrect = expected.length > 0 && got === expected;
        if (!isCorrect && expected.length > 0) {
          const expWords = expected.split(" ").filter(Boolean);
          const gotWords = got.split(" ").filter(Boolean);
          if (gotWords.length >= Math.max(2, Math.floor(expWords.length * 0.7))
              && gotWords.length <= expWords.length + 2) {
            const expSet = new Set(expWords);
            const overlap = gotWords.filter(w => expSet.has(w)).length;
            if (overlap / expWords.length >= 0.8) isCorrect = true;
          }
        }
        return res.json({
          isCorrect,
          correctIndex,
          correctAnswer: correctOpt?.textEn || scenario.expectedAnswerEn || "",
          feedbacks: opts.map(o => ({
            feedbackEn: o.feedbackEn,
            feedbackAr: o.feedbackAr,
            isCorrect: o.isCorrect,
          })),
        });
      }

      if (qType === "speaking") {
        const isCorrect = selfAttest === true || (typeof typedAnswer === "string" && norm(typedAnswer).length > 0
          && norm(typedAnswer) === norm(scenario.listenPromptEn || correctOpt?.textEn || ""));
        return res.json({
          isCorrect,
          correctIndex,
          correctAnswer: scenario.listenPromptEn || correctOpt?.textEn || "",
          feedbacks: opts.map(o => ({
            feedbackEn: o.feedbackEn,
            feedbackAr: o.feedbackAr,
            isCorrect: o.isCorrect,
          })),
        });
      }

      // mcq, listening, reading — all use selectedOption
      if (typeof selectedOption !== "number") {
        return res.status(400).json({ message: "Missing fields" });
      }
      if (selectedOption < 0 || selectedOption >= opts.length) {
        return res.status(400).json({ message: "Invalid option" });
      }
      const isCorrect = opts[selectedOption]?.isCorrect === true;
      res.json({
        isCorrect,
        correctIndex,
        feedbacks: opts.map(o => ({
          feedbackEn: o.feedbackEn,
          feedbackAr: o.feedbackAr,
          isCorrect: o.isCorrect,
        })),
      });
    } catch (error) {
      console.error("Error checking adventure answer:", error);
      res.status(500).json({ message: "Failed to check answer" });
    }
  });

  app.post("/api/adventure/start", async (req, res) => {
    try {
      const { sessionId, adventureId, slug } = req.body;
      if (!sessionId || typeof sessionId !== "string" || sessionId.length > 100) {
        return res.status(400).json({ message: "Invalid session" });
      }
      let resolvedAdventureId: string | null = null;
      if (adventureId && typeof adventureId === "string") {
        resolvedAdventureId = adventureId;
      } else {
        const adv = await resolveAdventure(typeof slug === "string" ? slug : undefined);
        resolvedAdventureId = adv?.id || null;
      }
      await db.insert(adventureStarts).values({ sessionId: sessionId.trim(), adventureId: resolvedAdventureId });
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking adventure start:", error);
      res.json({ success: true });
    }
  });

  app.post("/api/adventure/submit", async (req, res) => {
    try {
      const { name, email, phone, answers, adventureId, slug } = req.body;

      if (!name || !email || !phone || !Array.isArray(answers) || answers.length === 0) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) {
        return res.status(400).json({ message: "Invalid name" });
      }
      if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Invalid email" });
      }
      if (typeof phone !== "string" || phone.trim().length < 5 || phone.trim().length > 20) {
        return res.status(400).json({ message: "Invalid phone" });
      }
      if (answers.length > 50) {
        return res.status(400).json({ message: "Too many answers" });
      }

      let adventure = null;
      if (adventureId && typeof adventureId === "string") {
        const [a] = await db.select().from(adventures).where(eq(adventures.id, adventureId));
        adventure = a || null;
      }
      if (!adventure) {
        adventure = await resolveAdventure(typeof slug === "string" ? slug : undefined);
      }
      if (!adventure) {
        return res.status(400).json({ message: "Adventure not found" });
      }

      const activeScenarios = await db.select().from(adventureScenarios)
        .where(and(eq(adventureScenarios.isActive, true), eq(adventureScenarios.adventureId, adventure.id)))
        .orderBy(asc(adventureScenarios.sortOrder));

      const scenarioMap = new Map(activeScenarios.map(s => [s.id, s]));
      const activeIds = new Set(activeScenarios.map(s => s.id));

      const skillLabels: Record<string, string> = {
        grammar: "القواعد",
        vocabulary: "المفردات",
        conversation: "المحادثة",
        politeness: "الأدب واللباقة",
        negotiation: "التفاوض",
        emergency: "حالات الطوارئ",
      };

      let computedScore = 0;
      const skillCorrect: Record<string, number> = {};
      const skillTotal: Record<string, number> = {};
      const validatedAnswers: { scenarioId: string; selectedOption: number; isCorrect: boolean; category: string }[] = [];
      const answeredIds = new Set<string>();

      for (const answer of answers) {
        if (!answer.scenarioId || typeof answer.selectedOption !== "number") continue;
        if (answeredIds.has(answer.scenarioId)) continue;
        const scenario = scenarioMap.get(answer.scenarioId);
        if (!scenario) continue;
        const opts = scenario.options as AdventureOption[];
        if (answer.selectedOption < 0 || answer.selectedOption >= opts.length) continue;

        answeredIds.add(answer.scenarioId);
        const isCorrect = opts[answer.selectedOption]?.isCorrect === true;
        validatedAnswers.push({
          scenarioId: answer.scenarioId,
          selectedOption: answer.selectedOption,
          isCorrect,
          category: scenario.titleEn,
        });
        if (isCorrect) computedScore++;

        const categories = (scenario.skillCategories as string[] | null) || ["grammar"];
        for (const cat of categories) {
          skillTotal[cat] = (skillTotal[cat] || 0) + 1;
          if (isCorrect) skillCorrect[cat] = (skillCorrect[cat] || 0) + 1;
        }
      }

      for (const id of activeIds) {
        if (!answeredIds.has(id)) {
          return res.status(400).json({ message: "يجب الإجابة على جميع المواقف" });
        }
      }

      const computedStrengths: string[] = [];
      const computedWeaknesses: string[] = [];
      for (const skill of Object.keys(skillTotal)) {
        const correct = skillCorrect[skill] || 0;
        const total = skillTotal[skill];
        const label = skillLabels[skill] || skill;
        if (correct === total) {
          computedStrengths.push(label);
        } else if (correct < total / 2) {
          computedWeaknesses.push(label);
        }
      }
      if (computedStrengths.length === 0 && computedScore > 0) {
        const best = Object.entries(skillTotal).sort(([a], [b]) => (skillCorrect[b] || 0) / skillTotal[b] - (skillCorrect[a] || 0) / skillTotal[a]);
        if (best.length > 0) computedStrengths.push(skillLabels[best[0][0]] || best[0][0]);
      }
      if (computedWeaknesses.length === 0 && computedScore < validatedAnswers.length) {
        const worst = Object.entries(skillTotal).sort(([a], [b]) => (skillCorrect[a] || 0) / skillTotal[a] - (skillCorrect[b] || 0) / skillTotal[b]);
        if (worst.length > 0) computedWeaknesses.push(skillLabels[worst[0][0]] || worst[0][0]);
      }

      const totalQuestions = validatedAnswers.length;
      if (totalQuestions === 0) {
        return res.status(400).json({ message: "No valid answers provided" });
      }

      const survivalScore = Math.round((computedScore / totalQuestions) * 100);

      const weakSkillMap = (adventure.weakSkillCourseMap as Record<string, string> | null) || {};
      const configuredCourseIds = (adventure.recommendedCourseIds as string[] | null) || [];
      const configuredEbookIds = (adventure.recommendedEbookIds as string[] | null) || [];
      const configuredArticleIds = (adventure.relatedArticleIds as string[] | null) || [];

      const weakSkillKeys: string[] = [];
      for (const skill of Object.keys(skillTotal)) {
        const correct = skillCorrect[skill] || 0;
        const total = skillTotal[skill];
        if (correct < total / 2) weakSkillKeys.push(skill);
      }

      const smartCourseIds: string[] = [];
      for (const skill of weakSkillKeys) {
        const cid = weakSkillMap[skill];
        if (cid && !smartCourseIds.includes(cid)) smartCourseIds.push(cid);
      }
      for (const cid of configuredCourseIds) {
        if (cid && !smartCourseIds.includes(cid)) smartCourseIds.push(cid);
      }

      const activeCoursesList = await db.select().from(courses).where(eq(courses.isActive, true));
      const activeCourseIdSet = new Set(activeCoursesList.map(c => c.id));
      let pickedCourseIds = smartCourseIds.filter(id => activeCourseIdSet.has(id)).slice(0, 3);
      let legacyRecommended: string | null = null;

      if (pickedCourseIds.length === 0) {
        const fallbackType = survivalScore >= 80 ? "conversation" : "foundation";
        const matched = activeCoursesList.find(c => c.courseType === fallbackType);
        if (matched) {
          pickedCourseIds = [matched.id];
          legacyRecommended = matched.id;
        } else {
          legacyRecommended = fallbackType;
        }
      } else {
        legacyRecommended = pickedCourseIds[0];
      }

      const discountPercent = Math.max(0, Math.min(90, adventure.discountPercent || 0));

      const studentEmailLc = email.toLowerCase().trim();
      const [result] = await db.insert(adventureResults).values({
        adventureId: adventure.id,
        name: name.trim(),
        email: studentEmailLc,
        phone: phone ? phone.trim() : null,
        answers: validatedAnswers,
        score: computedScore,
        totalQuestions,
        strengths: computedStrengths,
        weaknesses: computedWeaknesses,
        recommendedCourse: legacyRecommended,
        recommendedCourseIds: pickedCourseIds,
        recommendedEbookIds: configuredEbookIds,
        relatedArticleIds: configuredArticleIds,
        appliedDiscountPercent: discountPercent,
      }).returning();

      // Keep student dashboard XP/badges in sync if a profile exists.
      syncStudentProfileBackground(studentEmailLc);

      const scoreBand = survivalScore >= 85 ? "score-excellent" :
                         survivalScore >= 70 ? "score-good" :
                         survivalScore >= 50 ? "score-average" : "score-needs-work";
      const weakSkillTags = weakSkillKeys.map(k => `weak-${k}`);
      const crmTagBase = ["adventure", `adventure-${adventure.slug}`, scoreBand, ...weakSkillTags];
      const customTags = (adventure.crmTags as string[] | null) || [];
      const finalTags = Array.from(new Set([...crmTagBase, ...customTags]));

      const weakLabels = weakSkillKeys.map(k => skillLabels[k] || k).join("، ") || "—";
      autoAddToCrm({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone || null,
        source: "adventure",
        tags: finalTags,
        notes: `${adventure.titleAr} — النتيجة: ${survivalScore}% (${computedScore}/${totalQuestions})\nنقاط الضعف: ${weakLabels}\nكورسات مرشحة: ${pickedCourseIds.length}`,
      }).catch(() => {});

      res.json({
        success: true,
        result: {
          id: result.id,
          score: survivalScore,
          recommendedCourseIds: pickedCourseIds,
          strengths: computedStrengths,
          weaknesses: computedWeaknesses,
        },
      });
    } catch (error) {
      console.error("Error submitting adventure result:", error);
      res.status(500).json({ message: "Failed to save result" });
    }
  });

  app.get("/api/adventure/results/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [result] = await db.select().from(adventureResults).where(eq(adventureResults.id, id));
      if (!result) {
        return res.status(404).json({ message: "Result not found" });
      }

      const recCourseIds = (result.recommendedCourseIds as string[] | null) || [];
      const recEbookIds = (result.recommendedEbookIds as string[] | null) || [];
      const relArticleIds = (result.relatedArticleIds as string[] | null) || [];

      const allCourseIds = recCourseIds.length > 0 ? recCourseIds :
        (result.recommendedCourse ? [result.recommendedCourse] : []);

      let recommendedCourses: any[] = [];
      let courseInfo: any = null;
      if (allCourseIds.length > 0 || result.recommendedCourse) {
        const coursesList = await db.select().from(courses).where(eq(courses.isActive, true));
        recommendedCourses = allCourseIds
          .map(cid => coursesList.find(c => c.id === cid || c.courseType === cid))
          .filter(Boolean)
          .map(c => ({
            id: c!.id,
            slug: c!.slug,
            nameAr: c!.nameAr,
            courseType: c!.courseType,
            individualPrice: c!.individualPrice,
          }));
        if (result.recommendedCourse) {
          const legacy = coursesList.find(c => c.id === result.recommendedCourse || c.courseType === result.recommendedCourse);
          if (legacy) {
            courseInfo = {
              id: legacy.id,
              slug: legacy.slug,
              nameAr: legacy.nameAr,
              courseType: legacy.courseType,
              individualPrice: legacy.individualPrice,
            };
          }
        }
        if (!courseInfo && recommendedCourses.length > 0) courseInfo = recommendedCourses[0];
      }

      let recommendedEbooks: any[] = [];
      if (recEbookIds.length > 0) {
        const ebooksList = await db.select().from(ebooks).where(eq(ebooks.isActive, true));
        recommendedEbooks = recEbookIds
          .map(eid => ebooksList.find(e => e.id === eid))
          .filter(Boolean)
          .map(e => ({ id: e!.id, slug: e!.slug, titleAr: e!.titleAr, shortDescriptionAr: e!.shortDescriptionAr }));
      }

      let relatedArticles: any[] = [];
      if (relArticleIds.length > 0) {
        const articlesList = await db.select().from(articles);
        relatedArticles = relArticleIds
          .map(aid => articlesList.find(a => a.id === aid))
          .filter(Boolean)
          .map(a => ({ id: a!.id, slug: a!.slug, titleAr: a!.titleAr, coverImage: a!.coverImage }));
      }

      let adventureInfo = null;
      if (result.adventureId) {
        const [adv] = await db.select().from(adventures).where(eq(adventures.id, result.adventureId));
        if (adv) {
          adventureInfo = {
            id: adv.id,
            slug: adv.slug,
            titleAr: adv.titleAr,
            heroTitleAr: adv.heroTitleAr,
            seoTitle: adv.seoTitle,
            seoDescription: adv.seoDescription,
            seoKeywords: adv.seoKeywords,
          };
        }
      }

      const survivalScore = result.totalQuestions > 0
        ? Math.round((result.score / result.totalQuestions) * 100) : 0;

      res.json({
        success: true,
        result: {
          id: result.id,
          name: result.name,
          score: result.score,
          totalQuestions: result.totalQuestions,
          survivalScore,
          strengths: result.strengths,
          weaknesses: result.weaknesses,
          completedAt: result.completedAt,
          adventure: adventureInfo,
          courseInfo,
          recommendedCourses,
          recommendedEbooks,
          relatedArticles,
          appliedDiscountPercent: result.appliedDiscountPercent || 0,
        },
      });
    } catch (error) {
      console.error("Error fetching adventure result:", error);
      res.status(500).json({ message: "Failed to fetch result" });
    }
  });

  const auth: RequestHandler[] = [requireAdminAuth as RequestHandler];

  app.get("/api/admin/adventures", ...auth, async (_req, res) => {
    try {
      const list = await db.select().from(adventures).orderBy(asc(adventures.sortOrder), asc(adventures.createdAt));
      const counts = await db.select({
        adventureId: adventureScenarios.adventureId,
        count: count(),
      }).from(adventureScenarios).groupBy(adventureScenarios.adventureId);
      const countMap = new Map(counts.map(c => [c.adventureId, Number(c.count)]));
      res.json(list.map(a => ({ ...a, scenariosCount: countMap.get(a.id) || 0 })));
    } catch (error) {
      console.error("Error fetching adventures:", error);
      res.status(500).json({ message: "Failed to fetch adventures" });
    }
  });

  app.get("/api/admin/adventures/:id", ...auth, async (req, res) => {
    try {
      const [adv] = await db.select().from(adventures).where(eq(adventures.id, req.params.id));
      if (!adv) return res.status(404).json({ message: "Not found" });
      res.json(adv);
    } catch (error) {
      console.error("Error fetching adventure:", error);
      res.status(500).json({ message: "Failed to fetch adventure" });
    }
  });

  app.post("/api/admin/adventures", ...auth, async (req, res) => {
    try {
      const data = req.body || {};
      const required = ["slug", "titleAr", "titleEn", "heroTitleAr", "heroSubtitleAr", "heroImage", "introDialogue", "leadCaptureDialogue", "seoTitle", "seoDescription"];
      for (const f of required) {
        if (!data[f] || typeof data[f] !== "string" || !data[f].trim()) {
          return res.status(400).json({ message: `الحقل '${f}' مطلوب` });
        }
      }
      const slugSafe = String(data.slug).trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
      if (!slugSafe) return res.status(400).json({ message: "Slug غير صالح" });

      const existing = await db.select().from(adventures).where(eq(adventures.slug, slugSafe));
      if (existing.length > 0) return res.status(400).json({ message: "هذا الـ slug مستخدم مسبقاً" });

      const insertData: any = {
        slug: slugSafe,
        titleAr: data.titleAr,
        titleEn: data.titleEn,
        heroBadgeAr: data.heroBadgeAr || "مغامرة تعلم تفاعلية",
        heroTitleAr: data.heroTitleAr,
        heroSubtitleAr: data.heroSubtitleAr,
        heroImage: data.heroImage,
        heroImageAlt: data.heroImageAlt || data.titleEn,
        fromCode: data.fromCode || "AMM",
        fromCity: data.fromCity || "عَمّان",
        toCode: data.toCode || "LHR",
        toCity: data.toCity || "لندن",
        stationsLabelAr: data.stationsLabelAr || "محطات الرحلة",
        stampLocationLabel: data.stampLocationLabel || "ADVENTURE",
        passportTitleAr: data.passportTitleAr || "جواز سفر المغامرة",
        passportSubtitleAr: data.passportSubtitleAr || "أختام رحلتك",
        ctaButtonAr: data.ctaButtonAr || "ابدأ المغامرة الآن",
        loadingTextAr: data.loadingTextAr || "جارٍ تحميل رحلتك...",
        completionTitleAr: data.completionTitleAr || "أحسنت! أتممت المغامرة",
        guideName: data.guideName || "سارة",
        guideRoleAr: data.guideRoleAr || "مرافقتك",
        guideAvatar: data.guideAvatar || "/images/adventure/guide-sarah.png",
        introDialogue: data.introDialogue,
        scenarioDialogues: Array.isArray(data.scenarioDialogues) ? data.scenarioDialogues : [],
        correctReactions: Array.isArray(data.correctReactions) ? data.correctReactions : [],
        wrongReactions: Array.isArray(data.wrongReactions) ? data.wrongReactions : [],
        leadCaptureDialogue: data.leadCaptureDialogue,
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        seoKeywords: Array.isArray(data.seoKeywords) ? data.seoKeywords : [],
        durationMinutes: typeof data.durationMinutes === "number" ? data.durationMinutes : 5,
        crmTags: Array.isArray(data.crmTags) ? data.crmTags : [],
        recommendedCourseIds: Array.isArray(data.recommendedCourseIds) ? data.recommendedCourseIds.filter((x: any) => typeof x === "string") : [],
        recommendedEbookIds: Array.isArray(data.recommendedEbookIds) ? data.recommendedEbookIds.filter((x: any) => typeof x === "string") : [],
        relatedArticleIds: Array.isArray(data.relatedArticleIds) ? data.relatedArticleIds.filter((x: any) => typeof x === "string") : [],
        weakSkillCourseMap: (data.weakSkillCourseMap && typeof data.weakSkillCourseMap === "object" && !Array.isArray(data.weakSkillCourseMap)) ? data.weakSkillCourseMap : {},
        discountPercent: typeof data.discountPercent === "number" ? Math.max(0, Math.min(90, data.discountPercent)) : 0,
        isActive: data.isActive !== false,
        isDefault: data.isDefault === true,
        sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : 0,
      };

      if (insertData.isDefault) {
        await db.update(adventures).set({ isDefault: false }).where(eq(adventures.isDefault, true));
      }

      const [created] = await db.insert(adventures).values(insertData).returning();
      res.json(created);
    } catch (error) {
      console.error("Error creating adventure:", error);
      res.status(500).json({ message: "Failed to create adventure" });
    }
  });

  app.put("/api/admin/adventures/:id", ...auth, async (req, res) => {
    try {
      const data = req.body || {};
      const updates: any = {};
      const stringFields = ["titleAr", "titleEn", "heroBadgeAr", "heroTitleAr", "heroSubtitleAr", "heroImage", "heroImageAlt", "fromCode", "fromCity", "toCode", "toCity", "stationsLabelAr", "stampLocationLabel", "passportTitleAr", "passportSubtitleAr", "ctaButtonAr", "loadingTextAr", "completionTitleAr", "guideName", "guideRoleAr", "guideAvatar", "introDialogue", "leadCaptureDialogue", "seoTitle", "seoDescription"];
      for (const f of stringFields) {
        if (data[f] !== undefined) updates[f] = data[f];
      }
      const arrayFields = ["scenarioDialogues", "correctReactions", "wrongReactions", "seoKeywords", "crmTags"];
      for (const f of arrayFields) {
        if (Array.isArray(data[f])) updates[f] = data[f];
      }
      const idArrayFields = ["recommendedCourseIds", "recommendedEbookIds", "relatedArticleIds"];
      for (const f of idArrayFields) {
        if (Array.isArray(data[f])) updates[f] = data[f].filter((x: any) => typeof x === "string");
      }
      if (data.weakSkillCourseMap && typeof data.weakSkillCourseMap === "object" && !Array.isArray(data.weakSkillCourseMap)) {
        updates.weakSkillCourseMap = data.weakSkillCourseMap;
      }
      if (typeof data.discountPercent === "number") updates.discountPercent = Math.max(0, Math.min(90, data.discountPercent));
      if (typeof data.durationMinutes === "number") updates.durationMinutes = data.durationMinutes;
      if (typeof data.sortOrder === "number") updates.sortOrder = data.sortOrder;
      if (typeof data.isActive === "boolean") updates.isActive = data.isActive;
      if (typeof data.isDefault === "boolean") {
        if (data.isDefault) {
          await db.update(adventures).set({ isDefault: false }).where(eq(adventures.isDefault, true));
        }
        updates.isDefault = data.isDefault;
      }
      if (typeof data.slug === "string" && data.slug.trim()) {
        const slugSafe = data.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
        const existing = await db.select().from(adventures).where(and(eq(adventures.slug, slugSafe), sql`${adventures.id} != ${req.params.id}`));
        if (existing.length > 0) return res.status(400).json({ message: "هذا الـ slug مستخدم مسبقاً" });
        updates.slug = slugSafe;
      }
      updates.updatedAt = new Date();

      const [updated] = await db.update(adventures).set(updates).where(eq(adventures.id, req.params.id)).returning();
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating adventure:", error);
      res.status(500).json({ message: "Failed to update adventure" });
    }
  });

  app.delete("/api/admin/adventures/:id", ...auth, async (req, res) => {
    try {
      const [adv] = await db.select().from(adventures).where(eq(adventures.id, req.params.id));
      if (!adv) return res.status(404).json({ message: "Not found" });
      if (adv.isDefault) return res.status(400).json({ message: "لا يمكن حذف المغامرة الافتراضية" });
      await db.delete(adventures).where(eq(adventures.id, req.params.id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting adventure:", error);
      res.status(500).json({ message: "Failed to delete adventure" });
    }
  });

  app.get("/api/admin/adventure/scenarios", ...auth, async (req, res) => {
    try {
      const adventureId = typeof req.query.adventureId === "string" ? req.query.adventureId : undefined;
      const where = adventureId ? eq(adventureScenarios.adventureId, adventureId) : undefined;
      const scenarios = where
        ? await db.select().from(adventureScenarios).where(where).orderBy(asc(adventureScenarios.sortOrder))
        : await db.select().from(adventureScenarios).orderBy(asc(adventureScenarios.sortOrder));
      res.json(scenarios);
    } catch (error) {
      console.error("Error fetching admin adventure scenarios:", error);
      res.status(500).json({ message: "Failed to fetch scenarios" });
    }
  });

  app.put("/api/admin/adventure/scenarios/:id", ...auth, async (req, res) => {
    try {
      const { id } = req.params;
      const { titleAr, titleEn, descriptionAr, descriptionEn, icon, skillCategories, options, learnedPhrases, sortOrder, isActive, imageUrl, timeLabel, adventureId } = req.body;
      const [updated] = await db.update(adventureScenarios)
        .set({
          ...(titleAr !== undefined && { titleAr }),
          ...(titleEn !== undefined && { titleEn }),
          ...(descriptionAr !== undefined && { descriptionAr }),
          ...(descriptionEn !== undefined && { descriptionEn }),
          ...(icon !== undefined && { icon }),
          ...(skillCategories !== undefined && { skillCategories }),
          ...(options !== undefined && { options }),
          ...(learnedPhrases !== undefined && { learnedPhrases }),
          ...(sortOrder !== undefined && { sortOrder }),
          ...(isActive !== undefined && { isActive }),
          ...(imageUrl !== undefined && { imageUrl }),
          ...(timeLabel !== undefined && { timeLabel }),
          ...(adventureId !== undefined && { adventureId }),
          updatedAt: new Date(),
        })
        .where(eq(adventureScenarios.id, id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Scenario not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating scenario:", error);
      res.status(500).json({ message: "Failed to update scenario" });
    }
  });

  app.post("/api/admin/adventure/scenarios", ...auth, async (req, res) => {
    try {
      const { titleAr, titleEn, descriptionAr, descriptionEn, icon, skillCategories, options, learnedPhrases, sortOrder, imageUrl, timeLabel, adventureId } = req.body;
      if (!titleAr || !titleEn || !descriptionAr || !descriptionEn || !options || !learnedPhrases) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      let resolvedAdventureId = adventureId;
      if (!resolvedAdventureId) {
        const adv = await resolveAdventure();
        resolvedAdventureId = adv?.id || null;
      }
      if (!resolvedAdventureId) {
        return res.status(400).json({ message: "لم يتم العثور على مغامرة لربط السيناريو بها" });
      }
      const [created] = await db.insert(adventureScenarios).values({
        adventureId: resolvedAdventureId,
        titleAr, titleEn, descriptionAr, descriptionEn,
        icon: icon || "MapPin",
        skillCategories: skillCategories || ["grammar"],
        options,
        learnedPhrases,
        sortOrder: sortOrder || 0,
        imageUrl: imageUrl || "",
        timeLabel: timeLabel || "",
      }).returning();
      res.json(created);
    } catch (error) {
      console.error("Error creating scenario:", error);
      res.status(500).json({ message: "Failed to create scenario" });
    }
  });

  app.delete("/api/admin/adventure/scenarios/:id", ...auth, async (req, res) => {
    try {
      const { id } = req.params;
      await db.delete(adventureScenarios).where(eq(adventureScenarios.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting scenario:", error);
      res.status(500).json({ message: "Failed to delete scenario" });
    }
  });

  app.get("/api/admin/adventure/stats", ...auth, async (req, res) => {
    try {
      const adventureId = typeof req.query.adventureId === "string" ? req.query.adventureId : undefined;

      const startsCountQuery = adventureId
        ? db.select({ count: count() }).from(adventureStarts).where(eq(adventureStarts.adventureId, adventureId))
        : db.select({ count: count() }).from(adventureStarts);
      const [startsCount] = await startsCountQuery;

      const resultsQuery = adventureId
        ? db.select().from(adventureResults).where(eq(adventureResults.adventureId, adventureId)).orderBy(desc(adventureResults.createdAt))
        : db.select().from(adventureResults).orderBy(desc(adventureResults.createdAt));
      const results = await resultsQuery;

      const totalStarted = startsCount?.count || 0;
      const totalCompleted = results.length;
      const avgScore = totalCompleted > 0
        ? Math.round(results.reduce((sum, r) => sum + Math.round((r.score / r.totalQuestions) * 100), 0) / totalCompleted)
        : 0;

      const completedEmails = results.map(r => r.email.toLowerCase());
      let registrationConversions = 0;
      if (completedEmails.length > 0) {
        const regResult = await pool.query(
          `SELECT COUNT(DISTINCT email) as count FROM registrations WHERE LOWER(email) = ANY($1)`,
          [completedEmails]
        );
        registrationConversions = parseInt(regResult.rows[0]?.count || "0");
      }
      const conversionRate = totalCompleted > 0 ? Math.round((registrationConversions / totalCompleted) * 100) : 0;

      const scenarioErrors: Record<string, number> = {};
      results.forEach(r => {
        if (Array.isArray(r.answers)) {
          r.answers.forEach((a: SubmittedAnswer) => {
            if (!a.isCorrect) {
              scenarioErrors[a.scenarioId] = (scenarioErrors[a.scenarioId] || 0) + 1;
            }
          });
        }
      });

      const scenariosQuery = adventureId
        ? db.select().from(adventureScenarios).where(eq(adventureScenarios.adventureId, adventureId)).orderBy(asc(adventureScenarios.sortOrder))
        : db.select().from(adventureScenarios).orderBy(asc(adventureScenarios.sortOrder));
      const scenarios = await scenariosQuery;
      const scenarioErrorList = scenarios.map(s => ({
        id: s.id,
        title: s.titleAr,
        errors: scenarioErrors[s.id] || 0,
      })).sort((a, b) => b.errors - a.errors);

      res.json({
        totalStarted,
        totalCompleted,
        completionRate: totalStarted > 0 ? Math.round((totalCompleted / totalStarted) * 100) : 0,
        avgScore,
        registrationConversions,
        conversionRate,
        scenarioErrors: scenarioErrorList,
        recentResults: results.slice(0, 20).map(r => ({
          id: r.id,
          name: r.name,
          email: r.email,
          score: Math.round((r.score / r.totalQuestions) * 100),
          completedAt: r.completedAt,
        })),
      });
    } catch (error) {
      console.error("Error fetching adventure stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/admin/adventure/results", ...auth, async (req, res) => {
    try {
      const adventureId = typeof req.query.adventureId === "string" ? req.query.adventureId : undefined;
      const results = adventureId
        ? await db.select().from(adventureResults).where(eq(adventureResults.adventureId, adventureId)).orderBy(desc(adventureResults.createdAt))
        : await db.select().from(adventureResults).orderBy(desc(adventureResults.createdAt));
      res.json(results.map(r => ({
        ...r,
        survivalScore: Math.round((r.score / r.totalQuestions) * 100),
      })));
    } catch (error) {
      console.error("Error fetching adventure results:", error);
      res.status(500).json({ message: "Failed to fetch results" });
    }
  });

  const voiceCacheDir = join(process.cwd(), "public", "sounds", "adventure", "voice");
  if (!existsSync(voiceCacheDir)) {
    mkdirSync(voiceCacheDir, { recursive: true });
  }

  const ttsRateLimit = new Map<string, number[]>();

  app.post("/api/adventure/tts", async (req, res) => {
    try {
      const clientIp = req.ip || req.socket.remoteAddress || "unknown";
      const now = Date.now();
      const recent = (ttsRateLimit.get(clientIp) || []).filter(t => now - t < 60000);
      if (recent.length >= 15) {
        return res.status(429).json({ message: "Too many requests" });
      }
      recent.push(now);
      ttsRateLimit.set(clientIp, recent);

      const { text } = req.body;
      if (!text || typeof text !== "string" || text.length > 500) {
        return res.status(400).json({ message: "Invalid text" });
      }

      const hash = createHash("md5").update(text).digest("hex");
      const cachePath = join(voiceCacheDir, `${hash}.mp3`);

      if (existsSync(cachePath)) {
        return res.json({ url: `/sounds/adventure/voice/${hash}.mp3` });
      }

      const { readdirSync, statSync, unlinkSync } = await import("fs");
      const files = readdirSync(voiceCacheDir);
      if (files.length >= 100) {
        const sorted = files
          .map(f => ({ name: f, time: statSync(join(voiceCacheDir, f)).mtimeMs }))
          .sort((a, b) => a.time - b.time);
        for (let i = 0; i < sorted.length - 80; i++) {
          try { unlinkSync(join(voiceCacheDir, sorted[i].name)); } catch {}
        }
      }

      const audioBuffer = await textToSpeech(text, "nova", "mp3");
      writeFileSync(cachePath, audioBuffer);
      res.json({ url: `/sounds/adventure/voice/${hash}.mp3` });
    } catch (error) {
      console.error("TTS error:", error);
      res.status(500).json({ message: "Failed to generate speech" });
    }
  });
}
