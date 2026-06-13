import { db } from "../db";
import { courses, centers, services, coupons, paymentSettings, interactivePreviews, ebooks, welcomeComparisons, welcomeSituations, exchangeRates, adventureScenarios, adventures } from "@shared/schema";
import { emailTemplates } from "@shared/models/emailTemplate";
import { sql, eq, isNull } from "drizzle-orm";
import { seedArticlesData } from "./seedArticles";

const courseTypeToSlug: Record<string, string> = {
  ielts: 'ielts',
  foundation: 'foundation',
  conversation: 'conversation',
  kids: 'kids',
  embassy: 'embassy-interview',
  business: 'job-interview',
  assessment: 'level-assessment',
  exam: 'exam-prep',
};

const BRAND_BLUE = '#3498db';

async function fixMissingSlugsAndColors() {
  try {
    const allCourses = await db.select().from(courses);
    for (const course of allCourses) {
      const updates: Record<string, any> = {};

      if (!course.slug || course.slug.trim() === '') {
        const slug = courseTypeToSlug[course.courseType] || course.courseType;
        const existing = allCourses.find(c => c.slug === slug && c.id !== course.id);
        updates.slug = existing ? `${slug}-${course.id.slice(0, 8)}` : slug;
        console.log(`Fixed missing slug for course "${course.nameAr}": ${updates.slug}`);
      }

      if (course.iconColor && course.iconColor !== BRAND_BLUE) {
        updates.iconColor = BRAND_BLUE;
        console.log(`Fixed icon color for course "${course.nameAr}": ${course.iconColor} → ${BRAND_BLUE}`);
      }

      if (Object.keys(updates).length > 0) {
        await db.update(courses).set(updates).where(eq(courses.id, course.id));
      }
    }
  } catch (error) {
    console.error("Error fixing course data:", error);
  }
}

async function seedMarketingData() {
  try {
    const { marketingCampaigns, marketingPlatforms, marketingIslamicEvents, marketingViralIdeas, marketingBudgets, marketingKpis, marketingTips } = await import("@shared/schema");
    
    // Check if already seeded
    const existingCampaigns = await db.select().from(marketingCampaigns);
    if (existingCampaigns.length > 0) {
      console.log(`Found ${existingCampaigns.length} marketing campaign(s)`);
      return;
    }

    console.log("Seeding marketing plan data...");

    // Seed campaigns
    await db.insert(marketingCampaigns).values([
      { month: "يناير", monthOrder: 1, event: "بداية السنة الجديدة", campaign: "حملة 'ابدأ سنتك بالإنجليزي' - قرار السنة الجديدة", discount: "40%", coupon: "NEWYEAR40", sortOrder: 1 },
      { month: "فبراير", monthOrder: 2, event: "🌙 بداية رمضان (18 فبراير)", campaign: "حملة 'استعد لرمضان بالإنجليزي' - تعلم أذكار وأدعية بالإنجليزية", discount: "30%", coupon: "RAMADAN30", sortOrder: 2 },
      { month: "مارس", monthOrder: 3, event: "🌙 رمضان كامل + عيد الفطر (19-20 مارس)", campaign: "عرض 'هدية العيد' - اشترِ دورة واهدِ صديقك دورة مجاناً", discount: "50%", coupon: "EIDGIFT50", sortOrder: 3 },
      { month: "أبريل", monthOrder: 4, event: "🚀 الإطلاق الرسمي + شوال", campaign: "حملة الإطلاق الكبرى - 'المنصة العربية الأولى لتعليم الإنجليزي'", discount: "50%", coupon: "LAUNCH50", sortOrder: 4 },
      { month: "مايو", monthOrder: 5, event: "🕋 عيد الأضحى (27 مايو) + يوم عرفة", campaign: "حملة 'عيد مبارك' - خصومات عيد الأضحى + هدايا للمشتركين", discount: "40%", coupon: "ADHA40", sortOrder: 5 },
      { month: "يونيو", monthOrder: 6, event: "🗓️ رأس السنة الهجرية (16 يونيو)", campaign: "حملة 'بداية جديدة' - سنة هجرية جديدة = مهارة جديدة", discount: "25%", coupon: "HIJRI25", sortOrder: 6 },
      { month: "يوليو", monthOrder: 7, event: "الإجازة الصيفية", campaign: "حملة 'صيفك إنجليزي' - دورة صيفية مكثفة بسعر خاص", discount: "35%", coupon: "SUMMER35", sortOrder: 7 },
      { month: "أغسطس", monthOrder: 8, event: "🕌 المولد النبوي (25 أغسطس)", campaign: "حملة 'بمناسبة المولد النبوي' - تعلم سيرة النبي بالإنجليزية", discount: "30%", coupon: "MAWLID30", sortOrder: 8 },
      { month: "سبتمبر", monthOrder: 9, event: "🎒 العودة للمدارس والجامعات", campaign: "حملة 'Back to School' - خصم خاص للطلاب والمعلمين", discount: "45%", coupon: "SCHOOL45", sortOrder: 9 },
      { month: "أكتوبر", monthOrder: 10, event: "🌍 التوسع الخليجي", campaign: "حملة 'مرحبا الخليج' - عروض خاصة للسعودية والإمارات", discount: "30%", coupon: "GULF30", sortOrder: 10 },
      { month: "نوفمبر", monthOrder: 11, event: "🛒 الجمعة البيضاء (27 نوفمبر)", campaign: "أكبر خصم بالسنة - 'الجمعة البيضاء' على كل الدورات", discount: "60%", coupon: "BLACK60", sortOrder: 11 },
      { month: "ديسمبر", monthOrder: 12, event: "🎄 نهاية السنة + 🌍 يوم اللغة العربية (18 ديسمبر)", campaign: "حملة 'اختم سنتك صح' - عروض نهاية السنة + احتفال باللغة العربية", discount: "40%", coupon: "YEAR40", sortOrder: 12 },
    ]);

    // Seed platforms
    await db.insert(marketingPlatforms).values([
      { platform: "يوتيوب", icon: "Youtube", color: "red", frequency: "2-3 فيديوهات/أسبوع", content: ["دروس تعليمية كاملة (10-20 دقيقة) - الدورات المجانية", "Shorts قصيرة (60 ثانية) - كلمة اليوم أو عبارة مفيدة", "بث مباشر أسبوعي - Q&A مع المدربة راما", "فيديوهات قبل/بعد - قصص نجاح الطلاب"], bestTime: "2:00 - 5:00 مساءً (توقيت الأردن)", goal: "10K مشترك نهاية 2026", sortOrder: 1 },
      { platform: "إنستغرام", icon: "Instagram", color: "pink", frequency: "منشور يومي + 3-5 ستوري", content: ["Reels تعليمية قصيرة (15-30 ثانية) - نصائح سريعة", "كاروسيل (Carousel) - 10 كلمات جديدة كل يوم", "ستوري تفاعلية - كويزات واستطلاعات يومية", "بوستات تحفيزية - اقتباسات وقصص نجاح بالإنجليزي"], bestTime: "7:00 - 9:00 مساءً", goal: "15K متابع نهاية 2026", sortOrder: 2 },
      { platform: "تيك توك", icon: "Clapperboard", color: "gray", frequency: "1-2 فيديو يومياً", content: ["فيديوهات ترندينغ - تعلم إنجليزي مع الترندات", "تحديات لغوية - 'نطق هالكلمة صح'", "ردود فعل على أخطاء شائعة بالإنجليزي", "محتوى كوميدي تعليمي - مواقف يومية مضحكة"], bestTime: "6:00 - 10:00 مساءً", goal: "20K متابع نهاية 2026", sortOrder: 3 },
      { platform: "فيسبوك", icon: "Facebook", color: "blue", frequency: "3-4 منشورات/أسبوع", content: ["منشورات تعليمية مفصلة - شرح قواعد ومواضيع", "مجموعة فيسبوك 'عائلة عربي مع إنجليزي' - مجتمع تعليمي", "إعلانات مدفوعة مستهدفة - حسب العمر والاهتمام", "بث مباشر شهري - درس مجاني مفتوح للجميع"], bestTime: "12:00 - 2:00 ظهراً و8:00 مساءً", goal: "5K متابع + 2K عضو بالمجموعة", sortOrder: 4 },
      { platform: "واتساب", icon: "Phone", color: "green", frequency: "3 رسائل/أسبوع", content: ["رسالة يومية - 'كلمة اليوم' مع النطق والمثال", "إشعارات العروض والخصومات الخاصة", "مجموعات واتساب تعليمية (محادثة بالإنجليزي)", "رسائل شخصية للمتابعة مع الطلاب المسجلين"], bestTime: "9:00 صباحاً و7:00 مساءً", goal: "3K جهة اتصال نهاية 2026", sortOrder: 5 },
      { platform: "تويتر/X", icon: "Hash", color: "sky", frequency: "2-3 تغريدات/يوم", content: ["ثريدات تعليمية - '10 أخطاء شائعة بالإنجليزي'", "تغريدات سريعة - نصيحة أو كلمة جديدة", "التفاعل مع الترندات - ربط الأحداث بالتعلم", "إعادة نشر محتوى الطلاب وشهاداتهم"], bestTime: "10:00 صباحاً و9:00 مساءً", goal: "5K متابع نهاية 2026", sortOrder: 6 },
    ]);

    // Seed Islamic events
    await db.insert(marketingIslamicEvents).values([
      { event: "🌙 رمضان المبارك", date: "18 فبراير - 19 مارس 2026", color: "purple", ideas: ["سلسلة 'كلمة رمضانية بالإنجليزي' يومياً (30 كلمة)", "فيديو 'كيف تشرح رمضان لصديقك الأجنبي'", "تحدي رمضان: تعلم 5 كلمات يومياً طوال الشهر", "محتوى خاص: أدعية وأذكار بالإنجليزي مع النطق", "بث مباشر أسبوعي بعد الإفطار - درس مجاني"], offer: "خصم 30% طوال رمضان + محتوى مجاني يومي", sortOrder: 1 },
      { event: "🎉 عيد الفطر المبارك", date: "19-20 مارس 2026", color: "green", ideas: ["حملة 'هدية العيد' - اشترِ دورة واهدِ واحدة مجاناً", "فيديو 'كيف تقول عيد مبارك بـ 10 لغات'", "مسابقة العيد: أفضل تهنئة عيد بالإنجليزي تفوز بدورة", "كاروسيل: عبارات تهنئة العيد بالإنجليزي", "ستوري تفاعلية: شاركنا عيدك بالإنجليزي"], offer: "خصم 50% لمدة أسبوع + هدية دورة لصديق", sortOrder: 2 },
      { event: "🕋 عيد الأضحى + الحج", date: "25-27 مايو 2026", color: "teal", ideas: ["سلسلة 'مصطلحات الحج بالإنجليزي' (10 فيديوهات قصيرة)", "فيديو 'كيف تشرح الحج لغير المسلمين'", "محتوى خاص: مناسك الحج بالإنجليزي مع الرسومات", "تحدي: ترجم خطبة عيد الأضحى بالإنجليزي", "كاروسيل: قصة سيدنا إبراهيم بالإنجليزي"], offer: "خصم 40% + محتوى حصري عن الحج بالإنجليزي", sortOrder: 3 },
      { event: "🕌 المولد النبوي الشريف", date: "25 أغسطس 2026", color: "emerald", ideas: ["سلسلة 'سيرة النبي بالإنجليزي' (5 فيديوهات)", "فيديو 'صفات النبي محمد ﷺ بالإنجليزي'", "كاروسيل: 10 أحاديث نبوية مترجمة بالإنجليزي", "مسابقة: أفضل ترجمة لحديث نبوي تفوز بجائزة", "بث مباشر: قصص من السيرة النبوية بالإنجليزي"], offer: "خصم 30% + سلسلة السيرة النبوية مجاناً", sortOrder: 4 },
    ]);

    // Seed viral ideas
    await db.insert(marketingViralIdeas).values([
      { title: "تحديات لغوية", description: "'نطق هالكلمة صح'، 'ترجم هالجملة'، 'أكمل المحادثة'", icon: "Trophy", engagement: "مشاركة عالية", sortOrder: 1 },
      { title: "أخطاء شائعة", description: "'أخطاء العرب بالإنجليزي'، 'لا تقول كذا قول كذا'", icon: "Zap", engagement: "تفاعل عالي جداً", sortOrder: 2 },
      { title: "قبل وبعد", description: "فيديوهات تحول مستوى الطلاب - قبل الدورة وبعدها", icon: "TrendingUp", engagement: "إقناع قوي", sortOrder: 3 },
      { title: "مواقف يومية", description: "'بالمطعم'، 'بالمطار'، 'بمقابلة عمل' - محادثات واقعية", icon: "MessageCircle", engagement: "محتوى عملي", sortOrder: 4 },
      { title: "ترجمة أغاني", description: "ترجمة أغاني إنجليزية مشهورة مع شرح المعاني والعبارات", icon: "Mic", engagement: "جذب شريحة الشباب", sortOrder: 5 },
      { title: "مسابقات أسبوعية", description: "كويز أسبوعي بجائزة - خصم أو دورة مجانية للفائز", icon: "PartyPopper", engagement: "بناء مجتمع", sortOrder: 6 },
    ]);

    // Seed budgets
    await db.insert(marketingBudgets).values([
      { channel: "إعلانات فيسبوك/إنستغرام", budget: "$150-300", percent: "40%", sortOrder: 1 },
      { channel: "إعلانات يوتيوب", budget: "$50-100", percent: "15%", sortOrder: 2 },
      { channel: "إعلانات تيك توك", budget: "$50-100", percent: "15%", sortOrder: 3 },
      { channel: "تعاون مع مؤثرين", budget: "$100-200", percent: "20%", sortOrder: 4 },
      { channel: "أدوات تصميم ومونتاج", budget: "$30-50", percent: "10%", sortOrder: 5 },
    ]);

    // Seed KPIs
    await db.insert(marketingKpis).values([
      { metric: "إجمالي المتابعين (كل المنصات)", target: "50,000+", current: "0", sortOrder: 1 },
      { metric: "معدل التفاعل (Engagement Rate)", target: "5-8%", current: "-", sortOrder: 2 },
      { metric: "مشاهدات يوتيوب شهرياً", target: "100K+", current: "0", sortOrder: 3 },
      { metric: "تحويل من محتوى مجاني لمدفوع", target: "3-5%", current: "-", sortOrder: 4 },
      { metric: "تكلفة اكتساب عميل (CAC)", target: "أقل من $15", current: "-", sortOrder: 5 },
    ]);

    // Seed tips
    await db.insert(marketingTips).values([
      { tip: "80% محتوى مفيد مجاني + 20% ترويج", detail: "لا تسوّق طول الوقت. قدّم قيمة حقيقية والناس بتيجي لحالها", sortOrder: 1 },
      { tip: "استخدم اللهجة المحلية مش الفصحى", detail: "الناس تتفاعل أكثر مع المحتوى اللي بيحكي بلهجتهم. خاطب كل بلد بلهجته", sortOrder: 2 },
      { tip: "الاستمرارية أهم من الكمية", detail: "أفضل تنشر 3 محتويات ممتازة بالأسبوع من 10 محتويات عادية", sortOrder: 3 },
      { tip: "تابع الأرقام وعدّل", detail: "كل أسبوع شوف شو اللي نجح وشو اللي ما نجح. عدّل الخطة بناءً على النتائج", sortOrder: 4 },
    ]);

    console.log("Marketing plan data seeded successfully!");
  } catch (error) {
    console.error("Error seeding marketing data:", error);
  }
}

