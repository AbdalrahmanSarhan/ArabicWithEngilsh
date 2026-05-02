import crypto from "crypto";

export interface SessionPayload {
  email: string;
  expiresAt: number;
}

function emailIsValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 255;
}

function b64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Buffer {
  const pad = s.length % 4;
  const padded = pad ? s + "=".repeat(4 - pad) : s;
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

export function signSession(email: string, expiresAt: number, secret: string): string {
  const payload = `${email}:${expiresAt}`;
  const mac = crypto.createHmac("sha256", secret).update(payload).digest();
  return `${b64url(Buffer.from(email, "utf8"))}.${expiresAt}.${b64url(mac)}`;
}

export function parseSession(token: string | null | undefined, secret: string, now: number = Date.now()): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [emailB64, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < now) return null;
  let email: string;
  try {
    email = fromB64url(emailB64).toString("utf8");
  } catch {
    return null;
  }
  if (!email || email.length > 255 || !emailIsValid(email)) return null;
  const expectedSig = signSession(email, exp, secret).split(".")[2];
  const sigBuf = Buffer.from(sig, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return { email, expiresAt: exp };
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
