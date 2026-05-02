import type { Express } from "express";
import { db } from "../db";
import { discoverySubmissions, quizQuestions, discoverySettings, courses, articles, ebooks, articleCategories, articleTags, articleTagLinks } from "@shared/schema";
import { desc, eq, and, asc } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";
import { autoAddToCrm } from "../utils/crmAutoAdd";
import { notifyAdmin } from "../utils/adminNotifications";
import { syncStudentProfileBackground } from "../services/studentProfileSync";

const validUserTypes = ["student", "employee", "parent", "school", "traveler"];
const validGoals = ["career", "abroad", "conversation", "ielts", "kids"];
const validLevels = ["beginner", "elementary", "intermediate", "advanced"];
const validLearningStyles = ["individual", "duo", "group"];
const validStudyTimes = ["morning", "afternoon", "evening", "night"];

const defaultGoalToCourseType: Record<string, string[]> = {
  career: ["business", "conversation", "foundation"],
  abroad: ["ielts", "foundation", "conversation"],
  conversation: ["conversation", "foundation", "kids"],
  ielts: ["ielts", "foundation", "conversation"],
  kids: ["kids", "foundation", "conversation"],
};

const defaultGoalToArticleCategory: Record<string, string[]> = {
  career: ["tips", "writing", "vocabulary"],
  abroad: ["writing", "grammar", "tips"],
  conversation: ["conversation", "pronunciation", "vocabulary"],
  ielts: ["grammar", "writing", "vocabulary"],
  kids: ["vocabulary", "pronunciation", "conversation"],
};

const quizCategoryToTagSlugs: Record<string, string[]> = {
  grammar: ["grammar-basics", "grammar-advanced"],
  vocabulary: ["vocabulary-building"],
  reading: ["reading-skills"],
  expressions: ["expressions-idioms", "daily-conversation"],
};

const quizCategoryToArticleCategory: Record<string, string[]> = {
  grammar: ["grammar"],
  vocabulary: ["vocabulary"],
  reading: ["tips"],
  expressions: ["conversation"],
};

const goalToTagSlugs: Record<string, string[]> = {
  career: ["career-english", "professional-writing"],
  abroad: ["study-abroad", "ielts-prep"],
  conversation: ["daily-conversation", "expressions-idioms"],
  ielts: ["ielts-prep", "grammar-advanced"],
  kids: ["kids-learning", "vocabulary-building"],
};

const defaultGoalToEbookSlugs: Record<string, string[]> = {
  career: ["learn-english-4-steps", "at-the-mall", "at-the-restaurant"],
  abroad: ["learn-english-4-steps", "at-the-airport", "at-the-restaurant"],
  conversation: ["at-the-restaurant", "at-the-mall", "at-the-airport"],
  ielts: ["learn-english-4-steps", "at-the-restaurant", "at-the-mall"],
  kids: ["learn-english-4-steps", "at-the-mall", "at-the-restaurant"],
};