export async function seedAllData() {
  try {
    console.log("Checking and seeding data...");

    await fixMissingSlugsAndColors();

    const existingCourses = await db.select().from(courses);
    if (existingCourses.length === 0) {
      console.log("Seeding courses...");
      await db.insert(courses).values([
        {
          slug: "ielts",
          nameAr: "دورة IELTS - المحادثة",
          nameEn: "IELTS Speaking Course",
          descriptionAr: "دورة متخصصة ومكثفة لمساعدتك في اجتياز قسم المحادثة في اختبار الـ IELTS بثقة ودرجة عالية!",
          descriptionEn: "Specialized intensive course to help you pass the IELTS speaking section with confidence and high scores!",
          courseType: "ielts",
          level: "intermediate,advanced",
          icon: "GraduationCap",
          iconColor: "#3498db",
          sortOrder: 1,
          individualPrice: 260,
          sessionsPerPackage: 15,
          sessionDurationMinutes: 40,
          isActive: true,
          allowedPlans: ["individual"],
          tags: ["تدريب عملي على طبيعة أسئلة قسم المحادثة الثلاثة (Part 1 - Part 2 - Part 3)","تصحيح فوري للأخطاء الشائعة وتحسين النطق (Pronunciation)","كيفية تنظيم الإجابة والحديث بثقة بدون تردد","تعلُّم تعابير وتراكيب متقدمة لرفع العلامة","محاكاة واقعية للاختبار (Mock Interviews)","تحليل مفصل لكل إجابة مع نصائح لزيادة الدرجة","تدريبات على إدارة الوقت والتحدث بأريحية"],
          pricingPackages: [
            {planType:"individual",sessions:15,duration:40,priceUSD:260,priceJOD:169},
            {planType:"individual",sessions:30,duration:40,priceUSD:503,priceJOD:357},
            {planType:"individual",sessions:45,duration:40,priceUSD:763,priceJOD:540},
          ],
        },
        {
          slug: "foundation",
          nameAr: "حصص تأسيس",
          nameEn: "Foundation Course",
          descriptionAr: "دورة مصممة خصيصاً لبناء أساس قوي في اللغة الإنجليزية للمبتدئين",
          descriptionEn: "A course specifically designed to build a strong foundation in English for beginners",
          courseType: "foundation",
          level: "all",
          icon: "BookOpen",
          iconColor: "#3498db",
          sortOrder: 2,
          individualPrice: 260,
          sessionsPerPackage: 15,
          sessionDurationMinutes: 40,
          isActive: true,
          allowedPlans: ["individual"],
          tags: ["تكوين الجمل بشكل صحيح (Grammar + Structure)","اللفظ والنطق الصحيح بطريقة مبسطة وسهلة الفهم","الاستماع والفهم السريع للمحادثات اليومية","الترجمة الدقيقة من العربية إلى الإنجليزية والعكس","مفردات أساسية تُستخدم في الحياة اليومية","أخطاء شائعة وتصحيحها","تدريبات تطبيقية وتمارين تفاعلية في كل حصة","فرص للمشاركة والتحدث بثقة ضمن جو آمن وداعم"],
          pricingPackages: [
            {planType:"individual",sessions:15,duration:40,priceUSD:260,priceJOD:169},
            {planType:"individual",sessions:30,duration:40,priceUSD:503,priceJOD:357},
            {planType:"individual",sessions:45,duration:40,priceUSD:763,priceJOD:540},
          ],
        },
        {
          slug: "conversation",
          nameAr: "دورات المحادثة",
          nameEn: "Conversation Course",
          descriptionAr: "دورة محادثة مخصصة للكبار، تركّز على مساعدتك تحكي إنجليزي بطلاقة وثقة بالحياة اليومية، الشغل، والسفر — بدون تعقيد قواعد أو حفظ ممل.",
          descriptionEn: "A conversation course designed for adults, focusing on helping you speak English fluently and confidently in daily life, work, and travel — without complicated grammar rules or boring memorization.",
          courseType: "conversation",
          level: "all",
          icon: "MessageCircle",
          iconColor: "#3498db",
          sortOrder: 3,
          individualPrice: 211,
          duoPrice: 184,
          groupPrice: 155,
          sessionsPerPackage: 12,
          sessionDurationMinutes: 40,
          isActive: true,
          allowedPlans: ["individual", "duo", "group"],
          overview: "كسر حاجز الخوف من التحدث|تصحيح الأخطاء الشائعة أثناء الكلام|تحسين النطق واللكنة (Pronunciation & Accent)|توسيع المفردات المستخدمة بالحياة اليومية والعمل|تقوية تكوين الجمل بشكل طبيعي وسلس|التركيز على نقاط ضعفك الشخصية|بناء القدرة على التفكير بالإنجليزية مباشرة|التدريب على المحادثات الواقعية في مختلف المواقف",
          tags: ["محتوى مخصص حسب مستواك وهدفك","مناسب للمستوى المبتدئ – المتوسط – فوق المتوسط","بيئة مريحة بدون توتر أو أحكام","متابعة حقيقية للتطور","جلسات تفاعلية مع لعب أدوار ونقاشات واقعية","تصحيح فوري للأخطاء مع شرح واضح وبسيط","تقارير دورية عن مستواك وتقدمك","دعم مباشر ومستمر من المدرّبة"],
          valueBreakdown: ["تحسّن ملموس من أول جلسة","خطة تعليمية مصممة خصيصاً لك","تسجيلات الجلسات للمراجعة","مواد تدريبية إضافية مجانية"],
          pricingPackages: [
            {planType:"individual",sessions:12,duration:40,priceUSD:211,priceJOD:150},
            {planType:"individual",sessions:24,duration:40,priceUSD:405,priceJOD:287},
            {planType:"individual",sessions:36,duration:40,priceUSD:616,priceJOD:437},
            {planType:"duo",sessions:12,duration:45,priceUSD:184,priceJOD:128},
            {planType:"duo",sessions:24,duration:45,priceUSD:350,priceJOD:248},
            {planType:"duo",sessions:36,duration:45,priceUSD:504,priceJOD:357},
            {planType:"group",sessions:12,duration:60,priceUSD:155,priceJOD:110},
          ],
        },
        {
          slug: "kids",
          nameAr: "دورات الأطفال",
          nameEn: "Kids Course",
          descriptionAr: "برنامج مميز مصمم خصيصاً للأطفال",
          descriptionEn: "A distinguished program specifically designed for children",
          courseType: "kids",
          level: "all",
          icon: "Baby",
          iconColor: "#3498db",
          sortOrder: 4,
          individualPrice: 211,
          duoPrice: 184,
          sessionsPerPackage: 12,
          sessionDurationMinutes: 40,
          isActive: true,
          allowedPlans: ["individual", "duo"],
          tags: ["تطوير لهجة أمريكية من خلال مَدْخل التعليم بالتقليد","تميّز مدرّبينا باللهجة الأمريكية","الشجاعة الكافية للتحدث باللغة الانجليزية","التمرين المناسب على مهارات اللغة وتحسين المخزون اللغوي","مهامّ تنفيذية داخل وخارج وقت الحصة","اهتمام شخصيّ لتطوير لغة طفلك"],
          pricingPackages: [
            {planType:"individual",sessions:12,duration:40,priceUSD:211,priceJOD:150},
            {planType:"individual",sessions:24,duration:40,priceUSD:405,priceJOD:287},
            {planType:"individual",sessions:36,duration:40,priceUSD:616,priceJOD:437},
            {planType:"duo",sessions:12,duration:45,priceUSD:184,priceJOD:128},
            {planType:"duo",sessions:24,duration:45,priceUSD:175,priceJOD:124},
            {planType:"duo",sessions:36,duration:45,priceUSD:168,priceJOD:119},
          ],
        },
        {
          slug: "job-interview",
          nameAr: "التدريب على مقابلة العمل",
          nameEn: "Job Interview Training",
          descriptionAr: "حصص فردية للتدريب على مقابلات العمل",
          descriptionEn: "Individual sessions for job interview training",
          courseType: "business",
          level: "all",
          icon: "Briefcase",
          iconColor: "#3498db",
          sortOrder: 5,
          individualPrice: 28,
          sessionsPerPackage: 1,
          sessionDurationMinutes: 50,
          isActive: true,
          allowedPlans: ["individual"],
          tags: ["زيادة ثقة الطالب بنفسه","معرفة نوعية الأسئلة الشائعة في المقابلة","التدرب على تقديم إجابات واضحة ومنظمة","تحسين النطق واللغة الرسمية","تدريب عملي وليس فقط شرح نظري","تصحيح فوري للأخطاء","دعم ونصائح شخصية حسب مستواك"],
          pricingPackages: [
            {planType:"individual",sessions:1,duration:50,priceUSD:28,priceJOD:20},
            {planType:"individual",sessions:2,duration:50,priceUSD:50,priceJOD:35},
            {planType:"individual",sessions:3,duration:50,priceUSD:78,priceJOD:55},
          ],
        },
        {
          slug: "embassy-interview",
          nameAr: "التدريب على مقابلة السفارة",
          nameEn: "Embassy Interview Training",
          descriptionAr: "حصص فردية للتدريب على مقابلات السفارة",
          descriptionEn: "Individual sessions for embassy interview training",
          courseType: "embassy",
          level: "all",
          icon: "Building",
          iconColor: "#3498db",
          sortOrder: 6,
          individualPrice: 28,
          sessionsPerPackage: 1,
          sessionDurationMinutes: 50,
          isActive: true,
          allowedPlans: ["individual"],
          tags: ["زيادة ثقة الطالب بنفسه","معرفة نوعية الأسئلة الشائعة في المقابلة","التدرب على تقديم إجابات واضحة ومنظمة","تحسين النطق واللغة الرسمية","تدريب عملي وليس فقط شرح نظري","تصحيح فوري للأخطاء","دعم ونصائح شخصية حسب مستواك"],
          pricingPackages: [
            {planType:"individual",sessions:1,duration:50,priceUSD:28,priceJOD:20},
            {planType:"individual",sessions:2,duration:50,priceUSD:50,priceJOD:35},
            {planType:"individual",sessions:3,duration:50,priceUSD:78,priceJOD:55},
          ],
        },
        {
          slug: "level-assessment",
          nameAr: "حصة تحديد المستوى",
          nameEn: "Level Assessment Session",
          descriptionAr: "حصة مدتها ٣٠ دقيقة أونلاين عبر Zoom لتحديد مستواك في اللغة الإنجليزية",
          descriptionEn: "A 30-minute online Zoom session to determine your English level",
          courseType: "assessment",
          level: "all",
          icon: "Compass",
          iconColor: "#3498db",
          sortOrder: 7,
          individualPrice: 21,
          sessionsPerPackage: 1,
          sessionDurationMinutes: 30,
          isActive: true,
          allowedPlans: ["individual"],
          tags: ["مناقشة نقاط الضعف والمشاكل باللغة الإنجليزية","إرشاد ونصائح وخطوات لتطوير اللغة"],
          pricingPackages: [
            {planType:"individual",sessions:1,duration:30,priceUSD:21,priceJOD:15},
          ],
        },
      ]);
      console.log("Courses seeded successfully");
    } else {
      console.log("Found " + existingCourses.length + " course(s)");
    }

    const existingServices = await db.select().from(services);
    const existingSlugs = existingServices.map(s => s.slug);
    
    const allServices = [
      {
        slug: "study-abroad",
          nameAr: "التحضير للدراسة في الخارج",
          descriptionAr: "برنامج شامل للتحضير للدراسة في الخارج يتضمن تطوير المهارات اللغوية الأكاديمية والتحضير لاختبارات القبول الدولية.",
          shortDescriptionAr: "ابدأ رحلتك نحو الدراسة في أفضل الجامعات العالمية",
          nameEn: "Study Abroad Preparation",
          descriptionEn: "Comprehensive program for studying abroad preparation including academic language skills development.",
          shortDescriptionEn: "Start your journey to studying at top international universities",
          seoTitleAr: "التحضير للدراسة في الخارج | عربي مع إنجليزي",
          seoTitleEn: "Study Abroad Preparation | Arabic with English",
          seoDescriptionAr: "برنامج شامل للتحضير للدراسة في الخارج",
          seoDescriptionEn: "Comprehensive study abroad preparation program",
          seoKeywords: ["دراسة في الخارج", "IELTS", "تحضير جامعي"],
          serviceType: "academic",
          category: "التعليم الأكاديمي",
          icon: "GraduationCap",
          iconColor: "bg-primary-600 text-white",
          features: ["تقييم مستوى شامل", "تحضير IELTS", "تدريب على الكتابة الأكاديمية", "محاكاة مقابلات القبول"],
          showPricing: true,
          priceFrom: 299,
          priceTo: 599,
          currency: "USD",
          ctaText: "ابدأ رحلتك الآن",
          ctaLink: "/register",
          isActive: true,
          isFeatured: true,
          sortOrder: 1,
        },
        {
          slug: "business-english",
          nameAr: "الإنجليزية للأعمال والمقابلات",
          descriptionAr: "برنامج متخصص في تطوير مهارات اللغة الإنجليزية للبيئة المهنية.",
          shortDescriptionAr: "طوّر مهاراتك المهنية واجتز المقابلات بثقة",
          nameEn: "Business English & Interview Skills",
          descriptionEn: "Specialized program for developing English language skills for professional environments.",
          shortDescriptionEn: "Develop your professional skills and ace interviews",
          seoTitleAr: "الإنجليزية للأعمال | عربي مع إنجليزي",
          seoTitleEn: "Business English | Arabic with English",
          seoDescriptionAr: "برنامج متخصص في الإنجليزية للأعمال",
          seoDescriptionEn: "Specialized program for business English",
          seoKeywords: ["إنجليزي أعمال", "مقابلات وظيفية"],
          serviceType: "business",
          category: "التطوير المهني",
          icon: "Building",
          iconColor: "bg-gold-600 text-white",
          features: ["تدريب على مقابلات العمل", "كتابة السيرة الذاتية", "مهارات التفاوض", "العروض التقديمية"],
          showPricing: true,
          priceFrom: 249,
          priceTo: 449,
          currency: "USD",
          ctaText: "سجل الآن",
          ctaLink: "/register",
          isActive: true,
          isFeatured: false,
          sortOrder: 2,
        },
        {
          slug: "english-for-leadership",
          nameAr: "الإنجليزية للقيادة والإدارة",
          descriptionAr: "برنامج متميز يجمع بين تعلم اللغة الإنجليزية ومهارات القيادة.",
          shortDescriptionAr: "اجمع بين الإنجليزية ومهارات القيادة",
          nameEn: "English for Leadership & Management",
          descriptionEn: "A distinguished program combining English learning with leadership skills.",
          shortDescriptionEn: "Combine English learning with leadership skills",
          seoTitleAr: "الإنجليزية للقيادة | عربي مع إنجليزي",
          seoTitleEn: "English for Leadership | Arabic with English",
          seoDescriptionAr: "برنامج متكامل للإنجليزية والقيادة",
          seoDescriptionEn: "Comprehensive English and leadership program",
          seoKeywords: ["إنجليزي للقادة", "مهارات قيادية"],
          serviceType: "leadership",
          category: "القيادة والإدارة",
          icon: "Crown",
          iconColor: "bg-purple-600 text-white",
          features: ["مهارات الخطابة", "إدارة الاجتماعات", "التفاوض", "قيادة فرق العمل"],
          showPricing: true,
          priceFrom: 399,
          priceTo: 799,
          currency: "USD",
          ctaText: "انضم للبرنامج",
          ctaLink: "/register",
          isActive: true,
          isFeatured: true,
          sortOrder: 3,
        },
        {
          slug: "learn-arabic",
          nameAr: "تعلم اللغة العربية",
          descriptionAr: "برنامج شامل لتعليم اللغة العربية لغير الناطقين بها.",
          shortDescriptionAr: "تعلم العربية من الصفر",
          nameEn: "Learn Arabic Language",
          descriptionEn: "A comprehensive program for teaching Arabic to non-native speakers.",
          shortDescriptionEn: "Learn Arabic from scratch",
          seoTitleAr: "تعلم اللغة العربية | عربي مع إنجليزي",
          seoTitleEn: "Learn Arabic | Arabic with English",
          seoDescriptionAr: "برنامج شامل لتعليم اللغة العربية",
          seoDescriptionEn: "Comprehensive Arabic language program",
          seoKeywords: ["تعلم العربية", "Arabic for foreigners"],
          serviceType: "language",
          category: "تعلم اللغات",
          icon: "Languages",
          iconColor: "bg-emerald-600 text-white",
          features: ["تعلم الحروف", "القراءة والكتابة", "قواعد اللغة", "المحادثة اليومية"],
          showPricing: true,
          priceFrom: 199,
          priceTo: 399,
          currency: "USD",
          ctaText: "ابدأ التعلم",
          ctaLink: "/register",
          isActive: true,
          isFeatured: false,
          sortOrder: 4,
        },
      {
        slug: "career-development",
        nameAr: "التطور الوظيفي",
        descriptionAr: "برنامج متكامل لتطوير مهاراتك المهنية واجتياز المقابلات الوظيفية بثقة. نساعدك على تحقيق أهدافك المهنية من خلال تطوير مهارات التواصل باللغة الإنجليزية، التحضير للمقابلات، كتابة السيرة الذاتية الاحترافية، ومهارات التفاوض على الراتب. 73% من طلابنا حصلوا على ترقية خلال 6 أشهر.",
        shortDescriptionAr: "اجتاز المقابلات بثقة وحقق طموحاتك المهنية",
        nameEn: "Career Development",
        descriptionEn: "A comprehensive program to develop your professional skills and pass job interviews with confidence. We help you achieve your career goals through English communication skills, interview preparation, professional CV writing, and salary negotiation skills.",
        shortDescriptionEn: "Pass interviews with confidence and achieve your career ambitions",
        seoTitleAr: "التطور الوظيفي | اجتاز المقابلات بثقة | عربي مع إنجليزي",
        seoTitleEn: "Career Development | Pass Interviews with Confidence | Arabic with English",
        seoDescriptionAr: "برنامج متكامل للتطور الوظيفي والتحضير للمقابلات باللغة الإنجليزية",
        seoDescriptionEn: "Comprehensive career development and English interview preparation program",
        seoKeywords: ["تطور وظيفي", "مقابلات عمل", "إنجليزي للأعمال", "ترقية", "راتب أعلى"],
        serviceType: "career",
        category: "التطوير المهني",
        icon: "Briefcase",
        iconColor: "bg-primary-600 text-white",
        features: ["تحضير متكامل لمقابلات العمل باللغة الإنجليزية", "كتابة سيرة ذاتية احترافية", "مهارات التفاوض على الراتب", "التواصل المهني الفعال", "محاكاة مقابلات حقيقية مع تقييم", "تدريب على العروض التقديمية"],
        showPricing: true,
        priceFrom: 249,
        priceTo: 499,
        currency: "USD",
        ctaText: "ابدأ رحلة التطور",
        ctaLink: "/register?goal=career",
        isActive: true,
        isFeatured: true,
        sortOrder: 10,
        learningGoal: "career",
      },
      {
        slug: "study-abroad-goal",
        nameAr: "الدراسة في الخارج",
        descriptionAr: "حقق حلمك بالقبول الجامعي في أفضل الجامعات العالمية. برنامج شامل يتضمن التحضير لاختبارات IELTS/TOEFL، الكتابة الأكاديمية، إعداد ملف التقديم، والتدريب على مقابلات القبول. ساعدنا 156+ طالب في الحصول على قبولات جامعية ومنح دراسية.",
        shortDescriptionAr: "حقق حلم القبول الجامعي في أفضل الجامعات",
        nameEn: "Study Abroad",
        descriptionEn: "Achieve your dream of university admission at top global universities. A comprehensive program including IELTS/TOEFL preparation, academic writing, application file preparation, and admission interview training. We have helped 156+ students get university admissions and scholarships.",
        shortDescriptionEn: "Achieve your university admission dream at top universities",
        seoTitleAr: "الدراسة في الخارج | حقق حلم القبول الجامعي | عربي مع إنجليزي",
        seoTitleEn: "Study Abroad | Achieve Your University Admission Dream | Arabic with English",
        seoDescriptionAr: "برنامج شامل للتحضير للدراسة في الخارج والقبول الجامعي",
        seoDescriptionEn: "Comprehensive study abroad and university admission preparation program",
        seoKeywords: ["دراسة في الخارج", "قبول جامعي", "IELTS", "منح دراسية", "جامعات عالمية"],
        serviceType: "academic",
        category: "التعليم الأكاديمي",
        icon: "GraduationCap",
        iconColor: "bg-success-600 text-white",
        features: ["تحضير متكامل لاختبار IELTS أو TOEFL", "تدريب على الكتابة الأكاديمية", "إعداد ملف التقديم الجامعي", "محاكاة مقابلات القبول", "مساعدة في اختيار الجامعة المناسبة", "متابعة حتى الحصول على القبول"],
        showPricing: true,
        priceFrom: 299,
        priceTo: 599,
        currency: "USD",
        ctaText: "ابدأ رحلتك الأكاديمية",
        ctaLink: "/register?goal=study_abroad",
        isActive: true,
        isFeatured: true,
        sortOrder: 11,
        learningGoal: "study_abroad",
      },
      {
        slug: "personal-development",
        nameAr: "التطوير الشخصي",
        descriptionAr: "طوّر مهاراتك وثقتك بنفسك من خلال برنامج شامل لتعلم اللغة الإنجليزية. نركز على بناء الثقة في المحادثة، تحسين النطق والاستماع، وتطوير مهارات التواصل الاجتماعي. 94% من طلابنا راضون تماماً عن تحسن مستواهم وثقتهم.",
        shortDescriptionAr: "طور مهاراتك وثقتك بنفسك",
        nameEn: "Personal Development",
        descriptionEn: "Develop your skills and self-confidence through a comprehensive English learning program. We focus on building conversation confidence, improving pronunciation and listening, and developing social communication skills. 94% of our students are completely satisfied with their improvement.",
        shortDescriptionEn: "Develop your skills and self-confidence",
        seoTitleAr: "التطوير الشخصي | طور مهاراتك وثقتك | عربي مع إنجليزي",
        seoTitleEn: "Personal Development | Develop Your Skills and Confidence | Arabic with English",
        seoDescriptionAr: "برنامج شامل للتطوير الشخصي وبناء الثقة في اللغة الإنجليزية",
        seoDescriptionEn: "Comprehensive personal development and English confidence building program",
        seoKeywords: ["تطوير شخصي", "ثقة بالنفس", "محادثة إنجليزية", "مهارات تواصل", "تحسين النطق"],
        serviceType: "personal",
        category: "التطوير الشخصي",
        icon: "Star",
        iconColor: "bg-gold-600 text-white",
        features: ["بناء الثقة في المحادثة", "تحسين النطق والاستماع", "مهارات التواصل الاجتماعي", "التغلب على الخجل والخوف", "تطوير الشخصية القيادية", "التفكير باللغة الإنجليزية"],
        showPricing: true,
        priceFrom: 199,
        priceTo: 399,
        currency: "USD",
        ctaText: "ابدأ التطوير",
        ctaLink: "/register?goal=personal",
        isActive: true,
        isFeatured: true,
        sortOrder: 12,
        learningGoal: "personal",
      },
      {
        slug: "travel-immigration",
        nameAr: "السفر والهجرة",
        descriptionAr: "تواصل بثقة حول العالم مع برنامجنا المتخصص في إنجليزية السفر والهجرة. نساعدك على التحضير لمقابلات السفارة والتأشيرات، التواصل في المطارات والفنادق، وبناء مهارات الحياة اليومية في الخارج. ساعدنا 89+ شخص في الحصول على تأشيراتهم بنجاح.",
        shortDescriptionAr: "تواصل بثقة حول العالم",
        nameEn: "Travel & Immigration",
        descriptionEn: "Communicate confidently around the world with our specialized travel and immigration English program. We help you prepare for embassy and visa interviews, communicate at airports and hotels, and build daily life skills abroad. We have helped 89+ people successfully obtain their visas.",
        shortDescriptionEn: "Communicate confidently around the world",
        seoTitleAr: "السفر والهجرة | تواصل بثقة حول العالم | عربي مع إنجليزي",
        seoTitleEn: "Travel & Immigration | Communicate Confidently Around the World | Arabic with English",
        seoDescriptionAr: "برنامج متخصص في إنجليزية السفر والهجرة ومقابلات السفارة",
        seoDescriptionEn: "Specialized travel and immigration English and embassy interview program",
        seoKeywords: ["سفر", "هجرة", "تأشيرة", "سفارة", "إنجليزي للسفر"],
        serviceType: "travel",
        category: "السفر والهجرة",
        icon: "Plane",
        iconColor: "bg-secondary-600 text-white",
        features: ["التحضير لمقابلات السفارة والتأشيرات", "التواصل في المطارات والفنادق", "مهارات الحياة اليومية في الخارج", "المصطلحات السياحية الأساسية", "التعامل مع حالات الطوارئ", "فهم الثقافات المختلفة"],
        showPricing: true,
        priceFrom: 199,
        priceTo: 349,
        currency: "USD",
        ctaText: "ابدأ رحلتك",
        ctaLink: "/register?goal=travel",
        isActive: true,
        isFeatured: true,
        sortOrder: 13,
        learningGoal: "travel",
      },
    ];

    const servicesToAdd = allServices.filter(s => !existingSlugs.includes(s.slug));
    if (servicesToAdd.length > 0) {
      console.log(`Seeding ${servicesToAdd.length} new service(s)...`);
      await db.insert(services).values(servicesToAdd);
      console.log("Services seeded successfully");
    } else {
      console.log("All " + allServices.length + " services already exist");
    }

    const existingCoupons = await db.select().from(coupons);
    if (existingCoupons.length === 0) {
      console.log("Seeding coupons...");
      const now = new Date();
      const sixMonthsLater = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);
      const yearLater = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
      const oneMonthLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const twoMonthsLater = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

      await db.insert(coupons).values([
        {
          code: "WELCOME20",
          nameAr: "ترحيب",
          nameEn: "Welcome",
          discountType: "percentage",
          discountValue: "20",
          validFrom: now,
          validUntil: sixMonthsLater,
          maxUsage: 500,
          currentUsage: 0,
          isActive: true,
          isAutoApply: false,
        },
        {
          code: "FRIEND15",
          nameAr: "خصم الأصدقاء",
          nameEn: "Friends Discount",
          discountType: "percentage",
          discountValue: "15",
          validFrom: now,
          validUntil: yearLater,
          maxUsage: 200,
          currentUsage: 0,
          isActive: true,
          isAutoApply: false,
        },
        {
          code: "EARLY50",
          nameAr: "المبكرون",
          nameEn: "Early Bird",
          discountType: "percentage",
          discountValue: "50",
          validFrom: now,
          validUntil: oneMonthLater,
          maxUsage: 100,
          currentUsage: 0,
          isActive: true,
          isAutoApply: false,
        },
        {
          code: "START10",
          nameAr: "البداية",
          nameEn: "Start",
          discountType: "percentage",
          discountValue: "10",
          validFrom: now,
          validUntil: yearLater,
          maxUsage: 1000,
          currentUsage: 0,
          isActive: true,
          isAutoApply: false,
        },
        {
          code: "PRELAUNCH40",
          nameAr: "خصم ما قبل الإطلاق",
          nameEn: "Pre-launch Discount",
          discountType: "percentage",
          discountValue: "40",
          validFrom: now,
          validUntil: twoMonthsLater,
          maxUsage: 1000,
          currentUsage: 0,
          isActive: true,
          isAutoApply: true,
        },
      ]);
      console.log("Coupons seeded successfully");
    } else {
      console.log("Found " + existingCoupons.length + " coupon(s)");
    }

    const existingPaymentSettings = await db.select().from(paymentSettings);
    const allDefaultMethods = [
      {
        methodId: "cliq",
        nameAr: "كليك CliQ",
        nameEn: "CliQ",
        description: "التحويل عبر كليك - الأسرع والأسهل",
        icon: "Smartphone",
        isActive: true,
        sortOrder: 1,
        cliqAlias: "ARABIENGLISH",
        instructions: "قم بالتحويل إلى الاسم المستعار كليك ثم ارفع صورة الإيصال",
        processingTime: "1-24 ساعة",
        fees: "مجاني",
      },
      {
        methodId: "wallet",
        nameAr: "المحفظة الإلكترونية",
        nameEn: "E-Wallet",
        description: "Orange Money, Zain Cash, أمنية باي",
        icon: "Wallet",
        isActive: true,
        sortOrder: 2,
        walletNumber: "0776812429",
        instructions: "قم بالتحويل إلى رقم المحفظة ثم ارفع صورة الإيصال",
        processingTime: "1-24 ساعة",
        fees: "مجاني",
      },
      {
        methodId: "card",
        nameAr: "بطاقة ائتمان",
        nameEn: "Credit Card",
        description: "Visa, Mastercard - دفع آمن عبر Stripe",
        icon: "CreditCard",
        isActive: false,
        sortOrder: 3,
        apiMode: "sandbox",
        instructions: "ستتم معالجة الدفع بشكل آمن عبر Stripe",
        processingTime: "فوري",
        fees: "2.9% + $0.30",
      },
      {
        methodId: "paypal",
        nameAr: "باي بال",
        nameEn: "PayPal",
        description: "الدفع عبر حساب PayPal",
        icon: "Globe",
        isActive: true,
        sortOrder: 4,
        apiMode: "sandbox",
        instructions: "سيتم توجيهك إلى PayPal لإتمام الدفع",
        processingTime: "فوري",
        fees: "3.49% + رسوم ثابتة",
      },
      {
        methodId: "bank",
        nameAr: "تحويل بنكي",
        nameEn: "Bank Transfer",
        description: "تحويل مباشر للحساب البنكي",
        icon: "Building2",
        isActive: true,
        sortOrder: 5,
        accountName: "عربي مع إنجليزي للتدريب",
        accountNumber: "0012345678901234",
        bankName: "البنك العربي",
        iban: "JO94ARAB0000000012345678901234",
        instructions: "قم بالتحويل للحساب البنكي ثم ارفع صورة الإيصال",
        processingTime: "1-3 أيام عمل",
        fees: "حسب البنك",
      },
    ];

    if (existingPaymentSettings.length === 0) {
      console.log("Seeding payment settings...");
      await db.insert(paymentSettings).values(allDefaultMethods);
      console.log("Payment settings seeded successfully");
    } else {
      const existingMethodIds = existingPaymentSettings.map(p => p.methodId);
      const missingMethods = allDefaultMethods.filter(m => !existingMethodIds.includes(m.methodId));
      if (missingMethods.length > 0) {
        await db.insert(paymentSettings).values(missingMethods);
        console.log(`Added ${missingMethods.length} missing payment method(s): ${missingMethods.map(m => m.methodId).join(', ')}`);
      }
      console.log("Found " + (existingPaymentSettings.length + missingMethods.length) + " payment setting(s)");
    }

    const existingEmailTemplates = await db.select().from(emailTemplates);
    if (existingEmailTemplates.length === 0) {
      console.log("Seeding email templates...");
      await db.insert(emailTemplates).values([
        {
          name: "تأكيد الدفع",
          subject: "تم استلام دفعتك بنجاح - {{name}}",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>تم استلام دفعتك بنجاح. شكراً لثقتك بنا!</p>",
          category: "payment",
          variables: ["name", "email", "meetingLink"],
        },
        {
          name: "تذكير بموعد الجلسة",
          subject: "تذكير: موعد جلستك غداً - {{name}}",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>نذكرك بأن موعد جلستك غداً.</p>",
          category: "reminder",
          variables: ["name", "email", "meetingLink"],
        },
        {
          name: "دعوة لتقييم المستوى",
          subject: "دعوة لتقييم مستواك في اللغة الإنجليزية - {{name}}",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>ندعوك لإجراء تقييم مستواك في اللغة الإنجليزية.</p>",
          category: "assessment",
          variables: ["name", "email", "assessmentLink"],
        },
        {
          name: "إعلان عام عن الدورات",
          subject: "اكتشف دوراتنا المميزة في تعلم اللغة الإنجليزية",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>اكتشف دوراتنا المميزة!</p>",
          category: "general",
          variables: ["name", "email"],
        },
        {
          name: "رسالة ترحيب - تقييم المستوى",
          subject: "مرحباً {{name}} - شكراً لتسجيلك في عربي مع إنجليزي",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>شكراً لتسجيلك معنا!</p>",
          category: "welcome",
          variables: ["name", "email", "assessmentLink"],
        },
        {
          name: "سجّل الآن",
          subject: "سجّل الآن في دوراتنا المميزة - {{name}}",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>سجّل الآن في دوراتنا!</p>",
          category: "register",
          variables: ["name", "email", "courseName"],
        },
        {
          name: "كوبون هدية لك",
          subject: "كوبون خصم خاص لك: {{couponCode}}",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>لديك كوبون خصم خاص!</p>",
          category: "coupon",
          variables: ["name", "email", "couponCode", "discount", "expiryDate"],
        },
        {
          name: "مقاعد محدودة متبقية",
          subject: "تنبيه: {{seatsLeft}} مقاعد متبقية فقط!",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>المقاعد محدودة، سجّل الآن!</p>",
          category: "urgency",
          variables: ["name", "email", "seatsLeft", "courseName"],
        },
        {
          name: "عرض لفترة محدودة",
          subject: "عرض حصري ينتهي قريباً - {{name}}",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>لا تفوت هذا العرض الحصري!</p>",
          category: "offer",
          variables: ["name", "email", "offerDetails", "expiryDate"],
        },
        {
          name: "تهنئة بالتخرج",
          subject: "مبروك {{name}}! أتممت الدورة بنجاح",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>مبروك! لقد أتممت الدورة بنجاح!</p>",
          category: "graduation",
          variables: ["name", "email", "courseName", "certificateLink"],
        },
        {
          name: "خصم خاص لك",
          subject: "خصم خاص {{discount}}% - لفترة محدودة!",
          bodyHtml: "<p>مرحباً {{name}}،</p><p>احصل على خصم خاص!</p>",
          category: "discount",
          variables: ["name", "email", "discount", "expiryDate"],
        },
      ]);
      console.log("Email templates seeded successfully");
    } else {
      console.log("Found " + existingEmailTemplates.length + " email template(s)");
    }

    const existingPreviews = await db.select().from(interactivePreviews);
    if (existingPreviews.length === 0) {
      console.log("Seeding interactive previews...");
      await db.insert(interactivePreviews).values([
        {
          demoType: "vocab",
          labelAr: "تعلّم الكلمات",
          labelEn: "Learn Words",
          icon: "BookOpen",
          content: {
            cards: [
              { en: "Adventure", ar: "مغامرة", sentence: "Life is an adventure!", sentenceAr: "الحياة مغامرة!" },
              { en: "Brilliant", ar: "رائع / لامع", sentence: "What a brilliant idea!", sentenceAr: "يا لها من فكرة رائعة!" },
              { en: "Discover", ar: "اكتشف", sentence: "Let's discover new things.", sentenceAr: "لنكتشف أشياء جديدة." },
              { en: "Courage", ar: "شجاعة", sentence: "Have the courage to try.", sentenceAr: "تحلَّ بالشجاعة للمحاولة." },
            ]
          },
          isActive: true,
          sortOrder: 0,
        },
        {
          demoType: "convo",
          labelAr: "محادثة تفاعلية",
          labelEn: "Interactive Conversation",
          icon: "MessageSquare",
          content: {
            messages: [
              { role: "teacher", text: "Hello! How are you today? 👋", textAr: "مرحباً! كيف حالك اليوم؟" },
              { role: "student", text: "I'm fine, thank you! And you?", textAr: "أنا بخير، شكراً! وأنت؟" },
              { role: "teacher", text: "Great! What did you do yesterday? 🤔", textAr: "رائع! ماذا فعلت بالأمس؟" },
              { role: "student", text: "I went to the park with my friends.", textAr: "ذهبت إلى الحديقة مع أصدقائي." },
              { role: "teacher", text: "Excellent! Your English is improving! ⭐", textAr: "ممتاز! لغتك الإنجليزية تتحسن!" },
            ],
            options: ["I'm fine, thank you!", "I'm doing great!", "Not bad, thanks!"]
          },
          isActive: true,
          sortOrder: 1,
        },
        {
          demoType: "game",
          labelAr: "ألعاب تعليمية",
          labelEn: "Learning Games",
          icon: "Gamepad2",
          content: {
            questions: [
              { word: "🍎 Apple", correct: "تفاحة", options: ["برتقالة", "تفاحة", "موزة", "عنب"] },
              { word: "🌙 Moon", correct: "قمر", options: ["شمس", "نجمة", "قمر", "سماء"] },
              { word: "📚 Library", correct: "مكتبة", options: ["مدرسة", "مكتبة", "جامعة", "مستشفى"] },
              { word: "✈️ Travel", correct: "سفر", options: ["عمل", "دراسة", "سفر", "رياضة"] },
            ]
          },
          isActive: true,
          sortOrder: 2,
        },
        {
          demoType: "quiz",
          labelAr: "اختبر نفسك",
          labelEn: "Test Yourself",
          icon: "Trophy",
          content: {
            questions: [
              { q: "She ___ to school every day.", options: ["go", "goes", "going"], correct: 1, hint: "فعل مع he/she/it في المضارع البسيط" },
              { q: "I have ___ been to London.", options: ["ever", "never", "always"], correct: 1, hint: "المضارع التام مع النفي" },
              { q: "___ you like coffee?", options: ["Do", "Does", "Are"], correct: 0, hint: "سؤال مع you في المضارع البسيط" },
            ]
          },
          isActive: true,
          sortOrder: 3,
        },
      ]);
      console.log("Interactive previews seeded!");
    } else {
      console.log(`Found ${existingPreviews.length} interactive preview(s)`);
    }

    const existingEbooks = await db.select().from(ebooks);
    if (existingEbooks.length === 0) {
      await db.insert(ebooks).values([
        {
          slug: "learn-english-4-steps",
          titleAr: "تعلم الإنجليزية في 4 خطوات",
          titleEn: "Learn English in 4 Steps",
          descriptionAr: "كتاب شامل يعلمك أساسيات اللغة الإنجليزية من الصفر في 4 خطوات بسيطة وفعّالة. يغطي الكتاب القواعد الأساسية، المفردات اليومية، الجمل الشائعة، ونصائح للممارسة الفعالة.",
          shortDescriptionAr: "كتاب شامل يعلمك أساسيات اللغة الإنجليزية من الصفر في 4 خطوات بسيطة وفعّالة",
          seoTitleAr: "تعلم الإنجليزية في 4 خطوات - كتاب مجاني | عربي مع إنجليزي",
          seoDescriptionAr: "حمّل كتاب تعلم الإنجليزية في 4 خطوات مجاناً. كتاب شامل يعلمك أساسيات اللغة الإنجليزية من الصفر بطريقة سهلة وفعّالة.",
          seoKeywords: ["تعلم الإنجليزية", "كتاب مجاني", "أساسيات الإنجليزية", "تعلم من الصفر"],
          icon: "GraduationCap",
          bgGradient: "from-blue-500 to-indigo-600",
          accentColor: "blue",
          pdfPath: "/ebooks/learn-english-4-steps.pdf",
          pageCount: "6 صفحات",
          previewContent: [
            { en: "Hello", ar: "مرحبا", tip: "تُستخدم للتحية في أي وقت" },
            { en: "Good morning", ar: "صباح الخير", tip: "تحية صباحية رسمية" },
            { en: "Thank you", ar: "شكرًا", tip: "للتعبير عن الامتنان" },
            { en: "Please", ar: "من فضلك", tip: "لطلب شيء بأدب" },
            { en: "I need help", ar: "بدي مساعدة", tip: "عند الحاجة للمساعدة" },
            { en: "How are you?", ar: "كيفك؟", tip: "سؤال عن الحال" },
          ],
          features: ["تعلم من الصفر", "4 خطوات بسيطة", "أمثلة عملية", "تمارين تطبيقية"],
          isActive: true,
          isFeatured: true,
          sortOrder: 0,
        },
        {
          slug: "at-the-airport",
          titleAr: "في المطار",
          titleEn: "At the Airport",
          descriptionAr: "أهم الجمل والعبارات الإنجليزية التي تحتاجها في المطار للسفر بثقة. يشمل الكتاب جمل تسجيل الدخول، البوابات، الأمتعة، والتعامل مع موظفي المطار.",
          shortDescriptionAr: "أهم الجمل والعبارات الإنجليزية التي تحتاجها في المطار للسفر بثقة",
          seoTitleAr: "إنجليزي المطار - كتاب مجاني | عربي مع إنجليزي",
          seoDescriptionAr: "حمّل كتاب إنجليزي المطار مجاناً. تعلم أهم الجمل والعبارات الإنجليزية للسفر بثقة.",
          seoKeywords: ["إنجليزي المطار", "جمل السفر", "تعلم الإنجليزية للسفر", "كتاب مجاني"],
          icon: "Plane",
          bgGradient: "from-sky-500 to-cyan-600",
          accentColor: "sky",
          pdfPath: "/ebooks/at-the-airport.pdf",
          pageCount: "5 صفحات",
          previewContent: [
            { en: "Where can I check in?", ar: "أين يمكنني تسجيل الدخول؟", tip: "عند الوصول للمطار" },
            { en: "Where is the boarding gate?", ar: "أين بوابة الصعود؟", tip: "للسؤال عن البوابة" },
            { en: "What time is boarding?", ar: "متى موعد الصعود؟", tip: "لمعرفة وقت الصعود" },
            { en: "Can I have a window seat?", ar: "مقعد بجانب النافذة؟", tip: "عند اختيار المقعد" },
            { en: "Is my flight on time?", ar: "هل رحلتي في موعدها؟", tip: "للاستفسار عن التأخير" },
            { en: "Where is baggage claim?", ar: "أين استلام الأمتعة؟", tip: "بعد الهبوط" },
          ],
          features: ["جمل تسجيل الدخول", "التعامل مع الجمارك", "حجز المقاعد", "استلام الأمتعة"],
          isActive: true,
          sortOrder: 1,
        },
        {
          slug: "at-the-mall",
          titleAr: "في المول",
          titleEn: "At the Mall",
          descriptionAr: "تعلم أهم الجمل الإنجليزية للتسوق والتعامل في المول بطلاقة. يشمل جمل السؤال عن الأسعار، المقاسات، الخصومات، وطرق الدفع.",
          shortDescriptionAr: "تعلم أهم الجمل الإنجليزية للتسوق والتعامل في المول بطلاقة",
          seoTitleAr: "إنجليزي التسوق - كتاب مجاني | عربي مع إنجليزي",
          seoDescriptionAr: "حمّل كتاب إنجليزي التسوق مجاناً. تعلم جمل التسوق الأساسية بالإنجليزية.",
          seoKeywords: ["إنجليزي التسوق", "جمل المول", "تعلم الإنجليزية", "كتاب مجاني"],
          icon: "ShoppingBag",
          bgGradient: "from-purple-500 to-fuchsia-600",
          accentColor: "purple",
          pdfPath: "/ebooks/at-the-mall.pdf",
          pageCount: "5 صفحات",
          previewContent: [
            { en: "Do you have a smaller size?", ar: "هل يوجد مقاس أصغر؟", tip: "عند التسوق للملابس" },
            { en: "Can I try it on?", ar: "هل يمكنني تجربته؟", tip: "قبل شراء الملابس" },
            { en: "Where is the fitting room?", ar: "أين غرفة القياس؟", tip: "للسؤال عن غرفة التبديل" },
            { en: "How much is this?", ar: "كم سعر هذا؟", tip: "للاستفسار عن السعر" },
            { en: "Do you have any discounts?", ar: "هل لديكم خصومات؟", tip: "للسؤال عن العروض" },
            { en: "Can I pay by card?", ar: "هل يمكنني الدفع بالبطاقة؟", tip: "عند الدفع" },
          ],
          features: ["جمل الأسعار والمقاسات", "التفاوض على الخصومات", "طرق الدفع", "الاستبدال والاسترجاع"],
          isActive: true,
          sortOrder: 2,
        },
        {
          slug: "at-the-restaurant",
          titleAr: "في المطعم",
          titleEn: "At the Restaurant",
          descriptionAr: "أهم الجمل والعبارات الإنجليزية التي تحتاجها في المطعم. يشمل جمل الطلب، السؤال عن المكونات، طلب الفاتورة والمزيد.",
          shortDescriptionAr: "أهم الجمل والعبارات الإنجليزية التي تحتاجها في المطعم",
          seoTitleAr: "إنجليزي المطعم - كتاب مجاني | عربي مع إنجليزي",
          seoDescriptionAr: "حمّل كتاب إنجليزي المطعم مجاناً. تعلم جمل الطلب والتعامل في المطعم بالإنجليزية.",
          seoKeywords: ["إنجليزي المطعم", "جمل الطلب", "تعلم الإنجليزية", "كتاب مجاني"],
          icon: "UtensilsCrossed",
          bgGradient: "from-orange-500 to-red-500",
          accentColor: "orange",
          pdfPath: "/ebooks/at-the-restaurant.pdf",
          pageCount: "5 صفحات",
          previewContent: [
            { en: "Is this dish spicy?", ar: "هل هذا الطبق حار؟", tip: "قبل الطلب" },
            { en: "What do you recommend?", ar: "بماذا تنصحني؟", tip: "لطلب توصية من النادل" },
            { en: "I'd like to order, please.", ar: "أود أن أطلب، من فضلك.", tip: "عند بدء الطلب" },
            { en: "Can I see the menu?", ar: "أريد قائمة الطعام", tip: "عند الجلوس" },
            { en: "Can I have the bill?", ar: "الفاتورة من فضلك", tip: "بعد الانتهاء" },
            { en: "The food is delicious!", ar: "الطعام لذيذ جداً!", tip: "لمدح الطعام" },
          ],
          features: ["طلب الطعام", "السؤال عن المكونات", "طلب الفاتورة", "مدح الطعام"],
          isActive: true,
          sortOrder: 3,
        },
      ]);
      console.log("Ebooks seeded successfully");
    } else {
      console.log(`Found ${existingEbooks.length} ebook(s)`);
    }

    await migratePhoneNumbers();

    await seedMarketingData();

    await seedArticlesData();

    const existingComparisons = await db.select().from(welcomeComparisons);
    if (existingComparisons.length === 0) {
      console.log("Seeding welcome comparisons...");
      await db.insert(welcomeComparisons).values([
        { ours: "محادثات حقيقية مع مدربين محترفين", theirs: "حفظ قواعد مملة من الكتب", sortOrder: 1 },
        { ours: "متابعة شخصية ومدرب مخصص لك", theirs: "فصول مزدحمة بدون اهتمام فردي", sortOrder: 2 },
        { ours: "تعلم من مواقف حياتية واقعية", theirs: "دروس نظرية بعيدة عن الواقع", sortOrder: 3 },
        { ours: "مرونة كاملة في اختيار المواعيد", theirs: "مواعيد ثابتة لا تناسب الجميع", sortOrder: 4 },
        { ours: "نتائج ملموسة خلال أسابيع", theirs: "شهور طويلة بدون تقدم حقيقي", sortOrder: 5 },
        { ours: "تقييم مستمر وشهادات معتمدة", theirs: "اختبار نهائي واحد فقط", sortOrder: 6 },
      ]);
      console.log("Welcome comparisons seeded");
    } else {
      console.log(`Found ${existingComparisons.length} welcome comparison(s)`);
    }

    const existingSituations = await db.select().from(welcomeSituations);
    if (existingSituations.length === 0) {
      console.log("Seeding welcome situations...");
      await db.insert(welcomeSituations).values([
        { emoji: "🛫", icon: "Plane", title: "في المطار", phrase: "\"Excuse me, where is Gate 5?\"", desc: "تعلم كيف تتنقل وتتواصل بثقة في المطارات", link: "/courses/conversation-course", color: "from-sky-400 to-sky-600", sortOrder: 1 },
        { emoji: "💼", icon: "Briefcase", title: "في مقابلة عمل", phrase: "\"I have 5 years of experience...\"", desc: "اجتز مقابلات العمل بالإنجليزية باحترافية", link: "/services/career-development", color: "from-indigo-400 to-indigo-600", sortOrder: 2 },
        { emoji: "🍽️", icon: "UtensilsCrossed", title: "في المطعم", phrase: "\"Can I see the menu, please?\"", desc: "اطلب طعامك وتحدث مع النادل بسهولة", link: "/courses/conversation-course", color: "from-amber-400 to-amber-600", sortOrder: 3 },
        { emoji: "🛒", icon: "ShoppingCart", title: "في السوبرماركت", phrase: "\"Where can I find the dairy section?\"", desc: "تسوّق واسأل عن المنتجات بدون حرج", link: "/courses/conversation-course", color: "from-emerald-400 to-emerald-600", sortOrder: 4 },
        { emoji: "🏥", icon: "Stethoscope", title: "عند الطبيب", phrase: "\"I have had a headache for 3 days\"", desc: "صِف أعراضك وافهم تعليمات الطبيب", link: "/courses/conversation-course", color: "from-rose-400 to-rose-600", sortOrder: 5 },
        { emoji: "🏨", icon: "Hotel", title: "في الفندق", phrase: "\"I'd like to check in, please\"", desc: "احجز غرفتك وتعامل مع موظفي الفندق", link: "/services/travel-immigration", color: "from-violet-400 to-violet-600", sortOrder: 6 },
      ]);
      console.log("Welcome situations seeded");
    } else {
      console.log(`Found ${existingSituations.length} welcome situation(s)`);
    }

    const existingRates = await db.select().from(exchangeRates);
    if (existingRates.length === 0) {
      console.log("Seeding exchange rates...");
      const allRates = [
        { currencyCode: "USD", currencyNameAr: "دولار أمريكي", currencyNameEn: "US Dollar", symbol: "$", rateToUsd: 1, flag: "🇺🇸", dialCode: "+1", sortOrder: 0 },
        { currencyCode: "JOD", currencyNameAr: "دينار أردني", currencyNameEn: "Jordanian Dinar", symbol: "د.أ", rateToUsd: 0.709, flag: "🇯🇴", dialCode: "+962", sortOrder: 1 },
        { currencyCode: "SAR", currencyNameAr: "ريال سعودي", currencyNameEn: "Saudi Riyal", symbol: "ر.س", rateToUsd: 3.75, flag: "🇸🇦", dialCode: "+966", sortOrder: 2 },
        { currencyCode: "AED", currencyNameAr: "درهم إماراتي", currencyNameEn: "UAE Dirham", symbol: "د.إ", rateToUsd: 3.67, flag: "🇦🇪", dialCode: "+971", sortOrder: 3 },
        { currencyCode: "KWD", currencyNameAr: "دينار كويتي", currencyNameEn: "Kuwaiti Dinar", symbol: "د.ك", rateToUsd: 0.307, flag: "🇰🇼", dialCode: "+965", sortOrder: 4 },
        { currencyCode: "BHD", currencyNameAr: "دينار بحريني", currencyNameEn: "Bahraini Dinar", symbol: "د.ب", rateToUsd: 0.376, flag: "🇧🇭", dialCode: "+973", sortOrder: 5 },
        { currencyCode: "QAR", currencyNameAr: "ريال قطري", currencyNameEn: "Qatari Riyal", symbol: "ر.ق", rateToUsd: 3.64, flag: "🇶🇦", dialCode: "+974", sortOrder: 6 },
        { currencyCode: "OMR", currencyNameAr: "ريال عماني", currencyNameEn: "Omani Rial", symbol: "ر.ع", rateToUsd: 0.385, flag: "🇴🇲", dialCode: "+968", sortOrder: 7 },
        { currencyCode: "EGP", currencyNameAr: "جنيه مصري", currencyNameEn: "Egyptian Pound", symbol: "ج.م", rateToUsd: 50.0, flag: "🇪🇬", dialCode: "+20", sortOrder: 8 },
        { currencyCode: "IQD", currencyNameAr: "دينار عراقي", currencyNameEn: "Iraqi Dinar", symbol: "د.ع", rateToUsd: 1310, flag: "🇮🇶", dialCode: "+964", sortOrder: 9 },
        { currencyCode: "LBP", currencyNameAr: "ليرة لبنانية", currencyNameEn: "Lebanese Pound", symbol: "ل.ل", rateToUsd: 89500, flag: "🇱🇧", dialCode: "+961", sortOrder: 10 },
        { currencyCode: "SYP", currencyNameAr: "ليرة سورية", currencyNameEn: "Syrian Pound", symbol: "ل.س", rateToUsd: 13000, flag: "🇸🇾", dialCode: "+963", sortOrder: 11 },
        { currencyCode: "YER", currencyNameAr: "ريال يمني", currencyNameEn: "Yemeni Rial", symbol: "ر.ي", rateToUsd: 250, flag: "🇾🇪", dialCode: "+967", sortOrder: 12 },
        { currencyCode: "MAD", currencyNameAr: "درهم مغربي", currencyNameEn: "Moroccan Dirham", symbol: "د.م", rateToUsd: 10.0, flag: "🇲🇦", dialCode: "+212", sortOrder: 13 },
        { currencyCode: "DZD", currencyNameAr: "دينار جزائري", currencyNameEn: "Algerian Dinar", symbol: "د.ج", rateToUsd: 135, flag: "🇩🇿", dialCode: "+213", sortOrder: 14 },
        { currencyCode: "TND", currencyNameAr: "دينار تونسي", currencyNameEn: "Tunisian Dinar", symbol: "د.ت", rateToUsd: 3.1, flag: "🇹🇳", dialCode: "+216", sortOrder: 15 },
        { currencyCode: "SDG", currencyNameAr: "جنيه سوداني", currencyNameEn: "Sudanese Pound", symbol: "ج.س", rateToUsd: 600, flag: "🇸🇩", dialCode: "+249", sortOrder: 16 },
        { currencyCode: "LYD", currencyNameAr: "دينار ليبي", currencyNameEn: "Libyan Dinar", symbol: "د.ل", rateToUsd: 4.85, flag: "🇱🇾", dialCode: "+218", sortOrder: 17 },
        { currencyCode: "GBP", currencyNameAr: "جنيه إسترليني", currencyNameEn: "British Pound", symbol: "£", rateToUsd: 0.79, flag: "🇬🇧", dialCode: "+44", sortOrder: 18 },
        { currencyCode: "EUR", currencyNameAr: "يورو", currencyNameEn: "Euro", symbol: "€", rateToUsd: 0.92, flag: "🇪🇺", dialCode: "+33", sortOrder: 19 },
        { currencyCode: "TRY", currencyNameAr: "ليرة تركية", currencyNameEn: "Turkish Lira", symbol: "₺", rateToUsd: 38.0, flag: "🇹🇷", dialCode: "+90", sortOrder: 20 },
        // Arab countries - remaining
        { currencyCode: "ILS", currencyNameAr: "شيكل", currencyNameEn: "Israeli Shekel", symbol: "₪", rateToUsd: 3.6, flag: "🇵🇸", dialCode: "+970", sortOrder: 21 },
        { currencyCode: "MRU", currencyNameAr: "أوقية موريتانية", currencyNameEn: "Mauritanian Ouguiya", symbol: "أ.م", rateToUsd: 39.5, flag: "🇲🇷", dialCode: "+222", sortOrder: 22 },
        { currencyCode: "SOS", currencyNameAr: "شلن صومالي", currencyNameEn: "Somali Shilling", symbol: "Sh", rateToUsd: 571, flag: "🇸🇴", dialCode: "+252", sortOrder: 23 },
        { currencyCode: "DJF", currencyNameAr: "فرنك جيبوتي", currencyNameEn: "Djiboutian Franc", symbol: "Fdj", rateToUsd: 177.7, flag: "🇩🇯", dialCode: "+253", sortOrder: 24 },
        { currencyCode: "KMF", currencyNameAr: "فرنك قمري", currencyNameEn: "Comorian Franc", symbol: "CF", rateToUsd: 453, flag: "🇰🇲", dialCode: "+269", sortOrder: 25 },
        // Americas
        { currencyCode: "CAD", currencyNameAr: "دولار كندي", currencyNameEn: "Canadian Dollar", symbol: "C$", rateToUsd: 1.44, flag: "🇨🇦", dialCode: "+1", sortOrder: 26 },
        { currencyCode: "MXN", currencyNameAr: "بيزو مكسيكي", currencyNameEn: "Mexican Peso", symbol: "MX$", rateToUsd: 17.2, flag: "🇲🇽", dialCode: "+52", sortOrder: 27 },
        { currencyCode: "BRL", currencyNameAr: "ريال برازيلي", currencyNameEn: "Brazilian Real", symbol: "R$", rateToUsd: 5.8, flag: "🇧🇷", dialCode: "+55", sortOrder: 28 },
        { currencyCode: "ARS", currencyNameAr: "بيزو أرجنتيني", currencyNameEn: "Argentine Peso", symbol: "AR$", rateToUsd: 1050, flag: "🇦🇷", dialCode: "+54", sortOrder: 29 },
        { currencyCode: "CLP", currencyNameAr: "بيزو تشيلي", currencyNameEn: "Chilean Peso", symbol: "CL$", rateToUsd: 980, flag: "🇨🇱", dialCode: "+56", sortOrder: 30 },
        { currencyCode: "COP", currencyNameAr: "بيزو كولومبي", currencyNameEn: "Colombian Peso", symbol: "CO$", rateToUsd: 4150, flag: "🇨🇴", dialCode: "+57", sortOrder: 31 },
        // Asia Pacific
        { currencyCode: "INR", currencyNameAr: "روبية هندية", currencyNameEn: "Indian Rupee", symbol: "₹", rateToUsd: 86.5, flag: "🇮🇳", dialCode: "+91", sortOrder: 32 },
        { currencyCode: "PKR", currencyNameAr: "روبية باكستانية", currencyNameEn: "Pakistani Rupee", symbol: "₨", rateToUsd: 278, flag: "🇵🇰", dialCode: "+92", sortOrder: 33 },
        { currencyCode: "BDT", currencyNameAr: "تاكا بنغلاديشية", currencyNameEn: "Bangladeshi Taka", symbol: "৳", rateToUsd: 121, flag: "🇧🇩", dialCode: "+880", sortOrder: 34 },
        { currencyCode: "MYR", currencyNameAr: "رينغت ماليزي", currencyNameEn: "Malaysian Ringgit", symbol: "RM", rateToUsd: 4.47, flag: "🇲🇾", dialCode: "+60", sortOrder: 35 },
        { currencyCode: "IDR", currencyNameAr: "روبية إندونيسية", currencyNameEn: "Indonesian Rupiah", symbol: "Rp", rateToUsd: 16200, flag: "🇮🇩", dialCode: "+62", sortOrder: 36 },
        { currencyCode: "SGD", currencyNameAr: "دولار سنغافوري", currencyNameEn: "Singapore Dollar", symbol: "S$", rateToUsd: 1.35, flag: "🇸🇬", dialCode: "+65", sortOrder: 37 },
        { currencyCode: "THB", currencyNameAr: "بات تايلندي", currencyNameEn: "Thai Baht", symbol: "฿", rateToUsd: 33.8, flag: "🇹🇭", dialCode: "+66", sortOrder: 38 },
        { currencyCode: "PHP", currencyNameAr: "بيزو فلبيني", currencyNameEn: "Philippine Peso", symbol: "₱", rateToUsd: 58, flag: "🇵🇭", dialCode: "+63", sortOrder: 39 },
        { currencyCode: "VND", currencyNameAr: "دونغ فيتنامي", currencyNameEn: "Vietnamese Dong", symbol: "₫", rateToUsd: 25400, flag: "🇻🇳", dialCode: "+84", sortOrder: 40 },
        { currencyCode: "JPY", currencyNameAr: "ين ياباني", currencyNameEn: "Japanese Yen", symbol: "¥", rateToUsd: 150, flag: "🇯🇵", dialCode: "+81", sortOrder: 41 },
        { currencyCode: "KRW", currencyNameAr: "وون كوري", currencyNameEn: "South Korean Won", symbol: "₩", rateToUsd: 1430, flag: "🇰🇷", dialCode: "+82", sortOrder: 42 },
        { currencyCode: "CNY", currencyNameAr: "يوان صيني", currencyNameEn: "Chinese Yuan", symbol: "¥", rateToUsd: 7.25, flag: "🇨🇳", dialCode: "+86", sortOrder: 43 },
        { currencyCode: "HKD", currencyNameAr: "دولار هونغ كونغ", currencyNameEn: "Hong Kong Dollar", symbol: "HK$", rateToUsd: 7.82, flag: "🇭🇰", dialCode: "+852", sortOrder: 44 },
        { currencyCode: "TWD", currencyNameAr: "دولار تايواني", currencyNameEn: "Taiwan Dollar", symbol: "NT$", rateToUsd: 32.5, flag: "🇹🇼", dialCode: "+886", sortOrder: 45 },
        { currencyCode: "AUD", currencyNameAr: "دولار أسترالي", currencyNameEn: "Australian Dollar", symbol: "A$", rateToUsd: 1.57, flag: "🇦🇺", dialCode: "+61", sortOrder: 46 },
        { currencyCode: "NZD", currencyNameAr: "دولار نيوزيلندي", currencyNameEn: "New Zealand Dollar", symbol: "NZ$", rateToUsd: 1.73, flag: "🇳🇿", dialCode: "+64", sortOrder: 47 },
        // Europe (non-Euro)
        { currencyCode: "CHF", currencyNameAr: "فرنك سويسري", currencyNameEn: "Swiss Franc", symbol: "CHF", rateToUsd: 0.88, flag: "🇨🇭", dialCode: "+41", sortOrder: 48 },
        { currencyCode: "SEK", currencyNameAr: "كرونة سويدية", currencyNameEn: "Swedish Krona", symbol: "kr", rateToUsd: 10.5, flag: "🇸🇪", dialCode: "+46", sortOrder: 49 },
        { currencyCode: "NOK", currencyNameAr: "كرونة نرويجية", currencyNameEn: "Norwegian Krone", symbol: "kr", rateToUsd: 10.9, flag: "🇳🇴", dialCode: "+47", sortOrder: 50 },
        { currencyCode: "DKK", currencyNameAr: "كرونة دنماركية", currencyNameEn: "Danish Krone", symbol: "kr", rateToUsd: 6.87, flag: "🇩🇰", dialCode: "+45", sortOrder: 51 },
        { currencyCode: "PLN", currencyNameAr: "زلوتي بولندي", currencyNameEn: "Polish Zloty", symbol: "zł", rateToUsd: 3.95, flag: "🇵🇱", dialCode: "+48", sortOrder: 52 },
        { currencyCode: "CZK", currencyNameAr: "كرونة تشيكية", currencyNameEn: "Czech Koruna", symbol: "Kč", rateToUsd: 23.3, flag: "🇨🇿", dialCode: "+420", sortOrder: 53 },
        { currencyCode: "HUF", currencyNameAr: "فورنت مجري", currencyNameEn: "Hungarian Forint", symbol: "Ft", rateToUsd: 375, flag: "🇭🇺", dialCode: "+36", sortOrder: 54 },
        { currencyCode: "RON", currencyNameAr: "ليو روماني", currencyNameEn: "Romanian Leu", symbol: "lei", rateToUsd: 4.58, flag: "🇷🇴", dialCode: "+40", sortOrder: 55 },
        { currencyCode: "BGN", currencyNameAr: "ليف بلغاري", currencyNameEn: "Bulgarian Lev", symbol: "лв", rateToUsd: 1.8, flag: "🇧🇬", dialCode: "+359", sortOrder: 56 },
        // Africa (non-Arab)
        { currencyCode: "NGN", currencyNameAr: "نايرا نيجيرية", currencyNameEn: "Nigerian Naira", symbol: "₦", rateToUsd: 1550, flag: "🇳🇬", dialCode: "+234", sortOrder: 57 },
        { currencyCode: "ZAR", currencyNameAr: "راند جنوب أفريقي", currencyNameEn: "South African Rand", symbol: "R", rateToUsd: 18.2, flag: "🇿🇦", dialCode: "+27", sortOrder: 58 },
        { currencyCode: "KES", currencyNameAr: "شلن كيني", currencyNameEn: "Kenyan Shilling", symbol: "KSh", rateToUsd: 129, flag: "🇰🇪", dialCode: "+254", sortOrder: 59 },
        { currencyCode: "GHS", currencyNameAr: "سيدي غاني", currencyNameEn: "Ghanaian Cedi", symbol: "GH₵", rateToUsd: 15.8, flag: "🇬🇭", dialCode: "+233", sortOrder: 60 },
        { currencyCode: "ETB", currencyNameAr: "بر إثيوبي", currencyNameEn: "Ethiopian Birr", symbol: "Br", rateToUsd: 127, flag: "🇪🇹", dialCode: "+251", sortOrder: 61 },
        { currencyCode: "TZS", currencyNameAr: "شلن تنزاني", currencyNameEn: "Tanzanian Shilling", symbol: "TSh", rateToUsd: 2650, flag: "🇹🇿", dialCode: "+255", sortOrder: 62 },
        // Central Asia / Eastern Europe
        { currencyCode: "RUB", currencyNameAr: "روبل روسي", currencyNameEn: "Russian Ruble", symbol: "₽", rateToUsd: 96, flag: "🇷🇺", dialCode: "+7", sortOrder: 63 },
        { currencyCode: "UAH", currencyNameAr: "هريفنيا أوكرانية", currencyNameEn: "Ukrainian Hryvnia", symbol: "₴", rateToUsd: 41.5, flag: "🇺🇦", dialCode: "+380", sortOrder: 64 },
        { currencyCode: "GEL", currencyNameAr: "لاري جورجي", currencyNameEn: "Georgian Lari", symbol: "₾", rateToUsd: 2.73, flag: "🇬🇪", dialCode: "+995", sortOrder: 65 },
        { currencyCode: "AZN", currencyNameAr: "مانات أذربيجاني", currencyNameEn: "Azerbaijani Manat", symbol: "₼", rateToUsd: 1.7, flag: "🇦🇿", dialCode: "+994", sortOrder: 66 },
        { currencyCode: "KZT", currencyNameAr: "تنغة كازاخستاني", currencyNameEn: "Kazakhstani Tenge", symbol: "₸", rateToUsd: 510, flag: "🇰🇿", dialCode: "+7", sortOrder: 67 },
        { currencyCode: "UZS", currencyNameAr: "سوم أوزبكي", currencyNameEn: "Uzbekistani Sum", symbol: "сўм", rateToUsd: 12800, flag: "🇺🇿", dialCode: "+998", sortOrder: 68 },
      ];
      await db.insert(exchangeRates).values(allRates);
      console.log("Exchange rates seeded");
    } else {
      const existingCodes = existingRates.map(r => r.currencyCode);
      const allRates = [
        { currencyCode: "ILS", currencyNameAr: "شيكل", currencyNameEn: "Israeli Shekel", symbol: "₪", rateToUsd: 3.6, flag: "🇵🇸", dialCode: "+970", sortOrder: 21 },
        { currencyCode: "MRU", currencyNameAr: "أوقية موريتانية", currencyNameEn: "Mauritanian Ouguiya", symbol: "أ.م", rateToUsd: 39.5, flag: "🇲🇷", dialCode: "+222", sortOrder: 22 },
        { currencyCode: "SOS", currencyNameAr: "شلن صومالي", currencyNameEn: "Somali Shilling", symbol: "Sh", rateToUsd: 571, flag: "🇸🇴", dialCode: "+252", sortOrder: 23 },
        { currencyCode: "DJF", currencyNameAr: "فرنك جيبوتي", currencyNameEn: "Djiboutian Franc", symbol: "Fdj", rateToUsd: 177.7, flag: "🇩🇯", dialCode: "+253", sortOrder: 24 },
        { currencyCode: "KMF", currencyNameAr: "فرنك قمري", currencyNameEn: "Comorian Franc", symbol: "CF", rateToUsd: 453, flag: "🇰🇲", dialCode: "+269", sortOrder: 25 },
        { currencyCode: "CAD", currencyNameAr: "دولار كندي", currencyNameEn: "Canadian Dollar", symbol: "C$", rateToUsd: 1.44, flag: "🇨🇦", dialCode: "+1", sortOrder: 26 },
        { currencyCode: "MXN", currencyNameAr: "بيزو مكسيكي", currencyNameEn: "Mexican Peso", symbol: "MX$", rateToUsd: 17.2, flag: "🇲🇽", dialCode: "+52", sortOrder: 27 },
        { currencyCode: "BRL", currencyNameAr: "ريال برازيلي", currencyNameEn: "Brazilian Real", symbol: "R$", rateToUsd: 5.8, flag: "🇧🇷", dialCode: "+55", sortOrder: 28 },
        { currencyCode: "ARS", currencyNameAr: "بيزو أرجنتيني", currencyNameEn: "Argentine Peso", symbol: "AR$", rateToUsd: 1050, flag: "🇦🇷", dialCode: "+54", sortOrder: 29 },
        { currencyCode: "CLP", currencyNameAr: "بيزو تشيلي", currencyNameEn: "Chilean Peso", symbol: "CL$", rateToUsd: 980, flag: "🇨🇱", dialCode: "+56", sortOrder: 30 },
        { currencyCode: "COP", currencyNameAr: "بيزو كولومبي", currencyNameEn: "Colombian Peso", symbol: "CO$", rateToUsd: 4150, flag: "🇨🇴", dialCode: "+57", sortOrder: 31 },
        { currencyCode: "INR", currencyNameAr: "روبية هندية", currencyNameEn: "Indian Rupee", symbol: "₹", rateToUsd: 86.5, flag: "🇮🇳", dialCode: "+91", sortOrder: 32 },
        { currencyCode: "PKR", currencyNameAr: "روبية باكستانية", currencyNameEn: "Pakistani Rupee", symbol: "₨", rateToUsd: 278, flag: "🇵🇰", dialCode: "+92", sortOrder: 33 },
        { currencyCode: "BDT", currencyNameAr: "تاكا بنغلاديشية", currencyNameEn: "Bangladeshi Taka", symbol: "৳", rateToUsd: 121, flag: "🇧🇩", dialCode: "+880", sortOrder: 34 },
        { currencyCode: "MYR", currencyNameAr: "رينغت ماليزي", currencyNameEn: "Malaysian Ringgit", symbol: "RM", rateToUsd: 4.47, flag: "🇲🇾", dialCode: "+60", sortOrder: 35 },
        { currencyCode: "IDR", currencyNameAr: "روبية إندونيسية", currencyNameEn: "Indonesian Rupiah", symbol: "Rp", rateToUsd: 16200, flag: "🇮🇩", dialCode: "+62", sortOrder: 36 },
        { currencyCode: "SGD", currencyNameAr: "دولار سنغافوري", currencyNameEn: "Singapore Dollar", symbol: "S$", rateToUsd: 1.35, flag: "🇸🇬", dialCode: "+65", sortOrder: 37 },
        { currencyCode: "THB", currencyNameAr: "بات تايلندي", currencyNameEn: "Thai Baht", symbol: "฿", rateToUsd: 33.8, flag: "🇹🇭", dialCode: "+66", sortOrder: 38 },
        { currencyCode: "PHP", currencyNameAr: "بيزو فلبيني", currencyNameEn: "Philippine Peso", symbol: "₱", rateToUsd: 58, flag: "🇵🇭", dialCode: "+63", sortOrder: 39 },
        { currencyCode: "VND", currencyNameAr: "دونغ فيتنامي", currencyNameEn: "Vietnamese Dong", symbol: "₫", rateToUsd: 25400, flag: "🇻🇳", dialCode: "+84", sortOrder: 40 },
        { currencyCode: "JPY", currencyNameAr: "ين ياباني", currencyNameEn: "Japanese Yen", symbol: "¥", rateToUsd: 150, flag: "🇯🇵", dialCode: "+81", sortOrder: 41 },
        { currencyCode: "KRW", currencyNameAr: "وون كوري", currencyNameEn: "South Korean Won", symbol: "₩", rateToUsd: 1430, flag: "🇰🇷", dialCode: "+82", sortOrder: 42 },
        { currencyCode: "CNY", currencyNameAr: "يوان صيني", currencyNameEn: "Chinese Yuan", symbol: "¥", rateToUsd: 7.25, flag: "🇨🇳", dialCode: "+86", sortOrder: 43 },
        { currencyCode: "HKD", currencyNameAr: "دولار هونغ كونغ", currencyNameEn: "Hong Kong Dollar", symbol: "HK$", rateToUsd: 7.82, flag: "🇭🇰", dialCode: "+852", sortOrder: 44 },
        { currencyCode: "TWD", currencyNameAr: "دولار تايواني", currencyNameEn: "Taiwan Dollar", symbol: "NT$", rateToUsd: 32.5, flag: "🇹🇼", dialCode: "+886", sortOrder: 45 },
        { currencyCode: "AUD", currencyNameAr: "دولار أسترالي", currencyNameEn: "Australian Dollar", symbol: "A$", rateToUsd: 1.57, flag: "🇦🇺", dialCode: "+61", sortOrder: 46 },
        { currencyCode: "NZD", currencyNameAr: "دولار نيوزيلندي", currencyNameEn: "New Zealand Dollar", symbol: "NZ$", rateToUsd: 1.73, flag: "🇳🇿", dialCode: "+64", sortOrder: 47 },
        { currencyCode: "CHF", currencyNameAr: "فرنك سويسري", currencyNameEn: "Swiss Franc", symbol: "CHF", rateToUsd: 0.88, flag: "🇨🇭", dialCode: "+41", sortOrder: 48 },
        { currencyCode: "SEK", currencyNameAr: "كرونة سويدية", currencyNameEn: "Swedish Krona", symbol: "kr", rateToUsd: 10.5, flag: "🇸🇪", dialCode: "+46", sortOrder: 49 },
        { currencyCode: "NOK", currencyNameAr: "كرونة نرويجية", currencyNameEn: "Norwegian Krone", symbol: "kr", rateToUsd: 10.9, flag: "🇳🇴", dialCode: "+47", sortOrder: 50 },
        { currencyCode: "DKK", currencyNameAr: "كرونة دنماركية", currencyNameEn: "Danish Krone", symbol: "kr", rateToUsd: 6.87, flag: "🇩🇰", dialCode: "+45", sortOrder: 51 },
        { currencyCode: "PLN", currencyNameAr: "زلوتي بولندي", currencyNameEn: "Polish Zloty", symbol: "zł", rateToUsd: 3.95, flag: "🇵🇱", dialCode: "+48", sortOrder: 52 },
        { currencyCode: "CZK", currencyNameAr: "كرونة تشيكية", currencyNameEn: "Czech Koruna", symbol: "Kč", rateToUsd: 23.3, flag: "🇨🇿", dialCode: "+420", sortOrder: 53 },
        { currencyCode: "HUF", currencyNameAr: "فورنت مجري", currencyNameEn: "Hungarian Forint", symbol: "Ft", rateToUsd: 375, flag: "🇭🇺", dialCode: "+36", sortOrder: 54 },
        { currencyCode: "RON", currencyNameAr: "ليو روماني", currencyNameEn: "Romanian Leu", symbol: "lei", rateToUsd: 4.58, flag: "🇷🇴", dialCode: "+40", sortOrder: 55 },
        { currencyCode: "BGN", currencyNameAr: "ليف بلغاري", currencyNameEn: "Bulgarian Lev", symbol: "лв", rateToUsd: 1.8, flag: "🇧🇬", dialCode: "+359", sortOrder: 56 },
        { currencyCode: "NGN", currencyNameAr: "نايرا نيجيرية", currencyNameEn: "Nigerian Naira", symbol: "₦", rateToUsd: 1550, flag: "🇳🇬", dialCode: "+234", sortOrder: 57 },
        { currencyCode: "ZAR", currencyNameAr: "راند جنوب أفريقي", currencyNameEn: "South African Rand", symbol: "R", rateToUsd: 18.2, flag: "🇿🇦", dialCode: "+27", sortOrder: 58 },
        { currencyCode: "KES", currencyNameAr: "شلن كيني", currencyNameEn: "Kenyan Shilling", symbol: "KSh", rateToUsd: 129, flag: "🇰🇪", dialCode: "+254", sortOrder: 59 },
        { currencyCode: "GHS", currencyNameAr: "سيدي غاني", currencyNameEn: "Ghanaian Cedi", symbol: "GH₵", rateToUsd: 15.8, flag: "🇬🇭", dialCode: "+233", sortOrder: 60 },
        { currencyCode: "ETB", currencyNameAr: "بر إثيوبي", currencyNameEn: "Ethiopian Birr", symbol: "Br", rateToUsd: 127, flag: "🇪🇹", dialCode: "+251", sortOrder: 61 },
        { currencyCode: "TZS", currencyNameAr: "شلن تنزاني", currencyNameEn: "Tanzanian Shilling", symbol: "TSh", rateToUsd: 2650, flag: "🇹🇿", dialCode: "+255", sortOrder: 62 },
        { currencyCode: "RUB", currencyNameAr: "روبل روسي", currencyNameEn: "Russian Ruble", symbol: "₽", rateToUsd: 96, flag: "🇷🇺", dialCode: "+7", sortOrder: 63 },
        { currencyCode: "UAH", currencyNameAr: "هريفنيا أوكرانية", currencyNameEn: "Ukrainian Hryvnia", symbol: "₴", rateToUsd: 41.5, flag: "🇺🇦", dialCode: "+380", sortOrder: 64 },
        { currencyCode: "GEL", currencyNameAr: "لاري جورجي", currencyNameEn: "Georgian Lari", symbol: "₾", rateToUsd: 2.73, flag: "🇬🇪", dialCode: "+995", sortOrder: 65 },
        { currencyCode: "AZN", currencyNameAr: "مانات أذربيجاني", currencyNameEn: "Azerbaijani Manat", symbol: "₼", rateToUsd: 1.7, flag: "🇦🇿", dialCode: "+994", sortOrder: 66 },
        { currencyCode: "KZT", currencyNameAr: "تنغة كازاخستاني", currencyNameEn: "Kazakhstani Tenge", symbol: "₸", rateToUsd: 510, flag: "🇰🇿", dialCode: "+7", sortOrder: 67 },
        { currencyCode: "UZS", currencyNameAr: "سوم أوزبكي", currencyNameEn: "Uzbekistani Sum", symbol: "сўм", rateToUsd: 12800, flag: "🇺🇿", dialCode: "+998", sortOrder: 68 },
      ];
      const missing = allRates.filter(r => !existingCodes.includes(r.currencyCode));
      if (missing.length > 0) {
        await db.insert(exchangeRates).values(missing);
        console.log(`Added ${missing.length} new exchange rate(s)`);
      }
      console.log(`Found ${existingRates.length} exchange rate(s)`);
    }

    const existingAdventures = await db.select().from(adventures);
    let defaultAdventureId: string | null = null;
    const londonAdventureData = {
      slug: "london-72h",
      titleAr: "مغامرة 72 ساعة في لندن",
      titleEn: "72 Hours in London",
      heroBadgeAr: "مغامرة تعلم تفاعلية",
      heroTitleAr: "72 ساعة في لندن",
      heroSubtitleAr: "هل يمكنك النجاة بلغتك الإنجليزية؟",
      heroImage: "/images/adventure/london-hero.png",
      heroImageAlt: "London skyline",
      fromCode: "AMM",
      fromCity: "عَمّان",
      toCode: "LHR",
      toCity: "لندن",
      stationsLabelAr: "محطات الرحلة",
      stampLocationLabel: "LONDON 2024",
      passportTitleAr: "جواز سفر المغامرة",
      passportSubtitleAr: "أختام رحلتك في لندن",
      ctaButtonAr: "ابدأ المغامرة الآن",
      loadingTextAr: "جارٍ تحميل رحلتك إلى لندن...",
      completionTitleAr: "أحسنت! أتممت المغامرة",
      guideName: "سارة",
      guideRoleAr: "مرافقتك",
      guideAvatar: "/images/adventure/guide-sarah.png",
      introDialogue: "أهلاً! أنا سارة، مرافقتك في رحلة لندن. سنمر معاً على سبعة مواقف حقيقية — من المطار إلى الطوارئ. سأكون بجانبك في كل خطوة. يلّا نبدأ!",
      scenarioDialogues: [
        "وصلنا مطار هيثرو! هذا أول موقف لك — الجوازات والجمارك. تذكّر، الهدوء والوضوح هما مفتاح التعامل في المطارات البريطانية.",
        "أحسنت في المطار! الآن وصلنا الفندق. موظف الاستقبال ينتظرك — الانطباع الأول مهم، فاختر عباراتك بعناية.",
        "استقررنا في الفندق، والآن وقت استراحة في مقهى لندني. المقاهي هنا لها ثقافة خاصة في الطلب — دعني أرى كيف ستتصرف.",
        "ثلاثة مواقف أنجزتها بنجاح! الآن حان وقت التسوق في شارع أكسفورد. هل تعرف كيف تسأل عن المقاسات والأسعار بالإنجليزية؟",
        "نصف الرحلة خلفنا! المطعم الآن — العشاء في لندن تجربة مميزة. سأراقب كيف تطلب طعامك وتتعامل مع النادل.",
        "خمسة مواقف من سبعة! الآن نركب التاكسي الأسود الشهير. السائقون البريطانيون يتكلمون بسرعة... استعد جيداً.",
        "هذا الموقف الأخير — والأهم! حالات الطوارئ تحتاج كلمات دقيقة. الكلمة الصحيحة هنا قد تنقذ حياتك فعلاً. ركّز معي.",
      ],
      correctReactions: [
        "ممتاز! هذا بالضبط ما كنت سأقوله. أنت تتقدم بشكل رائع.",
        "أحسنت! أنت تتعامل كأنك عشت في لندن سنوات.",
        "رائع! لغتك الإنجليزية أفضل مما تظن. استمر بهذا المستوى.",
        "برافو! هذا هو الخيار الأمثل. أنا فخورة بك.",
        "إجابة مثالية! واضح أنك تفهم السياق جيداً.",
      ],
      wrongReactions: [
        "لا بأس، هذا موقف صعب. الأهم أنك تعلمت الإجابة الصحيحة الآن — ستتذكرها في المرة القادمة.",
        "لا تقلق، كثيرون يخطئون في هذا الموقف. المهم أنك تعرف الصواب الآن وتمضي قدماً.",
        "حسناً، هذا خطأ شائع جداً. تعلّم منه — هذه هي فائدة المغامرة.",
        "هذا الموقف فيه خدعة. الآن عرفت الفرق — وهذا ما يهم.",
      ],
      leadCaptureDialogue: "أتممت رحلتنا في لندن معاً! سبعة مواقف حقيقية تعلمت منها الكثير. أدخل بياناتك وسأرسل لك تحليلاً كاملاً لمستواك مع نصائح مخصصة.",
      seoTitle: "72 ساعة في لندن — مغامرة تعلم تفاعلية | عربي مع إنجليزي",
      seoDescription: "عش تجربة 72 ساعة في لندن — 7 مواقف واقعية تختبر لغتك الإنجليزية وتعلّمك عبارات حقيقية تحتاجها في السفر والحياة اليومية",
      seoKeywords: ["تعلم إنجليزي", "مغامرة تعلم", "72 ساعة في لندن", "مواقف واقعية", "عبارات سفر"],
      durationMinutes: 5,
      crmTags: ["adventure", "london-72h"],
      isActive: true,
      isDefault: true,
      sortOrder: 1,
    };

    if (existingAdventures.length === 0) {
      console.log("Seeding default London adventure...");
      const [created] = await db.insert(adventures).values(londonAdventureData).returning();
      defaultAdventureId = created.id;
      console.log("Default London adventure seeded");
    } else {
      const defaultAdv = existingAdventures.find(a => a.isDefault) || existingAdventures.find(a => a.slug === "london-72h") || existingAdventures[0];
      defaultAdventureId = defaultAdv.id;
    }

    const scenarioImageMap: Record<string, { imageUrl: string; timeLabel: string }> = {
      "الجوازات في المطار": { imageUrl: "/images/adventure/airport.png", timeLabel: "الساعة 08:00" },
      "تسجيل الدخول في الفندق": { imageUrl: "/images/adventure/hotel.png", timeLabel: "الساعة 11:00" },
      "محادثة ودية في مقهى": { imageUrl: "/images/adventure/cafe.png", timeLabel: "الساعة 13:00" },
      "التسوّق والتفاوض": { imageUrl: "/images/adventure/shopping.png", timeLabel: "الساعة 16:00" },
      "الطلب في المطعم": { imageUrl: "/images/adventure/restaurant.png", timeLabel: "الساعة 19:00" },
      "استقلال سيارة أجرة": { imageUrl: "/images/adventure/taxi.png", timeLabel: "الساعة 22:00" },
      "فقدان جواز السفر — حالة طوارئ!": { imageUrl: "/images/adventure/emergency.png", timeLabel: "الساعة 23:30" },
    };

    const existingAdventureScenarios = await db.select().from(adventureScenarios);
    if (existingAdventureScenarios.length === 0) {
      console.log("Seeding adventure scenarios...");
      const seedScenarios: any[] = [
        {
          titleAr: "الجوازات في المطار",
          titleEn: "Passport Control at the Airport",
          descriptionAr: "وصلت إلى مطار هيثرو وأنت تقف أمام موظف الجوازات. قلبك يخفق وهو يسألك...",
          descriptionEn: "You've just landed at Heathrow Airport. The immigration officer looks at you and asks: \"What is the purpose of your visit?\"",
          icon: "Plane",
          skillCategories: ["grammar", "vocabulary"],
          sortOrder: 1,
          options: [
            { textEn: "I come to London for tourism. I stay two weeks.", textAr: "أتيت إلى لندن للسياحة. سأبقى أسبوعين.", isCorrect: false, feedbackEn: "Grammatically incorrect. You should say 'I'm here for tourism' or 'I've come to London for tourism.'", feedbackAr: "توجد أخطاء قواعدية — الصحيح: I've come to London for tourism. I'll be staying for two weeks." },
            { textEn: "I'm here for tourism. I'll be staying for three days.", textAr: "أنا هنا للسياحة. سأمكث ثلاثة أيام.", isCorrect: true, feedbackEn: "Perfect! Clear, polite, and grammatically correct.", feedbackAr: "ممتاز! إجابة واضحة ومهذبة وصحيحة قواعدياً." },
            { textEn: "Tourism. Three days.", textAr: "سياحة. ثلاثة أيام.", isCorrect: false, feedbackEn: "Too brief and may seem rude. Immigration officers expect complete sentences.", feedbackAr: "قصيرة جداً وقد تبدو غير مهذبة. موظفو الجوازات يتوقعون جملاً كاملة." },
            { textEn: "I don't understand. Can you speak Arabic?", textAr: "لم أفهم. هل تتحدث العربية؟", isCorrect: false, feedbackEn: "This won't help at a UK airport. You need basic English for immigration.", feedbackAr: "هذا لن يساعدك في مطار بريطاني. يجب أن تعرف إنجليزي أساسي عند الجوازات." }
          ],
          learnedPhrases: [
            { phraseEn: "I'm here for tourism", meaningAr: "أنا هنا للسياحة", example: "I'm here for tourism and sightseeing." },
            { phraseEn: "I'll be staying for...", meaningAr: "سأمكث لمدة...", example: "I'll be staying for three days." },
            { phraseEn: "Purpose of visit", meaningAr: "الغرض من الزيارة", example: "What is the purpose of your visit?" },
            { phraseEn: "Return ticket", meaningAr: "تذكرة العودة", example: "I have a return ticket for Monday." }
          ],
        },
        {
          titleAr: "استقلال سيارة أجرة",
          titleEn: "Getting a Taxi",
          descriptionAr: "خرجت من المطار وتحتاج إلى سيارة أجرة لتوصلك إلى الفندق. السائق يسألك: Where to, mate?",
          descriptionEn: "You exit the airport and approach a black cab. The driver asks: \"Where to, mate?\"",
          icon: "Car",
          skillCategories: ["conversation", "politeness"],
          sortOrder: 2,
          options: [
            { textEn: "Take me to hotel. I don't know address.", textAr: "خذني إلى الفندق. لا أعرف العنوان.", isCorrect: false, feedbackEn: "You should always have your hotel address ready. Say 'Could you take me to...' with the address.", feedbackAr: "يجب أن يكون عنوان الفندق جاهزاً لديك. قل: Could you take me to... مع العنوان." },
            { textEn: "Could you take me to the Premier Inn on Baker Street, please?", textAr: "هل يمكنك إيصالي إلى فندق بريمير إن في شارع بيكر، من فضلك؟", isCorrect: true, feedbackEn: "Great! Polite, clear, and you gave the exact address.", feedbackAr: "ممتاز! مهذب وواضح وذكرت العنوان بالضبط." },
            { textEn: "Hotel. Go. Fast please.", textAr: "فندق. انطلق. بسرعة من فضلك.", isCorrect: false, feedbackEn: "Too abrupt and unclear. The driver needs a specific destination.", feedbackAr: "قصير جداً وغير واضح. السائق يحتاج إلى وجهة محددة." },
            { textEn: "I want go hotel but how much money?", textAr: "أريد الذهاب إلى الفندق لكن كم التكلفة؟", isCorrect: false, feedbackEn: "Grammatically incorrect. Say: 'How much would it cost to go to [hotel name]?'", feedbackAr: "توجد أخطاء. الصحيح: How much would it cost to go to [اسم الفندق]?" }
          ],
          learnedPhrases: [
            { phraseEn: "Could you take me to...?", meaningAr: "هل يمكنك إيصالي إلى...؟", example: "Could you take me to the train station?" },
            { phraseEn: "How much would it cost?", meaningAr: "كم ستكلف الرحلة؟", example: "How much would it cost to go to central London?" },
            { phraseEn: "Keep the change", meaningAr: "احتفظ بالباقي", example: "Here you go. Keep the change." },
            { phraseEn: "Where to?", meaningAr: "إلى أين؟ (تعبير بريطاني عامي)", example: "The driver asked: Where to, mate?" }
          ],
        },
        {
          titleAr: "تسجيل الدخول في الفندق",
          titleEn: "Hotel Check-in",
          descriptionAr: "وصلت إلى الفندق والموظف يبتسم ويقول: Good evening! Do you have a reservation?",
          descriptionEn: "You arrive at the hotel. The receptionist smiles and says: \"Good evening! Do you have a reservation?\"",
          icon: "Hotel",
          skillCategories: ["grammar", "conversation"],
          sortOrder: 3,
          options: [
            { textEn: "Yes, I have a reservation under the name Ahmad. I booked online.", textAr: "نعم، لديّ حجز باسم أحمد. حجزت عبر الإنترنت.", isCorrect: true, feedbackEn: "Perfect! You confirmed your reservation and gave your name clearly.", feedbackAr: "ممتاز! أكدت الحجز وذكرت اسمك بوضوح." },
            { textEn: "I book room in internet. My name Ahmad.", textAr: "أنا حجزت غرفة في الإنترنت. اسمي أحمد.", isCorrect: false, feedbackEn: "Understandable but has grammar errors. 'I booked' not 'I book', and 'online' not 'in internet'.", feedbackAr: "مفهوم لكن فيه أخطاء. الصحيح: I booked وليس I book، و online وليس in internet." },
            { textEn: "Room. Ahmad. Booking.", textAr: "غرفة. أحمد. حجز.", isCorrect: false, feedbackEn: "Too brief. Use complete sentences when speaking to hotel staff.", feedbackAr: "قصير جداً. استخدم جملاً كاملة عند التحدث مع موظفي الفندق." },
            { textEn: "I want room now. How much for one night?", textAr: "أريد غرفة الآن. كم تكلفة الليلة؟", isCorrect: false, feedbackEn: "This implies you don't have a reservation. If you do, mention it.", feedbackAr: "هذا يوحي بأنك لا تملك حجزاً. إذا كان لديك حجز، يجب أن تذكره." }
          ],
          learnedPhrases: [
            { phraseEn: "I have a reservation under...", meaningAr: "لديّ حجز باسم...", example: "I have a reservation under the name Smith." },
            { phraseEn: "Check-in / Check-out", meaningAr: "تسجيل الدخول / تسجيل المغادرة", example: "What time is check-out?" },
            { phraseEn: "Could I get a wake-up call?", meaningAr: "هل يمكنكم إيقاظي بمكالمة؟", example: "Could I get a wake-up call at 7 AM?" },
            { phraseEn: "Is breakfast included?", meaningAr: "هل الفطور مشمول في السعر؟", example: "Is breakfast included in the room rate?" }
          ],
        },
        {
          titleAr: "الطلب في المطعم",
          titleEn: "Ordering at a Restaurant",
          descriptionAr: "أنت جالس في مطعم بريطاني والنادل يسألك: Are you ready to order?",
          descriptionEn: "You're seated at a British restaurant. The waiter approaches and asks: \"Are you ready to order?\"",
          icon: "UtensilsCrossed",
          skillCategories: ["politeness", "vocabulary"],
          sortOrder: 4,
          options: [
            { textEn: "I want chicken and rice. And water.", textAr: "أريد دجاجاً وأرزاً. وماءً.", isCorrect: false, feedbackEn: "Understandable but not polite. Use 'I'd like' or 'Could I have' instead of 'I want'.", feedbackAr: "مفهوم لكنه غير مهذب. استخدم I'd like أو Could I have بدلاً من I want." },
            { textEn: "Yes, I'd like the grilled chicken, please. And could I have still water?", textAr: "نعم، أرغب بالدجاج المشوي من فضلك. وهل يمكنني الحصول على ماء عادي؟", isCorrect: true, feedbackEn: "Excellent! Polite, specific, and natural English.", feedbackAr: "ممتاز! مهذب ومحدد وإنجليزي طبيعي." },
            { textEn: "Give me food. Anything.", textAr: "أعطني طعاماً. أي شيء.", isCorrect: false, feedbackEn: "Very rude and vague. Always specify what you want politely.", feedbackAr: "غير مهذب وغير واضح. دائماً حدد طلبك بأدب." },
            { textEn: "What you recommend? I no eat pork.", textAr: "بماذا تنصح؟ أنا لا آكل لحم الخنزير.", isCorrect: false, feedbackEn: "Good intention but grammar issues. Say: 'What would you recommend? I don't eat pork.'", feedbackAr: "فكرة جيدة لكن توجد أخطاء. الصحيح: What would you recommend? I don't eat pork." }
          ],
          learnedPhrases: [
            { phraseEn: "I'd like...", meaningAr: "أرغب بـ...", example: "I'd like the fish and chips, please." },
            { phraseEn: "Could I have...?", meaningAr: "هل يمكنني الحصول على...؟", example: "Could I have the bill, please?" },
            { phraseEn: "Still or sparkling water?", meaningAr: "ماء عادي أم فوّار؟", example: "Still water, please." },
            { phraseEn: "I don't eat...", meaningAr: "أنا لا آكل...", example: "I don't eat pork or shellfish." },
            { phraseEn: "What would you recommend?", meaningAr: "بماذا تنصح؟", example: "What would you recommend for a first-time visitor?" }
          ],
        },
        {
          titleAr: "فقدان جواز السفر — حالة طوارئ!",
          titleEn: "Lost Passport — Emergency!",
          descriptionAr: "يا إلهي! فقدت جواز سفرك! عليك التوجه إلى أقرب مركز شرطة والإبلاغ. الشرطي يسألك: How can I help you?",
          descriptionEn: "Oh no! You've lost your passport! You rush to the nearest police station. The officer asks: \"How can I help you?\"",
          icon: "AlertTriangle",
          skillCategories: ["emergency", "grammar"],
          sortOrder: 5,
          options: [
            { textEn: "Passport gone! Help! I am lost my passport!", textAr: "الجواز ضاع! ساعدوني! أنا فقدت جوازي!", isCorrect: false, feedbackEn: "Understandable in an emergency but grammatically incorrect. Say: 'I've lost my passport.'", feedbackAr: "مفهوم في حالة الطوارئ لكن توجد أخطاء. الصحيح: I've lost my passport." },
            { textEn: "I've lost my passport. I'm a tourist from Jordan. I need to report it, please.", textAr: "فقدت جواز سفري. أنا سائح من الأردن. أحتاج إلى الإبلاغ عنه، من فضلك.", isCorrect: true, feedbackEn: "Perfect! Calm, clear, and provides essential information.", feedbackAr: "ممتاز! هادئ وواضح ويقدّم المعلومات الأساسية." },
            { textEn: "My passport! Someone steal it! Call embassy!", textAr: "جوازي! أحدهم سرقه! اتصلوا بالسفارة!", isCorrect: false, feedbackEn: "Too panicky and has errors. Say 'Someone stole it' or 'I think it was stolen'. Stay calm.", feedbackAr: "مرتبك جداً وتوجد أخطاء. قل: Someone stole it أو I think it was stolen. ابقَ هادئاً." },
            { textEn: "I no have passport. What I do?", textAr: "ليس لديّ جواز سفر. ماذا أفعل؟", isCorrect: false, feedbackEn: "Grammar issues. Say: 'I don't have my passport. What should I do?'", feedbackAr: "أخطاء قواعدية. الصحيح: I don't have my passport. What should I do?" }
          ],
          learnedPhrases: [
            { phraseEn: "I've lost my...", meaningAr: "فقدت...", example: "I've lost my wallet somewhere." },
            { phraseEn: "I need to report...", meaningAr: "أحتاج إلى الإبلاغ عن...", example: "I need to report a theft." },
            { phraseEn: "Could you help me contact my embassy?", meaningAr: "هل يمكنك مساعدتي في التواصل مع سفارتي؟", example: "Could you help me contact the Jordanian embassy?" },
            { phraseEn: "I'd like to file a report", meaningAr: "أرغب في تقديم بلاغ", example: "I'd like to file a police report for my lost passport." }
          ],
        },
        {
          titleAr: "التسوّق والتفاوض",
          titleEn: "Shopping at Camden Market",
          descriptionAr: "أنت في سوق كامدن الشهير وأعجبك جاكيت جلدي. البائع يقول: That one's £80, mate. Genuine leather!",
          descriptionEn: "You're at Camden Market and you like a leather jacket. The vendor says: \"That one's £80, mate. Genuine leather!\"",
          icon: "ShoppingBag",
          skillCategories: ["negotiation", "conversation"],
          sortOrder: 6,
          options: [
            { textEn: "Too expensive! I give you 20 pounds!", textAr: "غالٍ جداً! سأعطيك 20 جنيهاً!", isCorrect: false, feedbackEn: "Too aggressive and unrealistic. Offering 25% of the price is insulting.", feedbackAr: "أسلوب عدائي وغير واقعي. تقديم ربع السعر يُعدّ مهيناً للبائع." },
            { textEn: "It's nice, but that's a bit over my budget. Would you consider £55?", textAr: "جميل، لكنه يتجاوز ميزانيتي قليلاً. هل تقبل بـ55 جنيهاً؟", isCorrect: true, feedbackEn: "Well done! Polite negotiation with a reasonable counter-offer.", feedbackAr: "أحسنت! تفاوض مهذب مع عرض مقابل معقول." },
            { textEn: "No. Very expensive. Goodbye.", textAr: "لا. غالٍ جداً. مع السلامة.", isCorrect: false, feedbackEn: "Too blunt. You could try negotiating first before walking away.", feedbackAr: "حادّ جداً. يمكنك محاولة التفاوض قبل المغادرة." },
            { textEn: "OK I buy it. Here money.", textAr: "حسناً سأشتريه. تفضّل المال.", isCorrect: false, feedbackEn: "You accepted without negotiating. In markets, bargaining is expected!", feedbackAr: "قبلت بدون تفاوض. في الأسواق الشعبية، المفاوضة أمر متوقع!" }
          ],
          learnedPhrases: [
            { phraseEn: "That's a bit over my budget", meaningAr: "هذا يتجاوز ميزانيتي قليلاً", example: "I love it, but that's a bit over my budget." },
            { phraseEn: "Would you consider...?", meaningAr: "هل تقبل بـ...؟", example: "Would you consider giving me a discount?" },
            { phraseEn: "Is there any discount?", meaningAr: "هل يوجد خصم؟", example: "Is there any discount if I buy two?" },
            { phraseEn: "Can I try it on?", meaningAr: "هل يمكنني تجربته؟", example: "Can I try it on before I decide?" }
          ],
        },
        {
          titleAr: "محادثة ودية في مقهى",
          titleEn: "Making Friends at a Café",
          descriptionAr: "أنت جالس في مقهى وشخص بريطاني ودود يسألك: Are you from around here? Haven't seen you before!",
          descriptionEn: "You're sitting at a cozy café when a friendly local asks: \"Are you from around here? Haven't seen you before!\"",
          icon: "Coffee",
          skillCategories: ["conversation", "vocabulary"],
          sortOrder: 7,
          options: [
            { textEn: "No. I am tourist. From Arab country.", textAr: "لا. أنا سائح. من بلد عربي.", isCorrect: false, feedbackEn: "Too vague and grammatically simple. Engage more in conversation!", feedbackAr: "غامض جداً وبسيط قواعدياً. حاول التفاعل أكثر في المحادثة!" },
            { textEn: "No, I'm actually visiting from Jordan! It's my first time in London. I'm really enjoying it so far. Any recommendations?", textAr: "لا، أنا في الحقيقة زائر من الأردن! هذه أول زيارة لي إلى لندن. أستمتع كثيراً حتى الآن. هل لديك توصيات؟", isCorrect: true, feedbackEn: "Brilliant! Friendly, engaging, and keeps the conversation going.", feedbackAr: "رائع! ودود ومتفاعل ويحافظ على استمرارية المحادثة." },
            { textEn: "Sorry, I don't speak English very well.", textAr: "عذراً، لا أتحدث الإنجليزية جيداً.", isCorrect: false, feedbackEn: "Don't give up! This is your chance to practice. Try engaging even with simple sentences.", feedbackAr: "لا تستسلم! هذه فرصتك للتدرّب. حاول التفاعل حتى بجمل بسيطة." },
            { textEn: "I from Jordan. London beautiful.", textAr: "أنا من الأردن. لندن جميلة.", isCorrect: false, feedbackEn: "Missing verbs. Say: 'I'm from Jordan. London is beautiful.'", feedbackAr: "ينقصها أفعال. الصحيح: I'm from Jordan. London is beautiful." }
          ],
          learnedPhrases: [
            { phraseEn: "I'm visiting from...", meaningAr: "أنا زائر من...", example: "I'm visiting from Saudi Arabia." },
            { phraseEn: "It's my first time in...", meaningAr: "هذه أول مرة لي في...", example: "It's my first time in the UK." },
            { phraseEn: "Any recommendations?", meaningAr: "هل لديك توصيات؟", example: "Any recommendations for places to visit?" },
            { phraseEn: "I'm really enjoying it so far", meaningAr: "أستمتع كثيراً حتى الآن", example: "London is amazing. I'm really enjoying it so far." },
            { phraseEn: "Nice to meet you!", meaningAr: "سعيد بمعرفتك!", example: "Nice to meet you! I'm Ahmad." }
          ],
        },
      ];
      const enrichedScenarios = seedScenarios.map(s => ({
        ...s,
        adventureId: defaultAdventureId,
        imageUrl: scenarioImageMap[s.titleAr]?.imageUrl || "",
        timeLabel: scenarioImageMap[s.titleAr]?.timeLabel || "",
      }));
      await db.insert(adventureScenarios).values(enrichedScenarios);
      console.log("Adventure scenarios seeded successfully");
    } else if (defaultAdventureId) {
      const orphans = existingAdventureScenarios.filter(s => !s.adventureId);
      if (orphans.length > 0) {
        console.log(`Backfilling ${orphans.length} adventure scenario(s) with default adventure id...`);
        await db.update(adventureScenarios)
          .set({ adventureId: defaultAdventureId })
          .where(isNull(adventureScenarios.adventureId));
      }
      for (const s of existingAdventureScenarios) {
        const meta = scenarioImageMap[s.titleAr];
        if (meta && (!s.imageUrl || !s.timeLabel)) {
          await db.update(adventureScenarios)
            .set({ imageUrl: meta.imageUrl, timeLabel: meta.timeLabel })
            .where(eq(adventureScenarios.id, s.id));
        }
      }
    }

    await seedDemoCenters();

    console.log("Data seeding complete!");
  } catch (error) {
    console.error("Error seeding data:", error);
  }
}

