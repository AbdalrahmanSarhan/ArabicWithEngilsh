import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, jsonb, integer, boolean, text } from "drizzle-orm/pg-core";

export const discoverySubmissions = pgTable("discovery_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  userType: varchar("user_type", { length: 50 }).notNull(),
  goal: varchar("goal", { length: 50 }).notNull(),
  level: varchar("level", { length: 50 }).notNull(),
  learningStyle: varchar("learning_style", { length: 50 }).notNull(),
  studyTime: varchar("study_time", { length: 50 }).notNull(),
  recommendedCourse: varchar("recommended_course", { length: 255 }),
  recommendedArticles: jsonb("recommended_articles").$type<any[]>(),
  recommendedEbooks: jsonb("recommended_ebooks").$type<any[]>(),
  metadata: jsonb("metadata"),
  adminNotes: text("admin_notes"),
  followUpStatus: varchar("follow_up_status", { length: 50 }).default("new"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const quizQuestions = pgTable("quiz_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  question: text("question").notNull(),
  options: jsonb("options").$type<string[]>().notNull(),
  correct: integer("correct").notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  difficulty: varchar("difficulty", { length: 50 }).notNull(),
  hint: text("hint").notNull(),
  explanation: text("explanation").notNull(),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const discoverySettings = pgTable("discovery_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  settingKey: varchar("setting_key", { length: 100 }).notNull().unique(),
  settingValue: jsonb("setting_value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type DiscoverySubmission = typeof discoverySubmissions.$inferSelect;
export type InsertDiscoverySubmission = typeof discoverySubmissions.$inferInsert;
export type QuizQuestion = typeof quizQuestions.$inferSelect;
export type InsertQuizQuestion = typeof quizQuestions.$inferInsert;
export type DiscoverySetting = typeof discoverySettings.$inferSelect;
export type InsertDiscoverySetting = typeof discoverySettings.$inferInsert;
