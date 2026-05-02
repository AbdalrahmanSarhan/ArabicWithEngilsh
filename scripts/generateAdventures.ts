import { db } from "../server/db";
import { adventures, adventureScenarios } from "../shared/models/adventure";
import { courses } from "../shared/models/course";
import { eq } from "drizzle-orm";
import OpenAI from "openai";
import { z } from "zod";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

type AdventureSpec = {
  slug: string;
  titleAr: string;
  titleEn: string;
  heroSubtitleAr: string;
  fromCode: string;
  fromCity: string;
  toCode: string;
  toCity: string;
  stampLocationLabel: string;
  passportSubtitleAr: string;
  loadingTextAr: string;
  guideName: string;
  guideRoleAr: string;
  durationMinutes: number;
  recommendedCourseSlug: string;
  weakSkillCourseMap: Record<string, string>;
  crmTags: string[];
  seoKeywords: string[];
  stationCount: number;
  stationsBrief: Array<{ titleAr: string; titleEn: string; icon: string; skills: string[]; timeLabel: string }>;
  themeBrief: string;
  sortOrder: number;
};

const SPECS: AdventureSpec[] = [
  {
    slug: "ielts-mock-exam",
    titleAr: "اختبار IELTS — محاكاة كاملة",
    titleEn: "IELTS Mock Exam",
    heroSubtitleAr: "هل أنت جاهز لمواجهة الممتحن البريطاني؟",
    fromCode: "AMM",
    fromCity: "البيت",
    toCode: "IELTS",
    toCity: "قاعة الاختبار",
    stampLocationLabel: "IELTS 2026",
    passportSubtitleAr: "أختام رحلتك في اختبار IELTS",
    loadingTextAr: "جارٍ تحميل قاعة الامتحان...",
    guideName: "كوتش ليلى",
    guideRoleAr: "مدرّبة IELTS",
    durationMinutes: 6,
    recommendedCourseSlug: "ielts",
    weakSkillCourseMap: { grammar: "ielts", vocabulary: "ielts", conversation: "ielts" },
    crmTags: ["adventure", "ielts-mock-exam", "ielts-leads"],
    seoKeywords: ["IELTS", "اختبار محاكي", "Speaking", "محادثة IELTS", "Band 7"],
    stationCount: 7,
    sortOrder: 2,
    themeBrief:
      "محاكاة لاختبار IELTS Speaking مع ممتحن بريطاني صارم. كل محطة تمثل جزءاً من الاختبار: الترحيب، Part 1 small talk، Part 2 long turn (cue card)، Part 3 abstract، اختبار vocabulary range، اختبار طلاقة تحت الضغط، إنهاء الاختبار باحتراف. اللهجة بريطانية رسمية. الخيارات الصحيحة تعكس مستوى Band 7+.",
    stationsBrief: [
      { titleAr: "الترحيب والتحقق من الهوية", titleEn: "Greeting & ID Check", icon: "BadgeCheck", skills: ["politeness", "conversation"], timeLabel: "Part 0 — 0:30" },
      { titleAr: "Part 1 — أسئلة شخصية", titleEn: "Part 1 — Personal Questions", icon: "MessageCircle", skills: ["conversation", "grammar"], timeLabel: "Part 1 — 4:00" },
      { titleAr: "Part 2 — البطاقة (Cue Card)", titleEn: "Part 2 — Cue Card", icon: "FileText", skills: ["vocabulary", "grammar"], timeLabel: "Part 2 — 2:00" },
      { titleAr: "Part 3 — نقاش مجرد", titleEn: "Part 3 — Abstract Discussion", icon: "Brain", skills: ["conversation", "vocabulary"], timeLabel: "Part 3 — 5:00" },
      { titleAr: "اختبار ثراء المفردات", titleEn: "Vocabulary Range Test", icon: "BookOpen", skills: ["vocabulary"], timeLabel: "Part 3 — 7:00" },
      { titleAr: "ضغط الطلاقة", titleEn: "Fluency Under Pressure", icon: "Zap", skills: ["conversation", "grammar"], timeLabel: "Part 3 — 9:00" },
      { titleAr: "إنهاء الاختبار باحتراف", titleEn: "Closing the Test", icon: "CheckCircle2", skills: ["politeness", "conversation"], timeLabel: "Part 3 — 11:00" },
    ],
  },
  {
    slug: "dubai-job-interview",
    titleAr: "مقابلة عمل في دبي",
    titleEn: "A Day at a Dubai Company",
    heroSubtitleAr: "هل ستبهر مدير الموارد البشرية بإنجليزيتك؟",
    fromCode: "AMM",
    fromCity: "عَمّان",
    toCode: "DXB",
    toCity: "دبي",
    stampLocationLabel: "DUBAI 2026",
    passportSubtitleAr: "أختام مقابلة عملك في دبي",
    loadingTextAr: "جارٍ تحميل مقابلة العمل...",
    guideName: "أحمد",
    guideRoleAr: "مدرّب مقابلات",
    durationMinutes: 6,
    recommendedCourseSlug: "job-interview",
    weakSkillCourseMap: { conversation: "job-interview", politeness: "job-interview", negotiation: "job-interview" },
    crmTags: ["adventure", "dubai-job-interview", "business-leads"],
    seoKeywords: ["مقابلة عمل بالإنجليزي", "وظيفة في دبي", "interview English", "elevator pitch"],
    stationCount: 7,
    sortOrder: 3,
    themeBrief:
      "يوم مقابلة عمل لشركة تقنية في دبي. كل محطة موقف حقيقي: مكالمة HR phone screen، الوصول والاستقبال، التعريف بالنفس (elevator pitch)، سؤال سلوكي (Tell me about a time...)، التفاوض على الراتب، حديث تقني مختصر، رسالة متابعة بعد المقابلة. اللهجة عمل احترافية. الخيارات الصحيحة تعكس ثقة وأدب وذكاء سياقي.",
    stationsBrief: [
      { titleAr: "مكالمة HR التمهيدية", titleEn: "HR Phone Screen", icon: "Phone", skills: ["conversation", "politeness"], timeLabel: "اليوم 1 — 09:00" },
      { titleAr: "استقبال الشركة", titleEn: "Company Reception", icon: "Building2", skills: ["politeness", "conversation"], timeLabel: "اليوم 2 — 09:30" },
      { titleAr: "التعريف بالنفس (Elevator Pitch)", titleEn: "Elevator Pitch", icon: "Mic", skills: ["vocabulary", "conversation"], timeLabel: "اليوم 2 — 10:00" },
      { titleAr: "السؤال السلوكي", titleEn: "Behavioral Question", icon: "Users", skills: ["grammar", "conversation"], timeLabel: "اليوم 2 — 10:15" },
      { titleAr: "التفاوض على الراتب", titleEn: "Salary Negotiation", icon: "Banknote", skills: ["negotiation", "politeness"], timeLabel: "اليوم 2 — 10:40" },
      { titleAr: "الحديث التقني", titleEn: "Technical Talk", icon: "Code", skills: ["vocabulary", "grammar"], timeLabel: "اليوم 2 — 10:55" },
      { titleAr: "بريد المتابعة", titleEn: "Follow-up Email", icon: "Mail", skills: ["politeness", "grammar"], timeLabel: "اليوم 2 — 18:00" },
    ],
  },
  {
    slug: "us-embassy-visa",
    titleAr: "مقابلة فيزا أمريكا في السفارة",
    titleEn: "US Visa Embassy Interview",
    heroSubtitleAr: "ست دقائق تحدد مصير تأشيرتك",
    fromCode: "AMM",
    fromCity: "الأردن",
    toCode: "USA",
    toCity: "السفارة الأمريكية",
    stampLocationLabel: "EMBASSY 2026",
    passportSubtitleAr: "أختام مقابلة فيزا أمريكا",
    loadingTextAr: "جارٍ تحميل بوابة السفارة...",
    guideName: "ريم",
    guideRoleAr: "مدرّبة فيزا",
    durationMinutes: 5,
    recommendedCourseSlug: "embassy-interview",
    weakSkillCourseMap: { conversation: "embassy-interview", politeness: "embassy-interview", grammar: "embassy-interview" },
    crmTags: ["adventure", "us-embassy-visa", "embassy-leads"],
    seoKeywords: ["مقابلة سفارة أمريكا", "B1 B2 visa", "فيزا أمريكا", "إجابات مقابلة الفيزا"],
    stationCount: 6,
    sortOrder: 4,
    themeBrief:
      "محاكاة مقابلة فيزا B1/B2 في السفارة الأمريكية. الموظف القنصلي صارم وأسئلته قصيرة. كل محطة تختبر إجابة محورية: التحقق الأمني، تسليم المستندات، الغرض من الزيارة، الروابط مع البلد الأم (وظيفة/عائلة)، إثبات القدرة المالية، تأكيد العودة. الإجابات الصحيحة قصيرة، صادقة، واثقة، دون إطناب.",
    stationsBrief: [
      { titleAr: "البوابة والتحقق الأمني", titleEn: "Security Check", icon: "ShieldCheck", skills: ["politeness", "vocabulary"], timeLabel: "07:30" },
      { titleAr: "تسليم المستندات", titleEn: "Document Handover", icon: "FileText", skills: ["politeness", "conversation"], timeLabel: "08:15" },
      { titleAr: "الغرض من الزيارة", titleEn: "Purpose of Visit", icon: "MapPin", skills: ["conversation", "grammar"], timeLabel: "08:45" },
      { titleAr: "الروابط مع البلد الأم", titleEn: "Ties to Home Country", icon: "Home", skills: ["conversation", "grammar"], timeLabel: "08:46" },
      { titleAr: "القدرة المالية", titleEn: "Financial Proof", icon: "Wallet", skills: ["vocabulary", "conversation"], timeLabel: "08:48" },
      { titleAr: "تأكيد العودة وإنهاء المقابلة", titleEn: "Confirming Return & Closing", icon: "Plane", skills: ["politeness", "conversation"], timeLabel: "08:50" },
    ],
  },
  {
    slug: "kids-amusement-park",
    titleAr: "مغامرة الأطفال — رحلة مدرسية لمدينة الملاهي",
    titleEn: "Kids' School Trip to the Amusement Park",
    heroSubtitleAr: "هل تستمتع باللعب وتتعلم الإنجليزي مع أصدقائك؟",
    fromCode: "SCH",
    fromCity: "المدرسة",
    toCode: "FUN",
    toCity: "مدينة الملاهي",
    stampLocationLabel: "FUN PARK 2026",
    passportSubtitleAr: "أختام رحلتك في مدينة الملاهي",
    loadingTextAr: "جارٍ تحميل الرحلة المدرسية...",
    guideName: "ميس نور",
    guideRoleAr: "معلمة الإنجليزي",
    durationMinutes: 4,
    recommendedCourseSlug: "kids",
    weakSkillCourseMap: { vocabulary: "kids", conversation: "kids", politeness: "kids" },
    crmTags: ["adventure", "kids-amusement-park", "kids-leads"],
    seoKeywords: ["دورة أطفال", "إنجليزي للأطفال", "تعلم الإنجليزي للأطفال", "مدينة ملاهي"],
    stationCount: 5,
    sortOrder: 5,
    themeBrief:
      "رحلة مدرسية ممتعة لطفل بين 8-12 سنة في مدينة ملاهي بريطانية. اللغة بسيطة جداً وودودة، مع كلمات قصيرة وعبارات مألوفة للأطفال. كل محطة موقف لطيف: حافلة المدرسة، شراء التذاكر، السؤال عن شرط الطول للعبة، إيجاد الصديق الضائع، طلب وجبة. الإجابات الصحيحة مهذبة وبسيطة (لا قواعد معقدة).",
    stationsBrief: [
      { titleAr: "في حافلة المدرسة", titleEn: "On the School Bus", icon: "Bus", skills: ["conversation", "vocabulary"], timeLabel: "09:00" },
      { titleAr: "شباك التذاكر", titleEn: "Ticket Booth", icon: "Ticket", skills: ["politeness", "vocabulary"], timeLabel: "09:30" },
      { titleAr: "السؤال عن الطول للعبة", titleEn: "Asking About Ride Height", icon: "Ruler", skills: ["grammar", "conversation"], timeLabel: "10:15" },
      { titleAr: "صديقي ضاع!", titleEn: "My Friend Is Lost!", icon: "AlertTriangle", skills: ["emergency", "vocabulary"], timeLabel: "11:00" },
      { titleAr: "طلب الوجبة المفضلة", titleEn: "Ordering Lunch", icon: "UtensilsCrossed", skills: ["politeness", "vocabulary"], timeLabel: "13:00" },
    ],
  },
  {
    slug: "foundation-first-day",
    titleAr: "مغامرة التأسيس — أول يوم في فصل الإنجليزي",
    titleEn: "Foundation Adventure — First Day in English Class",
    heroSubtitleAr: "خطواتك الأولى في عالم الإنجليزية تبدأ هنا",
    fromCode: "AMM",
    fromCity: "البيت",
    toCode: "CLS",
    toCity: "أول حصة إنجليزي",
    stampLocationLabel: "FOUNDATION 2026",
    passportSubtitleAr: "أختام أول يوم في فصلك",
    loadingTextAr: "جارٍ فتح أبواب الفصل...",
    guideName: "أستاذ مالك",
    guideRoleAr: "مدرّس التأسيس",
    durationMinutes: 4,
    recommendedCourseSlug: "foundation",
    weakSkillCourseMap: { grammar: "foundation", vocabulary: "foundation", conversation: "foundation" },
    crmTags: ["adventure", "foundation-first-day", "foundation-leads"],
    seoKeywords: ["تأسيس إنجليزي", "حصص تأسيس", "إنجليزي للمبتدئين", "أول حصة"],
    stationCount: 6,
    sortOrder: 6,
    themeBrief:
      "أول يوم في فصل إنجليزي للمبتدئين تماماً. الجمل قصيرة جداً وأساسية. كل محطة تختبر مفهوماً تأسيسياً: التحية وتقديم النفس، السؤال عن اسم الزميل، فهم تعليمات الفصل البسيطة (open your book / sit down)، الأرقام والألوان، طلب المساعدة من الأستاذ بأدب، التوديع. الإجابة الصحيحة دائماً جملة قصيرة سليمة (To be / simple present).",
    stationsBrief: [
      { titleAr: "الترحيب وتقديم النفس", titleEn: "Greeting & Introducing Yourself", icon: "Hand", skills: ["grammar", "politeness"], timeLabel: "08:00" },
      { titleAr: "تعرّف على زميلك", titleEn: "Meet Your Classmate", icon: "Users", skills: ["conversation", "grammar"], timeLabel: "08:10" },
      { titleAr: "تعليمات الفصل", titleEn: "Classroom Instructions", icon: "BookOpen", skills: ["vocabulary"], timeLabel: "08:25" },
      { titleAr: "الأرقام والألوان", titleEn: "Numbers & Colours", icon: "Palette", skills: ["vocabulary"], timeLabel: "08:45" },
      { titleAr: "اطلب المساعدة بأدب", titleEn: "Asking for Help Politely", icon: "HelpCircle", skills: ["politeness", "conversation"], timeLabel: "09:10" },
      { titleAr: "التوديع في نهاية الحصة", titleEn: "Saying Goodbye", icon: "Smile", skills: ["politeness", "conversation"], timeLabel: "09:30" },
    ],
  },
  {
    slug: "nyc-48h",
    titleAr: "48 ساعة في نيويورك",
    titleEn: "48 Hours in New York",
    heroSubtitleAr: "هل تستطيع التنقل في المدينة التي لا تنام؟",
    fromCode: "AMM",
    fromCity: "عَمّان",
    toCode: "JFK",
    toCity: "نيويورك",
    stampLocationLabel: "NYC 2026",
    passportSubtitleAr: "أختام رحلتك في نيويورك",
    loadingTextAr: "جارٍ الهبوط في مطار JFK...",
    guideName: "ليلى",
    guideRoleAr: "مرافقتك في نيويورك",
    durationMinutes: 5,
    recommendedCourseSlug: "conversation",
    weakSkillCourseMap: { conversation: "conversation", vocabulary: "conversation", politeness: "conversation" },
    crmTags: ["adventure", "nyc-48h", "conversation-leads"],
    seoKeywords: ["نيويورك", "48 ساعة في نيويورك", "محادثة إنجليزي", "السفر بالإنجليزي"],
    stationCount: 7,
    sortOrder: 7,
    themeBrief:
      "رحلة 48 ساعة في نيويورك. اللهجة أمريكية سريعة ومباشرة. كل محطة موقف نيويوركي حقيقي: جوازات JFK، اتجاهات في المترو (subway)، فطور في diner (eggs sunny side up...)، السؤال عن اتجاه شارع، حجز تذكرة عرض في برودواي، حوار مع نيويوركي بلهجة سريعة، لحظة المغادرة. الإجابة الصحيحة طبيعية، أمريكية، واثقة، وغير مفرطة في الأدب الرسمي.",
    stationsBrief: [
      { titleAr: "الجوازات في مطار JFK", titleEn: "Immigration at JFK", icon: "Plane", skills: ["grammar", "vocabulary"], timeLabel: "اليوم 1 — 18:00" },
      { titleAr: "في مترو نيويورك", titleEn: "On the NYC Subway", icon: "Train", skills: ["conversation", "vocabulary"], timeLabel: "اليوم 1 — 19:30" },
      { titleAr: "فطور في الـDiner", titleEn: "Diner Breakfast", icon: "UtensilsCrossed", skills: ["politeness", "vocabulary"], timeLabel: "اليوم 2 — 08:00" },
      { titleAr: "السؤال عن الاتجاهات", titleEn: "Asking for Directions", icon: "MapPin", skills: ["conversation", "politeness"], timeLabel: "اليوم 2 — 10:00" },
      { titleAr: "تذكرة عرض في برودواي", titleEn: "Broadway Show Ticket", icon: "Ticket", skills: ["politeness", "negotiation"], timeLabel: "اليوم 2 — 14:00" },
      { titleAr: "حوار مع نيويوركي", titleEn: "Chatting with a New Yorker", icon: "MessageCircle", skills: ["conversation", "vocabulary"], timeLabel: "اليوم 2 — 20:00" },
      { titleAr: "المغادرة من JFK", titleEn: "Departing JFK", icon: "Plane", skills: ["politeness", "conversation"], timeLabel: "اليوم 3 — 06:00" },
    ],
  },
];

