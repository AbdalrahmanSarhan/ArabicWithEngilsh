import type { Express } from "express";
import { db } from "../db";
import {
  trainers,
  trainerOfferings,
  trainerAvailability,
  trainerTimeSlots,
  trainerApplications,
  type InsertTrainer,
  type InsertTrainerOffering,
  type InsertTrainerAvailability,
  type InsertTrainerTimeSlot,
} from "@shared/schema";
import { eq, and, asc, desc, gte, inArray } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";
import { sanitizeString, isValidUUID } from "../utils/validation";

const VALID_CATEGORIES = [
  "conversation",
  "foundation",
  "ielts",
  "toefl",
  "exam",
  "business",
  "kids",
  "embassy",
  "academic",
  "general",
  "assessment",
];
const VALID_FORMATS = ["individual", "duo", "group"];
const VALID_DELIVERY = ["online", "offline"];
const VALID_METHODS = ["online", "offline", "both"];
const VALID_SLOT_STATUSES = ["free", "blocked"]; // admins can only flip free<->blocked

const SLOT_HORIZON_DAYS = 28;

// ----------------------------- helpers -----------------------------

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function isValidTime(t: any): boolean {
  return typeof t === "string" && /^([01]\d|2[0-3]):([0-5]\d)$/.test(t);
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(mins: number): string {
  return `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
}

function localDateStr(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function cleanStringArray(value: any, max = 30): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((s: any) => sanitizeString(String(s)))
    .filter(Boolean)
    .slice(0, max);
}

function slugify(value: any): string {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 100);
}

function buildTrainerData(body: any): { data: Partial<InsertTrainer>; errors: string[] } {
  const errors: string[] = [];

  if (!body.nameAr || typeof body.nameAr !== "string" || body.nameAr.trim().length < 2) {
    errors.push("اسم المدرب مطلوب ويجب أن يكون أكثر من حرفين");
  }

  const teachingMethod = VALID_METHODS.includes(body.teachingMethod) ? body.teachingMethod : "online";

  const data: Partial<InsertTrainer> = {
    nameAr: sanitizeString(body.nameAr),
    nameEn: sanitizeString(body.nameEn) || sanitizeString(body.nameAr),
    headline: sanitizeString(body.headline) || null,
    bio: sanitizeString(body.bio) || null,
    avatarUrl: body.avatarUrl || null,
    coverUrl: body.coverUrl || null,
    brandColor:
      typeof body.brandColor === "string" && /^#[0-9a-fA-F]{3,8}$/.test(body.brandColor.trim())
        ? body.brandColor.trim()
        : null,
    specializations: cleanStringArray(body.specializations),
    languages: cleanStringArray(body.languages),
    teachingLevels: cleanStringArray(body.teachingLevels),
    certifications: cleanStringArray(body.certifications),
    teachingMethod,
    yearsExperience: sanitizeString(body.yearsExperience) || null,
    country: sanitizeString(body.country) || null,
    city: sanitizeString(body.city) || null,
    rating: Math.min(Math.max(Number(body.rating) || 0, 0), 5),
    ratingCount: Math.max(Number(body.ratingCount) || 0, 0),
    commissionPercent: Math.min(Math.max(Number(body.commissionPercent) || 0, 0), 100),
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    isPublished: Boolean(body.isPublished),
    isFeatured: Boolean(body.isFeatured),
    isVerified: Boolean(body.isVerified),
    sortOrder: Math.abs(Number(body.sortOrder)) || 0,
  };

  if (body.centerId !== undefined) {
    data.centerId = body.centerId && isValidUUID(body.centerId) ? body.centerId : null;
  }
  if (body.applicationId !== undefined) {
    data.applicationId =
      body.applicationId && isValidUUID(body.applicationId) ? body.applicationId : null;
  }
  if (body.slug !== undefined) {
    data.slug = body.slug ? slugify(body.slug) : null;
  }

  return { data, errors };
}

function buildOfferingData(
  body: any,
  trainerId: string,
): { data: Partial<InsertTrainerOffering>; errors: string[] } {
  const errors: string[] = [];

  const category =
    typeof body.category === "string" && VALID_CATEGORIES.includes(body.category.trim())
      ? body.category.trim()
      : "general";

  const price = Number(body.price);
  if (!Number.isFinite(price) || price < 0) {
    errors.push("السعر مطلوب ويجب أن يكون رقماً صحيحاً");
  }

  const format = VALID_FORMATS.includes(body.format) ? body.format : "individual";
  const deliveryMode = VALID_DELIVERY.includes(body.deliveryMode) ? body.deliveryMode : "online";
  const duration = Math.min(Math.max(Number(body.sessionDurationMinutes) || 60, 15), 480);

  const data: Partial<InsertTrainerOffering> = {
    trainerId,
    category,
    titleAr: sanitizeString(body.titleAr) || null,
    titleEn: sanitizeString(body.titleEn) || null,
    description: sanitizeString(body.description) || null,
    format,
    deliveryMode,
    sessionDurationMinutes: duration,
    price: Math.round(price),
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
    sortOrder: Math.abs(Number(body.sortOrder)) || 0,
  };

  return { data, errors };
}

// Public-facing: drop admin-only / internal fields so they never reach
// unauthenticated visitors, even as the schema grows.
function sanitizeTrainerPublic<T extends Record<string, any>>(trainer: T) {
  const { commissionPercent, applicationId, isActive, isPublished, ...rest } = trainer;
  return rest;
}

function priceRangeFor(offerings: any[]): { min: number; max: number } | null {
  const prices = offerings
    .filter((o) => o.isActive !== false)
    .map((o) => o.price)
    .filter((p) => typeof p === "number" && p >= 0) as number[];
  if (prices.length === 0) return null;
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

// Earliest free upcoming slot, as a "YYYY-MM-DD HH:MM" string (or null).
function nextAvailableFrom(slots: any[]): { date: string; startTime: string } | null {
  const free = slots
    .filter((s) => s.status === "free")
    .sort((a, b) =>
      a.date === b.date ? a.startTime.localeCompare(b.startTime) : a.date.localeCompare(b.date),
    );
  return free.length ? { date: free[0].date, startTime: free[0].startTime } : null;
}

// (Re)generate concrete bookable slots from the weekly template for the
// upcoming horizon. Preserves booked/blocked slots; refreshes free ones.
async function regenerateSlotsForTrainer(trainerId: string, days = SLOT_HORIZON_DAYS): Promise<number> {
  const templates = await db
    .select()
    .from(trainerAvailability)
    .where(and(eq(trainerAvailability.trainerId, trainerId), eq(trainerAvailability.isActive, true)));

  const today = new Date();
  const todayStr = localDateStr(today);

  // Remove future free slots so a removed template hour disappears; keep
  // booked/blocked rows intact.
  await db
    .delete(trainerTimeSlots)
    .where(
      and(
        eq(trainerTimeSlots.trainerId, trainerId),
        gte(trainerTimeSlots.date, todayStr),
        eq(trainerTimeSlots.status, "free"),
      ),
    );

  if (templates.length === 0) return 0;

  const toInsert: InsertTrainerTimeSlot[] = [];
  for (let d = 0; d < days; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() + d);
    const dow = date.getDay();
    const dateStr = localDateStr(date);
    for (const tpl of templates) {
      if (tpl.dayOfWeek !== dow) continue;
      const start = timeToMinutes(tpl.startTime);
      const end = timeToMinutes(tpl.endTime);
      const step = tpl.slotDurationMinutes || 60;
      if (step <= 0 || end <= start) continue;
      for (let m = start; m + step <= end; m += step) {
        toInsert.push({
          trainerId,
          date: dateStr,
          startTime: minutesToTime(m),
          endTime: minutesToTime(m + step),
          durationMinutes: step,
          status: "free",
        });
      }
    }
  }

  if (toInsert.length === 0) return 0;
  // onConflictDoNothing protects against re-creating a free slot where a
  // booked/blocked one already exists at the same (trainer, date, start).
  await db.insert(trainerTimeSlots).values(toInsert).onConflictDoNothing();
  return toInsert.length;
}

export function registerTrainerRoutes(app: Express): void {
  // ============================ PUBLIC ============================

  // List published trainers; optionally filter by category, with price range,
  // rating and next-available summary.
  app.get("/api/trainers", async (req, res) => {
    try {
      const list = await db
        .select()
        .from(trainers)
        .where(and(eq(trainers.isActive, true), eq(trainers.isPublished, true)))
        .orderBy(desc(trainers.isFeatured), asc(trainers.sortOrder), desc(trainers.createdAt));

      if (list.length === 0) return res.json([]);

      const ids = list.map((t) => t.id);
      const offerings = await db
        .select()
        .from(trainerOfferings)
        .where(and(inArray(trainerOfferings.trainerId, ids), eq(trainerOfferings.isActive, true)));

      const todayStr = localDateStr(new Date());
      const slots = await db
        .select()
        .from(trainerTimeSlots)
        .where(and(inArray(trainerTimeSlots.trainerId, ids), gte(trainerTimeSlots.date, todayStr)));

      let result = list.map((t) => {
        const myOfferings = offerings.filter((o) => o.trainerId === t.id);
        const mySlots = slots.filter((s) => s.trainerId === t.id);
        return {
          ...sanitizeTrainerPublic(t),
          categories: Array.from(new Set(myOfferings.map((o) => o.category))),
          offeringCount: myOfferings.length,
          priceRange: priceRangeFor(myOfferings),
          nextAvailable: nextAvailableFrom(mySlots),
        };
      });

      // ----- Filtering -----
      const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
      const priceMin = Number(req.query.priceMin);
      const priceMax = Number(req.query.priceMax);
      const ratingMin = Number(req.query.ratingMin);

      if (category) {
        result = result.filter((t) => t.categories.includes(category));
      }
      if (!Number.isNaN(priceMin)) {
        result = result.filter((t) => t.priceRange != null && t.priceRange.max >= priceMin);
      }
      if (!Number.isNaN(priceMax)) {
        result = result.filter((t) => t.priceRange != null && t.priceRange.min <= priceMax);
      }
      if (!Number.isNaN(ratingMin)) {
        result = result.filter((t) => (t.rating || 0) >= ratingMin);
      }

      // ----- Sorting -----
      const sort = typeof req.query.sort === "string" ? req.query.sort : "featured";
      const minPrice = (t: any) => (t.priceRange ? t.priceRange.min : Number.POSITIVE_INFINITY);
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
      console.error("Error fetching trainers:", error);
      res.status(500).json({ message: "Failed to fetch trainers" });
    }
  });

  // Distinct categories with a count of published trainers offering each.
  app.get("/api/trainers/meta/categories", async (_req, res) => {
    try {
      const published = await db
        .select()
        .from(trainers)
        .where(and(eq(trainers.isActive, true), eq(trainers.isPublished, true)));
      const ids = published.map((t) => t.id);
      if (ids.length === 0) return res.json([]);

      const offerings = await db
        .select()
        .from(trainerOfferings)
        .where(and(inArray(trainerOfferings.trainerId, ids), eq(trainerOfferings.isActive, true)));

      const counts = new Map<string, Set<string>>();
      for (const o of offerings) {
        if (!counts.has(o.category)) counts.set(o.category, new Set());
        counts.get(o.category)!.add(o.trainerId);
      }
      const result = Array.from(counts.entries())
        .map(([category, set]) => ({ category, trainerCount: set.size }))
        .sort((a, b) => b.trainerCount - a.trainerCount);
      res.json(result);
    } catch (error) {
      console.error("Error fetching trainer categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Single published trainer by slug, with offerings + upcoming free slots.
  app.get("/api/trainers/slug/:slug", async (req, res) => {
    try {
      const [trainer] = await db.select().from(trainers).where(eq(trainers.slug, req.params.slug));
      if (!trainer || !trainer.isActive || !trainer.isPublished) {
        return res.status(404).json({ message: "Trainer not found" });
      }

      const offerings = await db
        .select()
        .from(trainerOfferings)
        .where(and(eq(trainerOfferings.trainerId, trainer.id), eq(trainerOfferings.isActive, true)))
        .orderBy(asc(trainerOfferings.sortOrder), desc(trainerOfferings.createdAt));

      const todayStr = localDateStr(new Date());
      const slots = await db
        .select()
        .from(trainerTimeSlots)
        .where(
          and(
            eq(trainerTimeSlots.trainerId, trainer.id),
            gte(trainerTimeSlots.date, todayStr),
            eq(trainerTimeSlots.status, "free"),
          ),
        )
        .orderBy(asc(trainerTimeSlots.date), asc(trainerTimeSlots.startTime));

      res.json({
        ...sanitizeTrainerPublic(trainer),
        offerings,
        priceRange: priceRangeFor(offerings),
        upcomingSlots: slots,
        nextAvailable: nextAvailableFrom(slots),
      });
    } catch (error) {
      console.error("Error fetching trainer:", error);
      res.status(500).json({ message: "Failed to fetch trainer" });
    }
  });

  // ============================ ADMIN ============================

  app.get(
    "/api/admin/trainers",
    requireAdminAuth,
    requirePermission("trainers"),
    async (_req, res) => {
      try {
        const list = await db
          .select()
          .from(trainers)
          .orderBy(asc(trainers.sortOrder), desc(trainers.createdAt));

        const ids = list.map((t) => t.id);
        const offerings = ids.length
          ? await db.select().from(trainerOfferings).where(inArray(trainerOfferings.trainerId, ids))
          : [];

        const result = list.map((t) => {
          const myOfferings = offerings.filter((o) => o.trainerId === t.id);
          return {
            ...t,
            offeringCount: myOfferings.length,
            priceRange: priceRangeFor(myOfferings),
          };
        });

        res.json(result);
      } catch (error) {
        console.error("Error fetching admin trainers:", error);
        res.status(500).json({ message: "Failed to fetch trainers" });
      }
    },
  );

  app.get(
    "/api/admin/trainers/:id",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }
        const [trainer] = await db.select().from(trainers).where(eq(trainers.id, req.params.id));
        if (!trainer) return res.status(404).json({ message: "Trainer not found" });

        const offerings = await db
          .select()
          .from(trainerOfferings)
          .where(eq(trainerOfferings.trainerId, trainer.id))
          .orderBy(asc(trainerOfferings.sortOrder), desc(trainerOfferings.createdAt));

        const availability = await db
          .select()
          .from(trainerAvailability)
          .where(eq(trainerAvailability.trainerId, trainer.id))
          .orderBy(asc(trainerAvailability.dayOfWeek), asc(trainerAvailability.startTime));

        res.json({ ...trainer, offerings, availability });
      } catch (error) {
        console.error("Error fetching trainer:", error);
        res.status(500).json({ message: "Failed to fetch trainer" });
      }
    },
  );

  app.post(
    "/api/admin/trainers",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        const { data, errors } = buildTrainerData(req.body);
        if (errors.length > 0) {
          return res.status(400).json({ message: errors.join(", "), errors });
        }
        const [created] = await db.insert(trainers).values(data as InsertTrainer).returning();
        res.status(201).json(created);
      } catch (error: any) {
        console.error("Error creating trainer:", error);
        if (error?.code === "23505") {
          return res.status(400).json({ message: "الرابط (slug) مستخدم بالفعل" });
        }
        res.status(500).json({ message: "Failed to create trainer" });
      }
    },
  );

  // Create a draft trainer profile pre-filled from an approved application.
  app.post(
    "/api/admin/trainers/from-application/:applicationId",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.applicationId)) {
          return res.status(400).json({ message: "معرف الطلب غير صالح" });
        }
        const [appRow] = await db
          .select()
          .from(trainerApplications)
          .where(eq(trainerApplications.id, req.params.applicationId));
        if (!appRow) return res.status(404).json({ message: "Application not found" });

        if (appRow.status !== "approved") {
          return res.status(400).json({
            message: "لا يمكن إنشاء ملف مدرب إلا من طلب مقبول (approved)",
          });
        }

        const [existing] = await db
          .select({ id: trainers.id })
          .from(trainers)
          .where(eq(trainers.applicationId, appRow.id));
        if (existing) {
          return res.status(409).json({
            message: "يوجد ملف مدرب منشأ من هذا الطلب بالفعل",
            trainerId: existing.id,
          });
        }

        const data: InsertTrainer = {
          applicationId: appRow.id,
          centerId: appRow.centerId || null,
          nameAr: appRow.fullName,
          nameEn: appRow.fullName,
          bio: appRow.bio || null,
          specializations: appRow.specializations || [],
          teachingLevels: appRow.teachingLevels || [],
          certifications: appRow.certifications || [],
          teachingMethod: VALID_METHODS.includes(appRow.teachingMethod || "")
            ? (appRow.teachingMethod as string)
            : "online",
          yearsExperience: appRow.yearsExperience || null,
          country: appRow.country || null,
          city: appRow.city || null,
          slug: slugify(appRow.fullName) || null,
          isPublished: false,
        };

        const [created] = await db.insert(trainers).values(data).returning();
        res.status(201).json(created);
      } catch (error: any) {
        console.error("Error creating trainer from application:", error);
        if (error?.code === "23505") {
          // slug collision — retry once without a slug so the admin can set it
          try {
            const [appRow] = await db
              .select()
              .from(trainerApplications)
              .where(eq(trainerApplications.id, req.params.applicationId));
            const [created] = await db
              .insert(trainers)
              .values({
                applicationId: appRow.id,
                centerId: appRow.centerId || null,
                nameAr: appRow.fullName,
                nameEn: appRow.fullName,
                bio: appRow.bio || null,
                specializations: appRow.specializations || [],
                isPublished: false,
              } as InsertTrainer)
              .returning();
            return res.status(201).json(created);
          } catch {
            return res.status(400).json({ message: "تعذّر إنشاء الملف من الطلب" });
          }
        }
        res.status(500).json({ message: "Failed to create trainer" });
      }
    },
  );

  app.put(
    "/api/admin/trainers/:id",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }
        const { data, errors } = buildTrainerData(req.body);
        if (errors.length > 0) {
          return res.status(400).json({ message: errors.join(", "), errors });
        }
        const [updated] = await db
          .update(trainers)
          .set({ ...data, updatedAt: new Date() })
          .where(eq(trainers.id, req.params.id))
          .returning();
        if (!updated) return res.status(404).json({ message: "Trainer not found" });
        res.json(updated);
      } catch (error: any) {
        console.error("Error updating trainer:", error);
        if (error?.code === "23505") {
          return res.status(400).json({ message: "الرابط (slug) مستخدم بالفعل" });
        }
        res.status(500).json({ message: "Failed to update trainer" });
      }
    },
  );

  app.delete(
    "/api/admin/trainers/:id",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }
        await db.delete(trainerOfferings).where(eq(trainerOfferings.trainerId, req.params.id));
        await db.delete(trainerAvailability).where(eq(trainerAvailability.trainerId, req.params.id));
        await db.delete(trainerTimeSlots).where(eq(trainerTimeSlots.trainerId, req.params.id));
        const [deleted] = await db
          .delete(trainers)
          .where(eq(trainers.id, req.params.id))
          .returning();
        if (!deleted) return res.status(404).json({ message: "Trainer not found" });
        res.json({ message: "Trainer deleted successfully" });
      } catch (error) {
        console.error("Error deleting trainer:", error);
        res.status(500).json({ message: "Failed to delete trainer" });
      }
    },
  );

  // ---------------------- Offerings (admin) ----------------------

  app.get(
    "/api/admin/trainers/:id/offerings",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }
        const offerings = await db
          .select()
          .from(trainerOfferings)
          .where(eq(trainerOfferings.trainerId, req.params.id))
          .orderBy(asc(trainerOfferings.sortOrder), desc(trainerOfferings.createdAt));
        res.json(offerings);
      } catch (error) {
        console.error("Error fetching offerings:", error);
        res.status(500).json({ message: "Failed to fetch offerings" });
      }
    },
  );

  app.post(
    "/api/admin/trainers/:id/offerings",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }
        const [trainer] = await db.select().from(trainers).where(eq(trainers.id, req.params.id));
        if (!trainer) return res.status(404).json({ message: "Trainer not found" });

        const { data, errors } = buildOfferingData(req.body, req.params.id);
        if (errors.length > 0) {
          return res.status(400).json({ message: errors.join(", "), errors });
        }
        const [created] = await db
          .insert(trainerOfferings)
          .values(data as InsertTrainerOffering)
          .returning();
        res.status(201).json(created);
      } catch (error) {
        console.error("Error creating offering:", error);
        res.status(500).json({ message: "Failed to create offering" });
      }
    },
  );

  app.put(
    "/api/admin/trainers/:trainerId/offerings/:offeringId",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.trainerId) || !isValidUUID(req.params.offeringId)) {
          return res.status(400).json({ message: "معرف غير صالح" });
        }
        const { data, errors } = buildOfferingData(req.body, req.params.trainerId);
        if (errors.length > 0) {
          return res.status(400).json({ message: errors.join(", "), errors });
        }
        const [updated] = await db
          .update(trainerOfferings)
          .set({ ...data, updatedAt: new Date() })
          .where(
            and(
              eq(trainerOfferings.id, req.params.offeringId),
              eq(trainerOfferings.trainerId, req.params.trainerId),
            ),
          )
          .returning();
        if (!updated) return res.status(404).json({ message: "Offering not found" });
        res.json(updated);
      } catch (error) {
        console.error("Error updating offering:", error);
        res.status(500).json({ message: "Failed to update offering" });
      }
    },
  );

  app.delete(
    "/api/admin/trainers/:trainerId/offerings/:offeringId",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.trainerId) || !isValidUUID(req.params.offeringId)) {
          return res.status(400).json({ message: "معرف غير صالح" });
        }
        const [deleted] = await db
          .delete(trainerOfferings)
          .where(
            and(
              eq(trainerOfferings.id, req.params.offeringId),
              eq(trainerOfferings.trainerId, req.params.trainerId),
            ),
          )
          .returning();
        if (!deleted) return res.status(404).json({ message: "Offering not found" });
        res.json({ message: "Offering deleted successfully" });
      } catch (error) {
        console.error("Error deleting offering:", error);
        res.status(500).json({ message: "Failed to delete offering" });
      }
    },
  );

  // ---------------------- Availability (admin) ----------------------

  // Get the weekly template.
  app.get(
    "/api/admin/trainers/:id/availability",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }
        const rows = await db
          .select()
          .from(trainerAvailability)
          .where(eq(trainerAvailability.trainerId, req.params.id))
          .orderBy(asc(trainerAvailability.dayOfWeek), asc(trainerAvailability.startTime));
        res.json(rows);
      } catch (error) {
        console.error("Error fetching availability:", error);
        res.status(500).json({ message: "Failed to fetch availability" });
      }
    },
  );

  // Replace the whole weekly template, then regenerate upcoming slots.
  app.put(
    "/api/admin/trainers/:id/availability",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }
        const [trainer] = await db.select().from(trainers).where(eq(trainers.id, req.params.id));
        if (!trainer) return res.status(404).json({ message: "Trainer not found" });

        const incoming = Array.isArray(req.body?.template) ? req.body.template : [];
        const rows: InsertTrainerAvailability[] = [];
        for (const r of incoming) {
          const dayOfWeek = Number(r.dayOfWeek);
          if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) continue;
          if (!isValidTime(r.startTime) || !isValidTime(r.endTime)) continue;
          if (timeToMinutes(r.endTime) <= timeToMinutes(r.startTime)) continue;
          const slotDurationMinutes = Math.min(Math.max(Number(r.slotDurationMinutes) || 60, 15), 480);
          rows.push({
            trainerId: req.params.id,
            dayOfWeek,
            startTime: r.startTime,
            endTime: r.endTime,
            slotDurationMinutes,
            isActive: r.isActive !== undefined ? Boolean(r.isActive) : true,
          });
        }

        await db.delete(trainerAvailability).where(eq(trainerAvailability.trainerId, req.params.id));
        if (rows.length > 0) {
          await db.insert(trainerAvailability).values(rows);
        }

        const generated = await regenerateSlotsForTrainer(req.params.id);
        res.json({ template: rows, slotsGenerated: generated });
      } catch (error) {
        console.error("Error saving availability:", error);
        res.status(500).json({ message: "Failed to save availability" });
      }
    },
  );

  // Force regeneration of upcoming slots from the existing template.
  app.post(
    "/api/admin/trainers/:id/slots/regenerate",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }
        const generated = await regenerateSlotsForTrainer(req.params.id);
        res.json({ slotsGenerated: generated });
      } catch (error) {
        console.error("Error regenerating slots:", error);
        res.status(500).json({ message: "Failed to regenerate slots" });
      }
    },
  );

  // List concrete slots (optionally from a date), for the calendar view.
  app.get(
    "/api/admin/trainers/:id/slots",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }
        const fromRaw = typeof req.query.from === "string" ? req.query.from : "";
        const from = /^\d{4}-\d{2}-\d{2}$/.test(fromRaw) ? fromRaw : localDateStr(new Date());
        const slots = await db
          .select()
          .from(trainerTimeSlots)
          .where(
            and(eq(trainerTimeSlots.trainerId, req.params.id), gte(trainerTimeSlots.date, from)),
          )
          .orderBy(asc(trainerTimeSlots.date), asc(trainerTimeSlots.startTime));
        res.json(slots);
      } catch (error) {
        console.error("Error fetching slots:", error);
        res.status(500).json({ message: "Failed to fetch slots" });
      }
    },
  );

  // Flip a single slot between free and blocked (cannot touch booked slots).
  app.patch(
    "/api/admin/trainers/:trainerId/slots/:slotId",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.trainerId) || !isValidUUID(req.params.slotId)) {
          return res.status(400).json({ message: "معرف غير صالح" });
        }
        const status = String(req.body?.status || "").trim();
        if (!VALID_SLOT_STATUSES.includes(status)) {
          return res.status(400).json({ message: "حالة غير صالحة" });
        }
        const [slot] = await db
          .select()
          .from(trainerTimeSlots)
          .where(
            and(
              eq(trainerTimeSlots.id, req.params.slotId),
              eq(trainerTimeSlots.trainerId, req.params.trainerId),
            ),
          );
        if (!slot) return res.status(404).json({ message: "Slot not found" });
        if (slot.status === "booked") {
          return res.status(400).json({ message: "لا يمكن تعديل موعد محجوز" });
        }
        const [updated] = await db
          .update(trainerTimeSlots)
          .set({ status, updatedAt: new Date() })
          .where(eq(trainerTimeSlots.id, req.params.slotId))
          .returning();
        res.json(updated);
      } catch (error) {
        console.error("Error updating slot:", error);
        res.status(500).json({ message: "Failed to update slot" });
      }
    },
  );
}