// Course display names per marketplace category key, used to build demo
// center course offerings.
const DEMO_COURSE_META: Record<string, { nameAr: string; nameEn: string }> = {
  conversation: { nameAr: "دورة المحادثة", nameEn: "Conversation Course" },
  ielts: { nameAr: "دورة آيلتس IELTS", nameEn: "IELTS Preparation" },
  toefl: { nameAr: "دورة توفل TOEFL", nameEn: "TOEFL Preparation" },
  exam: { nameAr: "تحضير الامتحانات", nameEn: "Exam Preparation" },
  business: { nameAr: "إنجليزي الأعمال", nameEn: "Business English" },
  foundation: { nameAr: "دورة التأسيس", nameEn: "Foundation Course" },
  kids: { nameAr: "إنجليزي الأطفال", nameEn: "Kids English" },
};

interface DemoCenterSpec {
  slug: string;
  nameAr: string;
  nameEn: string;
  tagline: string;
  descriptionAr: string;
  brandColor: string;
  city: string;
  country: string;
  rating: number;
  specialties: string[];
  isFeatured?: boolean;
  isVerified?: boolean;
  offerings: { type: string; price: number }[];
}

const DEMO_CENTERS: DemoCenterSpec[] = [
  {
    slug: "manara-center",
    nameAr: "مركز المنارة للغات",
    nameEn: "Al-Manara Language Center",
    tagline: "إتقان الإنجليزية بخطوات واضحة",
    descriptionAr: "مركز متخصص في تعليم الإنجليزية للناطقين بالعربية ببرامج عملية ومدربين معتمدين.",
    brandColor: "#2563eb",
    city: "عمّان",
    country: "الأردن",
    rating: 4.8,
    specialties: ["محادثة", "آيلتس IELTS", "التأسيس"],
    isFeatured: true,
    isVerified: true,
    offerings: [
      { type: "conversation", price: 300 },
      { type: "ielts", price: 450 },
      { type: "foundation", price: 220 },
    ],
  },
  {
    slug: "oxford-academy",
    nameAr: "أكاديمية أكسفورد",
    nameEn: "Oxford Academy",
    tagline: "برامج احترافية للغة الإنجليزية",
    descriptionAr: "أكاديمية تقدّم برامج متقدمة في التوفل وإنجليزي الأعمال بمعايير عالمية.",
    brandColor: "#0891b2",
    city: "دبي",
    country: "الإمارات",
    rating: 4.7,
    specialties: ["توفل TOEFL", "إنجليزي الأعمال"],
    isVerified: true,
    offerings: [
      { type: "toefl", price: 500 },
      { type: "business", price: 420 },
    ],
  },
  {
    slug: "cambridge-institute",
    nameAr: "معهد كامبريدج",
    nameEn: "Cambridge Institute",
    tagline: "تحضير معتمد للاختبارات الدولية",
    descriptionAr: "معهد رائد في التحضير لاختبارات الآيلتس والامتحانات الدولية بنسب نجاح عالية.",
    brandColor: "#7c3aed",
    city: "الرياض",
    country: "السعودية",
    rating: 4.9,
    specialties: ["آيلتس IELTS", "تحضير الامتحانات"],
    isFeatured: true,
    isVerified: true,
    offerings: [
      { type: "ielts", price: 480 },
      { type: "exam", price: 350 },
    ],
  },
  {
    slug: "ibdaa-center",
    nameAr: "مركز الإبداع",
    nameEn: "Ibdaa Center",
    tagline: "تعليم ممتع للأطفال والمبتدئين",
    descriptionAr: "مركز متخصص في تعليم الإنجليزية للأطفال وبناء أساس لغوي قوي بأسلوب محبب.",
    brandColor: "#db2777",
    city: "القاهرة",
    country: "مصر",
    rating: 4.6,
    specialties: ["إنجليزي الأطفال", "التأسيس"],
    offerings: [
      { type: "kids", price: 180 },
      { type: "foundation", price: 160 },
    ],
  },
  {
    slug: "elite-academy",
    nameAr: "أكاديمية النخبة",
    nameEn: "Elite Academy",
    tagline: "لغة الأعمال والمحادثة الواقعية",
    descriptionAr: "أكاديمية تركّز على المحادثة الواقعية ولغة العمل المهنية للراغبين بالطلاقة السريعة.",
    brandColor: "#ea580c",
    city: "عمّان",
    country: "الأردن",
    rating: 4.5,
    specialties: ["محادثة", "إنجليزي الأعمال"],
    isVerified: true,
    offerings: [
      { type: "conversation", price: 280 },
      { type: "business", price: 400 },
    ],
  },
  {
    slug: "tamayuz-center",
    nameAr: "مركز التميّز",
    nameEn: "Tamayuz Center",
    tagline: "طريقك للطلاقة والثقة",
    descriptionAr: "مركز شامل يقدّم برامج المحادثة والآيلتس والتأسيس بخطط مرنة تناسب جميع المستويات.",
    brandColor: "#16a34a",
    city: "جدة",
    country: "السعودية",
    rating: 4.7,
    specialties: ["محادثة", "آيلتس IELTS", "التأسيس"],
    isFeatured: true,
    offerings: [
      { type: "conversation", price: 320 },
      { type: "ielts", price: 460 },
      { type: "foundation", price: 200 },
    ],
  },
];

