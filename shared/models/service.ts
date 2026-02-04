import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb } from "drizzle-orm/pg-core";

// Services table - for dynamic service pages
export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // URL slug (unique, used for routing)
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  
  // Basic info - Arabic (primary)
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  descriptionAr: text("description_ar"),
  shortDescriptionAr: text("short_description_ar"), // For cards/previews
  
  // Basic info - English
  nameEn: varchar("name_en", { length: 255 }),
  descriptionEn: text("description_en"),
  shortDescriptionEn: text("short_description_en"),
  
  // SEO fields
  seoTitleAr: varchar("seo_title_ar", { length: 255 }),
  seoTitleEn: varchar("seo_title_en", { length: 255 }),
  seoDescriptionAr: text("seo_description_ar"),
  seoDescriptionEn: text("seo_description_en"),
  seoKeywords: jsonb("seo_keywords").$type<string[]>(),
  canonicalUrl: varchar("canonical_url", { length: 500 }),
  
  // Service category/type
  serviceType: varchar("service_type", { length: 100 }), // conversation, ielts, business, kids, etc.
  category: varchar("category", { length: 100 }),
  
  // Icon/Visual
  icon: varchar("icon", { length: 50 }), // Lucide icon name
  iconColor: varchar("icon_color", { length: 50 }), // Color class
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  bannerUrl: varchar("banner_url", { length: 500 }),
  
  // Features list
  features: jsonb("features").$type<string[]>(),
  
  // Pricing (optional - for display only)
  showPricing: boolean("show_pricing").default(false),
  priceFrom: integer("price_from"),
  priceTo: integer("price_to"),
  currency: varchar("currency", { length: 10 }).default("USD"),
  
  // Related content
  relatedCourseIds: jsonb("related_course_ids").$type<string[]>(),
  
  // Learning goal link (career, study_abroad, personal, travel)
  learningGoal: varchar("learning_goal", { length: 50 }),
  
  // Call to action
  ctaText: varchar("cta_text", { length: 100 }),
  ctaLink: varchar("cta_link", { length: 255 }),
  
  // Status
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),
  
  // Display order
  sortOrder: integer("sort_order").default(0),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Service = typeof services.$inferSelect;
export type InsertService = typeof services.$inferInsert;
