export interface AdventureLevel {
  label: string;
  emoji: string;
  desc: string;
  color: string;
  bg: string;
  border: string;
  barColor: string;
}

export interface TransportLeg {
  iconName: string;
  labelAr: string;
  minutes: number;
}

export interface AdventureTheme {
  primaryGradient: string;
  accentGradient: string;
  ctaGradient: string;
  ctaHoverGradient: string;
  finishGradient: string;
  finishHoverGradient: string;
  introBgClass: string;
  leadCaptureBgClass: string;
  passportBgClass: string;
  passportTextClass: string;
  passportSubtextClass: string;
  passportSlotBorder: string;
  passportSlotIcon: string;
  passLabel: string;
  weatherTemp: string;
  weatherIconName: string;
  showWeather: boolean;
  guideMessageBg: string;
  guideMessageBorder: string;
  guideNameColor: string;
  transportFor: (fromIcon: string, toIcon: string) => TransportLeg;
  levels: { excellent: AdventureLevel; good: AdventureLevel; okay: AdventureLevel; weak: AdventureLevel };
}

const londonTransport = (fromIcon: string, toIcon: string): TransportLeg => {
  if (fromIcon === 'Plane') return { iconName: 'Car', labelAr: 'بسيارة الأجرة', minutes: 35 };
  if (toIcon === 'Hotel') return { iconName: 'Car', labelAr: 'بسيارة الأجرة', minutes: 18 };
  if (toIcon === 'Coffee' || fromIcon === 'Coffee') return { iconName: 'Footprints', labelAr: 'سيراً على الأقدام', minutes: 8 };
  if (toIcon === 'ShoppingBag' || fromIcon === 'ShoppingBag') return { iconName: 'Train', labelAr: 'بمترو لندن', minutes: 22 };
  if (toIcon === 'AlertTriangle') return { iconName: 'Footprints', labelAr: 'بسرعة سيراً', minutes: 5 };
  return { iconName: 'Train', labelAr: 'بمترو لندن', minutes: 15 };
};

const nycTransport = (fromIcon: string, toIcon: string): TransportLeg => {
  if (fromIcon === 'Plane' || toIcon === 'Plane') return { iconName: 'Car', labelAr: 'بسيارة أجرة صفراء', minutes: 40 };
  if (toIcon === 'UtensilsCrossed' || fromIcon === 'UtensilsCrossed') return { iconName: 'Footprints', labelAr: 'سيراً في الحي', minutes: 7 };
  if (toIcon === 'Ticket' || fromIcon === 'Ticket') return { iconName: 'Train', labelAr: 'بمترو نيويورك', minutes: 18 };
  if (toIcon === 'MapPin') return { iconName: 'Footprints', labelAr: 'سيراً مع الزحام', minutes: 10 };
  return { iconName: 'Train', labelAr: 'بمترو نيويورك', minutes: 15 };
};

const dubaiTransport = (fromIcon: string, toIcon: string): TransportLeg => {
  if (fromIcon === 'Phone') return { iconName: 'Car', labelAr: 'بسيارة الأجرة لمقر الشركة', minutes: 25 };
  if (toIcon === 'Building2' || fromIcon === 'Building2') return { iconName: 'Train', labelAr: 'بمترو دبي', minutes: 20 };
  if (toIcon === 'Mail') return { iconName: 'Car', labelAr: 'بعد العودة للفندق', minutes: 12 };
  return { iconName: 'Footprints', labelAr: 'إلى القاعة التالية', minutes: 4 };
};

const ieltsTransport = (_fromIcon: string, _toIcon: string): TransportLeg => {
  return { iconName: 'Footprints', labelAr: 'إلى قسم الاختبار التالي', minutes: 5 };
};

const embassyTransport = (_fromIcon: string, _toIcon: string): TransportLeg => {
  return { iconName: 'Footprints', labelAr: 'إلى الكونتر التالي', minutes: 3 };
};

const kidsTransport = (_fromIcon: string, toIcon: string): TransportLeg => {
  if (toIcon === 'AlertTriangle') return { iconName: 'Footprints', labelAr: 'بسرعة بحثاً عن صديقي', minutes: 4 };
  if (toIcon === 'UtensilsCrossed') return { iconName: 'Footprints', labelAr: 'إلى منطقة الطعام', minutes: 6 };
  return { iconName: 'Footprints', labelAr: 'إلى اللعبة التالية مع المجموعة', minutes: 7 };
};

const foundationTransport = (_fromIcon: string, _toIcon: string): TransportLeg => {
  return { iconName: 'Footprints', labelAr: 'إلى نشاط الفصل التالي', minutes: 3 };
};

