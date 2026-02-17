import type { Express } from "express";
import { db } from "../db";
import { crmContacts, crmInteractions, crmReminders } from "@shared/schema";
import { eq, desc, asc, ilike, or, and } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

const VALID_STAGES = ["lead", "contacted", "interested", "trial", "student", "inactive"];
const VALID_SOURCES = ["manual", "website", "whatsapp", "social_media", "referral", "ad"];
const VALID_INTERACTION_TYPES = ["call", "whatsapp", "email", "meeting", "note"];
const VALID_PRIORITIES = ["low", "medium", "high", "urgent"];
const VALID_REMINDER_STATUSES = ["pending", "completed", "cancelled"];

export function registerCrmRoutes(app: Express): void {
  const auth = [requireAdminAuth as any, requirePermission("crm") as any];

  app.get("/api/crm/stats", ...auth, async (_req, res) => {
    try {
      const contacts = await db.select().from(crmContacts);
      const interactions = await db.select().from(crmInteractions);
      const reminders = await db.select().from(crmReminders);

      const now = new Date();
      const stages: Record<string, number> = {};
      const sources: Record<string, number> = {};
      contacts.forEach(c => {
        stages[c.stage] = (stages[c.stage] || 0) + 1;
        sources[c.source] = (sources[c.source] || 0) + 1;
      });

      const pendingReminders = reminders.filter(r => r.status === "pending" && new Date(r.dueDate) >= now).length;
      const overdueReminders = reminders.filter(r => r.status === "pending" && new Date(r.dueDate) < now).length;

      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const recentInteractions = interactions.filter(i => i.createdAt && new Date(i.createdAt) >= weekAgo).length;

      res.json({
        totalContacts: contacts.length,
        activeContacts: contacts.filter(c => c.isActive).length,
        stages,
        sources,
        totalInteractions: interactions.length,
        pendingReminders,
        overdueReminders,
        recentInteractions,
      });
    } catch (error) {
      console.error("Error fetching CRM stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/crm/contacts", ...auth, async (req, res) => {
    try {
      const { search, stage, source } = req.query;

      const conditions: any[] = [];
      if (search) {
        conditions.push(
          or(
            ilike(crmContacts.name, `%${search}%`),
            ilike(crmContacts.email, `%${search}%`),
            ilike(crmContacts.phone, `%${search}%`)
          )
        );
      }
      if (stage && stage !== "all") {
        conditions.push(eq(crmContacts.stage, stage as string));
      }
      if (source && source !== "all") {
        conditions.push(eq(crmContacts.source, source as string));
      }

      const query = db.select().from(crmContacts);
      const data = conditions.length > 0
        ? await query.where(and(...conditions)).orderBy(desc(crmContacts.createdAt))
        : await query.orderBy(desc(crmContacts.createdAt));

      res.json(data);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ message: "Failed to fetch contacts" });
    }
  });

  app.post("/api/crm/contacts", ...auth, async (req, res) => {
    try {
      const { name, email, phone, whatsapp, source, stage, tags, notes, assignedTo } = req.body;
      if (!name || typeof name !== "string" || name.trim().length === 0) {
        return res.status(400).json({ message: "الاسم مطلوب" });
      }
      const contactSource = source && VALID_SOURCES.includes(source) ? source : "manual";
      const contactStage = stage && VALID_STAGES.includes(stage) ? stage : "lead";
      const contactTags = Array.isArray(tags) ? tags.filter((t: any) => typeof t === "string") : [];

      const [contact] = await db.insert(crmContacts).values({
        name: name.trim(),
        email: email || null,
        phone: phone || null,
        whatsapp: whatsapp || null,
        source: contactSource,
        stage: contactStage,
        tags: contactTags,
        notes: notes || null,
        assignedTo: assignedTo || null,
      }).returning();
      res.json(contact);
    } catch (error) {
      console.error("Error creating contact:", error);
      res.status(500).json({ message: "Failed to create contact" });
    }
  });

  app.put("/api/crm/contacts/:id", ...auth, async (req, res) => {
    try {
      const { id } = req.params;
      const { name, email, phone, whatsapp, source, stage, tags, notes, assignedTo, nextFollowUp } = req.body;

      const updateData: any = { updatedAt: new Date() };
      if (name !== undefined) updateData.name = name.trim();
      if (email !== undefined) updateData.email = email || null;
      if (phone !== undefined) updateData.phone = phone || null;
      if (whatsapp !== undefined) updateData.whatsapp = whatsapp || null;
      if (source !== undefined && VALID_SOURCES.includes(source)) updateData.source = source;
      if (stage !== undefined && VALID_STAGES.includes(stage)) updateData.stage = stage;
      if (tags !== undefined) updateData.tags = Array.isArray(tags) ? tags.filter((t: any) => typeof t === "string") : [];
      if (notes !== undefined) updateData.notes = notes || null;
      if (assignedTo !== undefined) updateData.assignedTo = assignedTo || null;
      if (nextFollowUp !== undefined) updateData.nextFollowUp = nextFollowUp ? new Date(nextFollowUp) : null;

      const [updated] = await db.update(crmContacts)
        .set(updateData)
        .where(eq(crmContacts.id, id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error("Error updating contact:", error);
      res.status(500).json({ message: "Failed to update contact" });
    }
  });

  app.delete("/api/crm/contacts/:id", ...auth, async (req, res) => {
    try {
      const { id } = req.params;
      await db.delete(crmInteractions).where(eq(crmInteractions.contactId, id));
      await db.delete(crmReminders).where(eq(crmReminders.contactId, id));
      await db.delete(crmContacts).where(eq(crmContacts.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting contact:", error);
      res.status(500).json({ message: "Failed to delete contact" });
    }
  });

  app.patch("/api/crm/contacts/:id/stage", ...auth, async (req, res) => {
    try {
      const { id } = req.params;
      const { stage } = req.body;
      if (!stage || !VALID_STAGES.includes(stage)) {
        return res.status(400).json({ message: "مرحلة غير صالحة" });
      }
      const [updated] = await db.update(crmContacts)
        .set({ stage, updatedAt: new Date() })
        .where(eq(crmContacts.id, id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error("Error updating stage:", error);
      res.status(500).json({ message: "Failed to update stage" });
    }
  });

  app.get("/api/crm/contacts/:id/interactions", ...auth, async (req, res) => {
    try {
      const { id } = req.params;
      const data = await db.select().from(crmInteractions)
        .where(eq(crmInteractions.contactId, id))
        .orderBy(desc(crmInteractions.createdAt));
      res.json(data);
    } catch (error) {
      console.error("Error fetching interactions:", error);
      res.status(500).json({ message: "Failed to fetch interactions" });
    }
  });

  app.post("/api/crm/interactions", ...auth, async (req, res) => {
    try {
      const { contactId, type, subject, details, outcome } = req.body;
      if (!contactId) {
        return res.status(400).json({ message: "معرف جهة الاتصال مطلوب" });
      }
      if (!type || !VALID_INTERACTION_TYPES.includes(type)) {
        return res.status(400).json({ message: "نوع التواصل غير صالح" });
      }
      const [interaction] = await db.insert(crmInteractions).values({
        contactId,
        type,
        subject: subject || null,
        details: details || null,
        outcome: outcome || null,
      }).returning();
      await db.update(crmContacts)
        .set({ lastContactDate: new Date(), updatedAt: new Date() })
        .where(eq(crmContacts.id, contactId));
      res.json(interaction);
    } catch (error) {
      console.error("Error creating interaction:", error);
      res.status(500).json({ message: "Failed to create interaction" });
    }
  });

  app.get("/api/crm/reminders", ...auth, async (req, res) => {
    try {
      const { status } = req.query;
      const conditions: any[] = [];
      if (status && status !== "all") {
        conditions.push(eq(crmReminders.status, status as string));
      }
      const data = conditions.length > 0
        ? await db.select().from(crmReminders).where(and(...conditions)).orderBy(asc(crmReminders.dueDate))
        : await db.select().from(crmReminders).orderBy(asc(crmReminders.dueDate));
      res.json(data);
    } catch (error) {
      console.error("Error fetching reminders:", error);
      res.status(500).json({ message: "Failed to fetch reminders" });
    }
  });

  app.post("/api/crm/reminders", ...auth, async (req, res) => {
    try {
      const { contactId, title, description, dueDate, priority } = req.body;
      if (!contactId || !title || !dueDate) {
        return res.status(400).json({ message: "جهة الاتصال والعنوان والتاريخ مطلوبة" });
      }
      const reminderPriority = priority && VALID_PRIORITIES.includes(priority) ? priority : "medium";
      const [reminder] = await db.insert(crmReminders).values({
        contactId,
        title: title.trim(),
        description: description || null,
        dueDate: new Date(dueDate),
        priority: reminderPriority,
        status: "pending",
      }).returning();
      res.json(reminder);
    } catch (error) {
      console.error("Error creating reminder:", error);
      res.status(500).json({ message: "Failed to create reminder" });
    }
  });

  app.patch("/api/crm/reminders/:id/status", ...auth, async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      if (!status || !VALID_REMINDER_STATUSES.includes(status)) {
        return res.status(400).json({ message: "حالة غير صالحة" });
      }
      const [updated] = await db.update(crmReminders)
        .set({ status })
        .where(eq(crmReminders.id, id))
        .returning();
      res.json(updated);
    } catch (error) {
      console.error("Error updating reminder:", error);
      res.status(500).json({ message: "Failed to update reminder" });
    }
  });

  app.delete("/api/crm/reminders/:id", ...auth, async (req, res) => {
    try {
      const { id } = req.params;
      await db.delete(crmReminders).where(eq(crmReminders.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting reminder:", error);
      res.status(500).json({ message: "Failed to delete reminder" });
    }
  });

  app.get("/api/crm/utm-analytics", ...auth, async (_req, res) => {
    try {
      const contacts = await db.select().from(crmContacts);

      const sourceStats: Record<string, number> = {};
      const utmDetails: Record<string, number> = {};
      const stageBySource: Record<string, Record<string, number>> = {};
      const monthlyGrowth: Record<string, Record<string, number>> = {};

      contacts.forEach(c => {
        sourceStats[c.source] = (sourceStats[c.source] || 0) + 1;

        if (!stageBySource[c.source]) stageBySource[c.source] = {};
        stageBySource[c.source][c.stage] = (stageBySource[c.source][c.stage] || 0) + 1;

        const tags: string[] = Array.isArray(c.tags) ? c.tags : [];
        tags.forEach((tag: string) => {
          if (typeof tag === 'string' && tag.startsWith("utm:")) {
            const utmVal = tag.replace("utm:", "");
            utmDetails[utmVal] = (utmDetails[utmVal] || 0) + 1;
          }
        });

        if (c.createdAt) {
          const d = new Date(c.createdAt);
          const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
          if (!monthlyGrowth[monthKey]) monthlyGrowth[monthKey] = {};
          monthlyGrowth[monthKey][c.source] = (monthlyGrowth[monthKey][c.source] || 0) + 1;
        }
      });

      const conversionBySource: Record<string, { total: number; students: number; rate: number }> = {};
      Object.entries(stageBySource).forEach(([source, stages]) => {
        const total = Object.values(stages).reduce((a, b) => a + b, 0);
        const students = stages["student"] || 0;
        conversionBySource[source] = { total, students, rate: total > 0 ? Math.round((students / total) * 100) : 0 };
      });

      const sortedMonths = Object.keys(monthlyGrowth).sort();
      const monthlyData = sortedMonths.map(month => ({
        month,
        ...monthlyGrowth[month],
        total: Object.values(monthlyGrowth[month]).reduce((a, b) => a + b, 0),
      }));

      res.json({
        sourceStats,
        utmDetails,
        stageBySource,
        conversionBySource,
        monthlyData,
        totalContacts: contacts.length,
      });
    } catch (error) {
      console.error("Error fetching UTM analytics:", error);
      res.status(500).json({ message: "Failed to fetch UTM analytics" });
    }
  });
}
