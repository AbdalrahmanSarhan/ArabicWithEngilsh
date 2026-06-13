import type { Express, Request, Response, NextFunction } from "express";
import { db } from "../db";
import {
  trainers,
  trainerOfferings,
  trainerAvailability,
  trainerTimeSlots,
  trainerBookings,
  type Trainer,
  type InsertTrainerOffering,
} from "@shared/schema";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { sanitizeString } from "../utils/validation";
import {
  buildOfferingData,
  buildAvailabilityRows,
  regenerateSlotsForTrainer,
  releaseExpiredHolds,
  localDateStr,
} from "./trainers";

// Booking statuses that still hold a live claim on a slot / offering. An
// offering with any of these can't be hard-deleted (it is soft-disabled).
const ACTIVE_BOOKING_STATUSES = ["pending", "capturing", "awaiting_review", "confirmed", "paid"];
// Statuses that count toward a trainer's earnings.
const EARNING_STATUSES = ["confirmed", "completed", "paid"];

declare module "express-session" {
  interface SessionData {
    trainerAuthId?: string;
  }
}

export interface TrainerRequest extends Request {
  trainer?: Trainer;
}

/**
 * Gate every trainer-scoped route on a logged-in trainer session.
 * Loads the trainer row fresh so a deactivated/deleted trainer is rejected
 * immediately, and attaches it to req.trainer for downstream scoping.
 */
export async function requireTrainerAuth(
  req: TrainerRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.session?.trainerAuthId) {
    res.status(401).json({ message: "غير مصرح - يجب تسجيل دخول المدرب" });
    return;
  }
  try {
    const [trainer] = await db
      .select()
      .from(trainers)
      .where(eq(trainers.id, req.session.trainerAuthId));
    if (!trainer || !trainer.passwordHash) {
      req.session.trainerAuthId = undefined;
      res.status(401).json({ message: "انتهت الجلسة، يرجى الدخول من جديد" });
      return;
    }
    if (!trainer.isActive) {
      res.status(403).json({ message: "الحساب معطل - تواصل مع إدارة المنصة" });
      return;
    }
    req.trainer = trainer;
    next();
  } catch (e) {
    console.error("[trainer-auth] requireTrainerAuth error:", e);
    res.status(500).json({ message: "حدث خطأ في التحقق من الجلسة" });
  }
}

// Fields a trainer may edit about itself. Platform-controlled fields
// (commission, slug, verification, publish/feature/active flags, rating,
// sort order, center/application links, credentials) are intentionally
// excluded so a trainer can never change their commercial terms or visibility.
function buildSelfEditData(body: any): Partial<Trainer> {
  const arr = (v: any) =>
    Array.isArray(v)
      ? v.map((s: any) => sanitizeString(String(s))).filter(Boolean).slice(0, 20)
      : [];
  const method = String(body.teachingMethod || "").trim();
  const data: Partial<Trainer> = {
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
    specializations: arr(body.specializations),
    languages: arr(body.languages),
    teachingLevels: arr(body.teachingLevels),
    certifications: arr(body.certifications),
    teachingMethod: ["online", "offline", "both"].includes(method) ? method : "online",
    yearsExperience: sanitizeString(body.yearsExperience) || null,
    country: sanitizeString(body.country) || null,
    city: sanitizeString(body.city) || null,
  };
  return data;
}

function publicTrainer(trainer: Trainer) {
  // Never leak the password hash to the client (the owner may see their own
  // loginEmail / lastLoginAt, matching the center pattern).
  const { passwordHash, ...rest } = trainer;
  return rest;
}

