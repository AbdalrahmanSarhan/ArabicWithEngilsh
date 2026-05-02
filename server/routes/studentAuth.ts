import type { Express, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { db } from "../db";
import { studentOtps, studentProfiles, studentSessions, registrations, discoverySubmissions, adventureResults } from "@shared/schema";
import { and, desc, eq, gt, isNull, sql } from "drizzle-orm";
import { sendEmailWithSender } from "../utils/emailService";
import rateLimit from "express-rate-limit";
import { signSession, parseSession, readCookieFromHeader } from "../utils/studentSession";

export const STUDENT_COOKIE_NAME = "student_session";
const SESSION_TTL_DAYS = 30;
const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;
const OTP_TTL_MIN = 10;
const OTP_THROTTLE_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

export interface StudentRequest extends Request {
  studentEmail?: string;
  studentSessionId?: string;
}

/**
 * Auth design: HMAC-SHA256 signed cookie carrying a `student_sessions` row id.
 * Every authenticated request validates the HMAC AND looks up the row to
 * confirm it has not been revoked or expired server-side. Logout flips
 * `revoked_at`, immediately invalidating the cookie even though the HMAC
 * remains valid until natural expiry.
 */

function emailIsValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 255;
}

function hashOtp(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex");
}

function genCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

function getSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET is required for student auth");
  return s;
}

function readCookie(req: Request, name: string): string | null {
  return readCookieFromHeader(req.headers.cookie, name);
}

function isProductionMode(): boolean {
  return process.env.NODE_ENV === "production";
}

/**
 * Student cookie is HttpOnly + SameSite=Lax (always). The student app is
 * same-origin (the SPA is served by the same Express server), so Lax is
 * sufficient and gives us first-line CSRF defense for cross-site POSTs.
 * `Secure` is added in production so the cookie never leaves over HTTP.
 */
function setStudentCookie(res: Response, token: string, maxAgeMs: number): void {
  const isProd = isProductionMode();
  const parts = [
    `${STUDENT_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`,
    "SameSite=Lax",
  ];
  if (isProd) parts.push("Secure");
  res.append("Set-Cookie", parts.join("; "));
}

function clearStudentCookie(res: Response): void {
  const isProd = isProductionMode();
  const parts = [
    `${STUDENT_COOKIE_NAME}=`,
    "HttpOnly",
    "Path=/",
    "Max-Age=0",
    "SameSite=Lax",
  ];
  if (isProd) parts.push("Secure");
  res.append("Set-Cookie", parts.join("; "));
}

/**
 * Defense-in-depth against CSRF / cross-origin credentialed requests:
 * the global CORS config reflects origins for credentials, so we explicitly
 * reject any cookie-authenticated request whose Origin/Referer is not the
 * same host as the API. Same-origin requests (no Origin header, e.g. simple
 * navigations) and trusted dev hosts are allowed.
 */
function isAllowedOrigin(req: Request): boolean {
  const origin = req.get("origin");
  const referer = req.get("referer");
  const source = origin || referer;
  if (!source) return true; // same-origin / native fetch w/o Origin
  let host: string;
  try {
    host = new URL(source).host;
  } catch {
    return false;
  }
  const requestHost = req.get("host") || "";
  if (host === requestHost) return true;
  // Allow Replit dev preview / Vite dev server when running locally.
  if (!isProductionMode() && /(?:\.replit\.dev|\.repl\.co|localhost:\d+|127\.0\.0\.1:\d+)$/.test(host)) return true;
  // Allow explicit allow-list from env.
  const allowList = (process.env.STUDENT_ALLOWED_ORIGINS || "")
    .split(",").map((s) => s.trim()).filter(Boolean);
  for (const allowed of allowList) {
    try {
      if (new URL(allowed).host === host) return true;
    } catch {}
  }
  return false;
}

async function findExistingStudentName(email: string): Promise<string | null> {
  try {
    const [r] = await db.select({ name: registrations.fullName })
      .from(registrations)
      .where(eq(registrations.email, email))
      .orderBy(desc(registrations.createdAt))
      .limit(1);
    if (r?.name) return r.name;
  } catch {}
  try {
    const [d] = await db.select({ name: discoverySubmissions.name })
      .from(discoverySubmissions)
      .where(eq(discoverySubmissions.email, email))
      .orderBy(desc(discoverySubmissions.createdAt))
      .limit(1);
    if (d?.name) return d.name;
  } catch {}
  try {
    const [a] = await db.select({ name: adventureResults.name })
      .from(adventureResults)
      .where(eq(adventureResults.email, email))
      .orderBy(desc(adventureResults.createdAt))
      .limit(1);
    if (a?.name) return a.name;
  } catch {}
  return null;
}