// Idempotently seeds a small set of demo marketplace centers (with courses) so
// the category centers listings have content. Runs on every boot; centers and
// their courses are keyed by unique slug, so existing rows are left untouched
// and only missing ones are (re)created.
async function seedDemoCenters() {
  try {
    for (const spec of DEMO_CENTERS) {
      // Each center + its courses are created atomically so a crash can never
      // leave a center without its courses.
      await db.transaction(async (tx) => {
        let center = (
          await tx
            .select()
            .from(centers)
            .where(eq(centers.slug, spec.slug))
            .limit(1)
        )[0];

        if (!center) {
          console.log(`Seeding demo center: ${spec.slug}`);
          [center] = await tx
            .insert(centers)
            .values({
              slug: spec.slug,
              nameAr: spec.nameAr,
              nameEn: spec.nameEn,
              tagline: spec.tagline,
              descriptionAr: spec.descriptionAr,
              brandColor: spec.brandColor,
              rating: spec.rating,
              city: spec.city,
              country: spec.country,
              specialties: spec.specialties,
              moneyModel: "commission",
              isActive: true,
              isFeatured: spec.isFeatured ?? false,
              isVerified: spec.isVerified ?? false,
            })
            .returning();
        }
        if (!center) return;

        // Self-heal: insert any missing course (keyed by slug) so a prior
        // partial seed that created the center but not all its courses is
        // repaired on the next boot.
        for (let idx = 0; idx < spec.offerings.length; idx++) {
          const o = spec.offerings[idx];
          const courseSlug = `${spec.slug}-${o.type}`;
          const existingCourse = await tx
            .select()
            .from(courses)
            .where(eq(courses.slug, courseSlug))
            .limit(1);
          if (existingCourse.length > 0) continue;

          const meta = DEMO_COURSE_META[o.type] || { nameAr: o.type, nameEn: o.type };
          await tx.insert(courses).values({
            centerId: center.id,
            slug: courseSlug,
            nameAr: `${meta.nameAr} — ${spec.nameAr}`,
            nameEn: `${meta.nameEn} — ${spec.nameEn}`,
            descriptionAr: `${meta.nameAr} في ${spec.nameAr} بإشراف مدربين متخصصين.`,
            courseType: o.type,
            level: "all",
            individualPrice: o.price,
            isActive: true,
            sortOrder: idx,
          });
        }
      });
    }
  } catch (error) {
    console.error("Error seeding demo centers:", error);
  }
}

