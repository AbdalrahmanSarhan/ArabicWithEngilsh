import type { Express } from "express";
import { db } from "../db";
import { 
  marketingCampaigns, marketingPlatforms, marketingIslamicEvents,
  marketingViralIdeas, marketingBudgets, marketingKpis, marketingTips,
  marketingContent, marketingDesigns
} from "@shared/schema";
import { eq, asc } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

export function registerMarketingRoutes(app: Express): void {
  // PUBLIC routes - get all active data for each table
  app.get("/api/marketing/campaigns", async (_req, res) => {
    try {
      const data = await db.select().from(marketingCampaigns)
        .where(eq(marketingCampaigns.isActive, true))
        .orderBy(asc(marketingCampaigns.monthOrder));
      res.json(data);
    } catch (error) {
      console.error("Error fetching marketing campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.get("/api/marketing/platforms", async (_req, res) => {
    try {
      const data = await db.select().from(marketingPlatforms)
        .where(eq(marketingPlatforms.isActive, true))
        .orderBy(asc(marketingPlatforms.sortOrder));
      res.json(data);
    } catch (error) {
      console.error("Error fetching marketing platforms:", error);
      res.status(500).json({ message: "Failed to fetch platforms" });
    }
  });

  app.get("/api/marketing/islamic-events", async (_req, res) => {
    try {
      const data = await db.select().from(marketingIslamicEvents)
        .where(eq(marketingIslamicEvents.isActive, true))
        .orderBy(asc(marketingIslamicEvents.sortOrder));
      res.json(data);
    } catch (error) {
      console.error("Error fetching islamic events:", error);
      res.status(500).json({ message: "Failed to fetch islamic events" });
    }
  });

  app.get("/api/marketing/viral-ideas", async (_req, res) => {
    try {
      const data = await db.select().from(marketingViralIdeas)
        .where(eq(marketingViralIdeas.isActive, true))
        .orderBy(asc(marketingViralIdeas.sortOrder));
      res.json(data);
    } catch (error) {
      console.error("Error fetching viral ideas:", error);
      res.status(500).json({ message: "Failed to fetch viral ideas" });
    }
  });

  app.get("/api/marketing/budgets", async (_req, res) => {
    try {
      const data = await db.select().from(marketingBudgets)
        .where(eq(marketingBudgets.isActive, true))
        .orderBy(asc(marketingBudgets.sortOrder));
      res.json(data);
    } catch (error) {
      console.error("Error fetching marketing budgets:", error);
      res.status(500).json({ message: "Failed to fetch budgets" });
    }
  });

  app.get("/api/marketing/kpis", async (_req, res) => {
    try {
      const data = await db.select().from(marketingKpis)
        .where(eq(marketingKpis.isActive, true))
        .orderBy(asc(marketingKpis.sortOrder));
      res.json(data);
    } catch (error) {
      console.error("Error fetching marketing KPIs:", error);
      res.status(500).json({ message: "Failed to fetch KPIs" });
    }
  });

  app.get("/api/marketing/tips", async (_req, res) => {
    try {
      const data = await db.select().from(marketingTips)
        .where(eq(marketingTips.isActive, true))
        .orderBy(asc(marketingTips.sortOrder));
      res.json(data);
    } catch (error) {
      console.error("Error fetching marketing tips:", error);
      res.status(500).json({ message: "Failed to fetch tips" });
    }
  });

  // ADMIN routes - full CRUD for each table
  // Helper function to create admin CRUD for any marketing table
  function createAdminCRUD(tableName: string, table: any, permissionName: any) {
    // Get all (including inactive)
    app.get(`/api/marketing/admin/${tableName}`, requireAdminAuth as any, requirePermission(permissionName) as any, async (_req, res) => {
      try {
        const data = await db.select().from(table).orderBy(asc(table.sortOrder));
        res.json(data);
      } catch (error) {
        console.error(`Error fetching admin ${tableName}:`, error);
        res.status(500).json({ message: `Failed to fetch ${tableName}` });
      }
    });

    // Create
    app.post(`/api/marketing/admin/${tableName}`, requireAdminAuth as any, requirePermission(permissionName) as any, async (req, res) => {
      try {
        const result: any = await db.insert(table).values(req.body).returning();
        res.status(201).json(result[0]);
      } catch (error) {
        console.error(`Error creating ${tableName}:`, error);
        res.status(500).json({ message: `Failed to create ${tableName}` });
      }
    });

    // Update
    app.put(`/api/marketing/admin/${tableName}/:id`, requireAdminAuth as any, requirePermission(permissionName) as any, async (req, res) => {
      try {
        const data = { ...req.body, updatedAt: new Date() };
        const [updated] = await db.update(table).set(data).where(eq(table.id, req.params.id)).returning();
        if (!updated) return res.status(404).json({ message: "Not found" });
        res.json(updated);
      } catch (error) {
        console.error(`Error updating ${tableName}:`, error);
        res.status(500).json({ message: `Failed to update ${tableName}` });
      }
    });

    // Toggle active
    app.patch(`/api/marketing/admin/${tableName}/:id/toggle`, requireAdminAuth as any, requirePermission(permissionName) as any, async (req, res) => {
      try {
        const [item] = await db.select().from(table).where(eq(table.id, req.params.id));
        if (!item) return res.status(404).json({ message: "Not found" });
        const [updated] = await db.update(table).set({ isActive: !item.isActive, updatedAt: new Date() }).where(eq(table.id, req.params.id)).returning();
        res.json(updated);
      } catch (error) {
        console.error(`Error toggling ${tableName}:`, error);
        res.status(500).json({ message: `Failed to toggle ${tableName}` });
      }
    });

    // Delete
    app.delete(`/api/marketing/admin/${tableName}/:id`, requireAdminAuth as any, requirePermission(permissionName) as any, async (req, res) => {
      try {
        const [deleted] = await (db.delete(table).where(eq(table.id, req.params.id)).returning() as any);
        if (!deleted) return res.status(404).json({ message: "Not found" });
        res.json({ success: true });
      } catch (error) {
        console.error(`Error deleting ${tableName}:`, error);
        res.status(500).json({ message: `Failed to delete ${tableName}` });
      }
    });
  }

  createAdminCRUD("campaigns", marketingCampaigns, "marketing");
  createAdminCRUD("platforms", marketingPlatforms, "marketing");
  createAdminCRUD("islamic-events", marketingIslamicEvents, "marketing");
  createAdminCRUD("viral-ideas", marketingViralIdeas, "marketing");
  createAdminCRUD("budgets", marketingBudgets, "marketing");
  createAdminCRUD("kpis", marketingKpis, "marketing");
  createAdminCRUD("tips", marketingTips, "marketing");
  createAdminCRUD("content", marketingContent, "marketing");
  createAdminCRUD("designs", marketingDesigns, "marketing");

  // PUBLIC routes for content and designs (active only)
  app.get("/api/marketing/content", async (_req, res) => {
    try {
      const data = await db.select().from(marketingContent)
        .where(eq(marketingContent.isActive, true))
        .orderBy(asc(marketingContent.sortOrder));
      res.json(data);
    } catch (error) {
      console.error("Error fetching marketing content:", error);
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  // Public single-item share endpoint for marketing content (active only)
  app.get("/api/marketing/share/content/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const [item] = await db.select().from(marketingContent)
        .where(eq(marketingContent.id, id))
        .limit(1);
      if (!item || !item.isActive) {
        return res.status(404).json({ message: "غير موجود" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error fetching shared content:", error);
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  app.get("/api/marketing/designs", async (_req, res) => {
    try {
      const data = await db.select().from(marketingDesigns)
        .where(eq(marketingDesigns.isActive, true))
        .orderBy(asc(marketingDesigns.sortOrder));
      res.json(data);
    } catch (error) {
      console.error("Error fetching marketing designs:", error);
      res.status(500).json({ message: "Failed to fetch designs" });
    }
  });

  // Admin: Update status for content
  app.patch("/api/marketing/admin/content/:id/status", requireAdminAuth as any, requirePermission("marketing") as any, async (req: any, res) => {
    try {
      const { status } = req.body;
      const updateData: any = { status, updatedAt: new Date() };
      if (status === 'published' || status === 'delivered' || status === 'approved') {
        updateData.deliveredAt = new Date().toISOString().split('T')[0];
      }
      const [updated] = await db.update(marketingContent).set(updateData).where(eq(marketingContent.id, req.params.id)).returning();
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating content status:", error);
      res.status(500).json({ message: "Failed to update status" });
    }
  });

  // Admin: Update status for designs
  app.patch("/api/marketing/admin/designs/:id/status", requireAdminAuth as any, requirePermission("marketing") as any, async (req: any, res) => {
    try {
      const { status } = req.body;
      const updateData: any = { status, updatedAt: new Date() };
      if (status === 'delivered' || status === 'approved') {
        updateData.deliveredAt = new Date().toISOString().split('T')[0];
      }
      const [updated] = await db.update(marketingDesigns).set(updateData).where(eq(marketingDesigns.id, req.params.id)).returning();
      if (!updated) return res.status(404).json({ message: "Not found" });
      res.json(updated);
    } catch (error) {
      console.error("Error updating design status:", error);
      res.status(500).json({ message: "Failed to update status" });
    }
  });

  // Admin: Dashboard stats for deliveries
  app.get("/api/marketing/admin/stats", requireAdminAuth as any, requirePermission("marketing") as any, async (_req, res) => {
    try {
      const contentAll = await db.select().from(marketingContent);
      const designsAll = await db.select().from(marketingDesigns);

      const contentStats = {
        total: contentAll.length,
        pending: contentAll.filter(c => c.status === 'pending').length,
        inProgress: contentAll.filter(c => c.status === 'in_progress').length,
        review: contentAll.filter(c => c.status === 'review').length,
        revision: contentAll.filter(c => c.status === 'revision').length,
        approved: contentAll.filter(c => c.status === 'approved').length,
        published: contentAll.filter(c => c.status === 'published').length,
      };

      const designStats = {
        total: designsAll.length,
        pending: designsAll.filter(d => d.status === 'pending').length,
        inProgress: designsAll.filter(d => d.status === 'in_progress').length,
        review: designsAll.filter(d => d.status === 'review').length,
        revision: designsAll.filter(d => d.status === 'revision').length,
        approved: designsAll.filter(d => d.status === 'approved').length,
        delivered: designsAll.filter(d => d.status === 'delivered').length,
      };

      const allTasks = [
        ...contentAll.map(c => ({ ...c, taskType: 'content' })),
        ...designsAll.map(d => ({ ...d, taskType: 'design' })),
      ];

      res.json({ contentStats, designStats, allTasks });
    } catch (error) {
      console.error("Error fetching marketing stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });
}
