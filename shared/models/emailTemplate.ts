import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, boolean, jsonb, integer } from "drizzle-orm/pg-core";

export const emailTemplates = pgTable("email_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  name: varchar("name", { length: 255 }).notNull(),
  subject: varchar("subject", { length: 500 }).notNull(),
  
  bodyHtml: text("body_html").notNull(),
  bodyText: text("body_text"),
  
  category: varchar("category", { length: 50 }).default("general"),
  
  variables: jsonb("variables").$type<string[]>().default([]),
  
  socialLinks: jsonb("social_links").$type<{
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    whatsapp?: string;
    telegram?: string;
  }>(),
  
  meetingLink: varchar("meeting_link", { length: 500 }),
  assessmentLink: varchar("assessment_link", { length: 500 }),
  
  isActive: boolean("is_active").default(true),
  isDefault: boolean("is_default").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const emailLogs = pgTable("email_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  templateId: varchar("template_id"),
  templateName: varchar("template_name", { length: 255 }),
  
  recipientEmail: varchar("recipient_email", { length: 255 }).notNull(),
  recipientName: varchar("recipient_name", { length: 255 }),
  recipientType: varchar("recipient_type", { length: 50 }),
  
  subject: varchar("subject", { length: 500 }).notNull(),
  
  senderEmail: varchar("sender_email", { length: 255 }),
  senderName: varchar("sender_name", { length: 255 }),
  bodyHtml: text("body_html"),
  
  status: varchar("status", { length: 50 }).default("pending"),
  
  errorMessage: text("error_message"),
  
  sentAt: timestamp("sent_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const emailSettings = pgTable("email_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  fromName: varchar("from_name", { length: 255 }).default("عربي مع إنجليزي"),
  replyTo: varchar("reply_to", { length: 255 }),
  
  footerText: text("footer_text"),
  
  socialLinks: jsonb("social_links").$type<{
    facebook?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    whatsapp?: string;
    telegram?: string;
  }>(),
  
  defaultMeetingLink: varchar("default_meeting_link", { length: 500 }),
  defaultAssessmentLink: varchar("default_assessment_link", { length: 500 }),
  
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertEmailTemplate = typeof emailTemplates.$inferInsert;

export type EmailLog = typeof emailLogs.$inferSelect;
export type InsertEmailLog = typeof emailLogs.$inferInsert;

export type EmailSettings = typeof emailSettings.$inferSelect;
export type InsertEmailSettings = typeof emailSettings.$inferInsert;

export const emailSenders = pgTable("email_senders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  label: varchar("label", { length: 100 }),
  provider: varchar("provider", { length: 50 }).default("resend"),
  smtpHost: varchar("smtp_host", { length: 255 }),
  smtpPort: integer("smtp_port"),
  smtpUser: varchar("smtp_user", { length: 255 }),
  smtpPass: text("smtp_pass"),
  isDefault: boolean("is_default").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const emailCategorySenders = pgTable("email_category_senders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: varchar("category", { length: 50 }).notNull().unique(),
  senderId: varchar("sender_id", { length: 255 }),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type EmailSender = typeof emailSenders.$inferSelect;
export type InsertEmailSender = typeof emailSenders.$inferInsert;

export type EmailCategorySender = typeof emailCategorySenders.$inferSelect;
export type InsertEmailCategorySender = typeof emailCategorySenders.$inferInsert;
