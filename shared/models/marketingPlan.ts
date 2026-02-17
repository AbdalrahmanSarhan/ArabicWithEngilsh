import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb } from "drizzle-orm/pg-core";

// Marketing Campaigns - monthly calendar
export const marketingCampaigns = pgTable("marketing_campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  month: varchar("month", { length: 50 }).notNull(), // يناير, فبراير, etc.
  monthOrder: integer("month_order").notNull(), // 1-12 for sorting
  event: text("event").notNull(), // المناسبة
  campaign: text("campaign").notNull(), // الحملة التسويقية
  discount: varchar("discount", { length: 20 }).notNull(), // 30%, 40%, etc.
  coupon: varchar("coupon", { length: 50 }).notNull(), // RAMADAN30, etc.
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Marketing Platforms - social media strategy
export const marketingPlatforms = pgTable("marketing_platforms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  platform: varchar("platform", { length: 100 }).notNull(), // يوتيوب, إنستغرام, etc.
  icon: varchar("icon", { length: 50 }).notNull(), // lucide icon name
  color: varchar("color", { length: 50 }).notNull(), // red, pink, gray, blue, green, sky
  frequency: varchar("frequency", { length: 200 }).notNull(), // posting frequency
  content: jsonb("content").$type<string[]>().notNull(), // array of content ideas
  bestTime: varchar("best_time", { length: 200 }).notNull(),
  goal: varchar("goal", { length: 200 }).notNull(), // follower goal
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Marketing Islamic Events - detailed campaigns
export const marketingIslamicEvents = pgTable("marketing_islamic_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  event: varchar("event", { length: 255 }).notNull(), // 🌙 رمضان المبارك
  date: varchar("date", { length: 200 }).notNull(), // 18 فبراير - 19 مارس 2026
  color: varchar("color", { length: 50 }).notNull(), // purple, green, teal, emerald
  ideas: jsonb("ideas").$type<string[]>().notNull(), // content ideas array
  offer: text("offer").notNull(), // special offer text
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Marketing Viral Ideas
export const marketingViralIdeas = pgTable("marketing_viral_ideas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  icon: varchar("icon", { length: 50 }).notNull(), // lucide icon name
  engagement: varchar("engagement", { length: 100 }).notNull(), // engagement level
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Marketing Budget
export const marketingBudgets = pgTable("marketing_budgets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  channel: varchar("channel", { length: 200 }).notNull(),
  budget: varchar("budget", { length: 100 }).notNull(), // $150-300
  percent: varchar("percent", { length: 20 }).notNull(), // 40%
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Marketing KPIs
export const marketingKpis = pgTable("marketing_kpis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  metric: varchar("metric", { length: 255 }).notNull(),
  target: varchar("target", { length: 100 }).notNull(), // 50,000+
  current: varchar("current", { length: 100 }).notNull().default("-"),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Marketing Tips
export const marketingTips = pgTable("marketing_tips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tip: varchar("tip", { length: 255 }).notNull(),
  detail: text("detail").notNull(),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type MarketingCampaign = typeof marketingCampaigns.$inferSelect;
export type InsertMarketingCampaign = typeof marketingCampaigns.$inferInsert;
export type MarketingPlatform = typeof marketingPlatforms.$inferSelect;
export type InsertMarketingPlatform = typeof marketingPlatforms.$inferInsert;
export type MarketingIslamicEvent = typeof marketingIslamicEvents.$inferSelect;
export type InsertMarketingIslamicEvent = typeof marketingIslamicEvents.$inferInsert;
export type MarketingViralIdea = typeof marketingViralIdeas.$inferSelect;
export type InsertMarketingViralIdea = typeof marketingViralIdeas.$inferInsert;
export type MarketingBudget = typeof marketingBudgets.$inferSelect;
export type InsertMarketingBudget = typeof marketingBudgets.$inferInsert;
export type MarketingKpi = typeof marketingKpis.$inferSelect;
export type InsertMarketingKpi = typeof marketingKpis.$inferInsert;
export type MarketingTip = typeof marketingTips.$inferSelect;
export type InsertMarketingTip = typeof marketingTips.$inferInsert;
