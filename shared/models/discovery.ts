import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";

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
  createdAt: timestamp("created_at").defaultNow(),
});

export type DiscoverySubmission = typeof discoverySubmissions.$inferSelect;
export type InsertDiscoverySubmission = typeof discoverySubmissions.$inferInsert;
