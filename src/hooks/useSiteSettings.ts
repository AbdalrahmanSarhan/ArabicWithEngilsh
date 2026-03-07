import { useState, useEffect } from 'react';

interface SocialLinks {
  instagram: string;
  facebook: string;
  twitter: string;
  youtube: string;
  tiktok: string;
  linkedin: string;
  telegram: string;
  whatsapp: string;
  whatsappMessage: string;
}

interface ContactInfo {
  phone: string;
  email: string;
  address: string;
}

interface ExternalLinks {
  website: string;
  custom: { label: string; url: string; icon: string }[];
}

export interface RegistrationSettings {
  assessmentFee: number;
  assessmentDuration: number;
  durationDiscounts: { months: number; discount: number }[];
  levels: { id: string; label: string; desc: string; students: string }[];
  dreams: { id: string; label: string; desc: string; stat: string }[];
  studyTimes: { id: string; label: string; timeRange: string; slots: string }[];
  countryCodes: { code: string; country: string; flag: string }[];
}

export interface NotificationSettings {
  whatsappNotificationsEnabled: boolean;
  emailNotificationsEnabled: boolean;
  telegramNotificationsEnabled: boolean;
  adminNotificationEmail: string;
  callmebotApiKey: string;
  whatsappNotificationNumber: string;
  telegramBotToken: string;
  telegramChatId: string;
}

export interface SiteSettingsData {
  showScrollCTA: boolean;
  socialLinks: SocialLinks;
  contactInfo: ContactInfo;
  externalLinks: ExternalLinks;
  registrationSettings: RegistrationSettings;
  notificationSettings: NotificationSettings;
}

