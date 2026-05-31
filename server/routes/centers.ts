import type { Express } from "express";
import { db } from "../db";
import { centers, courses, trainerApplications, type InsertCenter } from "@shared/schema";
import { eq, and, asc, desc } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";
import { sanitizeString, isValidUUID } from "../utils/validation";

const VALID_MONEY_MODELS = ["commission", "marketing-only"];

function buildCenterData(body: any): { data: Partial<InsertCenter>; errors: string[] } {
  const errors: string[] = [];

  if (!body.nameAr || typeof body.nameAr !== "string" || body.nameAr.trim().length < 2) {
    errors.push("اسم المركز مطلوب ويجب أن يكون أكثر من حرفين");
  }

  const moneyModel = VALID_MONEY_MODELS.includes(body.moneyModel) ? body.moneyModel : "commission";

  const data: Partial<InsertCenter> = {
    nameAr: sanitizeString(body.nameAr),
    nameEn: sanitizeString(body.nameEn) || sanitizeString(body.nameAr),
    descriptionAr: sanitizeString(body.descriptionAr) || null,
    descriptionEn: sanitizeString(body.descriptionEn) || null,
    tagline: sanitizeString(body.tagline) || null,
    logoUrl: body.logoUrl || null,
    coverUrl: body.coverUrl || null,
    country: sanitizeString(body.country) || null,
    city: sanitizeString(body.city) || null,
    address: sanitizeString(body.address) || null,
    phone: sanitizeString(body.phone) || null,
    whatsapp: sanitizeString(body.whatsapp) || null,
    email: sanitizeString(body.email) || null,
    website: body.website || null,
    socialLinks:
      body.socialLinks && typeof body.socialLinks === "object" ? body.socialLinks : null,
    specialties: Array.isArray(body.specialties)
      ? body.specialties.map((s: any) => sanitizeString(String(s))).filter(Boolean).slice(0, 20)
      : [],
    moneyModel,
    commissionPercent:
      moneyModel === "commission"
        ? Math.min(Math.max(Number(body.commissionPercent) || 0, 0), 100)
        : 0,
    leadWhatsapp: sanitizeString(body.leadWhatsapp) || null,
    leadPhone: sanitizeString(body.leadPhone) || null,
    leadEmail: sanitizeString(body.leadEmail) || null,
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    isFeatured: Boolean(body.isFeatured),
    isVerified: Boolean(body.isVerified),
    sortOrder: Math.abs(Number(body.sortOrder)) || 0,
  };

  if (body.slug !== undefined) {
    data.slug = body.slug
      ? String(body.slug).toLowerCase().replace(/[^a-z0-9-]/g, "").substring(0, 100)
      : null;
  }

  return { data, errors };
}