/**
 * Backfill XP / streak / unlocked-badges for new (or zero-progress) profiles
 * from the student's pre-existing Discovery + Adventure + Registration
 * activity, so returning students don't land at zero on first dashboard
 * load. Idempotent: only runs when xp == 0 to avoid double-awarding.
 */
async function backfillFromLegacyActivity(email: string): Promise<{
  xp: number;
  streakDays: number;
  lastActiveOn: string | null;
  unlockedBadges: string[];
}> {
  const XP_PER_DISCOVERY = 30;
  const XP_PER_ADVENTURE = 50;
  const XP_PER_REGISTRATION = 100;

  let xp = 0;
  const badges = new Set<string>();
  let mostRecent: Date | null = null;

  const trackActivity = (d: Date | null | undefined) => {
    if (!d) return;
    if (!mostRecent || d > mostRecent) mostRecent = d;
  };

  try {
    const discoveries = await db.select({ createdAt: discoverySubmissions.createdAt })
      .from(discoverySubmissions)
      .where(eq(discoverySubmissions.email, email));
    if (discoveries.length > 0) {
      xp += discoveries.length * XP_PER_DISCOVERY;
      badges.add("discovery_complete");
      discoveries.forEach((d) => trackActivity(d.createdAt));
    }
  } catch {}

  try {
    const adventures = await db.select({ createdAt: adventureResults.createdAt })
      .from(adventureResults)
      .where(eq(adventureResults.email, email));
    if (adventures.length > 0) {
      xp += adventures.length * XP_PER_ADVENTURE;
      badges.add("first_adventure");
      if (adventures.length >= 3) badges.add("adventure_explorer");
      adventures.forEach((a) => trackActivity(a.createdAt));
    }
  } catch {}

  try {
    const regs = await db.select({ createdAt: registrations.createdAt })
      .from(registrations)
      .where(eq(registrations.email, email));
    if (regs.length > 0) {
      xp += regs.length * XP_PER_REGISTRATION;
      badges.add("enrolled_student");
      regs.forEach((r) => trackActivity(r.createdAt));
    }
  } catch {}

  // Streak: 1 day if last activity is within 24h; otherwise 0 (a stale
  // returning student gets a clean slate, not a fake streak).
  let streakDays = 0;
  let lastActiveOn: string | null = null;
  if (mostRecent) {
    const activityDate = mostRecent as Date;
    const ageMs = Date.now() - activityDate.getTime();
    if (ageMs < 24 * 60 * 60 * 1000) streakDays = 1;
    lastActiveOn = activityDate.toISOString().slice(0, 10);
  }

  return { xp, streakDays, lastActiveOn, unlockedBadges: Array.from(badges) };
}

async function ensureProfile(email: string): Promise<void> {
  const [exists] = await db.select({ id: studentProfiles.id, xp: studentProfiles.xp })
    .from(studentProfiles)
    .where(eq(studentProfiles.email, email));
  if (exists) {
    // Already provisioned; if previously created at zero XP and they have
    // legacy activity now, top them up. Idempotent (only runs on xp==0).
    if ((exists.xp || 0) === 0) {
      const { xp, streakDays, lastActiveOn, unlockedBadges } = await backfillFromLegacyActivity(email);
      if (xp > 0) {
        await db.update(studentProfiles)
          .set({ xp, streakDays, lastActiveOn, unlockedBadges, updatedAt: new Date() })
          .where(eq(studentProfiles.email, email));
      }
    }
    return;
  }
  const [displayName, backfill] = await Promise.all([
    findExistingStudentName(email),
    backfillFromLegacyActivity(email),
  ]);
  await db.insert(studentProfiles).values({
    email,
    displayName: displayName || email.split("@")[0],
    xp: backfill.xp,
    streakDays: backfill.streakDays,
    lastActiveOn: backfill.lastActiveOn,
    unlockedBadges: backfill.unlockedBadges,
  }).onConflictDoNothing();
}

async function createSessionRow(email: string, expiresAt: Date, req: Request): Promise<string> {
  const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim()
    || req.socket.remoteAddress || "";
  const ua = String(req.headers["user-agent"] || "").slice(0, 512);
  const [row] = await db.insert(studentSessions).values({
    email,
    expiresAt,
    ipAddress: ip.slice(0, 64),
    userAgent: ua,
  }).returning({ id: studentSessions.id });
  return row.id;
}