const defaultSettings: SiteSettingsData = {
  showScrollCTA: true,
  socialLinks: {
    instagram: '',
    facebook: '',
    twitter: '',
    youtube: '',
    tiktok: '',
    linkedin: '',
    telegram: '',
    whatsapp: '962776812429',
    whatsappMessage: 'مرحباً، عندي استفسار عن دورات تعلم الإنجليزية',
  },
  contactInfo: {
    phone: '+962 77 681 2429',
    email: 'support@arabicwithenglish.com',
    address: 'عمان، الأردن',
  },
  externalLinks: {
    website: '',
    custom: [],
  },
  notificationSettings: {
    whatsappNotificationsEnabled: false,
    emailNotificationsEnabled: false,
    telegramNotificationsEnabled: false,
    adminNotificationEmail: '',
    callmebotApiKey: '',
    whatsappNotificationNumber: '',
    telegramBotToken: '',
    telegramChatId: '',
  },
  registrationSettings: {
    assessmentFee: 25,
    assessmentDuration: 45,
    durationDiscounts: [
      { months: 1, discount: 0 },
      { months: 2, discount: 5 },
      { months: 3, discount: 10 },
      { months: 12, discount: 25 },
    ],
    levels: [
      { id: 'beginner', label: 'مبتدئ', desc: 'لا مشكلة! سنبدأ معك من الصفر', students: '+2,500 طالب' },
      { id: 'elementary', label: 'أساسي', desc: 'رائع! لديك أساس نبني عليه', students: '+1,800 طالب' },
      { id: 'intermediate', label: 'متوسط', desc: 'ممتاز! سنطلق إمكانياتك', students: '+1,200 طالب' },
      { id: 'advanced', label: 'متقدم', desc: 'مذهل! سنصل للاحترافية', students: '+600 طالب' },
    ],
    dreams: [
      { id: 'career', label: 'التطور الوظيفي', desc: 'راتب أعلى + ترقية', stat: '73% حصلوا على ترقية' },
      { id: 'study_abroad', label: 'الدراسة بالخارج', desc: 'منح + قبول جامعي', stat: '156 قبول جامعي' },
      { id: 'personal', label: 'التطوير الشخصي', desc: 'ثقة + مهارات جديدة', stat: '94% راضون تماماً' },
      { id: 'travel', label: 'السفر والهجرة', desc: 'تأشيرات + فرص عمل', stat: '89 تأشيرة ناجحة' },
    ],
    studyTimes: [
      { id: 'morning', label: 'صباحاً', timeRange: '8-12', slots: '12 موعد متاح' },
      { id: 'afternoon', label: 'ظهراً', timeRange: '12-4', slots: '8 مواعيد متاحة' },
      { id: 'evening', label: 'مساءً', timeRange: '4-8', slots: '5 مواعيد فقط!' },
      { id: 'night', label: 'ليلاً', timeRange: '8-12', slots: '3 مواعيد فقط!' },
    ],
    countryCodes: [
      { code: '+962', country: 'الأردن', flag: '🇯🇴' },
      { code: '+966', country: 'السعودية', flag: '🇸🇦' },
      { code: '+971', country: 'الإمارات', flag: '🇦🇪' },
      { code: '+965', country: 'الكويت', flag: '🇰🇼' },
      { code: '+973', country: 'البحرين', flag: '🇧🇭' },
      { code: '+974', country: 'قطر', flag: '🇶🇦' },
      { code: '+968', country: 'عمان', flag: '🇴🇲' },
      { code: '+20', country: 'مصر', flag: '🇪🇬' },
      { code: '+970', country: 'فلسطين', flag: '🇵🇸' },
      { code: '+961', country: 'لبنان', flag: '🇱🇧' },
      { code: '+963', country: 'سوريا', flag: '🇸🇾' },
      { code: '+964', country: 'العراق', flag: '🇮🇶' },
      { code: '+967', country: 'اليمن', flag: '🇾🇪' },
      { code: '+249', country: 'السودان', flag: '🇸🇩' },
      { code: '+212', country: 'المغرب', flag: '🇲🇦' },
      { code: '+213', country: 'الجزائر', flag: '🇩🇿' },
      { code: '+216', country: 'تونس', flag: '🇹🇳' },
      { code: '+218', country: 'ليبيا', flag: '🇱🇾' },
      { code: '+1', country: 'أمريكا/كندا', flag: '🇺🇸' },
      { code: '+44', country: 'بريطانيا', flag: '🇬🇧' },
      { code: '+49', country: 'ألمانيا', flag: '🇩🇪' },
      { code: '+33', country: 'فرنسا', flag: '🇫🇷' },
      { code: '+90', country: 'تركيا', flag: '🇹🇷' },
    ],
  },
};

let cachedSettings: SiteSettingsData | null = null;
let fetchPromise: Promise<SiteSettingsData> | null = null;

function fetchSettings(): Promise<SiteSettingsData> {
  if (cachedSettings) return Promise.resolve(cachedSettings);
  if (fetchPromise) return fetchPromise;

  fetchPromise = fetch('/api/site-settings')
    .then(res => res.json())
    .then(data => {
      const merged: SiteSettingsData = {
        ...defaultSettings,
        ...data,
        socialLinks: { ...defaultSettings.socialLinks, ...(data.socialLinks || {}) },
        contactInfo: { ...defaultSettings.contactInfo, ...(data.contactInfo || {}) },
        externalLinks: { ...defaultSettings.externalLinks, ...(data.externalLinks || {}) },
        registrationSettings: { ...defaultSettings.registrationSettings, ...(data.registrationSettings || {}) },
        notificationSettings: { ...defaultSettings.notificationSettings, ...(data.notificationSettings || {}) },
      };
      cachedSettings = merged;
      return merged;
    })
    .catch(() => {
      return defaultSettings;
    })
    .finally(() => {
      fetchPromise = null;
    });

  return fetchPromise;
}

export function invalidateSiteSettingsCache() {
  cachedSettings = null;
  fetchPromise = null;
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettingsData>(cachedSettings || defaultSettings);
  const [loading, setLoading] = useState(!cachedSettings);

  useEffect(() => {
    fetchSettings().then(data => {
      setSettings(data);
      setLoading(false);
    });
  }, []);

  return { settings, loading };
}
