import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, boolean, jsonb, integer } from "drizzle-orm/pg-core";

export type SkillCategory = "grammar" | "vocabulary" | "conversation" | "politeness" | "negotiation" | "emergency";

export const adventureScenarios = pgTable("adventure_scenarios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }).notNull(),
  descriptionAr: text("description_ar").notNull(),
  descriptionEn: text("description_en").notNull(),
  icon: varchar("icon", { length: 50 }).notNull().default("MapPin"),
  skillCategories: jsonb("skill_categories").$type<SkillCategory[]>().default(["grammar"]),
  options: jsonb("options").$type<AdventureOption[]>().notNull(),
  learnedPhrases: jsonb("learned_phrases").$type<LearnedPhrase[]>().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const adventureStarts = pgTable("adventure_starts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adventureResults = pgTable("adventure_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  answers: jsonb("answers").$type<AdventureAnswer[]>().notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  strengths: jsonb("strengths").$type<string[]>().default([]),
  weaknesses: jsonb("weaknesses").$type<string[]>().default([]),
  recommendedCourse: varchar("recommended_course", { length: 255 }),
  completedAt: timestamp("completed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export interface AdventureOption {
  textEn: string;
  textAr: string;
  isCorrect: boolean;
  feedbackEn: string;
  feedbackAr: string;
}

export interface LearnedPhrase {
  phraseEn: string;
  meaningAr: string;
  example?: string;
}

export interface AdventureAnswer {
  scenarioId: string;
  selectedOption: number;
  isCorrect: boolean;
  category: string;
}

export type AdventureScenario = typeof adventureScenarios.$inferSelect;
export type InsertAdventureScenario = typeof adventureScenarios.$inferInsert;
export type AdventureResult = typeof adventureResults.$inferSelect;
export type InsertAdventureResult = typeof adventureResults.$inferInsert;
