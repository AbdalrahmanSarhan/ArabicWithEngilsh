import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb } from "drizzle-orm/pg-core";

export const feedbackSurveys = pgTable("feedback_surveys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentName: varchar("student_name", { length: 255 }).notNull(),
  studentEmail: varchar("student_email", { length: 255 }).notNull(),
  studentPhone: varchar("student_phone", { length: 50 }),
  overallRating: integer("overall_rating").notNull(),
  teachingRating: integer("teaching_rating").notNull(),
  contentRating: integer("content_rating").notNull(),
  platformRating: integer("platform_rating").notNull(),
  supportRating: integer("support_rating").notNull(),
  valueRating: integer("value_rating").notNull(),
  favoriteFeature: text("favorite_feature"),
  improvements: text("improvements"),
  testimonial: text("testimonial"),
  wouldRecommend: boolean("would_recommend").default(true),
  couponCode: varchar("coupon_code", { length: 50 }),
  couponSent: boolean("coupon_sent").default(false),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export type FeedbackSurvey = typeof feedbackSurveys.$inferSelect;
export type InsertFeedbackSurvey = typeof feedbackSurveys.$inferInsert;
