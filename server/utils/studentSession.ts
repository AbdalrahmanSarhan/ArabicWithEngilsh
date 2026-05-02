import crypto from "crypto";

/**
 * Generic signed-token primitive.
 *
 * The token binds a `subject` (any opaque identifier — typically a session
 * row id) and an `expiresAt` (epoch ms) with an HMAC-SHA256 signature.
 *
 * Storing the session id (rather than the email) inside the cookie lets the
 * server look up a `student_sessions` row on every request and enforce
 * revocation: logout flips `revoked_at`, and the next request fails to
 * authenticate even though the HMAC is still valid.
 */

export interface SessionPayload {
  /** Opaque identifier — for student auth this is the student_sessions.id */
  subject: string;
  expiresAt: number;
}

function b64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Buffer {
  const pad = s.length % 4;
  const padded = pad ? s + "=".repeat(4 - pad) : s;
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

export function signSession(subject: string, expiresAt: number, secret: string): string {
  if (!subject || typeof subject !== "string" || subject.length > 512) {
    throw new Error("signSession: subject must be a non-empty string ≤ 512 chars");
  }
  const payload = `${subject}:${expiresAt}`;
  const mac = crypto.createHmac("sha256", secret).update(payload).digest();
  return `${b64url(Buffer.from(subject, "utf8"))}.${expiresAt}.${b64url(mac)}`;
}

export function parseSession(token: string | null | undefined, secret: string, now: number = Date.now()): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [subjB64, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < now) return null;
  let subject: string;
  try {
    subject = fromB64url(subjB64).toString("utf8");
  } catch {
    return null;
  }
  if (!subject || subject.length > 512) return null;
  const expectedSig = signSession(subject, exp, secret).split(".")[2];
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return { subject, expiresAt: exp };
}

export function readCookieFromHeader(header: string | undefined, name: string): string | null {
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
