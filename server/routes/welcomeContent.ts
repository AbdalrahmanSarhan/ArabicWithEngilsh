import type { Express } from "express";
import { db } from "../db";
import { welcomeComparisons, welcomeSituations, type InsertWelcomeComparison, type InsertWelcomeSituation } from "@shared/schema";
import { eq, asc, desc } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

export function registerWelcomeContentRoutes(app: Express): void {
  app.get("/api/welcome/comparisons", async (_req, res) => {
    try {
      const items = await db.select()
        .from(welcomeComparisons)
        .where(eq(welcomeComparisons.isActive, true))
        .orderBy(asc(welcomeComparisons.sortOrder), desc(welcomeComparisons.createdAt));
      res.json(items);
    } catch (error) {
      console.error("Error fetching comparisons:", error);
      res.status(500).json({ message: "Failed to fetch comparisons" });
    }
  });

  app.get("/api/welcome/situations", async (_req, res) => {
    try {
      const items = await db.select()
        .from(welcomeSituations)
        .where(eq(welcomeSituations.isActive, true))
        .orderBy(asc(welcomeSituations.sortOrder), desc(welcomeSituations.createdAt));
      res.json(items);
    } catch (error) {
      console.error("Error fetching situations:", error);
      res.status(500).json({ message: "Failed to fetch situations" });
    }
  });

  app.get("/api/welcome/comparisons/admin/all", requireAdminAuth as any, requirePermission('services') as any, async (_req, res) => {
    try {
      const items = await db.select()
        .from(welcomeComparisons)
        .orderBy(asc(welcomeComparisons.sortOrder), desc(welcomeComparisons.createdAt));
      res.json(items);
    } catch (error) {
      console.error("Error fetching comparisons:", error);
      res.status(500).json({ message: "Failed to fetch comparisons" });
    }
  });

  app.get("/api/welcome/situations/admin/all", requireAdminAuth as any, requirePermission('services') as any, async (_req, res) => {
    try {
      const items = await db.select()
        .from(welcomeSituations)
        .orderBy(asc(welcomeSituations.sortOrder), desc(welcomeSituations.createdAt));
      res.json(items);
    } catch (error) {
      console.error("Error fetching situations:", error);
      res.status(500).json({ message: "Failed to fetch situations" });
    }
  });

  app.post("/api/welcome/comparisons/admin", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const { ours, theirs, sortOrder, isActive } = req.body;
      if (!ours || !theirs) {
        return res.status(400).json({ message: "حقلا 'طريقتنا' و 'الطريقة التقليدية' مطلوبان" });
      }
      const [item] = await db.insert(welcomeComparisons)
        .values({
          ours: ours.trim(),
          theirs: theirs.trim(),
          sortOrder: typeof sortOrder === 'number' ? sortOrder : 0,
          isActive: typeof isActive === 'boolean' ? isActive : true,
        })
        .returning();
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating comparison:", error);
      res.status(500).json({ message: "Failed to create comparison" });
    }
  });

  app.put("/api/welcome/comparisons/admin/:id", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body;
      const data: Record<string, any> = { updatedAt: new Date() };
      if (body.ours !== undefined) data.ours = body.ours.trim();
      if (body.theirs !== undefined) data.theirs = body.theirs.trim();
      if (typeof body.sortOrder === 'number') data.sortOrder = body.sortOrder;
      if (typeof body.isActive === 'boolean') data.isActive = body.isActive;

      const [updated] = await db.update(welcomeComparisons)
        .set(data)
        .where(eq(welcomeComparisons.id, id))
        .returning();
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating comparison:", error);
      res.status(500).json({ message: "Failed to update comparison" });
    }
  });

  app.patch("/api/welcome/comparisons/admin/:id/toggle", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const [item] = await db.select().from(welcomeComparisons).where(eq(welcomeComparisons.id, req.params.id));
      if (!item) return res.status(404).json({ message: "Not found" });
      const [updated] = await db.update(welcomeComparisons)
        .set({ isActive: !item.isActive, updatedAt: new Date() })
        .where(eq(welcomeComparisons.id, req.params.id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error("Error toggling comparison:", error);
      res.status(500).json({ message: "Failed to toggle comparison" });
    }
  });

  app.delete("/api/welcome/comparisons/admin/:id", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const [deleted] = await db.delete(welcomeComparisons)
        .where(eq(welcomeComparisons.id, req.params.id))
        .returning();
      if (!deleted) return res.status(404).json({ message: "Not found" });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting comparison:", error);
      res.status(500).json({ message: "Failed to delete comparison" });
    }
  });

  app.post("/api/welcome/situations/admin", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const { emoji, icon, title, phrase, desc, link, color, sortOrder, isActive } = req.body;
      if (!title || !phrase || !desc || !link) {
        return res.status(400).json({ message: "جميع الحقول الأساسية مطلوبة" });
      }
      const [item] = await db.insert(welcomeSituations)
        .values({
          emoji: emoji?.trim() || "📚",
          icon: icon?.trim() || "Plane",
          title: title.trim(),
          phrase: phrase.trim(),
          desc: desc.trim(),
          link: link.trim(),
          color: color?.trim() || "from-sky-400 to-sky-600",
          sortOrder: typeof sortOrder === 'number' ? sortOrder : 0,
          isActive: typeof isActive === 'boolean' ? isActive : true,
        })
        .returning();
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating situation:", error);
      res.status(500).json({ message: "Failed to create situation" });
    }
  });

  app.put("/api/welcome/situations/admin/:id", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body;
      const data: Record<string, any> = { updatedAt: new Date() };
      if (body.emoji !== undefined) data.emoji = body.emoji.trim();
      if (body.icon !== undefined) data.icon = body.icon.trim();
      if (body.title !== undefined) data.title = body.title.trim();
      if (body.phrase !== undefined) data.phrase = body.phrase.trim();
      if (body.desc !== undefined) data.desc = body.desc.trim();
      if (body.link !== undefined) data.link = body.link.trim();
      if (body.color !== undefined) data.color = body.color.trim();
      if (typeof body.sortOrder === 'number') data.sortOrder = body.sortOrder;
      if (typeof body.isActive === 'boolean') data.isActive = body.isActive;

      const [updated] = await db.update(welcomeSituations)
        .set(data)
        .where(eq(welcomeSituations.id, id))
        .returning();
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating situation:", error);
      res.status(500).json({ message: "Failed to update situation" });
    }
  });

  app.patch("/api/welcome/situations/admin/:id/toggle", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const [item] = await db.select().from(welcomeSituations).where(eq(welcomeSituations.id, req.params.id));
      if (!item) return res.status(404).json({ message: "Not found" });
      const [updated] = await db.update(welcomeSituations)
        .set({ isActive: !item.isActive, updatedAt: new Date() })
        .where(eq(welcomeSituations.id, req.params.id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error("Error toggling situation:", error);
      res.status(500).json({ message: "Failed to toggle situation" });
    }
  });

  app.delete("/api/welcome/situations/admin/:id", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const [deleted] = await db.delete(welcomeSituations)
        .where(eq(welcomeSituations.id, req.params.id))
        .returning();
      if (!deleted) return res.status(404).json({ message: "Not found" });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting situation:", error);
      res.status(500).json({ message: "Failed to delete situation" });
    }
  });
}
