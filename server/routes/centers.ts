import type { Express } from "express";
import { db } from "../db";
import {
  centers,
  centerLeads,
  courses,
  trainerApplications,
  trainers,
  type InsertCenter,
  type InsertCenterLead,
} from "@shared/schema";
import { eq, and, asc, desc, gte, lte } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { requireAdminAuth, requirePermission } from "./adminAuth";
import { sanitizeString, isValidUUID, isValidEmail } from "../utils/validation";
import { sendEmailWithSender, getSenderForCategory } from "../utils/emailService";

const VALID_MONEY_MODELS = ["commission", "marketing-only"];
const VALID_LEAD_CHANNELS = ["whatsapp", "phone", "email"];
const VALID_LEAD_STATUSES = ["new", "contacted", "converted", "lost"];

async function notifyCenterOfLead(center: any, lead: InsertCenterLead): Promise<void> {
  const to = center?.leadEmail || center?.email;
  if (!to) return;
  try {
    const sender = await getSenderForCategory("notifications").catch(() => null);
    const channelLabel =
      lead.contactChannel === "whatsapp"
        ? "واتساب"
        : lead.contactChannel === "phone"
        ? "هاتف"
        : "بريد إلكتروني";
    const html = `
      <div dir="rtl" style="font-family: Arial, sans-serif; line-height: 1.7; color: #1f2937;">
        <h2 style="color:#2563eb;">عميل محتمل جديد عبر منصة عربي مع إنجليزي 🎓</h2>
        <p>وصلك استفسار جديد عن إحدى دوراتكم:</p>
        <ul style="padding-inline-start: 18px;">
          <li><b>الدورة:</b> ${lead.courseName || "غير محدّدة"}</li>
          <li><b>الاسم:</b> ${lead.contactName || "غير متوفر"}</li>
          <li><b>قناة التواصل:</b> ${channelLabel}</li>
          ${lead.contactPhone ? `<li><b>الهاتف:</b> ${lead.contactPhone}</li>` : ""}
          ${lead.contactEmail ? `<li><b>البريد:</b> ${lead.contactEmail}</li>` : ""}
        </ul>
        <p style="color:#6b7280; font-size: 13px;">يُرجى التواصل مع العميل في أقرب وقت لإتمام التسجيل.</p>
      </div>`;
    await sendEmailWithSender(
      sender,
      to,
      "عميل محتمل جديد من منصة عربي مع إنجليزي",
      html,
    );
  } catch (err) {
    console.error("Failed to notify center of new lead:", err);
  }
}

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

// Admin-facing: strip the password hash but keep credential metadata the admin
// UI needs (loginEmail, lastLoginAt) plus a derived hasLogin flag.
function sanitizeCenterAdmin<T extends { passwordHash?: string | null }>(center: T): Omit<T, "passwordHash"> & { hasLogin: boolean } {
  const { passwordHash, ...rest } = center;
  return { ...rest, hasLogin: !!passwordHash };
}

// Public-facing: drop every credential-related field so login identifiers and
// account state never reach unauthenticated visitors, even as the schema grows.
export function sanitizeCenterPublic<T extends { passwordHash?: string | null; loginEmail?: string | null; lastLoginAt?: any }>(
  center: T,
): Omit<T, "passwordHash" | "loginEmail" | "lastLoginAt"> {
  const { passwordHash, loginEmail, lastLoginAt, ...rest } = center;
  return rest;
}

