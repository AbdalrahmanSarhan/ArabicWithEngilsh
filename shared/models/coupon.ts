import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";

// Coupon table
export const coupons = pgTable("coupons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // Coupon info
  code: varchar("code", { length: 50 }).notNull().unique(),
  nameAr: varchar("name_ar", { length: 255 }),
  nameEn: varchar("name_en", { length: 255 }),
  
  // Discount
  discountType: varchar("discount_type", { length: 20 }).notNull().default("percentage"), // percentage, fixed
  discountValue: integer("discount_value").notNull().default(0), // percentage (0-100) or fixed amount
  
  // Validity
  validFrom: timestamp("valid_from"),
  validUntil: timestamp("valid_until"),
  
  // Usage limits
  maxUsage: integer("max_usage"), // null = unlimited
  currentUsage: integer("current_usage").default(0),
  
  // Status
  isActive: boolean("is_active").default(true),
  isAutoApply: boolean("is_auto_apply").default(false), // Auto-apply for pre-launch
  showInRegister: boolean("show_in_register").default(false),
  descriptionAr: varchar("description_ar", { length: 500 }),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Coupon = typeof coupons.$inferSelect;
export type InsertCoupon = typeof coupons.$inferInsert;
