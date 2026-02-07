import type { Express } from "express";
import { db } from "../db";
import { interactivePreviews } from "@shared/schema";
import { eq, asc, desc } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

export function registerPreviewRoutes(app: Express): void {
  app.get("/api/previews", async (_req, res) => {
    try {
      const allPreviews = await db.select()
        .from(interactivePreviews)
        .where(eq(interactivePreviews.isActive, true))
        .orderBy(asc(interactivePreviews.sortOrder), desc(interactivePreviews.createdAt));
      res.json(allPreviews);
    } catch (error) {
      console.error("Error fetching previews:", error);
      res.status(500).json({ message: "Failed to fetch previews" });
    }
  });

  app.get("/api/admin/previews", requireAdminAuth, requirePermission("previews"), async (_req, res) => {
    try {
      const allPreviews = await db.select()
        .from(interactivePreviews)
        .orderBy(asc(interactivePreviews.sortOrder), desc(interactivePreviews.createdAt));
      res.json(allPreviews);
    } catch (error) {
      console.error("Error fetching admin previews:", error);
      res.status(500).json({ message: "Failed to fetch previews" });
    }
  });

  app.post("/api/admin/previews", requireAdminAuth, requirePermission("previews"), async (req, res) => {
    try {
      const { demoType, labelAr, labelEn, icon, content, isActive, sortOrder } = req.body;

      if (!demoType || !labelAr || !content) {
        return res.status(400).json({ message: "النوع والعنوان والمحتوى مطلوبين" });
      }

      const [newPreview] = await db.insert(interactivePreviews).values({
        demoType,
        labelAr,
        labelEn: labelEn || null,
        icon: icon || "BookOpen",
        content,
        isActive: isActive !== false,
        sortOrder: sortOrder || 0,
      }).returning();

      res.status(201).json(newPreview);
    } catch (error) {
      console.error("Error creating preview:", error);
      res.status(500).json({ message: "Failed to create preview" });
    }
  });

  app.put("/api/admin/previews/:id", requireAdminAuth, requirePermission("previews"), async (req, res) => {
    try {
      const { id } = req.params;
      const { demoType, labelAr, labelEn, icon, content, isActive, sortOrder } = req.body;

      const [updated] = await db.update(interactivePreviews)
        .set({
          demoType,
          labelAr,
          labelEn: labelEn || null,
          icon: icon || "BookOpen",
          content,
          isActive,
          sortOrder: sortOrder || 0,
          updatedAt: new Date(),
        })
        .where(eq(interactivePreviews.id, id))
        .returning();

      if (!updated) {
        return res.status(404).json({ message: "Preview not found" });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating preview:", error);
      res.status(500).json({ message: "Failed to update preview" });
    }
  });

  app.delete("/api/admin/previews/:id", requireAdminAuth, requirePermission("previews"), async (req, res) => {
    try {
      const { id } = req.params;
      const [deleted] = await db.delete(interactivePreviews)
        .where(eq(interactivePreviews.id, id))
        .returning();

      if (!deleted) {
        return res.status(404).json({ message: "Preview not found" });
      }

      res.json({ message: "تم الحذف بنجاح" });
    } catch (error) {
      console.error("Error deleting preview:", error);
      res.status(500).json({ message: "Failed to delete preview" });
    }
  });

  app.patch("/api/admin/previews/:id/toggle", requireAdminAuth, requirePermission("previews"), async (req, res) => {
    try {
      const { id } = req.params;

      const [existing] = await db.select().from(interactivePreviews).where(eq(interactivePreviews.id, id));
      if (!existing) {
        return res.status(404).json({ message: "Preview not found" });
      }

      const [updated] = await db.update(interactivePreviews)
        .set({ isActive: !existing.isActive, updatedAt: new Date() })
        .where(eq(interactivePreviews.id, id))
        .returning();

      res.json(updated);
    } catch (error) {
      console.error("Error toggling preview:", error);
      res.status(500).json({ message: "Failed to toggle preview" });
    }
  });
}
