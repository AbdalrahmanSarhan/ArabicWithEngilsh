import type { Express } from "express";
import { randomUUID } from "crypto";
import multer from "multer";
import path from "path";
import { db } from "../db";
import {
  trainers,
  trainerOfferings,
  trainerAvailability,
  trainerTimeSlots,
  trainerBookings,
  trainerApplications,
  paymentSettings,
  type InsertTrainer,
  type InsertTrainerOffering,
  type InsertTrainerAvailability,
  type InsertTrainerTimeSlot,
  type TrainerAchievement,
  type TrainerTestimonial,
  type TrainerFaq,
  type TrainerContactLinks,
} from "@shared/schema";
import { eq, and, asc, desc, gte, lt, inArray } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";
import { sanitizeString, isValidUUID, isValidEmail } from "../utils/validation";
import { createOrderForAmount, captureOrderById } from "../paypal";
import { notifyAdmin } from "../utils/adminNotifications";
import { autoAddToCrm } from "../utils/crmAutoAdd";
import { sendBookingConfirmationEmails } from "../utils/emailService";
import { uploadToObjectStorage } from "./upload";
import bcrypt from "bcryptjs";

// Local (manual) payment methods accepted for trainer bookings. PayPal is
// captured online; these require an uploaded receipt + admin verification.
const MANUAL_PAYMENT_METHODS = ["cliq", "wallet", "bank"];

// Receipt upload (image/PDF, in-memory) for manual booking payments. Mirrors
// the registration payment-proof limits (5MB).
const uploadBookingReceipt = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|pdf|webp/;
    const okExt = allowed.test(path.extname(file.originalname).toLowerCase());
    const okMime = allowed.test(file.mimetype);
    if (okExt && okMime) return cb(null, true);
    cb(new Error("Only images and PDFs are allowed"));
  },
});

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