export function registerTrainerAuthRoutes(app: Express): void {
  // ---------- Auth ----------
  app.post("/api/trainer/auth/login", async (req, res) => {
    try {
      const email = String(req.body?.email || "").toLowerCase().trim();
      const password = String(req.body?.password || "");
      if (!email || !password) {
        return res.status(400).json({ message: "البريد الإلكتروني وكلمة المرور مطلوبان" });
      }

      const [trainer] = await db.select().from(trainers).where(eq(trainers.loginEmail, email));
      if (!trainer || !trainer.passwordHash) {
        return res.status(401).json({ message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
      }
      if (!trainer.isActive) {
        return res.status(403).json({ message: "الحساب معطل - تواصل مع إدارة المنصة" });
      }

      const ok = await bcrypt.compare(password, trainer.passwordHash);
      if (!ok) {
        return res.status(401).json({ message: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
      }

      req.session.trainerAuthId = trainer.id;
      req.session.save(async (err) => {
        if (err) {
          console.error("[trainer-auth] session save error:", err);
          return res.status(500).json({ message: "حدث خطأ في إنشاء الجلسة" });
        }
        const now = new Date();
        try {
          await db.update(trainers).set({ lastLoginAt: now }).where(eq(trainers.id, trainer.id));
          trainer.lastLoginAt = now;
        } catch (e) {
          console.error("[trainer-auth] last login update error:", e);
        }
        res.json({ trainer: publicTrainer(trainer) });
      });
    } catch (e) {
      console.error("[trainer-auth] login error:", e);
      res.status(500).json({ message: "حدث خطأ أثناء تسجيل الدخول" });
    }
  });

  app.post("/api/trainer/auth/logout", (req, res) => {
    req.session.trainerAuthId = undefined;
    res.json({ message: "تم تسجيل الخروج بنجاح" });
  });

  app.get("/api/trainer/auth/me", requireTrainerAuth, async (req: TrainerRequest, res) => {
    res.json({ trainer: publicTrainer(req.trainer!) });
  });

  // ---------- Scoped profile ----------
  app.get("/api/trainer/me/profile", requireTrainerAuth, async (req: TrainerRequest, res) => {
    res.json(publicTrainer(req.trainer!));
  });

  app.put("/api/trainer/me/profile", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const trainer = req.trainer!;
      if (!req.body?.nameAr || String(req.body.nameAr).trim().length < 2) {
        return res.status(400).json({ message: "اسم المدرب مطلوب ويجب أن يكون أكثر من حرفين" });
      }
      const data = buildSelfEditData(req.body);
      const [updated] = await db
        .update(trainers)
        .set({ ...data, updatedAt: new Date() })
        .where(eq(trainers.id, trainer.id))
        .returning();
      res.json(publicTrainer(updated));
    } catch (e) {
      console.error("[trainer-auth] update profile error:", e);
      res.status(500).json({ message: "فشل حفظ الملف الشخصي" });
    }
  });

  // ---------- Change own password ----------
  app.put("/api/trainer/me/password", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const trainer = req.trainer!;
      const current = String(req.body?.currentPassword || "");
      const next = String(req.body?.newPassword || "");
      if (next.length < 6) {
        return res.status(400).json({ message: "كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل" });
      }
      const ok = await bcrypt.compare(current, trainer.passwordHash || "");
      if (!ok) {
        return res.status(400).json({ message: "كلمة المرور الحالية غير صحيحة" });
      }
      const passwordHash = await bcrypt.hash(next, 12);
      await db
        .update(trainers)
        .set({ passwordHash, updatedAt: new Date() })
        .where(eq(trainers.id, trainer.id));
      res.json({ message: "تم تغيير كلمة المرور بنجاح" });
    } catch (e) {
      console.error("[trainer-auth] change password error:", e);
      res.status(500).json({ message: "فشل تغيير كلمة المرور" });
    }
  });

  // ---------- Scoped offerings ----------
  app.get("/api/trainer/me/offerings", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const list = await db
        .select()
        .from(trainerOfferings)
        .where(eq(trainerOfferings.trainerId, req.trainer!.id))
        .orderBy(asc(trainerOfferings.sortOrder), desc(trainerOfferings.createdAt));
      res.json(list);
    } catch (e) {
      console.error("[trainer-auth] offerings error:", e);
      res.status(500).json({ message: "فشل جلب العروض" });
    }
  });

  // ---------- Scoped availability ----------
  app.get("/api/trainer/me/availability", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const list = await db
        .select()
        .from(trainerAvailability)
        .where(eq(trainerAvailability.trainerId, req.trainer!.id))
        .orderBy(asc(trainerAvailability.dayOfWeek), asc(trainerAvailability.startTime));
      res.json(list);
    } catch (e) {
      console.error("[trainer-auth] availability error:", e);
      res.status(500).json({ message: "فشل جلب أوقات التوفر" });
    }
  });

  // ---------- Scoped bookings ----------
  app.get("/api/trainer/me/bookings", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const list = await db
        .select({
          id: trainerBookings.id,
          studentName: trainerBookings.studentName,
          studentEmail: trainerBookings.studentEmail,
          studentPhone: trainerBookings.studentPhone,
          category: trainerBookings.category,
          slotDate: trainerBookings.slotDate,
          slotStartTime: trainerBookings.slotStartTime,
          slotEndTime: trainerBookings.slotEndTime,
          amountUsd: trainerBookings.amountUsd,
          status: trainerBookings.status,
          paymentMethod: trainerBookings.paymentMethod,
          createdAt: trainerBookings.createdAt,
        })
        .from(trainerBookings)
        .where(eq(trainerBookings.trainerId, req.trainer!.id))
        .orderBy(desc(trainerBookings.createdAt));
      res.json(list);
    } catch (e) {
      console.error("[trainer-auth] bookings error:", e);
      res.status(500).json({ message: "فشل جلب الحجوزات" });
    }
  });

  // ---------- Scoped offerings: create / update / delete ----------
  app.post("/api/trainer/me/offerings", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const { data, errors } = buildOfferingData(req.body, req.trainer!.id);
      if (errors.length) return res.status(400).json({ message: errors.join("، ") });
      const [created] = await db
        .insert(trainerOfferings)
        .values(data as InsertTrainerOffering)
        .returning();
      res.status(201).json(created);
    } catch (e) {
      console.error("[trainer-auth] create offering error:", e);
      res.status(500).json({ message: "فشل إضافة العرض" });
    }
  });

  app.put("/api/trainer/me/offerings/:id", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const [existing] = await db
        .select()
        .from(trainerOfferings)
        .where(
          and(
            eq(trainerOfferings.id, String(req.params.id)),
            eq(trainerOfferings.trainerId, req.trainer!.id),
          ),
        );
      if (!existing) return res.status(404).json({ message: "العرض غير موجود" });
      const { data, errors } = buildOfferingData(req.body, req.trainer!.id);
      if (errors.length) return res.status(400).json({ message: errors.join("، ") });
      const [updated] = await db
        .update(trainerOfferings)
        .set({ ...data, updatedAt: new Date() })
        .where(
          and(
            eq(trainerOfferings.id, String(req.params.id)),
            eq(trainerOfferings.trainerId, req.trainer!.id),
          ),
        )
        .returning();
      res.json(updated);
    } catch (e) {
      console.error("[trainer-auth] update offering error:", e);
      res.status(500).json({ message: "فشل تحديث العرض" });
    }
  });

  app.delete("/api/trainer/me/offerings/:id", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const [existing] = await db
        .select()
        .from(trainerOfferings)
        .where(
          and(
            eq(trainerOfferings.id, String(req.params.id)),
            eq(trainerOfferings.trainerId, req.trainer!.id),
          ),
        );
      if (!existing) return res.status(404).json({ message: "العرض غير موجود" });
      // If this offering has live bookings, soft-disable instead of deleting so
      // the booking history stays self-describing.
      const live = await db
        .select({ id: trainerBookings.id })
        .from(trainerBookings)
        .where(
          and(
            eq(trainerBookings.trainerId, req.trainer!.id),
            eq(trainerBookings.offeringId, String(req.params.id)),
            inArray(trainerBookings.status, ACTIVE_BOOKING_STATUSES),
          ),
        );
      if (live.length > 0) {
        await db
          .update(trainerOfferings)
          .set({ isActive: false, updatedAt: new Date() })
          .where(
            and(
              eq(trainerOfferings.id, String(req.params.id)),
              eq(trainerOfferings.trainerId, req.trainer!.id),
            ),
          );
        return res.json({
          softDisabled: true,
          message: "يوجد حجوزات نشطة على هذا العرض، تم إيقافه بدلاً من حذفه.",
        });
      }
      await db
        .delete(trainerOfferings)
        .where(
          and(
            eq(trainerOfferings.id, String(req.params.id)),
            eq(trainerOfferings.trainerId, req.trainer!.id),
          ),
        );
      res.json({ deleted: true });
    } catch (e) {
      console.error("[trainer-auth] delete offering error:", e);
      res.status(500).json({ message: "فشل حذف العرض" });
    }
  });

  // ---------- Scoped availability: replace weekly template + regenerate slots ----------
  app.put("/api/trainer/me/availability", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const rows = buildAvailabilityRows(req.body, req.trainer!.id);
      await db
        .delete(trainerAvailability)
        .where(eq(trainerAvailability.trainerId, req.trainer!.id));
      if (rows.length > 0) {
        await db.insert(trainerAvailability).values(rows);
      }
      const slotsGenerated = await regenerateSlotsForTrainer(req.trainer!.id);
      res.json({ template: rows, slotsGenerated });
    } catch (e) {
      console.error("[trainer-auth] save availability error:", e);
      res.status(500).json({ message: "فشل حفظ أوقات التوفر" });
    }
  });

  app.post("/api/trainer/me/slots/regenerate", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const slotsGenerated = await regenerateSlotsForTrainer(req.trainer!.id);
      res.json({ slotsGenerated });
    } catch (e) {
      console.error("[trainer-auth] regenerate slots error:", e);
      res.status(500).json({ message: "فشل توليد المواعيد" });
    }
  });

  // ---------- Scoped booking status: only confirmed -> completed|no_show|cancelled ----------
  app.post(
    "/api/trainer/me/bookings/:id/status",
    requireTrainerAuth,
    async (req: TrainerRequest, res) => {
      try {
        const next = String(req.body?.status || "").trim();
        if (!["completed", "no_show", "cancelled"].includes(next)) {
          return res.status(400).json({ message: "حالة غير صالحة" });
        }
        const [booking] = await db
          .select()
          .from(trainerBookings)
          .where(
            and(
              eq(trainerBookings.id, String(req.params.id)),
              eq(trainerBookings.trainerId, req.trainer!.id),
            ),
          );
        if (!booking) return res.status(404).json({ message: "الحجز غير موجود" });
        if (booking.status !== "confirmed") {
          return res.status(409).json({ message: "يمكن تحديث الحجوزات المؤكدة فقط" });
        }
        // Update the booking first (conditional on the old status), then sync the
        // slot — never the other way round — so a concurrent change can't leave a
        // freed slot pointing at a still-confirmed booking.
        const [updated] = await db
          .update(trainerBookings)
          .set({ status: next, updatedAt: new Date() })
          .where(
            and(
              eq(trainerBookings.id, booking.id),
              eq(trainerBookings.trainerId, req.trainer!.id),
              eq(trainerBookings.status, "confirmed"),
            ),
          )
          .returning();
        if (!updated) {
          return res.status(409).json({ message: "تمت معالجة هذا الحجز بالفعل." });
        }
        // Only a cancellation frees the slot for re-booking. completed / no_show
        // keep the slot 'booked' as a historical record of the session.
        if (next === "cancelled") {
          await db
            .update(trainerTimeSlots)
            .set({ status: "free", bookingId: null, updatedAt: new Date() })
            .where(
              and(
                eq(trainerTimeSlots.id, booking.slotId),
                eq(trainerTimeSlots.bookingId, booking.id),
              ),
            );
        }
        res.json({ status: next, booking: updated });
      } catch (e) {
        console.error("[trainer-auth] booking status error:", e);
        res.status(500).json({ message: "فشل تحديث حالة الحجز" });
      }
    },
  );

  // ---------- Scoped overview / KPIs ----------
  app.get("/api/trainer/me/overview", requireTrainerAuth, async (req: TrainerRequest, res) => {
    try {
      const trainer = req.trainer!;
      // Free any abandoned holds so pending counts are accurate.
      await releaseExpiredHolds(trainer.id).catch(() => {});

      const bookings = await db
        .select({
          status: trainerBookings.status,
          amountUsd: trainerBookings.amountUsd,
          commissionAmount: trainerBookings.commissionAmount,
          slotDate: trainerBookings.slotDate,
        })
        .from(trainerBookings)
        .where(eq(trainerBookings.trainerId, trainer.id));

      const offerings = await db
        .select({ id: trainerOfferings.id, isActive: trainerOfferings.isActive })
        .from(trainerOfferings)
        .where(eq(trainerOfferings.trainerId, trainer.id));

      const byStatus: Record<string, number> = {};
      let grossUsd = 0;
      let netUsd = 0;
      for (const b of bookings) {
        const s = b.status || "pending";
        byStatus[s] = (byStatus[s] || 0) + 1;
        if (EARNING_STATUSES.includes(s)) {
          grossUsd += b.amountUsd || 0;
          netUsd += (b.amountUsd || 0) - (b.commissionAmount || 0);
        }
      }

      const todayStr = localDateStr(new Date());
      const upcoming = bookings.filter(
        (b) => b.status === "confirmed" && (b.slotDate || "") >= todayStr,
      ).length;

      res.json({
        totals: {
          bookings: bookings.length,
          upcoming,
          offerings: offerings.length,
          activeOfferings: offerings.filter((o) => o.isActive !== false).length,
        },
        bookingsByStatus: byStatus,
        earnings: { grossUsd, netUsd },
        rating: trainer.rating || 0,
        ratingCount: trainer.ratingCount || 0,
      });
    } catch (e) {
      console.error("[trainer-auth] overview error:", e);
      res.status(500).json({ message: "فشل جلب الملخص" });
    }
  });
}
