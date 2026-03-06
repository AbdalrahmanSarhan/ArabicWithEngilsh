import type { Express } from "express";
import { db } from "../db";
import { discoverySubmissions, courses, articles, ebooks } from "@shared/schema";
import { articleCategories } from "@shared/models/article";
import { desc, eq } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";
import { autoAddToCrm } from "../utils/crmAutoAdd";

const validUserTypes = ["student", "employee", "parent", "school", "traveler"];
const validGoals = ["career", "abroad", "conversation", "ielts", "kids"];
const validLevels = ["beginner", "elementary", "intermediate", "advanced"];
const validLearningStyles = ["individual", "duo", "group"];
const validStudyTimes = ["morning", "afternoon", "evening", "night"];

const goalToCourseType: Record<string, string[]> = {
  career: ["business", "conversation", "foundation"],
  abroad: ["ielts", "foundation", "conversation"],
  conversation: ["conversation", "foundation", "kids"],
  ielts: ["ielts", "foundation", "conversation"],
  kids: ["kids", "foundation", "conversation"],
};

const goalToArticleCategory: Record<string, string[]> = {
  career: ["tips", "writing", "vocabulary"],
  abroad: ["writing", "grammar", "tips"],
  conversation: ["conversation", "pronunciation", "vocabulary"],
  ielts: ["grammar", "writing", "vocabulary"],
  kids: ["vocabulary", "pronunciation", "conversation"],
};

const goalToEbookSlugs: Record<string, string[]> = {
  career: ["learn-english-4-steps", "at-the-mall", "at-the-restaurant"],
  abroad: ["learn-english-4-steps", "at-the-airport", "at-the-restaurant"],
  conversation: ["at-the-restaurant", "at-the-mall", "at-the-airport"],
  ielts: ["learn-english-4-steps", "at-the-restaurant", "at-the-mall"],
  kids: ["learn-english-4-steps", "at-the-mall", "at-the-restaurant"],
};

const personalTips: Record<string, Record<string, string>> = {
  career: {
    beginner: "ابدأ بتعلم المصطلحات المهنية الأساسية وتدرب على التعريف بنفسك بالإنجليزية. ركز على المحادثات البسيطة في بيئة العمل.",
    elementary: "طوّر مهارة كتابة الإيميلات المهنية وتدرب على المحادثات الهاتفية. ابدأ بقراءة مقالات بسيطة في مجالك.",
    intermediate: "ركز على مهارات العرض والتقديم بالإنجليزية. تدرب على مقابلات العمل وكتابة السيرة الذاتية.",
    advanced: "اعمل على إتقان المصطلحات المتخصصة في مجالك. شارك في اجتماعات ومناقشات مهنية بالإنجليزية.",
  },
  abroad: {
    beginner: "ابدأ بالأساسيات الأكاديمية مثل تدوين الملاحظات وفهم التعليمات البسيطة. ستحتاج 6-8 أشهر من التحضير المكثف.",
    elementary: "ركز على مهارة الاستماع الأكاديمي والقراءة. ابدأ بمشاهدة محاضرات مبسطة بالإنجليزية مع ترجمة.",
    intermediate: "ابدأ التحضير لاختبار IELTS مباشرة. ركز على الكتابة الأكاديمية ومهارة المحادثة في المقابلات.",
    advanced: "ركز على تحقيق درجة IELTS 7+ عبر التدريب المكثف على أقسام الاختبار الأربعة.",
  },
  conversation: {
    beginner: "ابدأ بحفظ 50 عبارة يومية أساسية. استمع لمحادثات بسيطة وكررها. لا تخجل من الأخطاء — هي جزء من التعلم!",
    elementary: "وسّع مفرداتك اليومية وتدرب على المواقف الحياتية مثل التسوق والمطعم. شاهد مسلسلات بسيطة بالإنجليزية.",
    intermediate: "تدرب على المحادثات الطويلة والتعبير عن آرائك. استمع لبودكاست بالإنجليزية يومياً.",
    advanced: "اعمل على النطق الطبيعي والتعابير الاصطلاحية. شارك في مناقشات ومحادثات حرة مع متحدثين أصليين.",
  },
  ielts: {
    beginner: "تحتاج أولاً لبناء قاعدة لغوية قوية قبل التحضير المباشر للاختبار. ابدأ بدورة تأسيسية ثم انتقل لـ IELTS.",
    elementary: "ابدأ بالتعرف على أقسام اختبار IELTS. ركز على بناء المفردات الأكاديمية وقواعد الكتابة.",
    intermediate: "ابدأ التدريب المباشر على نماذج IELTS. ركز على مهارتي الكتابة والمحادثة — عادة أكثر الأقسام تحدياً.",
    advanced: "تدرب على إدارة الوقت في الاختبار. ركز على تحقيق الدرجة المطلوبة في كل قسم بتدريب مكثف.",
  },
  kids: {
    beginner: "التعلم باللعب هو المفتاح! استخدم الأغاني والألعاب التفاعلية. اجعل الإنجليزية جزءاً ممتعاً من يومهم.",
    elementary: "شجع طفلك على مشاهدة كرتون بالإنجليزية وقراءة قصص مصورة بسيطة. التكرار هو سر التعلم في هذا العمر.",
    intermediate: "ساعد طفلك على الكتابة والتحدث بالإنجليزية يومياً. الألعاب التعليمية والمسابقات تحفزهم.",
    advanced: "شجع القراءة المستقلة والكتابة الإبداعية. المحادثة اليومية بالإنجليزية ستطور مهاراتهم بسرعة.",
  },
};

