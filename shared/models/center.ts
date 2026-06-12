import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, integer, boolean, jsonb, real } from "drizzle-orm/pg-core";

export interface CenterSocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
  tiktok?: string;
  linkedin?: string;
}

export const centers = pgTable("centers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),

  slug: varchar("slug", { length: 255 }).unique(),

  nameAr: varchar("name_ar", { length: 255 }).notNull(),
  nameEn: varchar("name_en", { length: 255 }).notNull(),
  descriptionAr: text("description_ar"),
  descriptionEn: text("description_en"),
  tagline: varchar("tagline", { length: 300 }),

  logoUrl: varchar("logo_url", { length: 500 }),
  coverUrl: varchar("cover_url", { length: 500 }),

  // Brand accent color (hex) used on the public profile/cards
  brandColor: varchar("brand_color", { length: 20 }),

  // Editorial rating shown on the marketplace (0.0 - 5.0)
  rating: real("rating").default(0),

  // Location
  country: varchar("country", { length: 100 }),
  city: varchar("city", { length: 100 }),
  address: text("address"),

  // Contact
  phone: varchar("phone", { length: 50 }),
  whatsapp: varchar("whatsapp", { length: 50 }),
  email: varchar("email", { length: 255 }),
  website: varchar("website", { length: 500 }),

  socialLinks: jsonb("social_links").$type<CenterSocialLinks>(),
  specialties: jsonb("specialties").$type<string[]>(),

  // Money model: 'commission' (platform collects + takes %) or 'marketing-only' (center collects; platform drives leads)
  moneyModel: varchar("money_model", { length: 30 }).default("commission").notNull(),
  commissionPercent: integer("commission_percent").default(0),

  // Lead routing for marketing-only centers
  leadWhatsapp: varchar("lead_whatsapp", { length: 50 }),
  leadPhone: varchar("lead_phone", { length: 50 }),
  leadEmail: varchar("lead_email", { length: 255 }),

  // Per-center self-service login (separate from platform admin accounts).
  // Set by a platform admin; null = this center has no login yet.
  loginEmail: varchar("login_email", { length: 255 }).unique(),
  passwordHash: text("password_hash"),
  lastLoginAt: timestamp("last_login_at"),

  isActive: boolean("is_active").default(true),
  isFeatured: boolean("is_featured").default(false),
  isVerified: boolean("is_verified").default(false),
  sortOrder: integer("sort_order").default(0),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Center = typeof centers.$inferSelect;
export type InsertCenter = typeof centers.$inferInsert;
