import { pgTable, varchar, boolean, timestamp, jsonb, integer, text } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export interface ComparisonItemData {
  ours: string;
  theirs: string;
}

export interface SituationCardData {
  emoji: string;
  icon: string;
  title: string;
  phrase: string;
  desc: string;
  link: string;
  color: string;
}

export const welcomeComparisons = pgTable("welcome_comparisons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ours: text("ours").notNull(),
  theirs: text("theirs").notNull(),
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const welcomeSituations = pgTable("welcome_situations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  emoji: varchar("emoji", { length: 10 }).notNull(),
  icon: varchar("icon", { length: 50 }).notNull().default("Plane"),
  title: varchar("title", { length: 255 }).notNull(),
  phrase: text("phrase").notNull(),
  desc: text("desc").notNull(),
  link: varchar("link", { length: 500 }).notNull(),
  color: varchar("color", { length: 100 }).notNull().default("from-sky-400 to-sky-600"),
  sortOrder: integer("sort_order").default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type WelcomeComparison = typeof welcomeComparisons.$inferSelect;
export type InsertWelcomeComparison = typeof welcomeComparisons.$inferInsert;
export type WelcomeSituation = typeof welcomeSituations.$inferSelect;
export type InsertWelcomeSituation = typeof welcomeSituations.$inferInsert;
