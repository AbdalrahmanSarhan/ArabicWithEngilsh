import type { Express } from "express";
import { db } from "../db";
import { contentProtectionSettings, defaultContentProtectionSettings, type ContentProtectionSettings } from "@shared/schema";
import { requirePermission, type AuthenticatedRequest } from "./adminAuth";
import { clearBotProtectionCache } from "../middleware/botProtection";

function mergeWithDefaults(stored: any): ContentProtectionSettings {
  return { ...defaultContentProtectionSettings, ...stored };
}

export function registerContentProtectionRoutes(app: Express): void {
  app.get("/api/content-protection", async (_req, res) => {
    try {
      const rows = await db.select().from(contentProtectionSettings).limit(1);
      if (rows.length === 0) {
        return res.json(defaultContentProtectionSettings);
      }
      return res.json(mergeWithDefaults(rows[0].settings));
    } catch (error) {
      console.error("Error fetching content protection settings:", error);
      return res.json(defaultContentProtectionSettings);
    }
  });

  app.get("/api/admin/content-protection", requirePermission("contentProtection"), async (_req, res) => {
    try {
      const rows = await db.select().from(contentProtectionSettings).limit(1);
      if (rows.length === 0) {
        return res.json({ settings: defaultContentProtectionSettings, id: null });
      }
      return res.json({ settings: mergeWithDefaults(rows[0].settings), id: rows[0].id });
    } catch (error) {
      console.error("Error fetching content protection settings:", error);
      return res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.put("/api/admin/content-protection", requirePermission("contentProtection"), async (req, res) => {
    try {
      const authReq = req as AuthenticatedRequest;
      const newSettings: ContentProtectionSettings = req.body;
      const rows = await db.select().from(contentProtectionSettings).limit(1);

      if (rows.length === 0) {
        const [created] = await db.insert(contentProtectionSettings).values({
          settings: newSettings,
          updatedBy: authReq.adminUser?.email || "admin",
        }).returning();
        clearBotProtectionCache();
        return res.json({ settings: created.settings, id: created.id });
      }

      const { eq } = await import("drizzle-orm");
      const [updated] = await db.update(contentProtectionSettings)
        .set({
          settings: newSettings,
          updatedBy: authReq.adminUser?.email || "admin",
          updatedAt: new Date(),
        })
        .where(eq(contentProtectionSettings.id, rows[0].id))
        .returning();
      clearBotProtectionCache();
      return res.json({ settings: updated.settings, id: updated.id });
    } catch (error) {
      console.error("Error updating content protection settings:", error);
      return res.status(500).json({ message: "Failed to update settings" });
    }
  });
}
