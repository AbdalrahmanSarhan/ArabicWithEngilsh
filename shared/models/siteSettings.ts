import { pgTable, uuid, jsonb, timestamp } from "drizzle-orm/pg-core";

export interface SocialLinks {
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

export interface ContactInfo {
  phone: string;
  email: string;
  address: string;
}

export interface ExternalLinks {
  website: string;
  custom: { label: string; url: string; icon: string }[];
}

export interface SiteSettingsData {
  showScrollCTA: boolean;
  socialLinks: SocialLinks;
  contactInfo: ContactInfo;
  externalLinks: ExternalLinks;
}

export const defaultSocialLinks: SocialLinks = {
  instagram: '',
  facebook: '',
  twitter: '',
  youtube: '',
  tiktok: '',
  linkedin: '',
  telegram: '',
  whatsapp: '962776812429',
  whatsappMessage: 'مرحباً، عندي استفسار عن دورات تعلم الإنجليزية',
};

export const defaultContactInfo: ContactInfo = {
  phone: '+962 77 681 2429',
  email: 'support@arabicwithenglish.com',
  address: 'عمان، الأردن',
};

export const defaultExternalLinks: ExternalLinks = {
  website: '',
  custom: [],
};

export const defaultSiteSettings: SiteSettingsData = {
  showScrollCTA: true,
  socialLinks: defaultSocialLinks,
  contactInfo: defaultContactInfo,
  externalLinks: defaultExternalLinks,
};

export const siteSettings = pgTable("site_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  settings: jsonb("settings").$type<SiteSettingsData>().notNull().default(defaultSiteSettings),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
