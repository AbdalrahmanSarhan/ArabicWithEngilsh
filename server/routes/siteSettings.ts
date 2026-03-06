import type { Express } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { siteSettings, defaultSiteSettings, type SiteSettingsData } from "@shared/schema";
import { requirePermission, type AuthenticatedRequest } from "./adminAuth";

function mergeWithDefaults(stored: any): SiteSettingsData {
  return { ...defaultSiteSettings, ...stored };
}

export function registerSiteSettingsRoutes(app: Express): void {
  app.get("/api/site-settings", async (_req, res) => {
    try {
      const rows = await db.select().from(siteSettings).limit(1);
      if (rows.length === 0) {
        return res.json(defaultSiteSettings);
      }
      return res.json(mergeWithDefaults(rows[0].settings));
    } catch (error) {
      console.error("Error fetching site settings:", error);
      return res.json(defaultSiteSettings);
    }
  });

  app.get("/api/admin/site-settings", requirePermission("settings"), async (_req, res) => {
    try {
      const rows = await db.select().from(siteSettings).limit(1);
      if (rows.length === 0) {
        return res.json({ settings: defaultSiteSettings, id: null });
      }
      return res.json({ settings: mergeWithDefaults(rows[0].settings), id: rows[0].id });
    } catch (error) {
      console.error("Error fetching site settings:", error);
      return res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.put("/api/admin/site-settings", requirePermission("settings"), async (req, res) => {
    try {
      const { settings: newSettings } = req.body;
      if (!newSettings) {
        return res.status(400).json({ message: "Settings are required" });
      }

      const rows = await db.select().from(siteSettings).limit(1);
      if (rows.length === 0) {
        const [created] = await db.insert(siteSettings).values({
          settings: newSettings,
        }).returning();
        return res.json({ settings: created.settings, id: created.id });
      }

      const [updated] = await db.update(siteSettings)
        .set({ settings: newSettings, updatedAt: new Date() })
        .where(eq(siteSettings.id, rows[0].id))
        .returning();
      return res.json({ settings: updated.settings, id: updated.id });
    } catch (error) {
      console.error("Error saving site settings:", error);
      return res.status(500).json({ message: "Failed to save settings" });
    }
  });
}
