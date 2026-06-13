import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb } from "drizzle-orm/pg-core";

// Registration table for pre-launch signups
export const registrations = pgTable("registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Personal info
  fullName: varchar("full_name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  whatsapp: varchar("whatsapp", { length: 50 }),
  
  // Registration path: 'now' or 'wait'
  registrationPath: varchar("registration_path", { length: 20 }).notNull().default("now"),

  // Marketplace attribution
  centerId: varchar("center_id"),
  centerName: varchar("center_name", { length: 255 }),
  // Platform commission collected for commission-model centers (computed server-side)
  commissionAmount: integer("commission_amount").default(0),
  
  // Level & preferences
  level: varchar("level", { length: 50 }), // beginner, elementary, intermediate, advanced
  courseType: varchar("course_type", { length: 50 }), // conversation, ielts, toefl, business, general
  studyTimes: jsonb("study_times").$type<string[]>(), // morning, afternoon, evening
  goals: text("goals"),
  
  // Package selection
  packageType: varchar("package_type", { length: 50 }), // individual, duo, group
  durationMonths: integer("duration_months").default(1),
  friends: jsonb("friends").$type<{ name: string; phone: string }[]>(),
  
  // Payment info
  paymentMethod: varchar("payment_method", { length: 50 }), // credit_card, e_wallet, bank_transfer, cash
  
  // Pricing
  basePrice: integer("base_price").default(0),
  durationDiscount: integer("duration_discount").default(0),
  couponDiscount: integer("coupon_discount").default(0),
  finalPrice: integer("final_price").default(0),
  couponCode: varchar("coupon_code", { length: 50 }),
  
  // Assessment
  wantsAssessment: boolean("wants_assessment").default(false),
  assessmentPaid: boolean("assessment_paid").default(false),
  
  // Status
  status: varchar("status", { length: 50 }).default("pending"), // pending, confirmed, cancelled
  paymentStatus: varchar("payment_status", { length: 50 }).default("pending"), // pending, paid, failed
  
  // Follow-up
  reminderSentAt: timestamp("reminder_sent_at"),

  // Center-side lead triage (independent of platform status): new, contacted, qualified, converted, lost
  centerLeadStatus: varchar("center_lead_status", { length: 20 }),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Registration = typeof registrations.$inferSelect;
export type InsertRegistration = typeof registrations.$inferInsert;
