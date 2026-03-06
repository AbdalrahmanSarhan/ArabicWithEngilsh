import { pgTable, varchar, timestamp, jsonb } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export interface ContentProtectionSettings {
  disableRightClick: boolean;
  disableCopy: boolean;
  disableTextSelection: boolean;
  disableKeyboardShortcuts: boolean;
  disableImageDrag: boolean;
  disablePrint: boolean;
  disableScreenshot: boolean;
  showWatermark: boolean;
  watermarkText: string;
  showNotice: boolean;
  noticeText: string;
  blockAIBots: boolean;
  blockScrapers: boolean;
  enableCSP: boolean;
  blockIframeEmbed: boolean;
  blockCrossOriginAccess: boolean;
  blockHeadlessBrowsers: boolean;
  enableDOMIntegrity: boolean;
}

export const defaultContentProtectionSettings: ContentProtectionSettings = {
  disableRightClick: true,
  disableCopy: true,
  disableTextSelection: true,
  disableKeyboardShortcuts: true,
  disableImageDrag: true,
  disablePrint: true,
  disableScreenshot: true,
  showWatermark: true,
  watermarkText: "© عربي مع إنجليزي — جميع الحقوق محفوظة",
  showNotice: true,
  noticeText: "هذا المحتوى محمي بحقوق الملكية الفكرية",
  blockAIBots: true,
  blockScrapers: true,
  enableCSP: true,
  blockIframeEmbed: true,
  blockCrossOriginAccess: true,
  blockHeadlessBrowsers: true,
  enableDOMIntegrity: true,
};

export const contentProtectionSettings = pgTable("content_protection_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  settings: jsonb("settings").$type<ContentProtectionSettings>().notNull(),
  updatedBy: varchar("updated_by", { length: 255 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type ContentProtectionSetting = typeof contentProtectionSettings.$inferSelect;
