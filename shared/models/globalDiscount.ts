import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";

export const globalDiscounts = pgTable("global_discounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),

  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }),

  adjustmentType: varchar("adjustment_type", { length: 20 }).notNull().default("discount"),
  adjustmentPercent: integer("adjustment_percent").notNull().default(0),
  discountPercent: integer("discount_percent").notNull().default(0),

  appliedCourseIds: jsonb("applied_course_ids").$type<string[]>().default([]),
  appliedServiceIds: jsonb("applied_service_ids").$type<string[]>().default([]),
  applyToAll: boolean("apply_to_all").default(false),
  applyToNewCourses: boolean("apply_to_new_courses").default(false),
  applyToServices: boolean("apply_to_services").default(false),

  sortOrder: integer("sort_order").notNull().default(0),

  isActive: boolean("is_active").default(true),
  showOnWebsite: boolean("show_on_website").default(true),

  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type GlobalDiscount = typeof globalDiscounts.$inferSelect;
export type InsertGlobalDiscount = typeof globalDiscounts.$inferInsert;
