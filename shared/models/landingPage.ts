import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, boolean, jsonb, integer } from "drizzle-orm/pg-core";

export const landingPages = pgTable("landing_pages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  titleAr: varchar("title_ar").notNull(),
  titleEn: varchar("title_en"),
  slug: varchar("slug").unique().notNull(),
  description: text("description"),
  
  heroTitle: varchar("hero_title").notNull(),
  heroSubtitle: text("hero_subtitle"),
  heroCtaText: varchar("hero_cta_text"),
  heroCtaLink: varchar("hero_cta_link"),
  heroImage: varchar("hero_image"),
  heroBgColor: varchar("hero_bg_color"),
  
  sections: jsonb("sections").default(sql`'[]'::jsonb`),
  
  ctaTitle: varchar("cta_title"),
  ctaSubtitle: text("cta_subtitle"),
  ctaButtonText: varchar("cta_button_text"),
  ctaButtonLink: varchar("cta_button_link"),
  ctaWhatsappNumber: varchar("cta_whatsapp_number"),
  
  showCountdown: boolean("show_countdown").default(false),
  countdownEndDate: varchar("countdown_end_date"),
  countdownTitle: varchar("countdown_title"),
  
  couponCode: varchar("coupon_code", { length: 50 }),
  
  utmSource: varchar("utm_source"),
  utmMedium: varchar("utm_medium"),
  utmCampaign: varchar("utm_campaign"),
  
  seoTitle: varchar("seo_title"),
  seoDescription: text("seo_description"),
  seoKeywords: jsonb("seo_keywords").default(sql`'[]'::jsonb`),
  ogImage: varchar("og_image"),
  
  views: integer("views").default(0),
  conversions: integer("conversions").default(0),
  isActive: boolean("is_active").default(true),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