const OptionSchema = z.object({
  textEn: z.string(),
  textAr: z.string(),
  isCorrect: z.boolean(),
  feedbackEn: z.string(),
  feedbackAr: z.string(),
});
const PhraseSchema = z.object({
  phraseEn: z.string(),
  meaningAr: z.string(),
  example: z.string().optional(),
});
const ScenarioSchema = z.object({
  titleAr: z.string(),
  titleEn: z.string(),
  descriptionAr: z.string(),
  descriptionEn: z.string(),
  icon: z.string(),
  timeLabel: z.string(),
  skillCategories: z.array(z.string()),
  options: z.array(OptionSchema).length(4).refine(
    (opts) => opts.filter((o) => o.isCorrect).length === 1,
    "exactly one correct option required",
  ),
  learnedPhrases: z.array(PhraseSchema).min(3).max(5),
});
const AdventureContentSchema = z.object({
  introDialogue: z.string(),
  scenarioDialogues: z.array(z.string()),
  correctReactions: z.array(z.string()).min(4),
  wrongReactions: z.array(z.string()).min(3),
  leadCaptureDialogue: z.string(),
  seoTitle: z.string(),
  seoDescription: z.string(),
  scenarios: z.array(ScenarioSchema),
});

function buildPrompt(spec: AdventureSpec): string {
  return `أنت كاتب مناهج تفاعلية لمنصة "عربي مع إنجليزي". اكتب محتوى مغامرة كاملة بالعربية والإنجليزية.

عنوان المغامرة: ${spec.titleAr} (${spec.titleEn})
الموضوع: ${spec.themeBrief}
المرشد: ${spec.guideName} — ${spec.guideRoleAr}
عدد المحطات: ${spec.stationCount}

محطات المغامرة (التزم بالعدد والترتيب والمهارات):
${spec.stationsBrief
  .map((s, i) => `  ${i + 1}. ${s.titleAr} | titleEn: ${s.titleEn} | icon: ${s.icon} | skills: [${s.skills.join(", ")}] | timeLabel: ${s.timeLabel}`)
  .join("\n")}

أعد كائن JSON واحداً مطابقاً تماماً لهذا الـschema (بدون أي نص خارج JSON):
{
  "introDialogue": "حوار افتتاحي قصير من المرشد (سطر أو سطرين)، يستخدم اسم المرشد ضمنياً.",
  "scenarioDialogues": ["${spec.stationCount} عناصر — لكل محطة جملة تمهيدية من المرشد قبل بدئها"],
  "correctReactions": ["خمس عبارات تشجيع قصيرة عند الإجابة الصحيحة"],
  "wrongReactions": ["أربع عبارات لطيفة عند الخطأ — تشرح أن الخطأ فرصة للتعلم"],
  "leadCaptureDialogue": "رسالة ختامية تطلب البريد لإرسال تحليل شخصي وتوصية بالدورة المناسبة.",
  "seoTitle": "عنوان SEO ≤ 60 حرفاً",
  "seoDescription": "وصف SEO ≤ 160 حرفاً",
  "scenarios": [
    {
      "titleAr": "نفس عنوان المحطة العربي أعلاه بالضبط",
      "titleEn": "نفس العنوان الإنجليزي أعلاه بالضبط",
      "descriptionAr": "نص يصف الموقف بالعربية، ينتهي بسؤال يطرحه الشخص الآخر بالإنجليزية بين علامتي اقتباس.",
      "descriptionEn": "نفس الموقف بالإنجليزية مع جملة الافتتاح من الشخص الآخر.",
      "icon": "نفس الـ icon أعلاه",
      "timeLabel": "نفس timeLabel أعلاه",
      "skillCategories": ["نفس مصفوفة المهارات أعلاه"],
      "options": [
        {"textEn":"...","textAr":"ترجمة عربية","isCorrect":false,"feedbackEn":"شرح إنجليزي قصير لماذا غير دقيق","feedbackAr":"شرح عربي قصير"},
        {"textEn":"...","textAr":"...","isCorrect":true,"feedbackEn":"شرح لماذا هذا الأفضل","feedbackAr":"شرح بالعربية"},
        {"textEn":"...","textAr":"...","isCorrect":false,"feedbackEn":"...","feedbackAr":"..."},
        {"textEn":"...","textAr":"...","isCorrect":false,"feedbackEn":"...","feedbackAr":"..."}
      ],
      "learnedPhrases": [
        {"phraseEn":"...","meaningAr":"...","example":"جملة استخدام كاملة"},
        {"phraseEn":"...","meaningAr":"...","example":"..."},
        {"phraseEn":"...","meaningAr":"...","example":"..."},
        {"phraseEn":"...","meaningAr":"...","example":"..."}
      ]
    }
  ]
}

قواعد صارمة:
- أنشئ بالضبط ${spec.stationCount} عنصر داخل scenarios، بنفس الترتيب والعناوين والـ icon والـ timeLabel والـ skillCategories.
- كل scenario يحتوي على 4 خيارات بالضبط، واحد فقط منها isCorrect=true. الخيارات الثلاثة الخطأ تتنوع: خطأ قواعدي شائع، إجابة فظّة/قصيرة جداً، إجابة في غير محلها.
- learnedPhrases بين 3 و 5 عبارات مفيدة لهذا الموقف.
- اللغة العربية فصحى مبسّطة وقريبة من اللهجة المحكية الأردنية.
- الإنجليزية طبيعية ومناسبة للسياق (بريطاني/أمريكي/خليجي حسب الموضوع أعلاه).
- لا تضف حقولاً غير مذكورة. لا تنسَ آخر فاصلة. أعد JSON صالح فقط.`;
}

