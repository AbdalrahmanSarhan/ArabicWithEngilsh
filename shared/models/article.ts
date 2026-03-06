import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb, index } from "drizzle-orm/pg-core";

export const articleCategories = pgTable("article_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  icon: varchar("icon", { length: 50 }),
  color: varchar("color", { length: 20 }).default("#3498db"),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const articles = pgTable("articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  titleAr: varchar("title_ar", { length: 500 }).notNull(),
  titleEn: varchar("title_en", { length: 500 }),
  slug: varchar("slug", { length: 500 }).notNull().unique(),
  excerptAr: text("excerpt_ar"),
  excerptEn: text("excerpt_en"),
  contentAr: text("content_ar"),
  contentEn: text("content_en"),
  coverImage: varchar("cover_image", { length: 1000 }),
  categoryId: varchar("category_id", { length: 255 }),
  views: integer("views").default(0),
  readingTimeMinutes: integer("reading_time_minutes").default(5),
  level: varchar("level", { length: 20 }).default("all"),
  isFeatured: boolean("is_featured").default(false),
  status: varchar("status", { length: 20 }).notNull().default("draft"),
  seoTitle: varchar("seo_title", { length: 255 }),
  seoDescription: text("seo_description"),
  seoKeywords: jsonb("seo_keywords").$type<string[]>(),
  ogImage: varchar("og_image", { length: 1000 }),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_articles_category_id").on(table.categoryId),
]);

export const articleTags = pgTable("article_tags", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nameAr: varchar("name_ar", { length: 100 }).notNull(),
  nameEn: varchar("name_en", { length: 100 }),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const articleTagLinks = pgTable("article_tag_links", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  articleId: varchar("article_id", { length: 255 }).notNull(),
  tagId: varchar("tag_id", { length: 255 }).notNull(),
});

export type ArticleCategory = typeof articleCategories.$inferSelect;
export type InsertArticleCategory = typeof articleCategories.$inferInsert;
export type Article = typeof articles.$inferSelect;
export type InsertArticle = typeof articles.$inferInsert;
export type ArticleTag = typeof articleTags.$inferSelect;
export type InsertArticleTag = typeof articleTags.$inferInsert;
