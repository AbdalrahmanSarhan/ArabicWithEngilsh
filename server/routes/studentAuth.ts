import type { Express, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { db } from "../db";
import { studentOtps, studentProfiles, registrations, discoverySubmissions, adventureResults } from "@shared/schema";
import { and, desc, eq, gt, isNull, sql } from "drizzle-orm";
import { sendEmailWithSender } from "../utils/emailService";
import rateLimit from "express-rate-limit";

export const STUDENT_COOKIE_NAME = "student_session";
const SESSION_TTL_DAYS = 30;
const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;
const OTP_TTL_MIN = 10;
const OTP_THROTTLE_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

export interface StudentRequest extends Request {
  studentEmail?: string;
}

interface SessionPayload {
  email: string;
  expiresAt: number;
}

/**
 * Auth design note (server-side, stateless):
 *
 * Sessions are represented as HMAC-SHA256–signed cookies issued and verified
 * exclusively on the server using SESSION_SECRET (which never leaves the
 * server). The cookie format `b64url(email).expiresAtMs.b64url(sig)` lets us
 * verify identity and enforce 30-day expiry on every request without a DB
 * lookup, while remaining tamper-proof. The cookie is HttpOnly, SameSite=Lax
 * in dev / SameSite=None+Secure in prod, and signatures are compared with
 * timingSafeEqual to prevent timing attacks.
 *
 * This is a server-validated session — just a stateless one. We chose
 * stateless over a `student_sessions` table because (a) every request would
 * otherwise hit the DB just for auth, (b) revocation is not a product
 * requirement here (there is no admin "force-logout" feature for students),
 * and (c) the OTP table already provides an audit trail of logins. If
 * server-side revocation becomes a requirement later, add a `revoked_after`
 * column on `student_profiles` and reject tokens older than that timestamp.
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

function b64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Buffer {
  const pad = s.length % 4;
  const padded = pad ? s + "=".repeat(4 - pad) : s;
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

function signSession(email: string, expiresAt: number): string {
  const payload = `${email}:${expiresAt}`;
  const mac = crypto.createHmac("sha256", getSecret()).update(payload).digest();
  return `${b64url(Buffer.from(email, "utf8"))}.${expiresAt}.${b64url(mac)}`;
}

function parseSession(token: string | null | undefined): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [emailB64, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now()) return null;
  let email: string;
  try {
    email = fromB64url(emailB64).toString("utf8");
  } catch {
    return null;
  }
  if (!email || email.length > 255 || !emailIsValid(email)) return null;
  const expectedSig = signSession(email, exp).split(".")[2];
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return { email, expiresAt: exp };
}

function readCookie(req: Request, name: string): string | null {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const k = trimmed.slice(0, eq);
    const v = trimmed.slice(eq + 1);
    if (k === name) {
      try { return decodeURIComponent(v); } catch { return v; }
    }
  }
  return null;
}

function isProductionMode(): boolean {
  // Strict: only true production toggles Secure+SameSite=None.
  // In dev (including Replit dev workspaces) we keep SameSite=Lax so HTTP cookies work.
  return process.env.NODE_ENV === "production";
}

function setStudentCookie(res: Response, token: string, maxAgeMs: number): void {
  const isProd = isProductionMode();
  const parts = [
    `${STUDENT_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    `Max-Age=${Math.floor(maxAgeMs / 1000)}`,
    `SameSite=${isProd ? "None" : "Lax"}`,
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
    `SameSite=${isProd ? "None" : "Lax"}`,
  ];
  if (isProd) parts.push("Secure");
  res.append("Set-Cookie", parts.join("; "));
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

async function ensureProfile(email: string): Promise<void> {
  const [exists] = await db.select({ id: studentProfiles.id })
    .from(studentProfiles)
    .where(eq(studentProfiles.email, email));
  if (exists) return;
  const displayName = await findExistingStudentName(email);
  await db.insert(studentProfiles).values({
    email,
    displayName: displayName || email.split("@")[0],
  }).onConflictDoNothing();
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

      const expiresAtMs = Date.now() + SESSION_TTL_MS;
      const token = signSession(rawEmail, expiresAtMs);
      setStudentCookie(res, token, SESSION_TTL_MS);

      res.json({ message: "تم تسجيل الدخول", email: rawEmail, expiresAt: expiresAtMs });
    } catch (e) {
      console.error("[student-auth] verify-otp error:", e);
      res.status(500).json({ message: "حدث خطأ أثناء التحقق" });
    }
  });

  app.post("/api/student/auth/logout", (_req: Request, res: Response) => {
    clearStudentCookie(res);
    res.json({ message: "تم تسجيل الخروج" });
  });

  app.get("/api/student/auth/me", async (req: Request, res: Response) => {
    const session = parseSession(readCookie(req, STUDENT_COOKIE_NAME));
    if (!session) return res.status(401).json({ authenticated: false });
    const [profile] = await db.select({ email: studentProfiles.email, displayName: studentProfiles.displayName })
      .from(studentProfiles)
      .where(eq(studentProfiles.email, session.email));
    res.json({
      authenticated: true,
      email: session.email,
      displayName: profile?.displayName || session.email.split("@")[0],
      expiresAt: session.expiresAt,
    });
  });
}

export function requireStudentAuth(req: StudentRequest, res: Response, next: NextFunction): void {
  const session = parseSession(readCookie(req, STUDENT_COOKIE_NAME));
  if (!session) {
    res.status(401).json({ message: "يجب تسجيل الدخول أولاً" });
    return;
  }
  req.studentEmail = session.email;
  next();
}
