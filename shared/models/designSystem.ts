import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";

export interface DesignSystemColor {
  name: string;
  nameAr: string;
  shades: Record<string, string>;
}

export interface DesignSystemFont {
  name: string;
  nameAr: string;
  family: string;
  weights: string[];
  usage: string;
  usageAr: string;
  sample: string;
  sampleAr: string;
}

export interface DesignSystemContent {
  brandNameAr: string;
  brandNameEn: string;
  tagline: string;
  taglineAr: string;
  version: string;
  logoLightUrl: string;
  logoDarkUrl: string;
  logoGuidelines: string[];
  colors: DesignSystemColor[];
  darkModeColors: Record<string, { label: string; labelAr: string; value: string }>; 
  fonts: DesignSystemFont[];
  borderRadii: Record<string, { value: string; label: string; labelAr: string }>;
  shadows: Record<string, { label: string; labelAr: string; value: string }>;
  breakpoints: Record<string, { value: string; label: string }>;
}

export const designSystemSettings = pgTable("design_system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  content: jsonb("content").$type<DesignSystemContent>().notNull(),
  updatedBy: varchar("updated_by", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type DesignSystemSetting = typeof designSystemSettings.$inferSelect;