async function loadValidSession(sid: string): Promise<{ id: string; email: string; expiresAt: Date } | null> {
  const [row] = await db.select({
    id: studentSessions.id,
    email: studentSessions.email,
    expiresAt: studentSessions.expiresAt,
    revokedAt: studentSessions.revokedAt,
  }).from(studentSessions).where(eq(studentSessions.id, sid)).limit(1);
  if (!row) return null;
  if (row.revokedAt) return null;
  if (row.expiresAt.getTime() < Date.now()) return null;
  // Light bookkeeping; failure is non-fatal.
  db.update(studentSessions)
    .set({ lastUsedAt: new Date() })
    .where(eq(studentSessions.id, sid))
    .catch(() => {});
  return { id: row.id, email: row.email, expiresAt: row.expiresAt };
}

async function revokeSession(sid: string): Promise<void> {
  try {
    await db.update(studentSessions)
      .set({ revokedAt: new Date() })
      .where(eq(studentSessions.id, sid));
  } catch (e) {
    console.error("[student-auth] revokeSession error:", e);
  }
}

const sendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: "محاولات كثيرة، يرجى المحاولة لاحقاً" },
  standardHeaders: true,
  legacyHeaders: false,
});

const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { message: "محاولات كثيرة، يرجى المحاولة لاحقاً" },
  standardHeaders: true,
  legacyHeaders: false,
});

