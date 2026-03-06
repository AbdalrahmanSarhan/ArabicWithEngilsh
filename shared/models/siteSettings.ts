import { pgTable, uuid, jsonb, timestamp } from "drizzle-orm/pg-core";

export interface SiteSettingsData {
  showScrollCTA: boolean;
}

export const defaultSiteSettings: SiteSettingsData = {
  showScrollCTA: true,
};

export const siteSettings = pgTable("site_settings", {
  id: uuid("id").defaultRandom().primaryKey(),
  settings: jsonb("settings").$type<SiteSettingsData>().notNull().default(defaultSiteSettings),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
