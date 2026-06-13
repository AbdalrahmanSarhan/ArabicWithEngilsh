import type { Express, Request, Response, NextFunction } from "express";
import { db } from "../db";
import {
  centers,
  courses,
  trainerApplications,
  registrations,
  type Center,
} from "@shared/schema";
import { and, asc, desc, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { sanitizeString, validateCourse, isValidUUID } from "../utils/validation";

// Fields a center must never control on its own courses; admin-only or
// system-managed. Stripped from validated input before insert/update.
const ADMIN_ONLY_COURSE_FIELDS = [
  "centerId", "adminPrice", "isFeatured", "isActive", "approvalStatus",
  "reviewNotes", "submittedByCenter", "sortOrder", "slug",
];

function stripCenterCourseFields(data: Record<string, any>): Record<string, any> {
  const clean: Record<string, any> = { ...data };
  for (const f of ADMIN_ONLY_COURSE_FIELDS) delete clean[f];
  return clean;
}

function slugifyCourse(name: string): string {
  const base = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
  return base || "course";
}

// Center-side lead lifecycle, independent of the platform registration status.
const CENTER_LEAD_STATUSES = ["new", "contacted", "qualified", "converted", "lost"];

declare module "express-session" {
  interface SessionData {
    centerAuthId?: string;
  }
}

export interface CenterRequest extends Request {
  center?: Center;
}

/**
 * Gate every center-scoped route on a logged-in center session.
 * Loads the center row fresh so a deactivated/deleted center is rejected
 * immediately, and attaches it to req.center for downstream scoping.
 */
export async function requireCenterAuth(
  req: CenterRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.session?.centerAuthId) {
    res.status(401).json({ message: "غير مصرح - يجب تسجيل دخول المركز" });
    return;
  }
  try {
    const [center] = await db
      .select()
      .from(centers)
      .where(eq(centers.id, req.session.centerAuthId));
    if (!center || !center.passwordHash) {
      req.session.centerAuthId = undefined;
      res.status(401).json({ message: "انتهت الجلسة، يرجى الدخول من جديد" });
      return;
    }
    if (!center.isActive) {
      res.status(403).json({ message: "الحساب معطل - تواصل مع إدارة المنصة" });
      return;
    }
    req.center = center;
    next();
  } catch (e) {
    console.error("[center-auth] requireCenterAuth error:", e);
    res.status(500).json({ message: "حدث خطأ في التحقق من الجلسة" });
  }
}

// Fields a center owner may edit about itself. Platform-controlled fields
// (money model, commission, slug, verification, feature flag, active flag,
// rating, sort order, credentials) are intentionally excluded so a center
// can never change its own commercial terms or visibility.
function buildSelfEditData(body: any): Partial<Center> {
  const data: Partial<Center> = {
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
    leadWhatsapp: sanitizeString(body.leadWhatsapp) || null,
    leadPhone: sanitizeString(body.leadPhone) || null,
    leadEmail: sanitizeString(body.leadEmail) || null,
  };
  return data;
}

function publicCenter(center: Center) {
  // Never leak the password hash to the client.
  const { passwordHash, ...rest } = center;
  return rest;
}