export function registerStudentAuthRoutes(app: Express): void {
  app.post("/api/student/auth/send-otp", sendLimiter, async (req: Request, res: Response) => {
    try {
      if (!isAllowedOrigin(req)) return res.status(403).json({ message: "Forbidden" });
      const rawEmail = String(req.body?.email || "").trim().toLowerCase();
      if (!emailIsValid(rawEmail)) {
        return res.status(400).json({ message: "البريد الإلكتروني غير صحيح" });
      }

      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      const recent = await db.select({ id: studentOtps.id })
        .from(studentOtps)
        .where(and(eq(studentOtps.email, rawEmail), gt(studentOtps.createdAt, oneHourAgo)));
      if (recent.length >= OTP_THROTTLE_PER_HOUR) {
        return res.status(429).json({ message: "أرسلنا لك رموزاً عدة. انتظر قبل المحاولة مرة أخرى." });
      }

      const code = genCode();
      const codeHash = hashOtp(code);
      const expiresAt = new Date(Date.now() + OTP_TTL_MIN * 60 * 1000);
      const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() || req.socket.remoteAddress || "";

      await db.insert(studentOtps).values({
        email: rawEmail,
        codeHash,
        expiresAt,
        ipAddress: ip.slice(0, 64),
      });

      const html = `<!DOCTYPE html>
<html dir="rtl" lang="ar"><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f7f5f0;font-family:'Tajawal','Cairo',sans-serif;">
  <div style="max-width:520px;margin:40px auto;background:#fff;border:2.5px solid #d6d3cc;border-radius:8px;box-shadow:4px 4px 0 rgba(44,62,80,0.10);padding:32px 28px;text-align:center;">
    <div style="font-size:14px;color:#7a766f;letter-spacing:1px;margin-bottom:8px;">عربي مع إنجليزي</div>
    <h1 style="font-size:22px;color:#2c3e50;margin:0 0 8px;">رمز الدخول إلى لوحتك</h1>
    <p style="color:#5b5750;font-size:15px;margin:0 0 24px;">استخدم الرمز التالي لتأكيد دخولك. صالح لمدة ${OTP_TTL_MIN} دقائق فقط.</p>
    <div style="display:inline-block;padding:18px 28px;font-size:34px;font-weight:800;letter-spacing:8px;color:#3498db;background:#f0f7fc;border:2px dashed #3498db;border-radius:8px;font-family:monospace;">${code}</div>
    <p style="color:#9b9690;font-size:12px;margin-top:24px;">إذا لم تطلب الدخول، يمكنك تجاهل هذه الرسالة بأمان.</p>
    <p style="color:#9b9690;font-size:12px;margin-top:16px;">— فريق عربي مع إنجليزي</p>
  </div>
</body></html>`;

      try {
        const result = await sendEmailWithSender(
          null,
          rawEmail,
          `رمز الدخول: ${code}`,
          html,
        );
        if (!result.success) {
          console.error("[student-auth] Email send failed:", result.error);
          if (process.env.NODE_ENV === "production") {
            return res.status(502).json({ message: "تعذر إرسال البريد. حاول لاحقاً." });
          }
        }
      } catch (e) {
        console.error("[student-auth] Failed to send OTP email:", e);
        if (process.env.NODE_ENV === "production") {
          return res.status(502).json({ message: "تعذر إرسال البريد. حاول لاحقاً." });
        }
      }

      const isDev = process.env.NODE_ENV !== "production";
      res.json({ message: "تم إرسال الرمز إلى بريدك", expiresIn: OTP_TTL_MIN * 60, ...(isDev ? { devCode: code } : {}) });
    } catch (e) {
      console.error("[student-auth] send-otp error:", e);
      res.status(500).json({ message: "حدث خطأ أثناء إرسال الرمز" });
    }
  });

  app.post("/api/student/auth/verify-otp", verifyLimiter, async (req: Request, res: Response) => {
    try {
      if (!isAllowedOrigin(req)) return res.status(403).json({ message: "Forbidden" });
      const rawEmail = String(req.body?.email || "").trim().toLowerCase();
      const rawCode = String(req.body?.code || "").trim();
      if (!emailIsValid(rawEmail) || !/^\d{6}$/.test(rawCode)) {
        return res.status(400).json({ message: "بيانات غير صحيحة" });
      }

      const codeHash = hashOtp(rawCode);
      const now = new Date();

      const [otp] = await db.select().from(studentOtps)
        .where(and(
          eq(studentOtps.email, rawEmail),
          eq(studentOtps.codeHash, codeHash),
          gt(studentOtps.expiresAt, now),
          isNull(studentOtps.consumedAt),
        ))
        .orderBy(desc(studentOtps.createdAt))
        .limit(1);

      if (!otp) {
        await db.update(studentOtps)
          .set({ attempts: sql`${studentOtps.attempts} + 1` })
          .where(and(eq(studentOtps.email, rawEmail), isNull(studentOtps.consumedAt)));
        return res.status(401).json({ message: "الرمز غير صحيح أو انتهت صلاحيته" });
      }

      if ((otp.attempts || 0) >= MAX_ATTEMPTS) {
        return res.status(429).json({ message: "محاولات كثيرة، اطلب رمزاً جديداً" });
      }

      await db.update(studentOtps)
        .set({ consumedAt: now })
        .where(eq(studentOtps.id, otp.id));

      await ensureProfile(rawEmail);

      const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
      const sid = await createSessionRow(rawEmail, expiresAt, req);
      const token = signSession(sid, expiresAt.getTime(), getSecret());
      setStudentCookie(res, token, SESSION_TTL_MS);

      res.json({ message: "تم تسجيل الدخول", email: rawEmail, expiresAt: expiresAt.getTime() });
    } catch (e) {
      console.error("[student-auth] verify-otp error:", e);
      res.status(500).json({ message: "حدث خطأ أثناء التحقق" });
    }
  });

  app.post("/api/student/auth/logout", async (req: Request, res: Response) => {
    if (!isAllowedOrigin(req)) return res.status(403).json({ message: "Forbidden" });
    const parsed = parseSession(readCookie(req, STUDENT_COOKIE_NAME), getSecret());
    if (parsed?.subject) await revokeSession(parsed.subject);
    clearStudentCookie(res);
    res.json({ message: "تم تسجيل الخروج" });
  });

  app.get("/api/student/auth/me", async (req: Request, res: Response) => {
    if (!isAllowedOrigin(req)) return res.status(403).json({ authenticated: false });
    const parsed = parseSession(readCookie(req, STUDENT_COOKIE_NAME), getSecret());
    if (!parsed) return res.status(401).json({ authenticated: false });
    const session = await loadValidSession(parsed.subject);
    if (!session) return res.status(401).json({ authenticated: false });
    const [profile] = await db.select({ email: studentProfiles.email, displayName: studentProfiles.displayName })
      .from(studentProfiles)
      .where(eq(studentProfiles.email, session.email));
    res.json({
      authenticated: true,
      email: session.email,
      displayName: profile?.displayName || session.email.split("@")[0],
      expiresAt: session.expiresAt.getTime(),
    });
  });
}

export async function requireStudentAuth(req: StudentRequest, res: Response, next: NextFunction): Promise<void> {
  // CSRF / cross-origin guard: any cookie-authenticated request must
  // come from the same origin (or an explicit allow-list).
  if (!isAllowedOrigin(req)) {
    res.status(403).json({ message: "Forbidden: cross-origin request" });
    return;
  }
  const parsed = parseSession(readCookie(req, STUDENT_COOKIE_NAME), getSecret());
  if (!parsed) {
    res.status(401).json({ message: "يجب تسجيل الدخول أولاً" });
    return;
  }
  const session = await loadValidSession(parsed.subject);
  if (!session) {
    res.status(401).json({ message: "انتهت الجلسة، يرجى الدخول من جديد" });
    return;
  }
  req.studentEmail = session.email;
  req.studentSessionId = session.id;
  next();
}
