import type { Express } from "express";
import { db } from "../db";
import { discoverySubmissions, courses, articles, ebooks } from "@shared/schema";
import { desc, eq } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";
import { autoAddToCrm } from "../utils/crmAutoAdd";

const validUserTypes = ["student", "employee", "parent", "school", "traveler"];
const validGoals = ["career", "abroad", "conversation", "ielts", "kids"];
const validLevels = ["beginner", "elementary", "intermediate", "advanced"];
const validLearningStyles = ["individual", "duo", "group"];
const validStudyTimes = ["morning", "afternoon", "evening", "night"];

function mapGoalToLevel(_goal: string, level: string): string[] {
  const levelMap: Record<string, string[]> = {
    beginner: ["beginner", "elementary"],
    elementary: ["beginner", "elementary", "intermediate"],
    intermediate: ["intermediate", "advanced"],
    advanced: ["advanced", "intermediate"],
  };
  return levelMap[level] || ["beginner"];
}

function getGoalTags(goal: string): string[] {
  const tagMap: Record<string, string[]> = {
    career: ["business", "professional", "career"],
    abroad: ["ielts", "academic", "study"],
    conversation: ["conversation", "speaking", "daily"],
    ielts: ["ielts", "exam", "test"],
    kids: ["kids", "children", "family"],
  };
  return tagMap[goal] || [];
}

async function generateRecommendations(_userType: string, goal: string, level: string, learningStyle: string) {
  const allCourses = await db.select().from(courses).where(eq(courses.isActive, true));
  const allArticles = await db.select().from(articles).where(eq(articles.status, "published"));
  const allEbooks = await db.select().from(ebooks).where(eq(ebooks.isActive, true));

  const matchLevels = mapGoalToLevel(goal, level);
  const goalTags = getGoalTags(goal);

  let scoredCourses = allCourses.map(course => {
    let score = 0;
    if (matchLevels.includes(course.level)) score += 3;
    if (course.tags && Array.isArray(course.tags)) {
      const courseTags = course.tags as string[];
      for (const tag of goalTags) {
        if (courseTags.some(ct => ct.toLowerCase().includes(tag))) score += 2;
      }
    }
    if (course.allowedPlans && Array.isArray(course.allowedPlans)) {
      if ((course.allowedPlans as string[]).includes(learningStyle)) score += 1;
    }
    if (course.isFeatured) score += 1;
    return { course, score };
  });

  scoredCourses.sort((a, b) => b.score - a.score);
  const recommendedCourse = scoredCourses.length > 0 ? scoredCourses[0].course : null;

  const recommendedArticles = allArticles.slice(0, 3).map(a => ({
    id: a.id,
    titleAr: a.titleAr,
    titleEn: a.titleEn,
    slug: a.slug,
    excerptAr: a.excerptAr,
  }));

  const recommendedEbooks = allEbooks.slice(0, 3).map(e => ({
    id: e.id,
    titleAr: e.titleAr,
    titleEn: e.titleEn,
    slug: e.slug,
    icon: e.icon,
    isFree: e.isFree,
  }));

  return {
    course: recommendedCourse ? {
      id: recommendedCourse.id,
      slug: recommendedCourse.slug,
      nameAr: recommendedCourse.nameAr,
      nameEn: recommendedCourse.nameEn,
      descriptionAr: recommendedCourse.descriptionAr,
      level: recommendedCourse.level,
      courseType: recommendedCourse.courseType,
      individualPrice: recommendedCourse.individualPrice,
      duoPrice: recommendedCourse.duoPrice,
      groupPrice: recommendedCourse.groupPrice,
      icon: recommendedCourse.icon,
      iconColor: recommendedCourse.iconColor,
    } : null,
    articles: recommendedArticles,
    ebooks: recommendedEbooks,
  };
}

export function registerDiscoveryRoutes(app: Express): void {
  app.post("/api/discovery", async (req, res) => {
    try {
      const { name, email, phone, userType, goal, level, learningStyle, studyTime } = req.body;

      if (!name || !email || !userType || !goal || !level || !learningStyle || !studyTime) {
        return res.status(400).json({ message: "جميع الحقول المطلوبة يجب تعبئتها" });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "البريد الإلكتروني غير صالح" });
      }

      if (!validUserTypes.includes(userType)) {
        return res.status(400).json({ message: "نوع المستخدم غير صالح" });
      }
      if (!validGoals.includes(goal)) {
        return res.status(400).json({ message: "الهدف غير صالح" });
      }
      if (!validLevels.includes(level)) {
        return res.status(400).json({ message: "المستوى غير صالح" });
      }
      if (!validLearningStyles.includes(learningStyle)) {
        return res.status(400).json({ message: "أسلوب التعلم غير صالح" });
      }
      if (!validStudyTimes.includes(studyTime)) {
        return res.status(400).json({ message: "وقت الدراسة غير صالح" });
      }

      const recommendations = await generateRecommendations(userType, goal, level, learningStyle);

      const [submission] = await db.insert(discoverySubmissions).values({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone || null,
        userType,
        goal,
        level,
        learningStyle,
        studyTime,
        recommendedCourse: recommendations.course?.nameAr || null,
        recommendedArticles: recommendations.articles,
        recommendedEbooks: recommendations.ebooks,
        metadata: { userAgent: req.headers["user-agent"] },
      }).returning();

      autoAddToCrm({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone || null,
        source: "discovery_form",
        tags: ["discovery", userType, goal, level],
        notes: `اكتشاف المسار: ${userType} - ${goal} - ${level} - ${learningStyle}`,
      }).catch(() => {});

      res.json({
        success: true,
        submission: {
          id: submission.id,
          name: submission.name,
        },
        recommendations,
      });
    } catch (error) {
      console.error("Error submitting discovery form:", error);
      res.status(500).json({ message: "حدث خطأ أثناء إرسال النموذج" });
    }
  });

  app.get("/api/admin/discovery", requireAdminAuth as any, async (_req, res) => {
    try {
      const submissions = await db.select().from(discoverySubmissions).orderBy(desc(discoverySubmissions.createdAt));
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching discovery submissions:", error);
      res.status(500).json({ message: "حدث خطأ أثناء جلب البيانات" });
    }
  });

  app.get("/api/admin/discovery/stats", requireAdminAuth as any, async (_req, res) => {
    try {
      const submissions = await db.select().from(discoverySubmissions);
      const total = submissions.length;

      if (total === 0) {
        return res.json({
          total: 0,
          byUserType: {},
          byGoal: {},
          byLevel: {},
          mostPopularGoal: null,
          mostCommonLevel: null,
          conversionRate: 0,
        });
      }

      const countBy = (arr: any[], key: string) => {
        const counts: Record<string, number> = {};
        for (const item of arr) {
          const val = item[key];
          counts[val] = (counts[val] || 0) + 1;
        }
        return counts;
      };

      const byUserType = countBy(submissions, "userType");
      const byGoal = countBy(submissions, "goal");
      const byLevel = countBy(submissions, "level");

      const mostPopularGoal = Object.entries(byGoal).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
      const mostCommonLevel = Object.entries(byLevel).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

      const withCourse = submissions.filter(s => s.recommendedCourse).length;
      const conversionRate = Math.round((withCourse / total) * 100);

      res.json({
        total,
        byUserType,
        byGoal,
        byLevel,
        mostPopularGoal,
        mostCommonLevel,
        conversionRate,
      });
    } catch (error) {
      console.error("Error fetching discovery stats:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });
}