export function registerCenterAuthRoutes(app: Express): void {
  // ---------- Auth ----------
  app.post("/api/center/auth/login", async (req, res) => {
    try {
      const email = String(req.body?.email || "").toLowerCase().trim();
      const password = String(req.body?.password || "");
      if (!email || !password) {
        return res.status(400).json({ message: "البريد الإلكتروني وكلمة المرور مطلوبان" });
      }

      const [center] = await db.select().from(centers).where(eq(centers.loginEmail, email));
      if (!center || !center.passwordHash) {
        return res.status(401).json({ message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
      }
      if (!center.isActive) {
        return res.status(403).json({ message: "الحساب معطل - تواصل مع إدارة المنصة" });
      }

      const ok = await bcrypt.compare(password, center.passwordHash);
      if (!ok) {
        return res.status(401).json({ message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
      }

      req.session.centerAuthId = center.id;
      req.session.save(async (err) => {
        if (err) {
          console.error("[center-auth] session save error:", err);
          return res.status(500).json({ message: "حدث خطأ في إنشاء الجلسة" });
        }
        const now = new Date();
        try {
          await db.update(centers).set({ lastLoginAt: now }).where(eq(centers.id, center.id));
          center.lastLoginAt = now;
        } catch (e) {
          console.error("[center-auth] last login update error:", e);
        }
        res.json({ center: publicCenter(center) });
      });
    } catch (e) {
      console.error("[center-auth] login error:", e);
      res.status(500).json({ message: "حدث خطأ أثناء تسجيل الدخول" });
    }
  });

  app.post("/api/center/auth/logout", (req, res) => {
    req.session.centerAuthId = undefined;
    res.json({ message: "تم تسجيل الخروج بنجاح" });
  });

  app.get("/api/center/auth/me", requireCenterAuth, async (req: CenterRequest, res) => {
    res.json({ center: publicCenter(req.center!) });
  });

  // ---------- Scoped profile ----------
  app.get("/api/center/me/profile", requireCenterAuth, async (req: CenterRequest, res) => {
    res.json(publicCenter(req.center!));
  });

  app.put("/api/center/me/profile", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const center = req.center!;
      if (!req.body?.nameAr || String(req.body.nameAr).trim().length < 2) {
        return res.status(400).json({ message: "اسم المركز مطلوب ويجب أن يكون أكثر من حرفين" });
      }
      const data = buildSelfEditData(req.body);
      const [updated] = await db
        .update(centers)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(centers.id, center.id))
        .returning();
      res.json(publicCenter(updated));
    } catch (e) {
      console.error("[center-auth] update profile error:", e);
      res.status(500).json({ message: "فشل حفظ الملف الشخصي" });
    }
  });

  // ---------- Change own password ----------
  app.put("/api/center/me/password", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const center = req.center!;
      const current = String(req.body?.currentPassword || "");
      const next = String(req.body?.newPassword || "");
      if (next.length < 6) {
        return res.status(400).json({ message: "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل" });
      }
      const ok = await bcrypt.compare(current, center.passwordHash || "");
      if (!ok) {
        return res.status(400).json({ message: "كلمة المرور الحالية غير صحيحة" });
      }
      const passwordHash = await bcrypt.hash(next, 12);
      await db
        .update(centers)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(centers.id, center.id));
      res.json({ message: "تم تغيير كلمة المرور بنجاح" });
    } catch (e) {
      console.error("[center-auth] change password error:", e);
      res.status(500).json({ message: "فشل تغيير كلمة المرور" });
    }
  });

  // ---------- Scoped courses ----------
  app.get("/api/center/me/courses", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const list = await db
        .select()
        .from(courses)
        .where(eq(courses.centerId, req.center!.id))
        .orderBy(asc(courses.sortOrder), desc(courses.createdAt));
      res.json(list);
    } catch (e) {
      console.error("[center-auth] courses error:", e);
      res.status(500).json({ message: "فشل جلب الدورات" });
    }
  });

  // Center creates a course -> always starts pending review and hidden until
  // an admin approves it. Ownership and moderation fields are forced server-side.
  app.post("/api/center/me/courses", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const validation = validateCourse(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ message: validation.errors.join("، "), errors: validation.errors });
      }
      const data = stripCenterCourseFields(validation.sanitizedData as Record<string, any>);
      const base = slugifyCourse(data.nameEn || data.nameAr);
      for (let attempt = 0; attempt < 6; attempt++) {
        const slug = `${base}-${Math.random().toString(36).slice(2, 8)}`;
        try {
          const [created] = await db
            .insert(courses)
            .values({
              ...data,
              slug,
              centerId: req.center!.id,
              approvalStatus: "pending",
              isActive: false,
              isFeatured: false,
              adminPrice: null,
              submittedByCenter: true,
              reviewNotes: null,
            })
            .returning();
          return res.status(201).json(created);
        } catch (err: any) {
          const code = err?.code || err?.cause?.code;
          if (code === "23505") continue; // slug collision -> retry with a new suffix
          throw err;
        }
      }
      return res.status(500).json({ message: "تعذّر إنشاء رابط فريد للدورة، حاول مرة أخرى" });
    } catch (e) {
      console.error("[center-auth] create course error:", e);
      res.status(500).json({ message: "فشل إنشاء الدورة" });
    }
  });

  // Center edits its own course -> resets to pending and hides it until an
  // admin re-approves, since public content/pricing changed.
  app.put("/api/center/me/courses/:id", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const id = String(req.params.id);
      if (!isValidUUID(id)) {
        return res.status(400).json({ message: "معرف الدورة غير صالح" });
      }
      const [existing] = await db
        .select({ id: courses.id })
        .from(courses)
        .where(and(eq(courses.id, id), eq(courses.centerId, req.center!.id)));
      if (!existing) {
        return res.status(404).json({ message: "الدورة غير موجودة" });
      }
      const validation = validateCourse(req.body);
      if (!validation.isValid) {
        return res.status(400).json({ message: validation.errors.join("، "), errors: validation.errors });
      }
      const data = stripCenterCourseFields(validation.sanitizedData as Record<string, any>);
      const [updated] = await db
        .update(courses)
        .set({
          ...data,
          centerId: req.center!.id,
          approvalStatus: "pending",
          isActive: false,
          isFeatured: false,
          adminPrice: null,
          submittedByCenter: true,
          reviewNotes: null,
          updatedAt: new Date(),
        })
        .where(and(eq(courses.id, id), eq(courses.centerId, req.center!.id)))
        .returning();
      res.json(updated);
    } catch (e) {
      console.error("[center-auth] update course error:", e);
      res.status(500).json({ message: "فشل تحديث الدورة" });
    }
  });

  app.delete("/api/center/me/courses/:id", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const id = String(req.params.id);
      if (!isValidUUID(id)) {
        return res.status(400).json({ message: "معرف الدورة غير صالح" });
      }
      const [deleted] = await db
        .delete(courses)
        .where(and(eq(courses.id, id), eq(courses.centerId, req.center!.id)))
        .returning({ id: courses.id });
      if (!deleted) {
        return res.status(404).json({ message: "الدورة غير موجودة" });
      }
      res.json({ message: "تم حذف الدورة" });
    } catch (e) {
      console.error("[center-auth] delete course error:", e);
      res.status(500).json({ message: "فشل حذف الدورة" });
    }
  });

  // ---------- Scoped trainers ----------
  app.get("/api/center/me/trainers", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const list = await db
        .select()
        .from(trainerApplications)
        .where(eq(trainerApplications.centerId, req.center!.id))
        .orderBy(desc(trainerApplications.createdAt));
      res.json(list);
    } catch (e) {
      console.error("[center-auth] trainers error:", e);
      res.status(500).json({ message: "فشل جلب المدربين" });
    }
  });

  // ---------- Scoped leads (registrations attributed to this center) ----------
  app.get("/api/center/me/leads", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const list = await db
        .select({
          id: registrations.id,
          fullName: registrations.fullName,
          email: registrations.email,
          phone: registrations.phone,
          whatsapp: registrations.whatsapp,
          level: registrations.level,
          courseType: registrations.courseType,
          packageType: registrations.packageType,
          goals: registrations.goals,
          registrationPath: registrations.registrationPath,
          status: registrations.status,
          paymentStatus: registrations.paymentStatus,
          centerLeadStatus: registrations.centerLeadStatus,
          finalPrice: registrations.finalPrice,
          createdAt: registrations.createdAt,
        })
        .from(registrations)
        .where(eq(registrations.centerId, req.center!.id))
        .orderBy(desc(registrations.createdAt));
      res.json(list);
    } catch (e) {
      console.error("[center-auth] leads error:", e);
      res.status(500).json({ message: "فشل جلب العملاء المحتملين" });
    }
  });

  // ---------- Lead triage (center-side status only, never platform status) ----------
  app.patch("/api/center/me/leads/:id", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const leadId = String(req.params.id);
      const next = sanitizeString(req.body?.centerLeadStatus);
      if (!next || !CENTER_LEAD_STATUSES.includes(next)) {
        return res.status(400).json({
          message: "حالة غير صالحة. القيم المسموحة: new, contacted, qualified, converted, lost",
        });
      }
      // Scope strictly to this center; never trust a body-supplied center id.
      const [existing] = await db
        .select({ id: registrations.id })
        .from(registrations)
        .where(and(eq(registrations.id, leadId), eq(registrations.centerId, req.center!.id)));
      if (!existing) {
        return res.status(404).json({ message: "العميل المحتمل غير موجود" });
      }
      const [updated] = await db
        .update(registrations)
        .set({ centerLeadStatus: next, updatedAt: new Date() })
        .where(and(eq(registrations.id, leadId), eq(registrations.centerId, req.center!.id)))
        .returning({ id: registrations.id, centerLeadStatus: registrations.centerLeadStatus });
      res.json(updated);
    } catch (e) {
      console.error("[center-auth] lead triage error:", e);
      res.status(500).json({ message: "فشل تحديث حالة العميل" });
    }
  });

  // ---------- Overview KPIs ----------
  app.get("/api/center/me/overview", requireCenterAuth, async (req: CenterRequest, res) => {
    try {
      const centerId = req.center!.id;
      const [courseRows, trainerRows, leadRows] = await Promise.all([
        db
          .select({ id: courses.id, isActive: courses.isActive, approvalStatus: courses.approvalStatus })
          .from(courses)
          .where(eq(courses.centerId, centerId)),
        db
          .select({ id: trainerApplications.id, status: trainerApplications.status })
          .from(trainerApplications)
          .where(eq(trainerApplications.centerId, centerId)),
        db
          .select({
            id: registrations.id,
            status: registrations.status,
            paymentStatus: registrations.paymentStatus,
            centerLeadStatus: registrations.centerLeadStatus,
            finalPrice: registrations.finalPrice,
            createdAt: registrations.createdAt,
          })
          .from(registrations)
          .where(eq(registrations.centerId, centerId))
          .orderBy(desc(registrations.createdAt)),
      ]);

      const leadsByStatus: Record<string, number> = {};
      for (const l of leadRows) {
        const key = l.centerLeadStatus || "new";
        leadsByStatus[key] = (leadsByStatus[key] || 0) + 1;
      }
      const paidLeads = leadRows.filter((l) => l.paymentStatus === "paid");
      const revenueUsd = paidLeads.reduce((sum, l) => sum + (l.finalPrice || 0), 0);

      const coursesByStatus: Record<string, number> = { pending: 0, approved: 0, rejected: 0 };
      for (const c of courseRows) {
        const k = (c.approvalStatus as string) || "approved";
        coursesByStatus[k] = (coursesByStatus[k] || 0) + 1;
      }

      res.json({
        totals: {
          courses: courseRows.length,
          activeCourses: courseRows.filter((c) => c.isActive).length,
          pendingCourses: coursesByStatus.pending,
          approvedCourses: coursesByStatus.approved,
          rejectedCourses: coursesByStatus.rejected,
          trainers: trainerRows.length,
          approvedTrainers: trainerRows.filter((t) => t.status === "approved").length,
          leads: leadRows.length,
          paidLeads: paidLeads.length,
        },
        leadsByStatus,
        coursesByStatus,
        revenueUsd,
        recentLeads: leadRows.slice(0, 5),
      });
    } catch (e) {
      console.error("[center-auth] overview error:", e);
      res.status(500).json({ message: "فشل جلب نظرة عامة" });
    }
  });
}
