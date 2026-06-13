// Single source of truth for the marketplace learning categories.
// Aggregates the course-type taxonomy (shared/models/course.ts) and the trainer
// offering categories (server/routes/trainers.ts VALID_CATEGORIES) so the
// category-first discovery experience, the API, and the UI all agree.
//
// `icon` is a Lucide icon name resolved on the client via a static map; this
// module stays framework-agnostic so both server and client can import it.

export interface MarketplaceCategory {
  key: string;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  icon: string;
  order: number;
}

export const MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  {
    key: "conversation",
    labelAr: "محادثة",
    labelEn: "Conversation",
    descriptionAr: "تحدّث بطلاقة وثقة في المواقف اليومية",
    icon: "MessageCircle",
    order: 1,
  },
  {
    key: "ielts",
    labelAr: "آيلتس IELTS",
    labelEn: "IELTS",
    descriptionAr: "تحضير مكثّف لرفع درجتك في اختبار الآيلتس",
    icon: "Target",
    order: 2,
  },
  {
    key: "toefl",
    labelAr: "توفل TOEFL",
    labelEn: "TOEFL",
    descriptionAr: "استراتيجيات وتدريب لاجتياز اختبار التوفل",
    icon: "Award",
    order: 3,
  },
  {
    key: "exam",
    labelAr: "تحضير الامتحانات",
    labelEn: "Exam Prep",
    descriptionAr: "استعداد للاختبارات الدولية والمدرسية",
    icon: "ClipboardCheck",
    order: 4,
  },
  {
    key: "business",
    labelAr: "إنجليزي الأعمال",
    labelEn: "Business English",
    descriptionAr: "لغة العمل والاجتماعات والمراسلات المهنية",
    icon: "Briefcase",
    order: 5,
  },
  {
    key: "foundation",
    labelAr: "التأسيس",
    labelEn: "Foundation",
    descriptionAr: "ابدأ من الصفر وابنِ أساساً قوياً في اللغة",
    icon: "BookOpen",
    order: 6,
  },
  {
    key: "kids",
    labelAr: "إنجليزي الأطفال",
    labelEn: "Kids",
    descriptionAr: "تعليم ممتع ومناسب لأعمار الأطفال",
    icon: "Baby",
    order: 7,
  },
  {
    key: "embassy",
    labelAr: "مقابلة السفارة",
    labelEn: "Embassy Interview",
    descriptionAr: "تجهيز للمقابلة الشخصية في السفارة بثقة",
    icon: "Building",
    order: 8,
  },
  {
    key: "academic",
    labelAr: "الإنجليزية الأكاديمية",
    labelEn: "Academic English",
    descriptionAr: "مهارات الكتابة والعروض للدراسة الجامعية",
    icon: "GraduationCap",
    order: 9,
  },
  {
    key: "general",
    labelAr: "إنجليزي عام",
    labelEn: "General English",
    descriptionAr: "تطوير شامل لجميع المهارات خطوة بخطوة",
    icon: "Globe",
    order: 10,
  },
  {
    key: "assessment",
    labelAr: "تقييم المستوى",
    labelEn: "Level Assessment",
    descriptionAr: "حدّد مستواك الحالي وخطّتك القادمة",
    icon: "Compass",
    order: 11,
  },
];

const CATEGORY_BY_KEY: Record<string, MarketplaceCategory> = Object.fromEntries(
  MARKETPLACE_CATEGORIES.map((c) => [c.key, c]),
);

export function getCategoryMeta(key: string): MarketplaceCategory | undefined {
  return CATEGORY_BY_KEY[key];
}

export function isMarketplaceCategory(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(CATEGORY_BY_KEY, key);
}
