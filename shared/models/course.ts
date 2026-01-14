import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb } from "drizzle-orm/pg-core";

// Course table
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Basic info
  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  
  // Type & level
  courseType: varchar("course_type", { length: 50 }).notNull(), // conversation, ielts, toefl, business, general
  level: varchar("level", { length: 50 }).notNull(), // beginner, elementary, intermediate, advanced
  
  // Pricing (per 12 sessions)
  individualPrice: integer("individual_price").default(150),
  duoPrice: integer("duo_price").default(125),
  groupPrice: integer("group_price").default(100),
  
  // Session info
  sessionsPerPackage: integer("sessions_per_package").default(12),
  sessionDurationMinutes: integer("session_duration_minutes").default(60),
  
  // Status
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),
  
  // Media
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  
  // Metadata
  tags: jsonb("tags").$type<string[]>(),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Course = typeof courses.$inferSelect;
export type InsertCourse = typeof courses.$inferInsert;
