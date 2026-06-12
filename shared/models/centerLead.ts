import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text } from "drizzle-orm/pg-core";

// Leads driven to marketing-only centers via the registration page CTA.
// The platform does not collect payment for these centers; it just proves
// how many prospects it sent and lets the center follow up.
export const centerLeads = pgTable("center_leads", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),

  centerId: varchar("center_id").notNull(),
  centerName: varchar("center_name", { length: 255 }),

  courseId: varchar("course_id"),
  courseName: varchar("course_name", { length: 255 }),

  // Which CTA the prospect used: 'whatsapp' | 'phone' | 'email'
  contactChannel: varchar("contact_channel", { length: 20 }).notNull(),

  // Prospect details captured from the registration form (best-effort)
  contactName: varchar("contact_name", { length: 255 }),
  contactEmail: varchar("contact_email", { length: 255 }),
  contactPhone: varchar("contact_phone", { length: 50 }),

  // Lifecycle for future revenue-share / conversion reporting
  status: varchar("status", { length: 20 }).default("new").notNull(),

  utmSource: varchar("utm_source", { length: 255 }),
  notes: text("notes"),

  createdAt: timestamp("created_at").defaultNow(),
});

export type CenterLead = typeof centerLeads.$inferSelect;
export type InsertCenterLead = typeof centerLeads.$inferInsert;
