import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb, real } from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Trainer marketplace profile
// A published, public-facing trainer. Distinct from `trainer_applications`
// (the raw intake form). One trainer profile may originate from an approved
// application (applicationId) and may belong to a center (centerId) or be
// independent (centerId = null). Mirrors the `centers` marketplace patterns.
// ---------------------------------------------------------------------------
// Editorial landing-page content (admin-managed), so each trainer can have a
// rich, Rama-style public profile page (achievements, testimonials, FAQ, contact).
export interface TrainerAchievement {
  value: string;
  labelAr: string;
}
export interface TrainerTestimonial {
  nameAr: string;
  text: string;
  rating?: number;
  role?: string;
}
export interface TrainerFaq {
  q: string;
  a: string;
}
export interface TrainerContactLinks {
  whatsapp?: string;
  email?: string;
  phone?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
  tiktok?: string;
  telegram?: string;
  website?: string;
}

export const trainers = pgTable("trainers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),

  slug: varchar("slug", { length: 255 }).unique(),

  // Origin / ownership links
  applicationId: varchar("application_id"),
  centerId: varchar("center_id"),

  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  headline: varchar("headline", { length: 300 }),
  bio: text("bio"),

  avatarUrl: varchar("avatar_url", { length: 500 }),
  coverUrl: varchar("cover_url", { length: 500 }),
  brandColor: varchar("brand_color", { length: 20 }),

  specializations: jsonb("specializations").$type<string[]>(),
  languages: jsonb("languages").$type<string[]>(),
  teachingLevels: jsonb("teaching_levels").$type<string[]>(),
  certifications: jsonb("certifications").$type<string[]>(),

  // Rama-style editorial landing-page content (admin-managed)
  achievements: jsonb("achievements").$type<TrainerAchievement[]>(),
  testimonials: jsonb("testimonials").$type<TrainerTestimonial[]>(),
  faqs: jsonb("faqs").$type<TrainerFaq[]>(),
  contactLinks: jsonb("contact_links").$type<TrainerContactLinks>(),

  // online | offline | both
  teachingMethod: varchar("teaching_method", { length: 20 }).default("online"),
  yearsExperience: varchar("years_experience", { length: 20 }),

  country: varchar("country", { length: 100 }),
  city: varchar("city", { length: 100 }),

  // Editorial rating shown on the marketplace (0.0 - 5.0)
  rating: real("rating").default(0),
  ratingCount: integer("rating_count").default(0),

  // Platform commission taken on each booking (percent)
  commissionPercent: integer("commission_percent").default(0),

  // Per-trainer self-service login (separate from platform admin/center accounts).
  // Set by a platform admin; null = this trainer has no login yet.
  loginEmail: varchar("login_email", { length: 255 }).unique(),
  passwordHash: text("password_hash"),
  lastLoginAt: timestamp("last_login_at"),

  // Lifecycle flags
  isActive: boolean("is_active").default(true),
  isPublished: boolean("is_published").default(false),
  isFeatured: boolean("is_featured").default(false),
  isVerified: boolean("is_verified").default(false),
  sortOrder: integer("sort_order").default(0),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Trainer = typeof trainers.$inferSelect;
export type InsertTrainer = typeof trainers.$inferInsert;

// ---------------------------------------------------------------------------
// Trainer offering
// What a trainer teaches and at what price. A trainer has one or more
// offerings; each names a category, a format/delivery, a session length and a
// base USD price.
// ---------------------------------------------------------------------------
export const trainerOfferings = pgTable("trainer_offerings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  trainerId: varchar("trainer_id").notNull(),

  // e.g. conversation, foundation, ielts, toefl, exam, business, kids, embassy, general
  category: varchar("category", { length: 50 }).notNull(),
  titleAr: varchar("title_ar", { length: 255 }),
  titleEn: varchar("title_en", { length: 255 }),
  description: text("description"),

  // individual | duo | group
  format: varchar("format", { length: 20 }).default("individual").notNull(),
  // online | offline
  deliveryMode: varchar("delivery_mode", { length: 20 }).default("online").notNull(),

  sessionDurationMinutes: integer("session_duration_minutes").default(60),
  // Base price per session in USD
  price: integer("price").notNull(),

  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type TrainerOffering = typeof trainerOfferings.$inferSelect;
export type InsertTrainerOffering = typeof trainerOfferings.$inferInsert;

// ---------------------------------------------------------------------------
// Trainer availability (recurring weekly template)
// Defines, per weekday, the window(s) a trainer is available and the slot
// length. Concrete bookable slots are generated from this template.
// ---------------------------------------------------------------------------
export const trainerAvailability = pgTable("trainer_availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  trainerId: varchar("trainer_id").notNull(),

  // 0 = Sunday ... 6 = Saturday
  dayOfWeek: integer("day_of_week").notNull(),
  // "HH:MM" 24h
  startTime: varchar("start_time", { length: 5 }).notNull(),
  endTime: varchar("end_time", { length: 5 }).notNull(),
  slotDurationMinutes: integer("slot_duration_minutes").default(60),

  isActive: boolean("is_active").default(true),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type TrainerAvailability = typeof trainerAvailability.$inferSelect;
export type InsertTrainerAvailability = typeof trainerAvailability.$inferInsert;

// ---------------------------------------------------------------------------
// Trainer time slot (generated, concrete, bookable)
// Generated from the weekly template for the upcoming horizon. Each row is one
// bookable hour with a status. Booked/blocked rows are preserved across
// regenerations; free rows are regenerated.
// ---------------------------------------------------------------------------
export const trainerTimeSlots = pgTable("trainer_time_slots", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  trainerId: varchar("trainer_id").notNull(),

  // "YYYY-MM-DD"
  date: varchar("date", { length: 10 }).notNull(),
  // "HH:MM" 24h
  startTime: varchar("start_time", { length: 5 }).notNull(),
  endTime: varchar("end_time", { length: 5 }).notNull(),
  durationMinutes: integer("duration_minutes").default(60),

  // free | booked | blocked
  status: varchar("status", { length: 20 }).default("free").notNull(),
  // Set when a slot is booked (booking entity lands in a later task)
  bookingId: varchar("booking_id"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type TrainerTimeSlot = typeof trainerTimeSlots.$inferSelect;
export type InsertTrainerTimeSlot = typeof trainerTimeSlots.$inferInsert;