const estimatedDurations: Record<string, Record<string, string>> = {
  beginner: { career: "6-8 أشهر", abroad: "8-12 شهر", conversation: "4-6 أشهر", ielts: "10-12 شهر", kids: "6-9 أشهر" },
  elementary: { career: "4-6 أشهر", abroad: "6-8 أشهر", conversation: "3-4 أشهر", ielts: "6-8 أشهر", kids: "4-6 أشهر" },
  intermediate: { career: "2-3 أشهر", abroad: "3-5 أشهر", conversation: "2-3 أشهر", ielts: "3-5 أشهر", kids: "3-4 أشهر" },
  advanced: { career: "1-2 شهر", abroad: "2-3 أشهر", conversation: "1-2 شهر", ielts: "2-3 أشهر", kids: "2-3 أشهر" },
};

interface QuizDetailItem {
  category: string;
  difficulty: string;
  isCorrect: boolean;
}

function determineLevelFromQuizDetails(details: QuizDetailItem[], selfLevel: string): string {
  if (!details || details.length === 0) return selfLevel;
  const correct = details.filter(d => d.isCorrect).length;
  const total = details.length;
  const ratio = correct / total;

  const levelOrder = ["beginner", "elementary", "intermediate", "advanced"];

  let determinedLevel = "beginner";
  if (ratio >= 0.85) determinedLevel = "advanced";
  else if (ratio >= 0.625) determinedLevel = "intermediate";
  else if (ratio >= 0.375) determinedLevel = "elementary";

  const levelScores: Record<string, { correct: number; total: number }> = {};
  for (const d of details) {
    if (!levelScores[d.difficulty]) levelScores[d.difficulty] = { correct: 0, total: 0 };
    levelScores[d.difficulty].total += 1;
    if (d.isCorrect) levelScores[d.difficulty].correct += 1;
  }

  for (const lvl of [...levelOrder].reverse()) {
    const ls = levelScores[lvl];
    if (ls && ls.total > 0 && ls.correct / ls.total >= 0.5) {
      const lvlIdx = levelOrder.indexOf(lvl);
      const detIdx = levelOrder.indexOf(determinedLevel);
      if (lvlIdx > detIdx) {
        determinedLevel = lvl;
      }
      break;
    }
  }

  return determinedLevel;
}

