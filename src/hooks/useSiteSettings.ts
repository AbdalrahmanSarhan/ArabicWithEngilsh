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
}

export interface SiteSettingsData {
  showScrollCTA: boolean;
  socialLinks: SocialLinks;
  contactInfo: ContactInfo;
  externalLinks: ExternalLinks;
  registrationSettings: RegistrationSettings;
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
  registrationSettings: {
    assessmentFee: 25,
    assessmentDuration: 45,
    durationDiscounts: [
      { months: 1, discount: 0 },
      { months: 2, discount: 5 },
      { months: 3, discount: 10 },
      { months: 12, discount: 25 },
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
