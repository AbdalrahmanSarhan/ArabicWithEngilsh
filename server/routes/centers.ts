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
    brandColor:
      typeof body.brandColor === "string" && /^#[0-9a-fA-F]{3,8}$/.test(body.brandColor.trim())
        ? body.brandColor.trim()
        : null,
    rating: Math.min(Math.max(Number(body.rating) || 0, 0), 5),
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
  app.get("/api/centers", async (req, res) => {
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

      let result = allCenters.map((center) => {
        const centerCourses = allCourses.filter((c) => c.centerId === center.id);
        const trainerCount = allTrainers.filter((t) => t.centerId === center.id).length;
        return {
          ...center,
          courseCount: centerCourses.length,
          trainerCount,
          priceRange: priceRangeFor(centerCourses),
        };
      });

      // ----- Filtering -----
      const city = typeof req.query.city === "string" ? req.query.city.trim().toLowerCase() : "";
      const specialty =
        typeof req.query.specialty === "string" ? req.query.specialty.trim().toLowerCase() : "";
      const moneyModel =
        typeof req.query.moneyModel === "string" ? req.query.moneyModel.trim() : "";
      const priceMin = Number(req.query.priceMin);
      const priceMax = Number(req.query.priceMax);

      if (city) {
        result = result.filter((c) => (c.city || "").toLowerCase() === city);
      }
      if (specialty) {
        result = result.filter((c) =>
          (c.specialties || []).some((s) => s.toLowerCase() === specialty),
        );
      }
      if (moneyModel && VALID_MONEY_MODELS.includes(moneyModel)) {
        result = result.filter((c) => c.moneyModel === moneyModel);
      }
      if (!Number.isNaN(priceMin)) {
        result = result.filter((c) => c.priceRange != null && c.priceRange.max >= priceMin);
      }
      if (!Number.isNaN(priceMax)) {
        result = result.filter((c) => c.priceRange != null && c.priceRange.min <= priceMax);
      }

      // ----- Sorting -----
      const sort = typeof req.query.sort === "string" ? req.query.sort : "featured";
      const minPrice = (c: any) => (c.priceRange ? c.priceRange.min : Number.POSITIVE_INFINITY);
      switch (sort) {
        case "price-asc":
          result.sort((a, b) => minPrice(a) - minPrice(b));
          break;
        case "price-desc":
          result.sort((a, b) => (b.priceRange?.min || 0) - (a.priceRange?.min || 0));
          break;
        case "rating":
          result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          break;
        case "courses":
          result.sort((a, b) => (b.courseCount || 0) - (a.courseCount || 0));
          break;
        case "newest":
          result.sort(
            (a, b) =>
              new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
          );
          break;
        case "featured":
        default:
          result.sort(
            (a, b) =>
              (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) ||
              (a.sortOrder || 0) - (b.sortOrder || 0),
          );
          break;
      }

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