async function migratePhoneNumbers() {
  try {
    console.log("Checking phone number migration...");
    const OLD_WHATSAPP = "96277958770";
    const NEW_WHATSAPP = "962776812429";
    const OLD_PHONE_DISPLAY = "+962 779 58 770";
    const NEW_PHONE_DISPLAY = "+962 77 681 2429";
    const OLD_WHATSAPP2 = "00962779958770";

    await db.execute(sql`UPDATE email_templates SET body_html = REPLACE(body_html, ${`wa.me/${OLD_WHATSAPP}`}, ${`wa.me/${NEW_WHATSAPP}`})`);
    await db.execute(sql`UPDATE email_templates SET body_html = REPLACE(body_html, ${OLD_PHONE_DISPLAY}, ${NEW_PHONE_DISPLAY})`);

    await db.execute(sql`UPDATE email_settings SET social_links = REPLACE(social_links::text, ${OLD_WHATSAPP2}, ${NEW_WHATSAPP})::jsonb WHERE social_links::text LIKE ${'%' + OLD_WHATSAPP2 + '%'}`);
    await db.execute(sql`UPDATE email_settings SET social_links = REPLACE(social_links::text, ${OLD_WHATSAPP}, ${NEW_WHATSAPP})::jsonb WHERE social_links::text LIKE ${'%' + OLD_WHATSAPP + '%'}`);

    await db.execute(sql`UPDATE payment_settings SET wallet_number = ${'0776812429'} WHERE method_id = 'wallet' AND wallet_number != ${'0776812429'}`);

    console.log("Phone number migration complete.");
  } catch (error) {
    console.error("Phone migration error:", error);
  }
}
