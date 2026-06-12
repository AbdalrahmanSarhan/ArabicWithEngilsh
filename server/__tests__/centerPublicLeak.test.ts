import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { db } from "../db";
import { centers } from "@shared/schema";
import { eq } from "drizzle-orm";

/**
 * Regression: public center endpoints must never expose credential-related
 * fields (passwordHash, loginEmail, lastLoginAt) or the derived hasLogin flag.
 * Runs against the dev API server.
 */

const BASE = process.env.E2E_BASE_URL || "http://localhost:3001";
const ORIGIN = process.env.E2E_ORIGIN || "http://localhost:5000";
const RUN_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const SLUG = `e2e-leak-${RUN_ID}`;
const LOGIN_EMAIL = `e2e-${RUN_ID}@arwithen-test.invalid`;

const FORBIDDEN = ["passwordHash", "loginEmail", "lastLoginAt", "hasLogin"];

let createdId: string | null = null;

async function cleanup(): Promise<void> {
  try { await db.delete(centers).where(eq(centers.slug, SLUG)); } catch {}
}

before(async () => {
  await cleanup();
  const [row] = await db
    .insert(centers)
    .values({
      slug: SLUG,
      nameAr: "مركز اختبار التسريب",
      nameEn: "Leak Test Center",
      isActive: true,
      loginEmail: LOGIN_EMAIL,
      passwordHash: "$2a$12$abcdefghijklmnopqrstuvanythingfakehashvalue1234567890",
      lastLoginAt: new Date(),
    } as any)
    .returning();
  createdId = row.id;
});

after(async () => { await cleanup(); });

async function ensureServerUp(): Promise<void> {
  for (let i = 0; i < 20; i++) {
    try {
      const r = await fetch(`${BASE}/api/centers`, { headers: { Origin: ORIGIN } });
      if (r.status === 200) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`API server not reachable at ${BASE} — start the dev workflow first`);
}

function assertNoLeak(obj: Record<string, unknown>, where: string): void {
  for (const key of FORBIDDEN) {
    assert.ok(!(key in obj), `${where} must not expose "${key}"`);
  }
}

test("GET /api/centers does not leak credential fields", async () => {
  await ensureServerUp();
  const res = await fetch(`${BASE}/api/centers`, { headers: { Origin: ORIGIN } });
  assert.equal(res.status, 200);
  const body = await res.json() as any;
  const list: any[] = Array.isArray(body) ? body : body.centers || [];
  const mine = list.find((c) => c.slug === SLUG);
  assert.ok(mine, "test center must appear in public list");
  assertNoLeak(mine, "GET /api/centers item");
});

test("GET /api/centers/slug/:slug does not leak credential fields", async () => {
  await ensureServerUp();
  const res = await fetch(`${BASE}/api/centers/slug/${SLUG}`, { headers: { Origin: ORIGIN } });
  assert.equal(res.status, 200);
  const center = await res.json() as any;
  assert.equal(center.slug, SLUG);
  assertNoLeak(center, "GET /api/centers/slug/:slug");
});
