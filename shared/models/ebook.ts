import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb } from "drizzle-orm/pg-core";

export interface EbookPreviewPhrase {
  en: string;
  ar: string;
  tip?: string;
}

export const ebooks = pgTable("ebooks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  
  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  shortDescriptionAr: text("short_description_ar"),
  
  seoTitleAr: varchar("seo_title_ar", { length: 255 }),
  seoTitleEn: varchar("seo_title_en", { length: 255 }),
  seoDescriptionAr: text("seo_description_ar"),
  seoDescriptionEn: text("seo_description_en"),
  seoKeywords: jsonb("seo_keywords").$type<string[]>(),
  canonicalUrl: varchar("canonical_url", { length: 500 }),
  
  icon: varchar("icon", { length: 50 }).default("BookOpen"),
  iconColor: varchar("icon_color", { length: 50 }),
  bgGradient: varchar("bg_gradient", { length: 100 }).default("from-blue-500 to-indigo-600"),
  accentColor: varchar("accent_color", { length: 50 }).default("blue"),
  
  pdfPath: varchar("pdf_path", { length: 500 }),
  pageCount: varchar("page_count", { length: 50 }),
  
  isFree: boolean("is_free").default(true),
  price: varchar("price", { length: 50 }),
  currency: varchar("currency", { length: 20 }).default("USD"),
  
  previewContent: jsonb("preview_content").$type<EbookPreviewPhrase[]>(),
  
  features: jsonb("features").$type<string[]>(),
  
  ctaText: varchar("cta_text", { length: 100 }),
  ctaLink: varchar("cta_link", { length: 255 }),
  
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),
  
  sortOrder: integer("sort_order").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Ebook = typeof ebooks.$inferSelect;
export type InsertEbook = typeof ebooks.$inferInsert;
