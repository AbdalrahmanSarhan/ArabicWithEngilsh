import type { Express, RequestHandler } from "express";
import { db } from "../db";
import { adventureScenarios, adventureResults, adventureStarts, courses } from "@shared/schema";
import type { AdventureOption } from "@shared/schema";
import { desc, eq, asc, sql, count } from "drizzle-orm";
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

export function registerAdventureRoutes(app: Express): void {
  app.get("/api/adventure/scenarios", async (_req, res) => {
    try {
      const scenarios = await db.select().from(adventureScenarios)
        .where(eq(adventureScenarios.isActive, true))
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
      const { scenarioId, selectedOption } = req.body;
      if (!scenarioId || typeof selectedOption !== "number") {
        return res.status(400).json({ message: "Missing fields" });
      }
      const [scenario] = await db.select().from(adventureScenarios).where(eq(adventureScenarios.id, scenarioId));
      if (!scenario) {
        return res.status(404).json({ message: "Scenario not found" });
      }
      const opts = scenario.options as AdventureOption[];
      if (selectedOption < 0 || selectedOption >= opts.length) {
        return res.status(400).json({ message: "Invalid option" });
      }
      const correctIndex = opts.findIndex(o => o.isCorrect);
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
      const { sessionId } = req.body;
      if (!sessionId || typeof sessionId !== "string" || sessionId.length > 100) {
        return res.status(400).json({ message: "Invalid session" });
      }
      await db.insert(adventureStarts).values({ sessionId: sessionId.trim() });
      res.json({ success: true });
    } catch (error) {
      console.error("Error tracking adventure start:", error);
      res.json({ success: true });
    }
  });

  app.post("/api/adventure/submit", async (req, res) => {
    try {
      const { name, email, phone, answers } = req.body;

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
      if (answers.length > 20) {
        return res.status(400).json({ message: "Too many answers" });
      }

      const activeScenarios = await db.select().from(adventureScenarios)
        .where(eq(adventureScenarios.isActive, true))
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
      let recommendedCourse = "foundation";
      if (survivalScore >= 80) {
        recommendedCourse = "conversation";
      }

      const coursesList = await db.select().from(courses)
        .where(eq(courses.isActive, true));
      const matchedCourse = coursesList.find(c => c.courseType === recommendedCourse);

      const [result] = await db.insert(adventureResults).values({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone ? phone.trim() : null,
        answers: validatedAnswers,
        score: computedScore,
        totalQuestions,
        strengths: computedStrengths,
        weaknesses: computedWeaknesses,
        recommendedCourse: matchedCourse?.id || recommendedCourse,
      }).returning();

      autoAddToCrm({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone || null,
        source: "adventure",
        tags: ["adventure", "london-72h"],
        notes: `مغامرة 72 ساعة في لندن — النتيجة: ${survivalScore}% (${computedScore}/${totalQuestions})`,
      }).catch(() => {});

      res.json({
        success: true,
        result: {
          id: result.id,
          score: survivalScore,
          recommendedCourse: matchedCourse ? {
            id: matchedCourse.id,
            slug: matchedCourse.slug,
            nameAr: matchedCourse.nameAr,
            courseType: matchedCourse.courseType,
          } : null,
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

      let courseInfo = null;
      if (result.recommendedCourse) {
        const coursesList = await db.select().from(courses).where(eq(courses.isActive, true));
        courseInfo = coursesList.find(c => c.id === result.recommendedCourse || c.courseType === result.recommendedCourse) || null;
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
          courseInfo: courseInfo ? {
            id: courseInfo.id,
            slug: courseInfo.slug,
            nameAr: courseInfo.nameAr,
            courseType: courseInfo.courseType,
            individualPrice: courseInfo.individualPrice,
          } : null,
        },
      });
    } catch (error) {
      console.error("Error fetching adventure result:", error);
      res.status(500).json({ message: "Failed to fetch result" });
    }
  });

  const auth: RequestHandler[] = [requireAdminAuth as RequestHandler];

  app.get("/api/admin/adventure/scenarios", ...auth, async (_req, res) => {
    try {
      const scenarios = await db.select().from(adventureScenarios).orderBy(asc(adventureScenarios.sortOrder));
      res.json(scenarios);
    } catch (error) {
      console.error("Error fetching admin adventure scenarios:", error);
      res.status(500).json({ message: "Failed to fetch scenarios" });
    }
  });

  app.put("/api/admin/adventure/scenarios/:id", ...auth, async (req, res) => {
    try {
      const { id } = req.params;
      const { titleAr, titleEn, descriptionAr, descriptionEn, icon, skillCategories, options, learnedPhrases, sortOrder, isActive } = req.body;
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
      const { titleAr, titleEn, descriptionAr, descriptionEn, icon, skillCategories, options, learnedPhrases, sortOrder } = req.body;
      if (!titleAr || !titleEn || !descriptionAr || !descriptionEn || !options || !learnedPhrases) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      const [created] = await db.insert(adventureScenarios).values({
        titleAr, titleEn, descriptionAr, descriptionEn,
        icon: icon || "MapPin",
        skillCategories: skillCategories || ["grammar"],
        options,
        learnedPhrases,
        sortOrder: sortOrder || 0,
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

  app.get("/api/admin/adventure/stats", ...auth, async (_req, res) => {
    try {
      const [startsCount] = await db.select({ count: count() }).from(adventureStarts);
      const results = await db.select().from(adventureResults).orderBy(desc(adventureResults.createdAt));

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

      const scenarios = await db.select().from(adventureScenarios).orderBy(asc(adventureScenarios.sortOrder));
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

  app.get("/api/admin/adventure/results", ...auth, async (_req, res) => {
    try {
      const results = await db.select().from(adventureResults).orderBy(desc(adventureResults.createdAt));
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
