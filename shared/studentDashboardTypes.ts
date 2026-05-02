export interface StudentSkill {
  key: string;
  label: string;
  value: number;
}

export interface StudentBadge {
  id: string;
  title: string;
  desc: string;
  unlocked: boolean;
  icon: string;
}

export interface StudentQuest {
  id: string;
  title: string;
  desc: string;
  xp: number;
  done: boolean;
  href?: string;
  action?: string;
  type?: string;
}

export interface StudentSavedWord {
  en: string;
  ar: string;
  example?: string;
  at?: string;
}

export interface StudentRecCourse {
  id: string;
  slug: string | null;
  nameAr: string;
  nameEn?: string;
  descriptionAr?: string | null;
  level?: string;
  courseType?: string;
  icon?: string;
  iconColor?: string;
}

export interface StudentRecEbook {
  id: string;
  slug: string;
  titleAr: string;
  shortDescriptionAr?: string | null;
  icon?: string;
  iconColor?: string;
}

export interface StudentRecArticle {
  id: string;
  slug: string;
  titleAr: string;
  excerptAr?: string | null;
  coverImage?: string | null;
  level?: string;
  readingTimeMinutes?: number;
}

export interface StudentDashboardPayload {
  profile: {
    email: string;
    displayName: string;
    xp: number;
    streakDays: number;
    level: { level: number; xpToNext: number; progressPct: number; nextThr: number };
    isOnboarded: boolean;
    hasDiscovery: boolean;
    hasAdventure: boolean;
    hasRegistration: boolean;
  };
  skills: StudentSkill[];
  weakestSkill: { key: string; label: string };
  journey: {
    current: string;
    next: string;
    progressPct: number;
    stations: Array<{ id: string; label: string; href: string; status: 'done' | 'current' | 'next' | 'future' }>;
  };
  badges: StudentBadge[];
  quests: StudentQuest[];
  wordOfDay: { en: string; ar: string; example: string };
  savedWords: StudentSavedWord[];
  continueItem: {
    type: string;
    id?: string;
    slug?: string;
    title?: string;
    subtitle?: string;
    at?: string;
  } | null;
  adventureProgress: {
    count: number;
    latest: { id: string; score: number | null; totalQuestions: number | null } | null;
  } | null;
  recommendations: {
    courses: StudentRecCourse[];
    ebooks: StudentRecEbook[];
    articles: StudentRecArticle[];
  };
  passport: StudentPassportPayload;
  meta?: { fetchedAt: string };
  skillLabels?: Record<string, string>;
}

export interface StudentPassportStamp {
  id: string;
  adventureId: string | null;
  slug: string | null;
  title: string;
  cityName: string;
  location: string;
  score: number;
  total: number;
  date: string | null;
  heroImage?: string | null;
}

export interface StudentLockedAdventure {
  id: string;
  slug: string;
  title: string;
  cityName: string;
  location: string;
  heroImage?: string | null;
}

export interface StudentPassportPayload {
  name: string;
  stamps: StudentPassportStamp[];
  lockedAdventures: StudentLockedAdventure[];
}
