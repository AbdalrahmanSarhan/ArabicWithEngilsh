import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb } from "drizzle-orm/pg-core";

export interface PricingPackage {
  planType: string;
  sessions: number;
  duration: number;
  priceUSD: number;
  priceJOD: number;
}

export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  slug: varchar("slug", { length: 255 }).unique(),

  // Owning center (marketplace). null = platform-owned course.
  centerId: varchar("center_id"),

  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  
  courseType: varchar("course_type", { length: 50 }).notNull(),
  courseCategory: varchar("course_category", { length: 100 }),
  level: varchar("level", { length: 50 }).notNull(),
  
  overview: text("overview"),
  notes: text("notes"),
  pdfUrl: varchar("pdf_url", { length: 500 }),
  
  individualPrice: integer("individual_price").default(150),
  duoPrice: integer("duo_price").default(125),
  groupPrice: integer("group_price").default(100),
  
  adminPrice: integer("admin_price"),
  
  pricingType: varchar("pricing_type", { length: 50 }).default("duration-based"),
  sessionsPerMonth: integer("sessions_per_month"),
  
  sessionsPerPackage: integer("sessions_per_package").default(12),
  sessionDurationMinutes: integer("session_duration_minutes").default(60),
  
  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),

  // Moderation for marketplace (center-submitted) courses. Default 'approved' so
  // existing rows and admin-created courses are live without a backfill; center
  // create/edit endpoints explicitly set 'pending'. Public reads require
  // approvalStatus='approved'. reviewNotes holds the admin's rejection reason.
  approvalStatus: varchar("approval_status", { length: 20 }).notNull().default("approved"),
  reviewNotes: text("review_notes"),
  submittedByCenter: boolean("submitted_by_center").default(false),
  
  allowedPlans: jsonb("allowed_plans").$type<string[]>().default(['individual', 'duo', 'group']),
  
  pricingPackages: jsonb("pricing_packages").$type<PricingPackage[]>(),
  
  icon: varchar("icon", { length: 50 }).default("BookOpen"),
  iconColor: varchar("icon_color", { length: 50 }).default("#3498db"),
  
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  
  tags: jsonb("tags").$type<string[]>(),
  
  valueBreakdown: jsonb("value_breakdown").$type<string[]>(),
  
  sortOrder: integer("sort_order").default(0),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Course = typeof courses.$inferSelect;
export type InsertCourse = typeof courses.$inferInsert;