function priceRangeFor(centerCourses: any[]): { min: number; max: number } | null {
  const prices = centerCourses
    .map((c) => (c.adminPrice != null ? c.adminPrice : c.individualPrice))
    .filter((p) => typeof p === "number" && p > 0) as number[];
  if (prices.length === 0) return null;
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export function registerCenterRoutes(app: Express): void {
  // ---------- Public ----------
  app.get("/api/centers", async (_req, res) => {
    try {
      const allCenters = await db
        .select()
        .from(centers)
        .where(eq(centers.isActive, true))
        .orderBy(desc(centers.isFeatured), asc(centers.sortOrder), desc(centers.createdAt));

      const allCourses = await db.select().from(courses).where(eq(courses.isActive, true));
      const allTrainers = await db
        .select()
        .from(trainerApplications)
        .where(eq(trainerApplications.status, "approved"));

      const result = allCenters.map((center) => {
        const centerCourses = allCourses.filter((c) => c.centerId === center.id);
        const trainerCount = allTrainers.filter((t) => t.centerId === center.id).length;
        return {
          ...center,
          courseCount: centerCourses.length,
          trainerCount,
          priceRange: priceRangeFor(centerCourses),
        };
      });

      res.json(result);
    } catch (error) {
      console.error("Error fetching centers:", error);
      res.status(500).json({ message: "Failed to fetch centers" });
    }
  });

  app.get("/api/centers/slug/:slug", async (req, res) => {
    try {
      const [center] = await db.select().from(centers).where(eq(centers.slug, req.params.slug));
      if (!center || !center.isActive) {
        return res.status(404).json({ message: "Center not found" });
      }

      const centerCourses = await db
        .select()
        .from(courses)
        .where(and(eq(courses.centerId, center.id), eq(courses.isActive, true)))
        .orderBy(asc(courses.sortOrder), desc(courses.createdAt));

      const centerTrainers = await db
        .select()
        .from(trainerApplications)
        .where(and(eq(trainerApplications.centerId, center.id), eq(trainerApplications.status, "approved")));

      const publicTrainers = centerTrainers.map((t) => ({
        id: t.id,
        fullName: t.fullName,
        bio: t.bio,
        specializations: t.specializations,
        teachingLevels: t.teachingLevels,
        yearsExperience: t.yearsExperience,
        country: t.country,
        city: t.city,
      }));

      res.json({
        ...center,
        courses: centerCourses,
        trainers: publicTrainers,
        priceRange: priceRangeFor(centerCourses),
      });
    } catch (error) {
      console.error("Error fetching center:", error);
      res.status(500).json({ message: "Failed to fetch center" });
    }
  });

  // ---------- Admin ----------
  app.get("/api/admin/centers", requireAdminAuth, requirePermission("centers"), async (_req, res) => {
    try {
      const allCenters = await db
        .select()
        .from(centers)
        .orderBy(asc(centers.sortOrder), desc(centers.createdAt));

      const allCourses = await db.select().from(courses);
      const allTrainers = await db.select().from(trainerApplications);

      const result = allCenters.map((center) => ({
        ...center,
        courseCount: allCourses.filter((c) => c.centerId === center.id).length,
        trainerCount: allTrainers.filter((t) => t.centerId === center.id).length,
      }));

      res.json(result);
    } catch (error) {
      console.error("Error fetching admin centers:", error);
      res.status(500).json({ message: "Failed to fetch centers" });
    }
  });

  app.post("/api/admin/centers", requireAdminAuth, requirePermission("centers"), async (req, res) => {
    try {
      const { data, errors } = buildCenterData(req.body);
      if (errors.length > 0) {
        return res.status(400).json({ message: errors.join(", "), errors });
      }
      const [created] = await db.insert(centers).values(data as InsertCenter).returning();
      res.status(201).json(created);
    } catch (error: any) {
      console.error("Error creating center:", error);
      if (error?.code === "23505") {
        return res.status(400).json({ message: "الرابط (slug) مستخدم بالفعل" });
      }
      res.status(500).json({ message: "Failed to create center" });
    }
  });

  app.put("/api/admin/centers/:id", requireAdminAuth, requirePermission("centers"), async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف المركز غير صالح" });
      }
      const { data, errors } = buildCenterData(req.body);
      if (errors.length > 0) {
        return res.status(400).json({ message: errors.join(", "), errors });
      }
      const [updated] = await db
        .update(centers)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(centers.id, req.params.id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Center not found" });
      }
      res.json(updated);
    } catch (error: any) {
      console.error("Error updating center:", error);
      if (error?.code === "23505") {
        return res.status(400).json({ message: "الرابط (slug) مستخدم بالفعل" });
      }
      res.status(500).json({ message: "Failed to update center" });
    }
  });

  app.delete("/api/admin/centers/:id", requireAdminAuth, requirePermission("centers"), async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف المركز غير صالح" });
      }
      // Detach courses and trainers from this center (keep them as platform/independent)
      await db.update(courses).set({ centerId: null }).where(eq(courses.centerId, req.params.id));
      await db
        .update(trainerApplications)
        .set({ centerId: null })
        .where(eq(trainerApplications.centerId, req.params.id));

      const [deleted] = await db.delete(centers).where(eq(centers.id, req.params.id)).returning();
      if (!deleted) {
        return res.status(404).json({ message: "Center not found" });
      }
      res.json({ message: "Center deleted successfully" });
    } catch (error) {
      console.error("Error deleting center:", error);
      res.status(500).json({ message: "Failed to delete center" });
    }
  });
}