export function localDateStr(d: Date): string {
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

// ---- Editorial landing-page content cleaners (admin-managed) ----
function cleanAchievements(input: any): TrainerAchievement[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((a) => ({
      value: sanitizeString(String(a?.value ?? "")).slice(0, 40),
      labelAr: sanitizeString(String(a?.labelAr ?? "")).slice(0, 80),
    }))
    .filter((a) => a.value && a.labelAr)
    .slice(0, 12);
}

function cleanTestimonials(input: any): TrainerTestimonial[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((t) => {
      const out: TrainerTestimonial = {
        nameAr: sanitizeString(String(t?.nameAr ?? "")).slice(0, 80),
        text: sanitizeString(String(t?.text ?? "")).slice(0, 600),
      };
      const rating = Number(t?.rating);
      if (Number.isFinite(rating) && rating > 0) out.rating = Math.min(Math.max(rating, 0), 5);
      const role = sanitizeString(String(t?.role ?? "")).slice(0, 80);
      if (role) out.role = role;
      return out;
    })
    .filter((t) => t.nameAr && t.text)
    .slice(0, 30);
}

function cleanFaqs(input: any): TrainerFaq[] {
  if (!Array.isArray(input)) return [];
  return input
    .map((f) => ({
      q: sanitizeString(String(f?.q ?? "")).slice(0, 200),
      a: sanitizeString(String(f?.a ?? "")).slice(0, 1000),
    }))
    .filter((f) => f.q && f.a)
    .slice(0, 30);
}

// Allow only http(s) links; prepend https:// to scheme-less handles and reject
// dangerous schemes (javascript:, data:, etc.) to prevent link-injection/XSS.
function normalizeWebUrl(raw: string): string {
  const v = raw.trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return ""; // explicit non-http scheme -> drop
  return `https://${v.replace(/^\/+/, "")}`;
}

function cleanContactLinks(input: any): TrainerContactLinks | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const urlKeys: (keyof TrainerContactLinks)[] = [
    "instagram",
    "facebook",
    "youtube",
    "tiktok",
    "telegram",
    "website",
  ];
  const plainKeys: (keyof TrainerContactLinks)[] = ["whatsapp", "email", "phone"];
  const out: TrainerContactLinks = {};
  for (const k of plainKeys) {
    const v = sanitizeString(String((input as any)[k] ?? "")).slice(0, 300);
    if (v) out[k] = v;
  }
  for (const k of urlKeys) {
    const v = normalizeWebUrl(sanitizeString(String((input as any)[k] ?? ""))).slice(0, 300);
    if (v) out[k] = v;
  }
  return Object.keys(out).length ? out : null;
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
    achievements: cleanAchievements(body.achievements),
    testimonials: cleanTestimonials(body.testimonials),
    faqs: cleanFaqs(body.faqs),
    contactLinks: cleanContactLinks(body.contactLinks),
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

export function buildOfferingData(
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
export function sanitizeTrainerPublic<T extends Record<string, any>>(trainer: T) {
  const {
    commissionPercent,
    applicationId,
    isActive,
    isPublished,
    passwordHash,
    loginEmail,
    lastLoginAt,
    ...rest
  } = trainer;
  return rest;
}

// Admin-facing: strip the password hash but keep credential metadata the admin
// UI needs (loginEmail, lastLoginAt) plus a derived hasLogin flag.
export function sanitizeTrainerAdmin<T extends { passwordHash?: string | null }>(
  trainer: T,
): Omit<T, "passwordHash"> & { hasLogin: boolean } {
  const { passwordHash, ...rest } = trainer;
  return { ...rest, hasLogin: !!passwordHash };
}

export function priceRangeFor(offerings: any[]): { min: number; max: number } | null {
  const prices = offerings
    .filter((o) => o.isActive !== false)
    .map((o) => o.price)
    .filter((p) => typeof p === "number" && p >= 0) as number[];
  if (prices.length === 0) return null;
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

// Earliest free upcoming slot, as a "YYYY-MM-DD HH:MM" string (or null).
export function nextAvailableFrom(slots: any[]): { date: string; startTime: string } | null {
  const free = slots
    .filter((s) => s.status === "free")
    .sort((a, b) =>
      a.date === b.date ? a.startTime.localeCompare(b.startTime) : a.date.localeCompare(b.date),
    );
  return free.length ? { date: free[0].date, startTime: free[0].startTime } : null;
}

// (Re)generate concrete bookable slots from the weekly template for the
// upcoming horizon. Preserves booked/blocked slots; refreshes free ones.
export async function regenerateSlotsForTrainer(trainerId: string, days = SLOT_HORIZON_DAYS): Promise<number> {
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

// Validate + normalise a weekly availability template payload into insertable
// rows, scoped to one trainer. Invalid rows (bad day/time/range) are dropped.
// Shared by the admin and trainer self-service availability endpoints so both
// enforce identical rules.
export function buildAvailabilityRows(body: any, trainerId: string): InsertTrainerAvailability[] {
  const incoming = Array.isArray(body?.template) ? body.template : [];
  const rows: InsertTrainerAvailability[] = [];
  for (const r of incoming) {
    const dayOfWeek = Number(r.dayOfWeek);
    if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) continue;
    if (!isValidTime(r.startTime) || !isValidTime(r.endTime)) continue;
    if (timeToMinutes(r.endTime) <= timeToMinutes(r.startTime)) continue;
    const slotDurationMinutes = Math.min(Math.max(Number(r.slotDurationMinutes) || 60, 15), 480);
    rows.push({
      trainerId,
      dayOfWeek,
      startTime: r.startTime,
      endTime: r.endTime,
      slotDurationMinutes,
      isActive: r.isActive !== undefined ? Boolean(r.isActive) : true,
    });
  }
  return rows;
}

// ----------------------------- bookings -----------------------------

// How long a pending booking holds its slot before it can be released.
const HOLD_MINUTES = 20;
// Anti-abuse: a single email may hold at most this many pending slots at once.
const MAX_PENDING_PER_EMAIL = 3;

function nowTimeStr(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// Lazily expire abandoned pending holds for a trainer: free their slot (only if
// it still points to that booking — idempotent under concurrency) and delete
// the abandoned pending row so its UNIQUE slot_id becomes reusable. Paid /
// confirmed bookings are never touched.
export async function releaseExpiredHolds(trainerId: string): Promise<void> {
  const now = new Date();
  const expired = await db
    .select()
    .from(trainerBookings)
    .where(
      and(
        eq(trainerBookings.trainerId, trainerId),
        eq(trainerBookings.status, "pending"),
        lt(trainerBookings.expiresAt, now),
      ),
    );
  for (const b of expired) {
    await db
      .update(trainerTimeSlots)
      .set({ status: "free", bookingId: null, updatedAt: new Date() })
      .where(
        and(
          eq(trainerTimeSlots.id, b.slotId),
          eq(trainerTimeSlots.bookingId, b.id),
          eq(trainerTimeSlots.status, "booked"),
        ),
      );
    await db
      .delete(trainerBookings)
      .where(and(eq(trainerBookings.id, b.id), eq(trainerBookings.status, "pending")));
  }
}

// Minimal, PII-light booking view for the public confirmation screen. The
// booking id is an unguessable UUID, so the student's own first name is fine,
// but we never echo email / phone / commission back to the browser.
function sanitizeBookingPublic(b: any, trainer?: any, offering?: any) {
  return {
    id: b.id,
    status: b.status,
    studentName: b.studentName,
    category: b.category,
    slotDate: b.slotDate,
    slotStartTime: b.slotStartTime,
    slotEndTime: b.slotEndTime,
    amountUsd: b.amountUsd,
    currency: b.currency,
    displayAmount: b.displayAmount,
    paymentMethod: b.paymentMethod,
    trainer: trainer
      ? {
          nameAr: trainer.nameAr,
          nameEn: trainer.nameEn,
          slug: trainer.slug,
          avatarUrl: trainer.avatarUrl,
          teachingMethod: trainer.teachingMethod,
        }
      : undefined,
    offering: offering
      ? {
          titleAr: offering.titleAr,
          titleEn: offering.titleEn,
          category: offering.category,
          format: offering.format,
          deliveryMode: offering.deliveryMode,
          sessionDurationMinutes: offering.sessionDurationMinutes,
        }
      : undefined,
  };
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

  // Compact "newly joined / featured" trainer rail for the home page story
  // strip. Newest + featured published trainers with a starting price and an
  // "isNew" flag (joined within the last 30 days). Lightweight on purpose.
  app.get("/api/trainers/showcase", async (_req, res) => {
    try {
      const list = await db
        .select()
        .from(trainers)
        .where(and(eq(trainers.isActive, true), eq(trainers.isPublished, true)))
        .orderBy(desc(trainers.isFeatured), desc(trainers.createdAt))
        .limit(12);

      if (list.length === 0) return res.json([]);

      const ids = list.map((t) => t.id);
      const offerings = await db
        .select()
        .from(trainerOfferings)
        .where(and(inArray(trainerOfferings.trainerId, ids), eq(trainerOfferings.isActive, true)));

      const NEW_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
      const now = Date.now();

      const result = list.map((t) => {
        const myOfferings = offerings.filter((o) => o.trainerId === t.id);
        const createdMs = t.createdAt ? new Date(t.createdAt).getTime() : 0;
        return {
          ...sanitizeTrainerPublic(t),
          categories: Array.from(new Set(myOfferings.map((o) => o.category))),
          priceRange: priceRangeFor(myOfferings),
          isNew: createdMs > 0 && now - createdMs <= NEW_WINDOW_MS,
        };
      });

      res.json(result);
    } catch (error) {
      console.error("Error fetching trainer showcase:", error);
      res.status(500).json({ message: "Failed to fetch trainer showcase" });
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

      // Return abandoned holds to the pool before reporting free slots.
      await releaseExpiredHolds(trainer.id);

      const offerings = await db
        .select()
        .from(trainerOfferings)
        .where(and(eq(trainerOfferings.trainerId, trainer.id), eq(trainerOfferings.isActive, true)))
        .orderBy(asc(trainerOfferings.sortOrder), desc(trainerOfferings.createdAt));

      const now = new Date();
      const todayStr = localDateStr(now);
      const nowT = nowTimeStr(now);
      const rawSlots = await db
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

      // Drop today's slots whose start time has already passed.
      const slots = rawSlots.filter(
        (s) => s.date > todayStr || (s.date === todayStr && s.startTime > nowT),
      );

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

  // ---------------------- Bookings (public) ----------------------

  // Public confirmation view of a single booking (PII-light, keyed by an
  // unguessable UUID). Registered before the slug-scoped create route below so
  // the literal "bookings" segment is unambiguous.
  app.get("/api/trainers/bookings/:id", async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف الحجز غير صالح" });
      }
      const [booking] = await db
        .select()
        .from(trainerBookings)
        .where(eq(trainerBookings.id, req.params.id));
      if (!booking) {
        return res.status(404).json({ message: "الحجز غير موجود" });
      }
      const [trainer] = await db.select().from(trainers).where(eq(trainers.id, booking.trainerId));
      const [offering] = await db
        .select()
        .from(trainerOfferings)
        .where(eq(trainerOfferings.id, booking.offeringId));
      res.json(sanitizeBookingPublic(booking, trainer, offering));
    } catch (error) {
      console.error("Error fetching booking:", error);
      res.status(500).json({ message: "تعذّر جلب الحجز" });
    }
  });

  // Create a pending booking and atomically HOLD the chosen slot. The amount
  // and commission are computed server-side from the offering + trainer; the
  // client cannot influence them. The hold expires after HOLD_MINUTES unless
  // paid. Returns the booking id and the USD amount to charge.
  app.post("/api/trainers/:slug/bookings", async (req, res) => {
    try {
      const [trainer] = await db.select().from(trainers).where(eq(trainers.slug, req.params.slug));
      if (!trainer || !trainer.isActive || !trainer.isPublished) {
        return res.status(404).json({ message: "المدرب غير موجود" });
      }

      await releaseExpiredHolds(trainer.id);

      const offeringId = String(req.body?.offeringId || "");
      const slotId = String(req.body?.slotId || "");
      if (!isValidUUID(offeringId) || !isValidUUID(slotId)) {
        return res.status(400).json({ message: "بيانات الحجز غير صالحة" });
      }

      const studentName = sanitizeString(req.body?.studentName);
      const studentEmail = String(req.body?.studentEmail || "").toLowerCase().trim();
      const studentPhone = sanitizeString(req.body?.studentPhone) || null;
      if (!studentName || studentName.length < 2) {
        return res.status(400).json({ message: "الاسم مطلوب" });
      }
      if (!isValidEmail(studentEmail)) {
        return res.status(400).json({ message: "بريد إلكتروني غير صالح" });
      }

      // Offering must belong to this trainer and be active.
      const [offering] = await db
        .select()
        .from(trainerOfferings)
        .where(
          and(eq(trainerOfferings.id, offeringId), eq(trainerOfferings.trainerId, trainer.id)),
        );
      if (!offering || offering.isActive === false) {
        return res.status(404).json({ message: "الخدمة غير متاحة" });
      }

      // Slot must belong to this trainer, be free, and not be in the past.
      const [slot] = await db
        .select()
        .from(trainerTimeSlots)
        .where(and(eq(trainerTimeSlots.id, slotId), eq(trainerTimeSlots.trainerId, trainer.id)));
      if (!slot) {
        return res.status(404).json({ message: "الموعد غير موجود" });
      }
      const now = new Date();
      const todayStr = localDateStr(now);
      const nowT = nowTimeStr(now);
      const isPast = slot.date < todayStr || (slot.date === todayStr && slot.startTime <= nowT);
      if (isPast) {
        return res.status(409).json({ message: "هذا الموعد في الماضي" });
      }
      if (slot.status !== "free") {
        return res
          .status(409)
          .json({ message: "تم حجز هذا الموعد للتو. يرجى اختيار موعد آخر." });
      }

      // Anti-abuse: cap concurrent active holds per email.
      const activePending = await db
        .select({ id: trainerBookings.id })
        .from(trainerBookings)
        .where(
          and(
            eq(trainerBookings.studentEmail, studentEmail),
            eq(trainerBookings.status, "pending"),
            gte(trainerBookings.expiresAt, now),
          ),
        );
      if (activePending.length >= MAX_PENDING_PER_EMAIL) {
        return res.status(429).json({
          message: "لديك حجوزات معلّقة كثيرة. أكمل الدفع أو انتظر قليلاً ثم حاول مجدداً.",
        });
      }

      // Money is computed server-side; client display values are informational.
      const amountUsd = Math.max(Math.round(Number(offering.price) || 0), 0);
      const pct = Math.min(Math.max(Number(trainer.commissionPercent) || 0, 0), 100);
      const commissionAmount = Math.round((amountUsd * pct) / 100);

      const currency =
        String(req.body?.currency || "")
          .toUpperCase()
          .replace(/[^A-Z]/g, "")
          .slice(0, 6) || null;
      const displayAmountRaw = Number(req.body?.displayAmount);
      const displayAmount =
        Number.isFinite(displayAmountRaw) && displayAmountRaw >= 0
          ? Math.round(displayAmountRaw)
          : null;

      // Marketing attribution (ad/post deep links). Informational only — never
      // affects pricing. Capped to the column width (200).
      const utmField = (v: any): string | null => {
        const s = sanitizeString(v);
        return s ? s.slice(0, 200) : null;
      };
      const utmSource = utmField(req.body?.utmSource);
      const utmMedium = utmField(req.body?.utmMedium);
      const utmCampaign = utmField(req.body?.utmCampaign);

      const bookingId = randomUUID();
      const expiresAt = new Date(now.getTime() + HOLD_MINUTES * 60 * 1000);

      // Atomically claim the slot (free -> booked) and create the pending
      // booking in one transaction. If the conditional update affects 0 rows,
      // someone else won the slot first and the whole transaction rolls back.
      try {
        await db.transaction(async (tx) => {
          const claimed = await tx
            .update(trainerTimeSlots)
            .set({ status: "booked", bookingId, updatedAt: new Date() })
            .where(
              and(
                eq(trainerTimeSlots.id, slotId),
                eq(trainerTimeSlots.trainerId, trainer.id),
                eq(trainerTimeSlots.status, "free"),
              ),
            )
            .returning({ id: trainerTimeSlots.id });
          if (claimed.length !== 1) {
            throw new Error("SLOT_TAKEN");
          }
          await tx.insert(trainerBookings).values({
            id: bookingId,
            trainerId: trainer.id,
            offeringId: offering.id,
            slotId: slot.id,
            centerId: trainer.centerId || null,
            studentName,
            studentEmail,
            studentPhone,
            category: offering.category,
            slotDate: slot.date,
            slotStartTime: slot.startTime,
            slotEndTime: slot.endTime,
            amountUsd,
            currency,
            displayAmount,
            commissionPercent: pct,
            commissionAmount,
            status: "pending",
            paymentProvider: "paypal",
            expiresAt,
            utmSource,
            utmMedium,
            utmCampaign,
          });
        });
      } catch (txErr: any) {
        const code = txErr?.code || txErr?.cause?.code;
        if (txErr?.message === "SLOT_TAKEN" || code === "23505") {
          return res
            .status(409)
            .json({ message: "تم حجز هذا الموعد للتو. يرجى اختيار موعد آخر." });
        }
        throw txErr;
      }

      res.status(201).json({
        bookingId,
        amountUsd,
        currency: "USD",
        requiresPayment: amountUsd > 0,
        expiresAt: expiresAt.toISOString(),
        slot: { date: slot.date, startTime: slot.startTime, endTime: slot.endTime },
        offering: {
          titleAr: offering.titleAr,
          titleEn: offering.titleEn,
          category: offering.category,
          format: offering.format,
          deliveryMode: offering.deliveryMode,
          sessionDurationMinutes: offering.sessionDurationMinutes,
        },
      });
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(500).json({ message: "تعذّر إنشاء الحجز" });
    }
  });

  // Start a PayPal order for a pending booking using the SERVER-SIDE amount
  // (never a client-supplied value). Stores the order id on the booking and
  // refreshes the hold so a slow checkout doesn't lose the slot mid-payment.
  app.post("/api/trainers/bookings/:id/paypal-order", async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف الحجز غير صالح" });
      }
      const [booking] = await db
        .select()
        .from(trainerBookings)
        .where(eq(trainerBookings.id, req.params.id));
      if (!booking) {
        return res.status(404).json({ message: "الحجز غير موجود" });
      }
      if (booking.status === "paid" || booking.status === "confirmed") {
        return res.status(409).json({ message: "تم دفع هذا الحجز بالفعل" });
      }
      if (booking.status !== "pending") {
        return res
          .status(409)
          .json({ message: "انتهت صلاحية هذا الحجز. يرجى الحجز من جديد." });
      }
      if ((booking.amountUsd || 0) <= 0) {
        return res.status(400).json({ message: "هذا الحجز لا يتطلب دفعاً" });
      }

      const order = await createOrderForAmount((booking.amountUsd || 0).toFixed(2), "USD", "CAPTURE");
      if (!order?.id) {
        return res.status(502).json({ message: "تعذّر بدء الدفع عبر باي بال" });
      }

      const expiresAt = new Date(Date.now() + HOLD_MINUTES * 60 * 1000);
      await db
        .update(trainerBookings)
        .set({ paypalOrderId: order.id, expiresAt, updatedAt: new Date() })
        .where(and(eq(trainerBookings.id, booking.id), eq(trainerBookings.status, "pending")));

      res.json({ id: order.id });
    } catch (error) {
      console.error("Error creating booking PayPal order:", error);
      res.status(500).json({ message: "تعذّر بدء الدفع" });
    }
  });

  // Finalize a booking. Re-acquires the slot if the hold lapsed (BEFORE
  // charging — zero refund risk), captures the PayPal order SERVER-SIDE, and
  // marks the booking confirmed. Idempotent for already-finalized bookings.
  app.post("/api/trainers/bookings/:id/confirm", async (req, res) => {
    try {
      if (!isValidUUID(req.params.id)) {
        return res.status(400).json({ message: "معرف الحجز غير صالح" });
      }
      const [booking] = await db
        .select()
        .from(trainerBookings)
        .where(eq(trainerBookings.id, req.params.id));
      if (!booking) {
        return res.status(404).json({ message: "انتهت صلاحية الحجز. يرجى الحجز من جديد." });
      }

      if (booking.status === "paid" || booking.status === "confirmed") {
        return res.json({ status: "confirmed", bookingId: booking.id, alreadyConfirmed: true });
      }
      if (booking.status !== "pending") {
        return res.status(409).json({ message: "لا يمكن تأكيد هذا الحجز" });
      }

      // Ensure we still own the slot. If the hold lapsed, re-acquire it
      // atomically BEFORE charging. If someone else took it, fail without
      // charging.
      const [slot] = await db
        .select()
        .from(trainerTimeSlots)
        .where(eq(trainerTimeSlots.id, booking.slotId));
      if (!slot) {
        await db
          .update(trainerBookings)
          .set({ status: "cancelled", updatedAt: new Date() })
          .where(eq(trainerBookings.id, booking.id));
        return res.status(409).json({ message: "لم يعد هذا الموعد متاحاً. يرجى الحجز من جديد." });
      }
      const ownsSlot = slot.status === "booked" && slot.bookingId === booking.id;
      if (!ownsSlot) {
        const reacquired = await db
          .update(trainerTimeSlots)
          .set({ status: "booked", bookingId: booking.id, updatedAt: new Date() })
          .where(and(eq(trainerTimeSlots.id, booking.slotId), eq(trainerTimeSlots.status, "free")))
          .returning({ id: trainerTimeSlots.id });
        if (reacquired.length !== 1) {
          await db
            .update(trainerBookings)
            .set({ status: "cancelled", updatedAt: new Date() })
            .where(eq(trainerBookings.id, booking.id));
          return res
            .status(409)
            .json({ message: "لم يعد هذا الموعد متاحاً. يرجى الحجز من جديد." });
        }
      }

      // Capture payment server-side (skip for free offerings).
      let transactionId: string | null = null;
      let finalBooking = booking;

      if ((booking.amountUsd || 0) > 0) {
        if (!booking.paypalOrderId) {
          return res.status(400).json({ message: "لم يبدأ الدفع بعد" });
        }

        // Lock the hold against lazy expiry: move it out of 'pending' into a
        // transient 'capturing' state so a concurrent releaseExpiredHolds can
        // never delete this booking mid-charge (which would otherwise leave the
        // student charged with no surviving booking row). releaseExpiredHolds
        // only ever touches 'pending' rows.
        const locked = await db
          .update(trainerBookings)
          .set({ status: "capturing", updatedAt: new Date() })
          .where(and(eq(trainerBookings.id, booking.id), eq(trainerBookings.status, "pending")))
          .returning({ id: trainerBookings.id });
        if (locked.length !== 1) {
          // Lost the row to a concurrent finalize/cancel. If it was already
          // paid/confirmed, respond idempotently; otherwise it can't proceed.
          const [fresh] = await db
            .select()
            .from(trainerBookings)
            .where(eq(trainerBookings.id, booking.id));
          if (fresh && (fresh.status === "paid" || fresh.status === "confirmed")) {
            return res.json({ status: "confirmed", bookingId: fresh.id, alreadyConfirmed: true });
          }
          return res.status(409).json({ message: "لا يمكن تأكيد هذا الحجز" });
        }

        // Return the booking to a retryable held state when no charge occurred.
        const retryHold = () =>
          db
            .update(trainerBookings)
            .set({
              status: "pending",
              expiresAt: new Date(Date.now() + HOLD_MINUTES * 60 * 1000),
              updatedAt: new Date(),
            })
            .where(and(eq(trainerBookings.id, booking.id), eq(trainerBookings.status, "capturing")));

        let capture: { json: any; statusCode: number };
        try {
          capture = await captureOrderById(booking.paypalOrderId);
        } catch (capErr) {
          console.error("PayPal capture failed for booking:", booking.id, capErr);
          await retryHold();
          return res
            .status(402)
            .json({ message: "تعذّر إتمام الدفع. لم يتم خصم أي مبلغ. حاول مرة أخرى." });
        }
        if (capture.json?.status !== "COMPLETED") {
          await retryHold();
          return res.status(402).json({ message: "لم يكتمل الدفع عبر باي بال. حاول مرة أخرى." });
        }
        transactionId = capture.json?.id || booking.paypalOrderId;

        const [confirmedRow] = await db
          .update(trainerBookings)
          .set({
            status: "confirmed",
            transactionId,
            paymentProvider: "paypal",
            expiresAt: null,
            updatedAt: new Date(),
          })
          .where(and(eq(trainerBookings.id, booking.id), eq(trainerBookings.status, "capturing")))
          .returning();
        if (!confirmedRow) {
          // We held the exclusive 'capturing' lock, so this should always
          // match. If it ever doesn't, the money WAS captured — never error the
          // student; log loudly for manual reconciliation and proceed.
          console.error(
            "Booking captured but final confirm UPDATE matched 0 rows:",
            booking.id,
            "tx:",
            transactionId,
          );
        }
        finalBooking = confirmedRow || { ...booking, status: "confirmed", transactionId };
      } else {
        // Free offering — no capture, finalize directly.
        const [updated] = await db
          .update(trainerBookings)
          .set({
            status: "confirmed",
            transactionId: null,
            paymentProvider: "paypal",
            expiresAt: null,
            updatedAt: new Date(),
          })
          .where(and(eq(trainerBookings.id, booking.id), eq(trainerBookings.status, "pending")))
          .returning();
        finalBooking = updated || booking;
      }

      // Best-effort post-confirmation side effects (never block the response).
      const [trainer] = await db.select().from(trainers).where(eq(trainers.id, booking.trainerId));
      notifyAdmin("trainer_booking", {
        studentName: booking.studentName,
        studentEmail: booking.studentEmail,
        studentPhone: booking.studentPhone,
        trainerName: trainer?.nameAr,
        slotDate: booking.slotDate,
        slotStartTime: booking.slotStartTime,
        amountUsd: booking.amountUsd,
        commissionAmount: booking.commissionAmount,
      }).catch(() => {});
      autoAddToCrm({
        name: booking.studentName,
        email: booking.studentEmail,
        phone: booking.studentPhone || null,
        whatsapp: null,
        source: "website",
        notes: `حجز جلسة مع المدرب ${trainer?.nameAr || ""} بتاريخ ${booking.slotDate} ${booking.slotStartTime}`,
      }).catch((e) => console.error("autoAddToCrm (booking) failed:", e));
      sendBookingConfirmationEmails({
        studentName: booking.studentName,
        studentEmail: booking.studentEmail,
        trainerName: trainer?.nameAr,
        trainerEmail: trainer?.loginEmail || null,
        category: booking.category,
        slotDate: booking.slotDate,
        slotStartTime: booking.slotStartTime,
        slotEndTime: booking.slotEndTime,
        amountUsd: booking.amountUsd,
        deliveryMode: trainer?.deliveryMode,
      }).catch((e) => console.error("booking confirmation email (paypal) failed:", e));

      res.json({ status: "confirmed", bookingId: finalBooking.id });
    } catch (error) {
      console.error("Error confirming booking:", error);
      res.status(500).json({ message: "تعذّر تأكيد الحجز" });
    }
  });

  // Submit a manual (local) payment for a booking: the student picked CliQ /
  // e-wallet / bank transfer, paid out-of-band, and uploads a receipt. We move
  // the booking into 'awaiting_review' (no expiry, so the sweeper won't reclaim
  // the slot) and notify admins to verify it. No money is captured here — that
  // stays manual, the same as registration. Re-acquires the slot if the short
  // pending hold lapsed (mirrors confirm) so a slow transfer never silently
  // loses the slot.
  app.post(
    "/api/trainers/bookings/:id/manual-payment",
    uploadBookingReceipt.single("file"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف الحجز غير صالح" });
        }

        const method = String(req.body?.method || "").trim().toLowerCase();
        if (!MANUAL_PAYMENT_METHODS.includes(method)) {
          return res.status(400).json({ message: "طريقة دفع غير صالحة" });
        }

        // The chosen method must be a currently-active payment setting.
        const [setting] = await db
          .select()
          .from(paymentSettings)
          .where(eq(paymentSettings.methodId, method));
        if (!setting || setting.isActive === false) {
          return res.status(400).json({ message: "طريقة الدفع هذه غير متاحة حالياً" });
        }

        if (!req.file) {
          return res.status(400).json({ message: "يرجى إرفاق صورة إيصال الدفع" });
        }

        const [booking] = await db
          .select()
          .from(trainerBookings)
          .where(eq(trainerBookings.id, req.params.id));
        if (!booking) {
          return res
            .status(404)
            .json({ message: "انتهت صلاحية الحجز. يرجى الحجز من جديد." });
        }

        if (booking.status === "paid" || booking.status === "confirmed") {
          return res.status(409).json({ message: "تم دفع هذا الحجز بالفعل" });
        }
        // Allow re-uploading a clearer receipt while still under review.
        if (booking.status !== "pending" && booking.status !== "awaiting_review") {
          return res.status(409).json({ message: "لا يمكن إتمام الدفع لهذا الحجز" });
        }
        if ((booking.amountUsd || 0) <= 0) {
          return res.status(400).json({ message: "هذا الحجز لا يتطلب دفعاً" });
        }

        // Ensure we still own the slot; re-acquire it if the pending hold lapsed
        // but the slot is still free. If someone else took it, fail cleanly.
        const [slot] = await db
          .select()
          .from(trainerTimeSlots)
          .where(eq(trainerTimeSlots.id, booking.slotId));
        if (!slot) {
          await db
            .update(trainerBookings)
            .set({ status: "cancelled", updatedAt: new Date() })
            .where(eq(trainerBookings.id, booking.id));
          return res
            .status(409)
            .json({ message: "لم يعد هذا الموعد متاحاً. يرجى الحجز من جديد." });
        }
        const ownsSlot = slot.status === "booked" && slot.bookingId === booking.id;
        if (!ownsSlot) {
          const reacquired = await db
            .update(trainerTimeSlots)
            .set({ status: "booked", bookingId: booking.id, updatedAt: new Date() })
            .where(
              and(eq(trainerTimeSlots.id, booking.slotId), eq(trainerTimeSlots.status, "free")),
            )
            .returning({ id: trainerTimeSlots.id });
          if (reacquired.length !== 1) {
            await db
              .update(trainerBookings)
              .set({ status: "cancelled", updatedAt: new Date() })
              .where(eq(trainerBookings.id, booking.id));
            return res
              .status(409)
              .json({ message: "لم يعد هذا الموعد متاحاً. يرجى الحجز من جديد." });
          }
        }

        // Persist the receipt to object storage (reuses the registration helper).
        let proofUrl: string;
        try {
          proofUrl = await uploadToObjectStorage(
            req.file.buffer,
            req.file.originalname,
            req.file.mimetype,
            "booking_proof",
          );
        } catch (upErr) {
          console.error("Booking receipt upload failed:", booking.id, upErr);
          return res.status(500).json({ message: "تعذّر رفع الإيصال. حاول مرة أخرى." });
        }

        // Move out of the expiring 'pending' state into 'awaiting_review' so the
        // hold sweeper can never reclaim the slot, and clear the expiry. Guard on
        // the current status so a concurrent PayPal capture or admin verify that
        // already finalized this booking is never overwritten back to review.
        const [updated] = await db
          .update(trainerBookings)
          .set({
            status: "awaiting_review",
            paymentProvider: method,
            paymentMethod: method,
            paymentProofUrl: proofUrl,
            paypalOrderId: null,
            expiresAt: null,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(trainerBookings.id, booking.id),
              inArray(trainerBookings.status, ["pending", "awaiting_review"]),
            ),
          )
          .returning();
        if (!updated) {
          return res
            .status(409)
            .json({ message: "تمت معالجة هذا الحجز بالفعل." });
        }
        const finalBooking = updated;

        // Best-effort notifications (never block the response).
        const [trainer] = await db.select().from(trainers).where(eq(trainers.id, booking.trainerId));
        notifyAdmin("trainer_booking", {
          studentName: booking.studentName,
          studentEmail: booking.studentEmail,
          studentPhone: booking.studentPhone,
          trainerName: trainer?.nameAr,
          slotDate: booking.slotDate,
          slotStartTime: booking.slotStartTime,
          amountUsd: booking.amountUsd,
          commissionAmount: booking.commissionAmount,
          paymentMethod: method,
          status: "awaiting_review",
        }).catch(() => {});
        autoAddToCrm({
          name: booking.studentName,
          email: booking.studentEmail,
          phone: booking.studentPhone || null,
          whatsapp: null,
          source: "website",
          notes: `حجز جلسة (دفع يدوي بانتظار المراجعة) مع المدرب ${trainer?.nameAr || ""} بتاريخ ${booking.slotDate} ${booking.slotStartTime}`,
        }).catch((e) => console.error("autoAddToCrm (manual booking) failed:", e));

        res.json({
          status: "awaiting_review",
          bookingId: finalBooking.id,
          paymentProofUrl: proofUrl,
        });
      } catch (error) {
        console.error("Error submitting manual booking payment:", error);
        res.status(500).json({ message: "تعذّر إتمام الدفع. حاول مرة أخرى." });
      }
    },
  );

  // ============================ ADMIN ============================

  // List trainer bookings for admin review, enriched with trainer name +
  // offering title. Optional ?status= filter. Used mainly to verify manual
  // (local-payment) bookings sitting in 'awaiting_review'.
  app.get(
    "/api/admin/trainer-bookings",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        const statusFilter =
          typeof req.query.status === "string" && req.query.status !== "all"
            ? req.query.status
            : null;

        const rows = await db
          .select()
          .from(trainerBookings)
          .where(statusFilter ? eq(trainerBookings.status, statusFilter) : undefined)
          .orderBy(desc(trainerBookings.createdAt))
          .limit(500);

        const trainerIds = Array.from(new Set(rows.map((b) => b.trainerId).filter(Boolean)));
        const offeringIds = Array.from(new Set(rows.map((b) => b.offeringId).filter(Boolean)));

        const trainerRows = trainerIds.length
          ? await db.select().from(trainers).where(inArray(trainers.id, trainerIds))
          : [];
        const offeringRows = offeringIds.length
          ? await db
              .select()
              .from(trainerOfferings)
              .where(inArray(trainerOfferings.id, offeringIds))
          : [];

        const trainerMap = new Map(trainerRows.map((t) => [t.id, t]));
        const offeringMap = new Map(offeringRows.map((o) => [o.id, o]));

        const bookings = rows.map((b) => {
          const t = trainerMap.get(b.trainerId);
          const o = offeringMap.get(b.offeringId);
          return {
            ...b,
            trainerName: t?.nameAr || null,
            trainerSlug: t?.slug || null,
            offeringTitle: o?.titleAr || o?.titleEn || null,
          };
        });

        res.json(bookings);
      } catch (error) {
        console.error("Error listing trainer bookings:", error);
        res.status(500).json({ message: "تعذّر جلب الحجوزات" });
      }
    },
  );

  // Verify a manual booking payment: confirm (keep the slot, mark confirmed) or
  // reject (release the slot back to free, mark the booking cancelled). Only
  // bookings in 'awaiting_review' can be acted on.
  app.post(
    "/api/admin/trainer-bookings/:id/verify",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف الحجز غير صالح" });
        }
        const action = String(req.body?.action || "").trim().toLowerCase();
        if (action !== "confirm" && action !== "reject") {
          return res.status(400).json({ message: "إجراء غير صالح" });
        }

        const [booking] = await db
          .select()
          .from(trainerBookings)
          .where(eq(trainerBookings.id, req.params.id));
        if (!booking) {
          return res.status(404).json({ message: "الحجز غير موجود" });
        }
        if (booking.status !== "awaiting_review") {
          return res
            .status(409)
            .json({ message: "هذا الحجز ليس بانتظار المراجعة" });
        }

        if (action === "confirm") {
          const [updated] = await db
            .update(trainerBookings)
            .set({
              status: "confirmed",
              transactionId: booking.transactionId || `manual-${booking.paymentMethod || "local"}`,
              expiresAt: null,
              updatedAt: new Date(),
            })
            .where(
              and(
                eq(trainerBookings.id, booking.id),
                eq(trainerBookings.status, "awaiting_review"),
              ),
            )
            .returning();
          if (!updated) {
            return res
              .status(409)
              .json({ message: "تمت معالجة هذا الحجز بالفعل." });
          }
          const [vTrainer] = await db
            .select()
            .from(trainers)
            .where(eq(trainers.id, booking.trainerId));
          sendBookingConfirmationEmails({
            studentName: booking.studentName,
            studentEmail: booking.studentEmail,
            trainerName: vTrainer?.nameAr,
            trainerEmail: vTrainer?.loginEmail || null,
            category: booking.category,
            slotDate: booking.slotDate,
            slotStartTime: booking.slotStartTime,
            slotEndTime: booking.slotEndTime,
            amountUsd: booking.amountUsd,
            deliveryMode: vTrainer?.deliveryMode,
          }).catch((e) => console.error("booking confirmation email (manual verify) failed:", e));
          return res.json({ status: "confirmed", booking: updated });
        }

        // reject: cancel the booking first (conditionally), then free its slot
        // ONLY if that cancellation actually took effect. Doing it in this order
        // means a concurrent confirm that finalized the booking can never leave a
        // confirmed booking with a freed (re-bookable) slot.
        const [updated] = await db
          .update(trainerBookings)
          .set({ status: "cancelled", expiresAt: null, updatedAt: new Date() })
          .where(
            and(
              eq(trainerBookings.id, booking.id),
              eq(trainerBookings.status, "awaiting_review"),
            ),
          )
          .returning();
        if (!updated) {
          return res
            .status(409)
            .json({ message: "تمت معالجة هذا الحجز بالفعل." });
        }
        await db
          .update(trainerTimeSlots)
          .set({ status: "free", bookingId: null, updatedAt: new Date() })
          .where(
            and(
              eq(trainerTimeSlots.id, booking.slotId),
              eq(trainerTimeSlots.bookingId, booking.id),
            ),
          );
        return res.json({ status: "cancelled", booking: updated });
      } catch (error) {
        console.error("Error verifying trainer booking:", error);
        res.status(500).json({ message: "تعذّر تحديث الحجز" });
      }
    },
  );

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
            ...sanitizeTrainerAdmin(t),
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

        res.json({ ...sanitizeTrainerAdmin(trainer), offerings, availability });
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
        res.status(201).json(sanitizeTrainerAdmin(created));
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
        res.status(201).json(sanitizeTrainerAdmin(created));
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
            return res.status(201).json(sanitizeTrainerAdmin(created));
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
        res.json(sanitizeTrainerAdmin(updated));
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

        const rows = buildAvailabilityRows(req.body, req.params.id);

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

  // ---------- Trainer login credentials (platform admin only) ----------
  // Set / update a trainer's self-service login. Passing an empty password
  // keeps the existing one (lets an admin change just the email). Passing
  // `clear: true` removes the login entirely.
  app.put(
    "/api/admin/trainers/:id/credentials",
    requireAdminAuth,
    requirePermission("trainers"),
    async (req, res) => {
      try {
        if (!isValidUUID(req.params.id)) {
          return res.status(400).json({ message: "معرف المدرب غير صالح" });
        }

        const [trainer] = await db.select().from(trainers).where(eq(trainers.id, req.params.id));
        if (!trainer) {
          return res.status(404).json({ message: "Trainer not found" });
        }

        if (req.body?.clear === true) {
          await db
            .update(trainers)
            .set({ loginEmail: null, passwordHash: null, lastLoginAt: null, updatedAt: new Date() })
            .where(eq(trainers.id, trainer.id));
          return res.json({ message: "تم إلغاء حساب دخول المدرب", hasLogin: false, loginEmail: null, lastLoginAt: null });
        }

        const email = String(req.body?.loginEmail || "").toLowerCase().trim();
        const password = String(req.body?.password || "");

        if (!email || !isValidEmail(email)) {
          return res.status(400).json({ message: "البريد الإلكتروني غير صالح" });
        }
        if (!trainer.passwordHash && password.length < 6) {
          return res.status(400).json({ message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
        }
        if (password && password.length < 6) {
          return res.status(400).json({ message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
        }

        const update: Partial<InsertTrainer> = { loginEmail: email, updatedAt: new Date() };
        if (password) {
          update.passwordHash = await bcrypt.hash(password, 12);
        }

        await db.update(trainers).set(update).where(eq(trainers.id, trainer.id));
        res.json({ message: "تم حفظ بيانات الدخول", hasLogin: true, loginEmail: email, lastLoginAt: trainer.lastLoginAt ?? null });
      } catch (error: any) {
        console.error("Error setting trainer credentials:", error);
        if (error?.code === "23505") {
          return res.status(400).json({ message: "البريد الإلكتروني مستخدم بالفعل لمدرب آخر" });
        }
        res.status(500).json({ message: "فشل حفظ بيانات الدخول" });
      }
    },
  );
}