const defaultPersonalTips: Record<string, Record<string, string>> = {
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

const defaultEstimatedDurations: Record<string, Record<string, string>> = {
  beginner: { career: "6-8 أشهر", abroad: "8-12 شهر", conversation: "4-6 أشهر", ielts: "10-12 شهر", kids: "6-9 أشهر" },
  elementary: { career: "4-6 أشهر", abroad: "6-8 أشهر", conversation: "3-4 أشهر", ielts: "6-8 أشهر", kids: "4-6 أشهر" },
  intermediate: { career: "2-3 أشهر", abroad: "3-5 أشهر", conversation: "2-3 أشهر", ielts: "3-5 أشهر", kids: "3-4 أشهر" },
  advanced: { career: "1-2 شهر", abroad: "2-3 أشهر", conversation: "1-2 شهر", ielts: "2-3 أشهر", kids: "2-3 أشهر" },
};

const defaultScoringWeights: Record<string, number> = {
  goalMatch1st: 10,
  goalMatch2nd: 5,
  goalMatch3rd: 2,
  levelMatch: 3,
  learningStyleMatch: 2,
  featured: 1,
  weakAreaTag: 6,
  weakAreaCategory: 4,
  goalTag: 3,
  articleLevelExact: 5,
  articleLevelAdjacent: 2,
};

const defaultStudyTimeInfluence: Record<string, { preferredTags: string[]; bonus: number; label: string }> = {
  morning: { preferredTags: ["grammar-basics", "reading-skills", "vocabulary-building"], bonus: 2, label: "محتوى قراءة وقواعد (مناسب للصباح)" },
  afternoon: { preferredTags: ["vocabulary-building", "grammar-advanced", "career-english"], bonus: 2, label: "محتوى مفردات ومهني (مناسب للظهر)" },
  evening: { preferredTags: ["daily-conversation", "expressions-idioms", "pronunciation"], bonus: 2, label: "محتوى محادثة ونطق (مناسب للمساء)" },
  night: { preferredTags: ["tips", "study-abroad", "ielts-prep"], bonus: 2, label: "محتوى نصائح وتحضير (مناسب لليل)" },
};

const defaultUserTypeInfluence: Record<string, { courseTypeBonuses: Record<string, number>; label: string }> = {
  student: { courseTypeBonuses: { foundation: 3, ielts: 2 }, label: "طالب جامعي — أولوية للتأسيس والاختبارات" },
  employee: { courseTypeBonuses: { business: 4, conversation: 2 }, label: "موظف — أولوية للأعمال والمحادثة" },
  parent: { courseTypeBonuses: { kids: 5, foundation: 2 }, label: "أم/أب — أولوية لتعليم الأطفال" },
  school: { courseTypeBonuses: { foundation: 3, kids: 2 }, label: "طالب مدرسة — أولوية للتأسيس" },
  traveler: { courseTypeBonuses: { conversation: 4, embassy: 3 }, label: "مسافر — أولوية للمحادثة والسفارة" },
};

const defaultLearningPathRules: Record<string, { steps: string[]; labels: string[] }> = {
  career: { steps: ["foundation", "business", "conversation"], labels: ["التأسيس", "التخصص المهني", "التطبيق العملي"] },
  abroad: { steps: ["foundation", "ielts", "conversation"], labels: ["التأسيس", "التحضير للاختبار", "المحادثة الأكاديمية"] },
  conversation: { steps: ["foundation", "conversation", "kids"], labels: ["التأسيس", "المحادثة اليومية", "التطبيق المتقدم"] },
  ielts: { steps: ["foundation", "ielts", "conversation"], labels: ["التأسيس", "التدريب على IELTS", "المحادثة والاستماع"] },
  kids: { steps: ["kids", "foundation", "conversation"], labels: ["تعلم مرح", "بناء الأساس", "التحدث بثقة"] },
};

async function getSettingValue(key: string, defaultValue: any): Promise<any> {
  try {
    const [setting] = await db.select().from(discoverySettings).where(eq(discoverySettings.settingKey, key));
    return setting ? setting.settingValue : defaultValue;
  } catch {
    return defaultValue;
  }
}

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

async function generateRecommendations(userType: string, goal: string, level: string, learningStyle: string, studyTime: string, quizScore?: number, quizDetails?: QuizDetailItem[]) {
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

  const [allCourses, allArticles, allEbooks, allCategories, allTagLinks, allTags] = await Promise.all([
    db.select().from(courses).where(eq(courses.isActive, true)),
    db.select().from(articles).where(eq(articles.status, "published")),
    db.select().from(ebooks).where(eq(ebooks.isActive, true)),
    db.select().from(articleCategories),
    db.select().from(articleTagLinks),
    db.select().from(articleTags),
  ]);

  const [goalToCourseType, goalToArticleCategory, goalToEbookSlugs, personalTips, estimatedDurations, scoringWeights, studyTimeInfluence, userTypeInfluence, learningPathRules] = await Promise.all([
    getSettingValue('goalToCourseType', defaultGoalToCourseType),
    getSettingValue('goalToArticleCategory', defaultGoalToArticleCategory),
    getSettingValue('goalToEbookSlugs', defaultGoalToEbookSlugs),
    getSettingValue('personalTips', defaultPersonalTips),
    getSettingValue('estimatedDurations', defaultEstimatedDurations),
    getSettingValue('scoringWeights', defaultScoringWeights),
    getSettingValue('studyTimeInfluence', defaultStudyTimeInfluence),
    getSettingValue('userTypeInfluence', defaultUserTypeInfluence),
    getSettingValue('learningPathRules', defaultLearningPathRules),
  ]);

  const categorySlugsToIds: Record<string, string> = {};
  const categoryIdsToSlugs: Record<string, string> = {};
  for (const cat of allCategories) {
    categorySlugsToIds[cat.slug] = cat.id;
    categoryIdsToSlugs[cat.id] = cat.slug;
  }

  const tagSlugsToIds: Record<string, string> = {};
  for (const tag of allTags) {
    tagSlugsToIds[tag.slug] = tag.id;
  }

  const articleTagMap: Record<string, string[]> = {};
  for (const link of allTagLinks) {
    if (!articleTagMap[link.articleId]) articleTagMap[link.articleId] = [];
    const tag = allTags.find(t => t.id === link.tagId);
    if (tag) articleTagMap[link.articleId].push(tag.slug);
  }

  let weakAreas: string[] = [];
  let strongAreas: string[] = [];
  if (quizDetails && quizDetails.length > 0) {
    const categoryScores: Record<string, { correct: number; total: number }> = {};
    for (const d of quizDetails) {
      if (!categoryScores[d.category]) categoryScores[d.category] = { correct: 0, total: 0 };
      categoryScores[d.category].total += 1;
      if (d.isCorrect) categoryScores[d.category].correct += 1;
    }
    for (const [cat, score] of Object.entries(categoryScores)) {
      const ratio = score.correct / score.total;
      if (ratio < 0.5) weakAreas.push(cat);
      else if (ratio >= 0.75) strongAreas.push(cat);
    }
  }

  const w = scoringWeights as Record<string, number>;
  const primaryCourseTypes = goalToCourseType[goal] || ["conversation"];
  const scoredCourses = allCourses.map(course => {
    let score = 0;
    const idx = primaryCourseTypes.indexOf(course.courseType);
    if (idx === 0) score += (w.goalMatch1st ?? 10);
    else if (idx === 1) score += (w.goalMatch2nd ?? 5);
    else if (idx === 2) score += (w.goalMatch3rd ?? 2);

    if (course.level === "all" || course.level === adjustedLevel) score += (w.levelMatch ?? 3);

    if (course.allowedPlans && Array.isArray(course.allowedPlans)) {
      if ((course.allowedPlans as string[]).includes(learningStyle)) score += (w.learningStyleMatch ?? 2);
    }
    if (course.isFeatured) score += (w.featured ?? 1);

    const typeInfluence = (userTypeInfluence as Record<string, any>)[userType];
    if (typeInfluence?.courseTypeBonuses) {
      const bonus = typeInfluence.courseTypeBonuses[course.courseType];
      if (bonus) score += Number(bonus);
    }

    return { course, score };
  });

  scoredCourses.sort((a, b) => b.score - a.score);
  const primaryCourse = scoredCourses[0]?.course || null;
  const secondaryCourse = scoredCourses[1]?.course || null;

  const targetCategorySlugs = goalToArticleCategory[goal] || ["tips"];
  const targetCategoryIds = targetCategorySlugs.map(slug => categorySlugsToIds[slug]).filter(Boolean);

  const weakTagSlugs: string[] = [];
  const weakCategorySlugs: string[] = [];
  for (const area of weakAreas) {
    weakTagSlugs.push(...(quizCategoryToTagSlugs[area] || []));
    weakCategorySlugs.push(...(quizCategoryToArticleCategory[area] || []));
  }
  const weakCategoryIds = weakCategorySlugs.map(slug => categorySlugsToIds[slug]).filter(Boolean);

  const goalTagSlugs = goalToTagSlugs[goal] || [];

  const timeInfluence = (studyTimeInfluence as Record<string, any>)[studyTime];
  const timePreferredTags: string[] = timeInfluence?.preferredTags || [];
  const timeBonus = Number(timeInfluence?.bonus || 0);

  const scoredArticles = allArticles.map(a => {
    let score = 0;
    let matchReason = "";
    const artTags = articleTagMap[a.id] || [];

    if (a.level === "all" || a.level === adjustedLevel) {
      score += (w.articleLevelExact ?? 5);
    } else if (a.level) {
      const levelOrder = ["beginner", "elementary", "intermediate", "advanced"];
      const artIdx = levelOrder.indexOf(a.level);
      const userIdx = levelOrder.indexOf(adjustedLevel);
      if (Math.abs(artIdx - userIdx) === 1) score += (w.articleLevelAdjacent ?? 2);
    }

    if (timePreferredTags.length > 0) {
      const timeMatch = artTags.some(t => timePreferredTags.includes(t));
      if (timeMatch) score += timeBonus;
    }

    if (weakTagSlugs.length > 0) {
      const weakMatch = artTags.some(t => weakTagSlugs.includes(t));
      if (weakMatch) {
        score += (w.weakAreaTag ?? 6);
        const matchedArea = weakAreas.find(area =>
          (quizCategoryToTagSlugs[area] || []).some(ts => artTags.includes(ts))
        );
        if (matchedArea) {
          const areaLabels: Record<string, string> = { grammar: "لتقوية القواعد", vocabulary: "لتوسيع المفردات", reading: "لتحسين القراءة", expressions: "لتعلم التعابير" };
          matchReason = areaLabels[matchedArea] || "لتقوية مهاراتك";
        }
      }
      if (a.categoryId && weakCategoryIds.includes(a.categoryId)) {
        score += (w.weakAreaCategory ?? 4);
        if (!matchReason) matchReason = "لتقوية مهاراتك";
      }
    }

    if (a.categoryId) {
      const catIdx = targetCategoryIds.indexOf(a.categoryId);
      if (catIdx >= 0) {
        score += Math.max(1, (w.goalTag ?? 3) - catIdx);
        if (!matchReason) matchReason = "لهدفك التعليمي";
      }
    }

    const goalTagMatch = artTags.some(t => goalTagSlugs.includes(t));
    if (goalTagMatch) {
      score += (w.goalTag ?? 3);
      if (!matchReason) {
        const goalReasons: Record<string, string> = { career: "للتطوير المهني", abroad: "للدراسة بالخارج", conversation: "للمحادثة اليومية", ielts: "لتحضير IELTS", kids: "لتعليم الأطفال" };
        matchReason = goalReasons[goal] || "لهدفك التعليمي";
      }
    }

    if (a.isFeatured) score += (w.featured ?? 1);

    if (!matchReason && score > 0) {
      if (a.level === adjustedLevel || a.level === "all") matchReason = "مناسب لمستواك";
      else matchReason = "مقال مفيد";
    }

    return { article: a, score, matchReason };
  });

  scoredArticles.sort((a, b) => b.score - a.score);

  const selectedArticles: typeof scoredArticles = [];
  const usedCategories = new Set<string>();
  for (const sa of scoredArticles) {
    if (selectedArticles.length >= 5) break;
    const catSlug = sa.article.categoryId ? categoryIdsToSlugs[sa.article.categoryId] : null;
    if (catSlug && usedCategories.has(catSlug) && selectedArticles.length < 3) {
      const otherHighScore = scoredArticles.find(
        other => other.article.id !== sa.article.id &&
        other.score > 0 &&
        !selectedArticles.some(s => s.article.id === other.article.id) &&
        (!other.article.categoryId || !usedCategories.has(categoryIdsToSlugs[other.article.categoryId] || ""))
      );
      if (otherHighScore) {
        selectedArticles.push(otherHighScore);
        if (otherHighScore.article.categoryId) usedCategories.add(categoryIdsToSlugs[otherHighScore.article.categoryId] || "");
        continue;
      }
    }
    if (sa.score > 0 && !selectedArticles.some(s => s.article.id === sa.article.id)) {
      selectedArticles.push(sa);
      if (catSlug) usedCategories.add(catSlug);
    }
  }

  const recommendedArticles = selectedArticles.map(a => ({
    id: a.article.id,
    titleAr: a.article.titleAr,
    titleEn: a.article.titleEn,
    slug: a.article.slug,
    excerptAr: a.article.excerptAr,
    level: a.article.level || "all",
    matchReason: a.matchReason || "",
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

  const pathRules = (learningPathRules as Record<string, any>)[goal] || defaultLearningPathRules[goal] || { steps: [], labels: [] };
  const pathSteps: string[] = pathRules.steps || [];
  const pathLabels: string[] = pathRules.labels || [];

  const learningPath: { step: number; label: string; course: any; status: string }[] = [];
  const usedCourseIds = new Set<string>();
  for (let i = 0; i < pathSteps.length; i++) {
    const stepType = pathSteps[i];
    const stepLabel = pathLabels[i] || `الخطوة ${i + 1}`;
    const matchingCourse = scoredCourses.find(sc =>
      sc.course.courseType === stepType && !usedCourseIds.has(sc.course.id)
    );
    if (matchingCourse) {
      usedCourseIds.add(matchingCourse.course.id);
      const levelOrder = ["beginner", "elementary", "intermediate", "advanced"];
      const courseIdx = levelOrder.indexOf(matchingCourse.course.level || "all");
      const userIdx = levelOrder.indexOf(adjustedLevel);
      let status = "upcoming";
      if (i === 0) status = "current";
      else if (courseIdx >= 0 && userIdx >= 0 && userIdx > courseIdx) status = "ready";

      learningPath.push({
        step: i + 1,
        label: stepLabel,
        course: formatCourse(matchingCourse.course),
        status,
      });
    }
  }

  let confidenceScore = 50;
  if (quizDetails && quizDetails.length >= 8) confidenceScore += 20;
  else if (quizDetails && quizDetails.length > 0) confidenceScore += 10;
  if (primaryCourse) confidenceScore += 10;
  if (recommendedArticles.length >= 3) confidenceScore += 5;
  if (weakAreas.length > 0 || strongAreas.length > 0) confidenceScore += 10;
  const topScore = scoredCourses[0]?.score || 0;
  const secondScore = scoredCourses[1]?.score || 0;
  if (topScore > 0 && secondScore > 0 && topScore - secondScore >= 3) confidenceScore += 5;
  confidenceScore = Math.min(confidenceScore, 100);

  const confidenceLabel = confidenceScore >= 85 ? "عالية جداً" :
    confidenceScore >= 70 ? "عالية" :
    confidenceScore >= 50 ? "متوسطة" : "تقريبية";

  return {
    course: formatCourse(primaryCourse),
    secondaryCourse: formatCourse(secondaryCourse),
    articles: recommendedArticles,
    ebooks: recommendedEbooks,
    personalTip: tip,
    estimatedDuration: duration,
    adjustedLevel,
    suggestedPlan: learningStyle,
    learningPath,
    confidenceScore,
    confidenceLabel,
    weakAreas,
    strongAreas,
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

      const recommendations = await generateRecommendations(userType, goal, level, learningStyle, studyTime, quizScore, quizDetails);

      const studentEmailLc = email.trim().toLowerCase();
      const [submission] = await db.insert(discoverySubmissions).values({
        name: name.trim(),
        email: studentEmailLc,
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

      // Keep student dashboard XP/badges in sync if a profile exists.
      syncStudentProfileBackground(studentEmailLc);

      autoAddToCrm({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone || null,
        source: "discovery_form",
        tags: ["discovery", userType, goal, level],
        notes: `اكتشاف المسار: ${userType} - ${goal} - ${level} - ${learningStyle}`,
      }).catch((err) => { console.error("CRM auto-add failed for discovery:", err); });

      notifyAdmin('discovery', { name, email, phone, userType, goal, level, learningStyle, studyTime, quizScore });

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

  app.get("/api/discovery/questions", async (req, res) => {
    try {
      const level = req.query.level as string || "beginner";
      const allQuestions = await db.select().from(quizQuestions)
        .where(eq(quizQuestions.isActive, true))
        .orderBy(asc(quizQuestions.sortOrder));

      if (allQuestions.length === 0) {
        return res.json({ questions: [], fromDatabase: false });
      }

      const categories = ["grammar", "vocabulary", "reading", "expressions"];
      const selected: typeof allQuestions = [];

      for (const cat of categories) {
        const catQuestions = allQuestions.filter(q => q.category === cat);
        const levelOrder = ["beginner", "elementary", "intermediate", "advanced"];
        const levelIdx = levelOrder.indexOf(level);
        const targetLevels = [level];
        if (levelIdx > 0) targetLevels.push(levelOrder[levelIdx - 1]);
        if (levelIdx < levelOrder.length - 1) targetLevels.push(levelOrder[levelIdx + 1]);

        const prioritized = catQuestions.filter(q => targetLevels.includes(q.difficulty));
        const others = catQuestions.filter(q => !targetLevels.includes(q.difficulty));
        const pool = [...prioritized, ...others];

        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [pool[i], pool[j]] = [pool[j], pool[i]];
        }

        selected.push(...pool.slice(0, 2));
      }

      res.json({
        questions: selected.map(q => ({
          id: q.id,
          question: q.question,
          options: q.options,
          correct: q.correct,
          category: q.category,
          difficulty: q.difficulty,
          hint: q.hint,
          explanation: q.explanation,
        })),
        fromDatabase: true,
      });
    } catch (error) {
      console.error("Error fetching discovery questions:", error);
      res.json({ questions: [], fromDatabase: false });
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
          byStatus: {},
          mostPopularGoal: null,
          mostCommonLevel: null,
          conversionRate: 0,
        });
      }

      const countBy = (arr: any[], key: string) => {
        const counts: Record<string, number> = {};
        for (const item of arr) {
          const val = (item as any)[key] || "unknown";
          counts[val] = (counts[val] || 0) + 1;
        }
        return counts;
      };

      const byUserType = countBy(submissions, "userType");
      const byGoal = countBy(submissions, "goal");
      const byLevel = countBy(submissions, "level");
      const byStatus = countBy(submissions, "followUpStatus");

      const mostPopularGoal = Object.entries(byGoal).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
      const mostCommonLevel = Object.entries(byLevel).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

      const withCourse = submissions.filter(s => s.recommendedCourse).length;
      const conversionRate = Math.round((withCourse / total) * 100);

      res.json({
        total,
        byUserType,
        byGoal,
        byLevel,
        byStatus,
        mostPopularGoal,
        mostCommonLevel,
        conversionRate,
      });
    } catch (error) {
      console.error("Error fetching discovery stats:", error);
      res.status(500).json({ message: "حدث خطأ" });
    }
  });

  app.delete("/api/admin/discovery/:id", requireAdminAuth as any, async (req, res) => {
    try {
      const { id } = req.params;
      const [deleted] = await db.delete(discoverySubmissions).where(eq(discoverySubmissions.id, id)).returning();
      if (!deleted) {
        return res.status(404).json({ message: "الطلب غير موجود" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting discovery submission:", error);
      res.status(500).json({ message: "حدث خطأ أثناء الحذف" });
    }
  });

  app.patch("/api/admin/discovery/:id/notes", requireAdminAuth as any, async (req, res) => {
    try {
      const { id } = req.params;
      const { notes } = req.body;
      const [updated] = await db.update(discoverySubmissions)
        .set({ adminNotes: notes || null })
        .where(eq(discoverySubmissions.id, id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "الطلب غير موجود" });
      }
      res.json({ success: true, submission: updated });
    } catch (error) {
      console.error("Error updating notes:", error);
      res.status(500).json({ message: "حدث خطأ أثناء تحديث الملاحظات" });
    }
  });

  app.patch("/api/admin/discovery/:id/status", requireAdminAuth as any, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const validStatuses = ["new", "contacted", "converted", "archived"];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: "حالة غير صالحة" });
      }
      const [updated] = await db.update(discoverySubmissions)
        .set({ followUpStatus: status })
        .where(eq(discoverySubmissions.id, id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "الطلب غير موجود" });
      }
      res.json({ success: true, submission: updated });
    } catch (error) {
      console.error("Error updating status:", error);
      res.status(500).json({ message: "حدث خطأ أثناء تحديث الحالة" });
    }
  });

  app.get("/api/admin/discovery/questions", requireAdminAuth as any, async (_req, res) => {
    try {
      const questions = await db.select().from(quizQuestions).orderBy(asc(quizQuestions.sortOrder), asc(quizQuestions.createdAt));
      res.json(questions);
    } catch (error) {
      console.error("Error fetching quiz questions:", error);
      res.status(500).json({ message: "حدث خطأ أثناء جلب الأسئلة" });
    }
  });

  app.post("/api/admin/discovery/questions", requireAdminAuth as any, async (req, res) => {
    try {
      const { question, options, correct, category, difficulty, hint, explanation } = req.body;
      if (!question || !options || correct === undefined || !category || !difficulty || !hint || !explanation) {
        return res.status(400).json({ message: "جميع الحقول مطلوبة" });
      }
      if (!Array.isArray(options) || options.length !== 4) {
        return res.status(400).json({ message: "يجب تقديم 4 خيارات" });
      }
      if (correct < 0 || correct > 3) {
        return res.status(400).json({ message: "رقم الإجابة الصحيحة غير صالح" });
      }
      const [created] = await db.insert(quizQuestions).values({
        question, options, correct, category, difficulty, hint, explanation,
      }).returning();
      res.json({ success: true, question: created });
    } catch (error) {
      console.error("Error creating quiz question:", error);
      res.status(500).json({ message: "حدث خطأ أثناء إنشاء السؤال" });
    }
  });

  app.put("/api/admin/discovery/questions/:id", requireAdminAuth as any, async (req, res) => {
    try {
      const { id } = req.params;
      const { question, options, correct, category, difficulty, hint, explanation } = req.body;
      if (!question || !options || correct === undefined || !category || !difficulty || !hint || !explanation) {
        return res.status(400).json({ message: "جميع الحقول مطلوبة" });
      }
      const [updated] = await db.update(quizQuestions)
        .set({ question, options, correct, category, difficulty, hint, explanation, updatedAt: new Date() })
        .where(eq(quizQuestions.id, id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "السؤال غير موجود" });
      }
      res.json({ success: true, question: updated });
    } catch (error) {
      console.error("Error updating quiz question:", error);
      res.status(500).json({ message: "حدث خطأ أثناء تحديث السؤال" });
    }
  });

  app.delete("/api/admin/discovery/questions/:id", requireAdminAuth as any, async (req, res) => {
    try {
      const { id } = req.params;
      const [deleted] = await db.delete(quizQuestions).where(eq(quizQuestions.id, id)).returning();
      if (!deleted) {
        return res.status(404).json({ message: "السؤال غير موجود" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting quiz question:", error);
      res.status(500).json({ message: "حدث خطأ أثناء حذف السؤال" });
    }
  });

  app.patch("/api/admin/discovery/questions/:id/toggle", requireAdminAuth as any, async (req, res) => {
    try {
      const { id } = req.params;
      const [existing] = await db.select().from(quizQuestions).where(eq(quizQuestions.id, id));
      if (!existing) {
        return res.status(404).json({ message: "السؤال غير موجود" });
      }
      const [updated] = await db.update(quizQuestions)
        .set({ isActive: !existing.isActive, updatedAt: new Date() })
        .where(eq(quizQuestions.id, id))
        .returning();
      res.json({ success: true, question: updated });
    } catch (error) {
      console.error("Error toggling quiz question:", error);
      res.status(500).json({ message: "حدث خطأ أثناء تغيير حالة السؤال" });
    }
  });

  app.get("/api/admin/discovery/settings", requireAdminAuth as any, async (_req, res) => {
    try {
      const settings = await db.select().from(discoverySettings);
      const defaults: Record<string, any> = {
        personalTips: defaultPersonalTips,
        estimatedDurations: defaultEstimatedDurations,
        goalToCourseType: defaultGoalToCourseType,
        goalToArticleCategory: defaultGoalToArticleCategory,
        goalToEbookSlugs: defaultGoalToEbookSlugs,
        scoringWeights: defaultScoringWeights,
        studyTimeInfluence: defaultStudyTimeInfluence,
        userTypeInfluence: defaultUserTypeInfluence,
        learningPathRules: defaultLearningPathRules,
      };
      const result: Record<string, any> = { ...defaults };
      for (const s of settings) {
        result[s.settingKey] = s.settingValue;
      }
      res.json(result);
    } catch (error) {
      console.error("Error fetching discovery settings:", error);
      res.status(500).json({ message: "حدث خطأ أثناء جلب الإعدادات" });
    }
  });

  app.put("/api/admin/discovery/settings/:key", requireAdminAuth as any, async (req, res) => {
    try {
      const { key } = req.params;
      const { value } = req.body;
      const validKeys = ['personalTips', 'estimatedDurations', 'goalToCourseType', 'goalToArticleCategory', 'goalToEbookSlugs', 'scoringWeights', 'studyTimeInfluence', 'userTypeInfluence', 'learningPathRules'];
      if (!validKeys.includes(key)) {
        return res.status(400).json({ message: "مفتاح الإعداد غير صالح" });
      }
      if (!value) {
        return res.status(400).json({ message: "القيمة مطلوبة" });
      }
      const [existing] = await db.select().from(discoverySettings).where(eq(discoverySettings.settingKey, key));
      if (existing) {
        await db.update(discoverySettings)
          .set({ settingValue: value, updatedAt: new Date() })
          .where(eq(discoverySettings.settingKey, key));
      } else {
        await db.insert(discoverySettings).values({ settingKey: key, settingValue: value });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating discovery setting:", error);
      res.status(500).json({ message: "حدث خطأ أثناء تحديث الإعداد" });
    }
  });

}