const baseLevel = (label: string, emoji: string, desc: string, tone: 'green' | 'primary' | 'amber' | 'red'): AdventureLevel => {
  const tones: Record<string, Omit<AdventureLevel, 'label' | 'emoji' | 'desc'>> = {
    green: { color: 'text-green-600 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800', barColor: 'bg-green-500' },
    primary: { color: 'text-primary-600 dark:text-primary-400', bg: 'bg-primary-50 dark:bg-primary-900/20', border: 'border-primary-200 dark:border-primary-800', barColor: 'bg-primary-500' },
    amber: { color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20', border: 'border-amber-200 dark:border-amber-800', barColor: 'bg-amber-500' },
    red: { color: 'text-red-600 dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800', barColor: 'bg-red-500' },
  };
  return { label, emoji, desc, ...tones[tone] };
};

const londonTheme: AdventureTheme = {
  primaryGradient: 'from-blue-500 to-sky-700',
  accentGradient: 'from-sky-400 to-blue-600',
  ctaGradient: 'from-blue-600 via-blue-500 to-sky-500',
  ctaHoverGradient: 'hover:from-blue-700 hover:via-blue-600 hover:to-sky-600',
  finishGradient: 'from-amber-500 to-orange-500',
  finishHoverGradient: 'hover:from-amber-600 hover:to-orange-600',
  introBgClass: 'bg-gradient-to-b from-sky-100 via-blue-50 to-white dark:from-slate-900 dark:via-blue-950 dark:to-slate-900',
  leadCaptureBgClass: 'bg-gradient-to-b from-amber-50 via-yellow-50 to-white dark:from-slate-900 dark:via-amber-950/20 dark:to-slate-900',
  passportBgClass: 'bg-gradient-to-b from-blue-900 to-blue-950',
  passportTextClass: 'text-blue-300',
  passportSubtextClass: 'text-blue-200',
  passportSlotBorder: 'border-blue-700/50',
  passportSlotIcon: 'text-blue-700/30',
  passLabel: 'BOARDING PASS',
  weatherTemp: '12°',
  weatherIconName: 'CloudDrizzle',
  showWeather: true,
  guideMessageBg: 'bg-blue-50 dark:bg-blue-900/30',
  guideMessageBorder: 'border-blue-100 dark:border-blue-800/50',
  guideNameColor: 'text-blue-500 dark:text-blue-400',
  transportFor: londonTransport,
  levels: {
    excellent: baseLevel('ناجٍ محترف!', '🏆', 'لغتك الإنجليزية ممتازة! يمكنك التعامل مع أي موقف بثقة.', 'green'),
    good: baseLevel('ناجٍ جيد', '⭐', 'مستوى جيد! لكن هناك مجال للتحسين في بعض المواقف.', 'primary'),
    okay: baseLevel('ناجٍ بالكاد', '😅', 'تحتاج إلى تطوير بعض المهارات للتعامل بارتياح أكبر.', 'amber'),
    weak: baseLevel('لم تنجُ!', '😬', 'لا تقلق! الجميع يبدأ من مكان ما. الأهم أن تبدأ الآن.', 'red'),
  },
};

const nycTheme: AdventureTheme = {
  ...londonTheme,
  primaryGradient: 'from-amber-500 to-red-600',
  accentGradient: 'from-yellow-400 to-orange-600',
  ctaGradient: 'from-amber-500 via-orange-500 to-red-500',
  ctaHoverGradient: 'hover:from-amber-600 hover:via-orange-600 hover:to-red-600',
  finishGradient: 'from-yellow-500 to-amber-600',
  finishHoverGradient: 'hover:from-yellow-600 hover:to-amber-700',
  introBgClass: 'bg-gradient-to-b from-yellow-100 via-amber-50 to-white dark:from-slate-900 dark:via-amber-950/40 dark:to-slate-900',
  leadCaptureBgClass: 'bg-gradient-to-b from-orange-50 via-amber-50 to-white dark:from-slate-900 dark:via-orange-950/30 dark:to-slate-900',
  passportBgClass: 'bg-gradient-to-b from-amber-900 to-red-950',
  passportTextClass: 'text-amber-300',
  passportSubtextClass: 'text-amber-200',
  passportSlotBorder: 'border-amber-700/50',
  passportSlotIcon: 'text-amber-700/40',
  passLabel: 'NYC BOARDING PASS',
  weatherTemp: '18°',
  weatherIconName: 'Wind',
  guideMessageBg: 'bg-amber-50 dark:bg-amber-900/30',
  guideMessageBorder: 'border-amber-100 dark:border-amber-800/50',
  guideNameColor: 'text-amber-600 dark:text-amber-400',
  transportFor: nycTransport,
  levels: {
    excellent: baseLevel('نيويوركي حقيقي! 🗽', '🗽', 'تتنقل في المدينة كأنك من سكانها — إنجليزيتك جاهزة لأي مدينة عالمية.', 'green'),
    good: baseLevel('سائح ذكي', '🌆', 'تواصلك جيد، مع شوية صقل ستتحدث كأهل المدينة.', 'primary'),
    okay: baseLevel('سائح متردّد', '🧭', 'وصلت لكن بصعوبة — تحتاج تدريباً على المحادثات السريعة.', 'amber'),
    weak: baseLevel('تائه في المدينة', '😵‍💫', 'لا بأس، نيويورك مدينة كبيرة لكل المستويات. ابدأ من الأساس.', 'red'),
  },
};

const dubaiTheme: AdventureTheme = {
  ...londonTheme,
  primaryGradient: 'from-emerald-500 to-teal-700',
  accentGradient: 'from-amber-400 to-yellow-600',
  ctaGradient: 'from-emerald-600 via-teal-500 to-cyan-600',
  ctaHoverGradient: 'hover:from-emerald-700 hover:via-teal-600 hover:to-cyan-700',
  finishGradient: 'from-amber-500 to-yellow-600',
  finishHoverGradient: 'hover:from-amber-600 hover:to-yellow-700',
  introBgClass: 'bg-gradient-to-b from-emerald-50 via-teal-50 to-white dark:from-slate-900 dark:via-emerald-950/30 dark:to-slate-900',
  leadCaptureBgClass: 'bg-gradient-to-b from-amber-50 via-yellow-50 to-white dark:from-slate-900 dark:via-amber-950/20 dark:to-slate-900',
  passportBgClass: 'bg-gradient-to-b from-emerald-900 to-teal-950',
  passportTextClass: 'text-emerald-300',
  passportSubtextClass: 'text-emerald-200',
  passportSlotBorder: 'border-emerald-700/50',
  passportSlotIcon: 'text-emerald-700/40',
  passLabel: 'INTERVIEW PASS',
  weatherTemp: '32°',
  weatherIconName: 'Sun',
  guideMessageBg: 'bg-emerald-50 dark:bg-emerald-900/30',
  guideMessageBorder: 'border-emerald-100 dark:border-emerald-800/50',
  guideNameColor: 'text-emerald-600 dark:text-emerald-400',
  transportFor: dubaiTransport,
  levels: {
    excellent: baseLevel('حصلت على الوظيفة! 🎉', '💼', 'أداء احترافي — الشركة محظوظة بك، عرض رسمي قادم.', 'green'),
    good: baseLevel('دعوة للمقابلة الثانية', '🤝', 'إجاباتك جيدة، تحتاج لمسات أخيرة قبل العرض النهائي.', 'primary'),
    okay: baseLevel('في القائمة الاحتياطية', '📋', 'تحتاج تدريباً على أسئلة المقابلات السلوكية والتفاوض.', 'amber'),
    weak: baseLevel('لم يتم التواصل', '📞', 'لا تستسلم — المقابلات مهارة تُتعلم. ابدأ التدريب اليوم.', 'red'),
  },
};

const ieltsTheme: AdventureTheme = {
  ...londonTheme,
  primaryGradient: 'from-indigo-500 to-purple-700',
  accentGradient: 'from-violet-500 to-indigo-600',
  ctaGradient: 'from-indigo-600 via-violet-500 to-purple-600',
  ctaHoverGradient: 'hover:from-indigo-700 hover:via-violet-600 hover:to-purple-700',
  finishGradient: 'from-indigo-500 to-purple-600',
  finishHoverGradient: 'hover:from-indigo-600 hover:to-purple-700',
  introBgClass: 'bg-gradient-to-b from-indigo-50 via-purple-50 to-white dark:from-slate-900 dark:via-indigo-950/30 dark:to-slate-900',
  leadCaptureBgClass: 'bg-gradient-to-b from-violet-50 via-indigo-50 to-white dark:from-slate-900 dark:via-violet-950/30 dark:to-slate-900',
  passportBgClass: 'bg-gradient-to-b from-indigo-900 to-purple-950',
  passportTextClass: 'text-indigo-300',
  passportSubtextClass: 'text-indigo-200',
  passportSlotBorder: 'border-indigo-700/50',
  passportSlotIcon: 'text-indigo-700/40',
  passLabel: 'EXAM PASS',
  weatherTemp: '22°',
  weatherIconName: 'Building2',
  showWeather: false,
  guideMessageBg: 'bg-indigo-50 dark:bg-indigo-900/30',
  guideMessageBorder: 'border-indigo-100 dark:border-indigo-800/50',
  guideNameColor: 'text-indigo-600 dark:text-indigo-400',
  transportFor: ieltsTransport,
  levels: {
    excellent: baseLevel('Band 8 — ممتاز!', '🎓', 'أداؤك يفتح أبواب أفضل الجامعات والمنح الدراسية.', 'green'),
    good: baseLevel('Band 7 — جيد جداً', '📚', 'مستوى كافٍ لمعظم الجامعات، استمر للوصول لـ Band 8.', 'primary'),
    okay: baseLevel('Band 6 — جيد', '✏️', 'مقبول للهجرة ولبعض البرامج، تحتاج تدريباً منظماً.', 'amber'),
    weak: baseLevel('Band 5 — مقبول', '📝', 'ابدأ بالأساسيات — IELTS يحتاج تحضيراً جاداً.', 'red'),
  },
};

const embassyTheme: AdventureTheme = {
  ...londonTheme,
  primaryGradient: 'from-rose-500 to-blue-700',
  accentGradient: 'from-blue-500 to-rose-600',
  ctaGradient: 'from-blue-700 via-indigo-600 to-rose-600',
  ctaHoverGradient: 'hover:from-blue-800 hover:via-indigo-700 hover:to-rose-700',
  finishGradient: 'from-blue-600 to-indigo-700',
  finishHoverGradient: 'hover:from-blue-700 hover:to-indigo-800',
  introBgClass: 'bg-gradient-to-b from-blue-50 via-rose-50 to-white dark:from-slate-900 dark:via-blue-950/40 dark:to-slate-900',
  leadCaptureBgClass: 'bg-gradient-to-b from-rose-50 via-blue-50 to-white dark:from-slate-900 dark:via-rose-950/20 dark:to-slate-900',
  passportBgClass: 'bg-gradient-to-b from-blue-950 to-rose-950',
  passportTextClass: 'text-blue-300',
  passportSubtextClass: 'text-blue-200',
  passportSlotBorder: 'border-blue-700/50',
  passportSlotIcon: 'text-blue-700/40',
  passLabel: 'VISA APPOINTMENT',
  weatherTemp: '24°',
  weatherIconName: 'Building2',
  showWeather: false,
  guideMessageBg: 'bg-blue-50 dark:bg-blue-900/30',
  guideMessageBorder: 'border-blue-100 dark:border-blue-800/50',
  guideNameColor: 'text-blue-600 dark:text-blue-400',
  transportFor: embassyTransport,
  levels: {
    excellent: baseLevel('تأشيرة معتمدة ✓', '🛂', 'أجبت بثقة ووضوح — الموظف اطمأنّ لنواياك.', 'green'),
    good: baseLevel('موافقة مع تحفّظ', '📄', 'إجاباتك مقبولة، لكن بعضها يحتاج صقلاً.', 'primary'),
    okay: baseLevel('إعادة التقييم', '⏳', 'تدرّب على الأسئلة الحساسة قبل الموعد الفعلي.', 'amber'),
    weak: baseLevel('غير معتمد', '✋', 'حضّر إجابات أقوى وأوضح — التحضير الجيد يصنع الفرق.', 'red'),
  },
};

const kidsTheme: AdventureTheme = {
  ...londonTheme,
  primaryGradient: 'from-pink-500 to-purple-600',
  accentGradient: 'from-orange-400 to-pink-600',
  ctaGradient: 'from-pink-500 via-fuchsia-500 to-purple-600',
  ctaHoverGradient: 'hover:from-pink-600 hover:via-fuchsia-600 hover:to-purple-700',
  finishGradient: 'from-orange-400 to-pink-500',
  finishHoverGradient: 'hover:from-orange-500 hover:to-pink-600',
  introBgClass: 'bg-gradient-to-b from-pink-100 via-orange-50 to-white dark:from-slate-900 dark:via-pink-950/30 dark:to-slate-900',
  leadCaptureBgClass: 'bg-gradient-to-b from-orange-50 via-pink-50 to-white dark:from-slate-900 dark:via-orange-950/20 dark:to-slate-900',
  passportBgClass: 'bg-gradient-to-b from-pink-900 to-purple-950',
  passportTextClass: 'text-pink-300',
  passportSubtextClass: 'text-pink-200',
  passportSlotBorder: 'border-pink-700/50',
  passportSlotIcon: 'text-pink-700/40',
  passLabel: 'FUN PASS',
  weatherTemp: '28°',
  weatherIconName: 'Sun',
  guideMessageBg: 'bg-pink-50 dark:bg-pink-900/30',
  guideMessageBorder: 'border-pink-100 dark:border-pink-800/50',
  guideNameColor: 'text-pink-600 dark:text-pink-400',
  transportFor: kidsTransport,
  levels: {
    excellent: baseLevel('بطل اليوم! 🌟', '🌟', 'تكلمت بثقة وتعلمت كلمات كتير — ماما وبابا فخورين فيك!', 'green'),
    good: baseLevel('أحسنت يا صغيري! 👏', '🎈', 'أداء حلو جداً — استمر بالتدرّب وستصير الأفضل.', 'primary'),
    okay: baseLevel('بداية حلوة 🎈', '🧸', 'أنت تتقدم خطوة خطوة — كل بطل بدأ من هنا.', 'amber'),
    weak: baseLevel('حاول مجدداً 💪', '🎨', 'لا بأس! اللعب بالكلمات ممتع — جرّب من جديد بعد قليل.', 'red'),
  },
};

const foundationTheme: AdventureTheme = {
  ...londonTheme,
  primaryGradient: 'from-green-500 to-teal-600',
  accentGradient: 'from-lime-400 to-green-600',
  ctaGradient: 'from-green-500 via-emerald-500 to-teal-600',
  ctaHoverGradient: 'hover:from-green-600 hover:via-emerald-600 hover:to-teal-700',
  finishGradient: 'from-green-500 to-emerald-600',
  finishHoverGradient: 'hover:from-green-600 hover:to-emerald-700',
  introBgClass: 'bg-gradient-to-b from-green-50 via-emerald-50 to-white dark:from-slate-900 dark:via-green-950/30 dark:to-slate-900',
  leadCaptureBgClass: 'bg-gradient-to-b from-emerald-50 via-green-50 to-white dark:from-slate-900 dark:via-emerald-950/20 dark:to-slate-900',
  passportBgClass: 'bg-gradient-to-b from-green-900 to-teal-950',
  passportTextClass: 'text-green-300',
  passportSubtextClass: 'text-green-200',
  passportSlotBorder: 'border-green-700/50',
  passportSlotIcon: 'text-green-700/40',
  passLabel: 'STUDENT PASS',
  weatherTemp: '22°',
  weatherIconName: 'BookOpen',
  showWeather: false,
  guideMessageBg: 'bg-green-50 dark:bg-green-900/30',
  guideMessageBorder: 'border-green-100 dark:border-green-800/50',
  guideNameColor: 'text-green-600 dark:text-green-400',
  transportFor: foundationTransport,
  levels: {
    excellent: baseLevel('نجم الفصل! 🌟', '🌟', 'بدايتك قوية جداً — ستنهي التأسيس بسرعة وثقة.', 'green'),
    good: baseLevel('بداية ممتازة', '✨', 'أساسك متين — استمر بالحضور والمراجعة.', 'primary'),
    okay: baseLevel('تحتاج التركيز', '📖', 'راجع الحروف والقواعد الأساسية وستلاحظ الفرق سريعاً.', 'amber'),
    weak: baseLevel('ابدأ من الصفر', '🌱', 'لا تقلق — التأسيس ممكن في أي وقت. كل خطوة تحسبلك.', 'red'),
  },
};

const themeMap: Record<string, AdventureTheme> = {
  'london-72h': londonTheme,
  'nyc-48h': nycTheme,
  'dubai-job-interview': dubaiTheme,
  'ielts-mock-exam': ieltsTheme,
  'us-embassy-visa': embassyTheme,
  'kids-amusement-park': kidsTheme,
  'foundation-first-day': foundationTheme,
};

export function getAdventureTheme(slug: string | undefined | null): AdventureTheme {
  if (!slug) return londonTheme;
  return themeMap[slug] || londonTheme;
}

export function getThemeVariantForIndex(theme: AdventureTheme, idx: number) {
  const variants = [
    { gradient: theme.primaryGradient, stampColor: theme.primaryGradient },
    { gradient: theme.accentGradient, stampColor: theme.accentGradient },
  ];
  return variants[idx % variants.length];
}

export function getSurvivalLevelFor(theme: AdventureTheme, score: number): AdventureLevel {
  if (score >= 85) return theme.levels.excellent;
  if (score >= 70) return theme.levels.good;
  if (score >= 50) return theme.levels.okay;
  return theme.levels.weak;
}