export function priceRangeFor(centerCourses: any[]): { min: number; max: number } | null {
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

      const allCourses = await db.select().from(courses).where(and(eq(courses.isActive, true), eq(courses.approvalStatus, "approved")));
      const allTrainers = await db
        .select()
        .from(trainerApplications)
        .where(eq(trainerApplications.status, "approved"));

      let result = allCenters.map((center) => {
        const centerCourses = allCourses.filter((c) => c.centerId === center.id);
        const trainerCount = allTrainers.filter((t) => t.centerId === center.id).length;
        return {
          ...sanitizeCenterPublic(center),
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
        .where(and(eq(courses.centerId, center.id), eq(courses.isActive, true), eq(courses.approvalStatus, "approved")))
        .orderBy(asc(courses.sortOrder), desc(courses.createdAt));

      const centerTrainers = await db
        .select()
        .from(trainerApplications)
        .where(and(eq(trainerApplications.centerId, center.id), eq(trainerApplications.status, "approved")));

      // Map published marketplace trainer profiles back to their source
      // application so we can surface a public profile slug when one exists.
      const appIds = centerTrainers.map((t) => t.id);
      const profiles = appIds.length
        ? await db
            .select()
            .from(trainers)
            .where(and(eq(trainers.isActive, true), eq(trainers.isPublished, true)))
        : [];
      const slugByAppId = new Map<string, string>();
      for (const p of profiles) {
        if (p.applicationId && p.slug && appIds.includes(p.applicationId)) {
          slugByAppId.set(p.applicationId, p.slug);
        }
      }

      const publicTrainers = centerTrainers.map((t) => ({
        id: t.id,
        fullName: t.fullName,
        bio: t.bio,
        specializations: t.specializations,
        teachingLevels: t.teachingLevels,
        yearsExperience: t.yearsExperience,
        country: t.country,
        city: t.city,
        slug: slugByAppId.get(t.id) || null,
      }));

      res.json({
        ...sanitizeCenterPublic(center),
        courses: centerCourses,
        trainers: publicTrainers,
        priceRange: priceRangeFor(centerCourses),
      });
    } catch (error) {
      console.error("Error fetching center:", error);
      res.status(500).json({ message: "Failed to fetch center" });
    }
  });

  // ---------- Lead capture (public) ----------
  // Records that the platform drove a prospect to a marketing-only center
  // via the WhatsApp / phone / email CTA on the registration page.
  app.post("/api/centers/:id/leads", async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف المركز غير صالح" });
      }

      const channel = String(req.body.contactChannel || "").trim();
      if (!VALID_LEAD_CHANNELS.includes(channel)) {
        return res.status(400).json({ message: "قناة تواصل غير صالحة" });
      }

      const [center] = await db.select().from(centers).where(eq(centers.id, req.params.id));
      if (!center || !center.isActive) {
        return res.status(404).json({ message: "Center not found" });
      }
      if (center.moneyModel !== "marketing-only") {
        return res.status(400).json({ message: "هذا المركز لا يعمل بنموذج التسويق فقط" });
      }

      const courseId =
        typeof req.body.courseId === "string" && isValidUUID(req.body.courseId)
          ? req.body.courseId
          : null;

      const leadData: InsertCenterLead = {
        centerId: center.id,
        centerName: center.nameAr,
        courseId,
        courseName: sanitizeString(req.body.courseName) || null,
        contactChannel: channel,
        contactName: sanitizeString(req.body.contactName) || null,
        contactEmail: sanitizeString(req.body.contactEmail) || null,
        contactPhone: sanitizeString(req.body.contactPhone) || null,
        utmSource: sanitizeString(req.body.utmSource) || null,
        status: "new",
      };

      const [created] = await db.insert(centerLeads).values(leadData).returning();

      // Optional: notify the center (best-effort, non-blocking)
      notifyCenterOfLead(center, leadData).catch(() => {});

      res.status(201).json({ id: created.id });
    } catch (error) {
      console.error("Error recording center lead:", error);
      res.status(500).json({ message: "Failed to record lead" });
    }
  });

  // ---------- Admin ----------
  // Leads report: per-center totals + a daily time series, filterable by date range.
  app.get(
    "/api/admin/centers/leads/report",
    requireAdminAuth,
    requirePermission("centers"),
    async (req, res) => {
      try {
        const conditions = [];
        const fromRaw = typeof req.query.from === "string" ? req.query.from : "";
        const toRaw = typeof req.query.to === "string" ? req.query.to : "";
        const from = fromRaw ? new Date(fromRaw) : null;
        const to = toRaw ? new Date(toRaw) : null;
        if (from && !Number.isNaN(from.getTime())) {
          conditions.push(gte(centerLeads.createdAt, from));
        }
        if (to && !Number.isNaN(to.getTime())) {
          // include the whole "to" day
          to.setHours(23, 59, 59, 999);
          conditions.push(lte(centerLeads.createdAt, to));
        }
        const whereClause = conditions.length ? and(...conditions) : undefined;

        const leads = await db
          .select()
          .from(centerLeads)
          .where(whereClause)
          .orderBy(desc(centerLeads.createdAt));

        const allCenters = await db.select().from(centers);
        const centerById = new Map(allCenters.map((c) => [c.id, c]));

        const byCenterMap = new Map<string, any>();
        const dailyMap = new Map<string, number>();
        const channelTotals: Record<string, number> = { whatsapp: 0, phone: 0, email: 0 };

        for (const lead of leads) {
          const key = lead.centerId;
          if (!byCenterMap.has(key)) {
            const center = centerById.get(key);
            byCenterMap.set(key, {
              centerId: key,
              centerName: lead.centerName || center?.nameAr || "—",
              slug: center?.slug || null,
              total: 0,
              new: 0,
              contacted: 0,
              converted: 0,
              lost: 0,
              whatsapp: 0,
              phone: 0,
              email: 0,
              lastLeadAt: lead.createdAt,
            });
          }
          const row = byCenterMap.get(key);
          row.total += 1;
          if (row[lead.status] !== undefined) row[lead.status] += 1;
          if (row[lead.contactChannel] !== undefined) row[lead.contactChannel] += 1;

          if (channelTotals[lead.contactChannel] !== undefined) {
            channelTotals[lead.contactChannel] += 1;
          }

          const day = lead.createdAt
            ? new Date(lead.createdAt).toISOString().slice(0, 10)
            : "unknown";
          dailyMap.set(day, (dailyMap.get(day) || 0) + 1);
        }

        const byCenter = Array.from(byCenterMap.values()).sort((a, b) => b.total - a.total);
        const daily = Array.from(dailyMap.entries())
          .map(([date, count]) => ({ date, count }))
          .sort((a, b) => a.date.localeCompare(b.date));

        const totals = {
          total: leads.length,
          converted: leads.filter((l) => l.status === "converted").length,
          centersWithLeads: byCenter.length,
          channels: channelTotals,
        };

        res.json({ totals, byCenter, daily });
      } catch (error) {
        console.error("Error building leads report:", error);
        res.status(500).json({ message: "Failed to build leads report" });
      }
    },
  );

  // Recent leads list (optionally filtered by center) for follow-up.
  app.get(
    "/api/admin/centers/leads",
    requireAdminAuth,
    requirePermission("centers"),
    async (req, res) => {
      try {
        const conditions = [];
        if (typeof req.query.centerId === "string" && isValidUUID(req.query.centerId)) {
          conditions.push(eq(centerLeads.centerId, req.query.centerId));
        }
        const status = typeof req.query.status === "string" ? req.query.status : "";
        if (status && VALID_LEAD_STATUSES.includes(status)) {
          conditions.push(eq(centerLeads.status, status));
        }
        const whereClause = conditions.length ? and(...conditions) : undefined;
        const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 500);

        const leads = await db
          .select()
          .from(centerLeads)
          .where(whereClause)
          .orderBy(desc(centerLeads.createdAt))
          .limit(limit);

        res.json(leads);
      } catch (error) {
        console.error("Error fetching center leads:", error);
        res.status(500).json({ message: "Failed to fetch leads" });
      }
    },
  );

  // Update a lead's status (e.g. mark converted) for conversion tracking.
  app.patch(
    "/api/admin/centers/leads/:leadId",
    requireAdminAuth,
    requirePermission("centers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.leadId)) {
          return res.status(400).json({ message: "معرف العميل غير صالح" });
        }
        const status = String(req.body.status || "").trim();
        if (!VALID_LEAD_STATUSES.includes(status)) {
          return res.status(400).json({ message: "حالة غير صالحة" });
        }
        const update: Partial<InsertCenterLead> = { status };
        if (req.body.notes !== undefined) {
          update.notes = sanitizeString(req.body.notes) || null;
        }
        const [updated] = await db
          .update(centerLeads)
          .set(update)
          .where(eq(centerLeads.id, req.params.leadId))
          .returning();
        if (!updated) {
          return res.status(404).json({ message: "Lead not found" });
        }
        res.json(updated);
      } catch (error) {
        console.error("Error updating lead:", error);
        res.status(500).json({ message: "Failed to update lead" });
      }
    },
  );

  app.get("/api/admin/centers", requireAdminAuth, requirePermission("centers"), async (_req, res) => {
    try {
      const allCenters = await db
        .select()
        .from(centers)
        .orderBy(asc(centers.sortOrder), desc(centers.createdAt));

      const allCourses = await db.select().from(courses);
      const allTrainers = await db.select().from(trainerApplications);

      const result = allCenters.map((center) => ({
        ...sanitizeCenterAdmin(center),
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
      res.status(201).json(sanitizeCenterAdmin(created));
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
      res.json(sanitizeCenterAdmin(updated));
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

  // ---------- Center login credentials (platform admin only) ----------
  // Set / update a center's self-service login. Passing an empty password
  // keeps the existing one (lets an admin change just the email). Passing
  // `clear: true` removes the login entirely.
  app.put(
    "/api/admin/centers/:id/credentials",
    requireAdminAuth,
    requirePermission("centers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المركز غير صالح" });
        }

        const [center] = await db.select().from(centers).where(eq(centers.id, req.params.id));
        if (!center) {
          return res.status(404).json({ message: "Center not found" });
        }

        if (req.body?.clear === true) {
          await db
            .update(centers)
            .set({ loginEmail: null, passwordHash: null, lastLoginAt: null, updatedAt: new Date() })
            .where(eq(centers.id, center.id));
          return res.json({ message: "تم إلغاء حساب دخول المركز", hasLogin: false, loginEmail: null, lastLoginAt: null });
        }

        const email = String(req.body?.loginEmail || "").toLowerCase().trim();
        const password = String(req.body?.password || "");

        if (!email || !isValidEmail(email)) {
          return res.status(400).json({ message: "البريد الإلكتروني غير صالح" });
        }
        if (!center.passwordHash && password.length < 6) {
          return res.status(400).json({ message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
        }
        if (password && password.length < 6) {
          return res.status(400).json({ message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
        }

        const update: Partial<InsertCenter> = { loginEmail: email, updatedAt: new Date() };
        if (password) {
          update.passwordHash = await bcrypt.hash(password, 12);
        }

        await db.update(centers).set(update).where(eq(centers.id, center.id));
        res.json({ message: "تم حفظ بيانات الدخول", hasLogin: true, loginEmail: email, lastLoginAt: center.lastLoginAt ?? null });
      } catch (error: any) {
        console.error("Error setting center credentials:", error);
        if (error?.code === "23505") {
          return res.status(400).json({ message: "البريد الإلكتروني مستخدم بالفعل لمركز آخر" });
        }
        res.status(500).json({ message: "فشل حفظ بيانات الدخول" });
      }
    },
  );
}
