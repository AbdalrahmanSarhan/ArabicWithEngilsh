import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, jsonb } from "drizzle-orm/pg-core";

export const trainerApplications = pgTable("trainer_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),

  // Owning center (marketplace). null = independent trainer.
  centerId: varchar("center_id"),

  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }).notNull(),
  whatsapp: varchar("whatsapp", { length: 50 }),
  gender: varchar("gender", { length: 20 }),
  country: varchar("country", { length: 100 }).notNull(),
  city: varchar("city", { length: 100 }),
  nationality: varchar("nationality", { length: 100 }),

  yearsExperience: varchar("years_experience", { length: 20 }).notNull(),
  currentJob: varchar("current_job", { length: 255 }),
  teachingMethod: varchar("teaching_method", { length: 20 }).notNull(),
  certifications: jsonb("certifications").$type<string[]>(),
  bio: text("bio"),

  specializations: jsonb("specializations").$type<string[]>().notNull(),
  targetAudience: jsonb("target_audience").$type<string[]>(),
  teachingLevels: jsonb("teaching_levels").$type<string[]>(),

  hasStudents: varchar("has_students", { length: 10 }).notNull(),
  currentStudentsCount: varchar("current_students_count", { length: 20 }),
  canBringStudents: varchar("can_bring_students", { length: 20 }),
  availableHours: varchar("available_hours", { length: 20 }).notNull(),
  preferredSchedule: jsonb("preferred_schedule").$type<string[]>(),
  preferredContact: varchar("preferred_contact", { length: 20 }).notNull(),
  heardAboutUs: varchar("heard_about_us", { length: 50 }),
  linkedIn: varchar("linkedin", { length: 500 }),
  portfolio: varchar("portfolio", { length: 500 }),
  motivation: text("motivation"),

  status: varchar("status", { length: 20 }).default("pending").notNull(),
  adminNotes: text("admin_notes"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type TrainerApplication = typeof trainerApplications.$inferSelect;
export type InsertTrainerApplication = typeof trainerApplications.$inferInsert;