async function generateAdventureContent(spec: AdventureSpec): Promise<z.infer<typeof AdventureContentSchema>> {
  const prompt = buildPrompt(spec);
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await openai.chat.completions.create({
        model: "gpt-5-mini",
        messages: [
          { role: "system", content: "أنت كاتب مناهج تفاعلية محترف. أعد JSON صالح فقط، بلا أي نص قبله أو بعده." },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 16000,
      });
      const raw = res.choices[0]?.message?.content || "{}";
      const parsed = JSON.parse(raw);
      const validated = AdventureContentSchema.parse(parsed);
      if (validated.scenarios.length !== spec.stationCount) {
        throw new Error(`expected ${spec.stationCount} scenarios, got ${validated.scenarios.length}`);
      }
      if (validated.scenarioDialogues.length !== spec.stationCount) {
        validated.scenarioDialogues = validated.scenarioDialogues.slice(0, spec.stationCount);
        while (validated.scenarioDialogues.length < spec.stationCount) {
          validated.scenarioDialogues.push("استعد للمحطة التالية معي.");
        }
      }
      return validated;
    } catch (err) {
      console.error(`[${spec.slug}] attempt ${attempt} failed:`, (err as Error).message);
      if (attempt === 3) throw err;
    }
  }
  throw new Error("unreachable");
}

