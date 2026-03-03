import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  dir: 'rtl' | 'ltr';
}

const translations = {
  ar: {
    dashboard: 'لوحة التحكم',
    courses: 'الكورسات',
    lessons: 'الدروس',
    exercises: 'التمارين',
    payments: 'المدفوعات',
    points: 'النقاط',
    profile: 'الملف الشخصي',
    settings: 'الإعدادات',
    logout: 'تسجيل الخروج',
    welcome: 'مرحباً بك',
    totalCourses: 'إجمالي الكورسات',
    completedLessons: 'الدروس المكتملة',
    earnedPoints: 'النقاط المكتسبة',
    coursesProgress: 'تقدم الكورسات',
    recentActivity: 'النشاط الأخير',
    viewAll: 'عرض الكل',
    startLearning: 'ابدأ التعلم',
    continue: 'متابعة',
    level: 'المستوى',
    beginner: 'مبتدئ',
    intermediate: 'متوسط',
    advanced: 'متقدم',
    duration: 'المدة',
    lessonsCount: 'درس',
    price: 'السعر',
    free: 'مجاني',
    enroll: 'التسجيل',
    search: 'البحث',
    filter: 'تصفية',
    all: 'الكل',
    new: 'جديد',
    popular: 'شائع',
    recommended: 'موصى به',
    notifications: 'الإشعارات',
    noNotifications: 'لا توجد إشعارات',
    totalPoints: 'إجمالي النقاط',
    earned: 'مكتسبة',
    bonus: 'مكافآت',
    dayStreak: 'أيام متتالية',
    viewAllPoints: 'عرض جميع النقاط',
    certificates: 'الشهادات',
    account: 'الحساب',
    edit: 'تعديل',
    save: 'حفظ',
    personalInfo: 'المعلومات الشخصية',
    achievements: 'الإنجازات',
    completedCourses: 'الكورسات المكتملة',
    totalEarnedPoints: 'النقاط المكتسبة',
    learningHours: 'ساعات التعلم',
    appearanceLanguage: 'المظهر واللغة',
    notificationSettings: 'إعدادات الإشعارات',
    learningPreferences: 'تفضيلات التعلم',
    privacy: 'الخصوصية',
    accountActions: 'إجراءات الحساب',
    deleteAccount: 'حذف الحساب',
    exportData: 'تصدير البيانات',
    changePassword: 'تغيير كلمة المرور',
    tests: 'الاختبارات',
    conversation: 'المحادثة',
    dictionary: 'القاموس',
    availableTests: 'الاختبارات المتاحة',
    completedTests: 'الاختبارات المكتملة',
    scenarios: 'السيناريوهات',
    practiceHistory: 'سجل التدريب',
    tips: 'نصائح',
    progress: 'التقدم',
    community: 'المجتمع',
    leaderboard: 'لوحة المتصدرين',
    challenges: 'التحديات',
    analytics: 'التحليلات',
    admin: 'الإدارة',
    management: 'الإدارة',
    users: 'المستخدمين',
    content: 'المحتوى',
    overview: 'نظرة عامة'
  },
  en: {
    dashboard: 'Dashboard',
    courses: 'Courses',
    lessons: 'Lessons',
    exercises: 'Exercises',
    payments: 'Payments',
    points: 'Points',
    profile: 'Profile',
    settings: 'Settings',
    logout: 'Logout',
    welcome: 'Welcome',
    totalCourses: 'Total Courses',
    completedLessons: 'Completed Lessons',
    earnedPoints: 'Earned Points',
    coursesProgress: 'Courses Progress',
    recentActivity: 'Recent Activity',
    viewAll: 'View All',
    startLearning: 'Start Learning',
    continue: 'Continue',
    level: 'Level',
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
    duration: 'Duration',
    lessonsCount: 'Lessons',
    price: 'Price',
    free: 'Free',
    enroll: 'Enroll',
    search: 'Search',
    filter: 'Filter',
    all: 'All',
    new: 'New',
    popular: 'Popular',
    recommended: 'Recommended',
    notifications: 'Notifications',
    noNotifications: 'No notifications',
    totalPoints: 'Total Points',
    earned: 'Earned',
    bonus: 'Bonus',
    dayStreak: 'Day Streak',
    viewAllPoints: 'View All Points',
    certificates: 'Certificates',
    account: 'Account',
    edit: 'Edit',
    save: 'Save',
    personalInfo: 'Personal Information',
    achievements: 'Achievements',
    completedCourses: 'Completed Courses',
    totalEarnedPoints: 'Earned Points',
    learningHours: 'Learning Hours',
    appearanceLanguage: 'Appearance & Language',
    notificationSettings: 'Notification Settings',
    learningPreferences: 'Learning Preferences',
    privacy: 'Privacy',
    accountActions: 'Account Actions',
    deleteAccount: 'Delete Account',
    exportData: 'Export Data',
    changePassword: 'Change Password',
    tests: 'Tests',
    conversation: 'Conversation',
    dictionary: 'Dictionary',
    availableTests: 'Available Tests',
    completedTests: 'Completed Tests',
    scenarios: 'Scenarios',
    practiceHistory: 'Practice History',
    tips: 'Tips',
    progress: 'Progress',
    community: 'Community',
    leaderboard: 'Leaderboard',
    challenges: 'Challenges',
    analytics: 'Analytics',
    admin: 'Admin',
    management: 'Management',
    users: 'Users',
    content: 'Content',
    overview: 'Overview'
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('ar');

  const t = useCallback((key: string): string => {
    return translations[language][key as keyof typeof translations.ar] || key;
  }, [language]);

  const dir = language === 'ar' ? 'rtl' : 'ltr';

  const value = useMemo(() => ({ language, setLanguage, t, dir }), [language, t, dir]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};