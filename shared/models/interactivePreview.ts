import { pgTable, varchar, boolean, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const interactivePreviews = pgTable("interactive_previews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),

  demoType: varchar("demo_type", { length: 50 }).notNull(),
  labelAr: varchar("label_ar", { length: 255 }).notNull(),
  labelEn: varchar("label_en", { length: 255 }),
  icon: varchar("icon", { length: 50 }).default("BookOpen"),

  content: jsonb("content").$type<Record<string, any>>().notNull(),

  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").default(0),

  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type InteractivePreview = typeof interactivePreviews.$inferSelect;
export type InsertInteractivePreview = typeof interactivePreviews.$inferInsert;