async function upsertAdventure(
  spec: AdventureSpec,
  content: z.infer<typeof AdventureContentSchema>,
  courseIdBySlug: Map<string, string>,
): Promise<void> {
  const existing = await db.select().from(adventures).where(eq(adventures.slug, spec.slug)).limit(1);
  if (existing.length > 0) {
    console.log(`  ⏭  ${spec.slug} already exists (id=${existing[0].id}); skipping`);
    return;
  }

  const recommendedCourseId = courseIdBySlug.get(spec.recommendedCourseSlug);
  const recommendedCourseIds = recommendedCourseId ? [recommendedCourseId] : [];
  const weakSkillCourseMap: Record<string, string> = {};
  for (const [skill, slug] of Object.entries(spec.weakSkillCourseMap)) {
    const id = courseIdBySlug.get(slug);
    if (id) weakSkillCourseMap[skill] = id;
  }

  const heroImage = `/images/adventure/${spec.slug}-hero.png`;

  const [created] = await db
    .insert(adventures)
    .values({
      slug: spec.slug,
      titleAr: spec.titleAr,
      titleEn: spec.titleEn,
      heroBadgeAr: "مغامرة تعلم تفاعلية",
      heroTitleAr: spec.titleAr,
      heroSubtitleAr: spec.heroSubtitleAr,
      heroImage,
      heroImageAlt: spec.titleEn,
      fromCode: spec.fromCode,
      fromCity: spec.fromCity,
      toCode: spec.toCode,
      toCity: spec.toCity,
      stationsLabelAr: "محطات المغامرة",
      stampLocationLabel: spec.stampLocationLabel,
      passportTitleAr: "جواز سفر المغامرة",
      passportSubtitleAr: spec.passportSubtitleAr,
      ctaButtonAr: "ابدأ المغامرة الآن",
      loadingTextAr: spec.loadingTextAr,
      completionTitleAr: "أحسنت! أتممت المغامرة",
      guideName: spec.guideName,
      guideRoleAr: spec.guideRoleAr,
      guideAvatar: "/images/adventure/guide-sarah.png",
      introDialogue: content.introDialogue,
      scenarioDialogues: content.scenarioDialogues,
      correctReactions: content.correctReactions,
      wrongReactions: content.wrongReactions,
      leadCaptureDialogue: content.leadCaptureDialogue,
      seoTitle: content.seoTitle,
      seoDescription: content.seoDescription,
      seoKeywords: spec.seoKeywords,
      durationMinutes: spec.durationMinutes,
      crmTags: spec.crmTags,
      recommendedCourseIds,
      recommendedEbookIds: [],
      relatedArticleIds: [],
      weakSkillCourseMap,
      discountPercent: 0,
      isActive: true,
      isDefault: false,
      sortOrder: spec.sortOrder,
    })
    .returning();

  const scenarioRows = content.scenarios.map((sc, idx) => ({
    adventureId: created.id,
    titleAr: sc.titleAr,
    titleEn: sc.titleEn,
    descriptionAr: sc.descriptionAr,
    descriptionEn: sc.descriptionEn,
    icon: sc.icon,
    imageUrl: "",
    timeLabel: sc.timeLabel,
    skillCategories: sc.skillCategories as never,
    options: sc.options,
    learnedPhrases: sc.learnedPhrases,
    sortOrder: idx + 1,
    isActive: true,
  }));
  await db.insert(adventureScenarios).values(scenarioRows);

  console.log(`  ✓  ${spec.slug} created (${scenarioRows.length} scenarios)`);
}

async function main() {
  if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY) throw new Error("AI_INTEGRATIONS_OPENAI_API_KEY missing");

  const courseRows = await db
    .select({ id: courses.id, slug: courses.slug, courseType: courses.courseType })
    .from(courses);
  const courseIdBySlug = new Map<string, string>();
  for (const c of courseRows) {
    if (c.slug) courseIdBySlug.set(c.slug, c.id);
    if (c.courseType && !courseIdBySlug.has(c.courseType)) courseIdBySlug.set(c.courseType, c.id);
  }
  console.log(`Loaded ${courseRows.length} courses, ${courseIdBySlug.size} keys`);

  const onlySlug = process.argv[2];
  const targets = onlySlug ? SPECS.filter((s) => s.slug === onlySlug) : SPECS;
  console.log(`Generating ${targets.length} adventure(s)...`);

  for (const spec of targets) {
    console.log(`\n→ ${spec.slug} (${spec.titleAr})`);
    try {
      const content = await generateAdventureContent(spec);
      await upsertAdventure(spec, content, courseIdBySlug);
    } catch (err) {
      console.error(`  ✗  ${spec.slug} FAILED:`, (err as Error).message);
    }
  }

  console.log("\nDone.");
  process.exit(0);
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