async function generateRecommendations(userType: string, goal: string, level: string, learningStyle: string, quizScore?: number, quizDetails?: QuizDetailItem[]) {
  let adjustedLevel = level;

  if (quizDetails && quizDetails.length > 0) {
    adjustedLevel = determineLevelFromQuizDetails(quizDetails, level);
  } else if (quizScore !== undefined) {
    if (quizScore <= 1 && (level === "intermediate" || level === "advanced")) {
      adjustedLevel = level === "advanced" ? "intermediate" : "elementary";
    } else if (quizScore >= 3 && (level === "beginner" || level === "elementary")) {
      adjustedLevel = level === "beginner" ? "elementary" : "intermediate";
    }
  }

  const allCourses = await db.select().from(courses).where(eq(courses.isActive, true));
  const allArticles = await db.select().from(articles).where(eq(articles.status, "published"));
  const allEbooks = await db.select().from(ebooks).where(eq(ebooks.isActive, true));
  const allCategories = await db.select().from(articleCategories);

  const categorySlugsToIds: Record<string, string> = {};
  for (const cat of allCategories) {
    categorySlugsToIds[cat.slug] = cat.id;
  }

  const primaryCourseTypes = goalToCourseType[goal] || ["conversation"];
  const scoredCourses = allCourses.map(course => {
    let score = 0;
    const idx = primaryCourseTypes.indexOf(course.courseType);
    if (idx === 0) score += 10;
    else if (idx === 1) score += 5;
    else if (idx === 2) score += 2;

    if (course.level === "all" || course.level === adjustedLevel) score += 3;

    if (course.allowedPlans && Array.isArray(course.allowedPlans)) {
      if ((course.allowedPlans as string[]).includes(learningStyle)) score += 2;
    }
    if (course.isFeatured) score += 1;

    if (userType === "parent" && course.courseType === "kids") score += 5;
    if (userType === "traveler" && course.courseType === "embassy") score += 3;

    return { course, score };
  });

  scoredCourses.sort((a, b) => b.score - a.score);
  const primaryCourse = scoredCourses[0]?.course || null;
  const secondaryCourse = scoredCourses[1]?.course || null;

  const targetCategorySlugs = goalToArticleCategory[goal] || ["tips"];
  const targetCategoryIds = targetCategorySlugs.map(slug => categorySlugsToIds[slug]).filter(Boolean);

  const scoredArticles = allArticles.map(a => {
    let score = 0;
    if (a.categoryId) {
      const catIdx = targetCategoryIds.indexOf(a.categoryId);
      if (catIdx >= 0) score += (3 - catIdx);
    }
    if (a.isFeatured) score += 2;
    return { article: a, score };
  });
  scoredArticles.sort((a, b) => b.score - a.score);
  const recommendedArticles = scoredArticles.slice(0, 3).map(a => ({
    id: a.article.id,
    titleAr: a.article.titleAr,
    titleEn: a.article.titleEn,
    slug: a.article.slug,
    excerptAr: a.article.excerptAr,
  }));

  const ebookSlugs = goalToEbookSlugs[goal] || [];
  const sortedEbooks = [...allEbooks].sort((a, b) => {
    const aIdx = ebookSlugs.indexOf(a.slug);
    const bIdx = ebookSlugs.indexOf(b.slug);
    const aScore = aIdx >= 0 ? 10 - aIdx : 0;
    const bScore = bIdx >= 0 ? 10 - bIdx : 0;
    return bScore - aScore;
  });
  const recommendedEbooks = sortedEbooks.slice(0, 3).map(e => ({
    id: e.id,
    titleAr: e.titleAr,
    titleEn: e.titleEn,
    slug: e.slug,
    icon: e.icon,
    isFree: e.isFree,
  }));

  const tip = personalTips[goal]?.[adjustedLevel] || personalTips[goal]?.[level] || "";
  const duration = estimatedDurations[adjustedLevel]?.[goal] || estimatedDurations[level]?.[goal] || "3-6 أشهر";

  const formatCourse = (c: any) => c ? {
    id: c.id,
    slug: c.slug,
    nameAr: c.nameAr,
    nameEn: c.nameEn,
    descriptionAr: c.descriptionAr,
    level: c.level,
    courseType: c.courseType,
    individualPrice: c.individualPrice,
    duoPrice: c.duoPrice,
    groupPrice: c.groupPrice,
    icon: c.icon,
    iconColor: c.iconColor,
    sessionsPerPackage: c.sessionsPerPackage,
    sessionDurationMinutes: c.sessionDurationMinutes,
  } : null;

  return {
    course: formatCourse(primaryCourse),
    secondaryCourse: formatCourse(secondaryCourse),
    articles: recommendedArticles,
    ebooks: recommendedEbooks,
    personalTip: tip,
    estimatedDuration: duration,
    adjustedLevel,
    suggestedPlan: learningStyle,
  };
}

export function registerDiscoveryRoutes(app: Express): void {
  app.post("/api/discovery", async (req, res) => {
    try {
      const { name, email, phone, userType, goal, level, learningStyle, studyTime, quizScore, quizDetails } = req.body;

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

      const recommendations = await generateRecommendations(userType, goal, level, learningStyle, quizScore, quizDetails);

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
        metadata: {
          userAgent: req.headers["user-agent"],
          quizScore: quizScore || 0,
          ...(quizDetails ? { quizDetails } : {}),
          recommendations,
        },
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

  app.get("/api/discovery/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [submission] = await db.select().from(discoverySubmissions).where(eq(discoverySubmissions.id, id));
      if (!submission) {
        return res.status(404).json({ message: "النتيجة غير موجودة" });
      }

      const metadata = submission.metadata as any;
      res.json({
        success: true,
        result: {
          id: submission.id,
          name: submission.name,
          userType: submission.userType,
          goal: submission.goal,
          level: submission.level,
          learningStyle: submission.learningStyle,
          studyTime: submission.studyTime,
          recommendations: metadata?.recommendations || null,
          quizDetails: metadata?.quizDetails || null,
          quizScore: metadata?.quizScore || 0,
          createdAt: submission.createdAt,
        },
      });
    } catch (error) {
      console.error("Error fetching discovery result:", error);
      res.status(500).json({ message: "حدث خطأ أثناء جلب النتيجة" });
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
