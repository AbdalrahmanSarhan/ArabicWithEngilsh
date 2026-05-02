import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { db } from "../db";
import { studentProfiles, studentSessions, studentOtps } from "@shared/models/studentAuth";
import { eq } from "drizzle-orm";

/** HTTP E2E for the student dashboard against the running dev server. */

const BASE = process.env.E2E_BASE_URL || "http://localhost:3001";
const ORIGIN = process.env.E2E_ORIGIN || "http://localhost:5000";
const RUN_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const TEST_EMAIL = `e2e-${RUN_ID}@arwithen-test.invalid`;

async function cleanup(): Promise<void> {
  try { await db.delete(studentSessions).where(eq(studentSessions.email, TEST_EMAIL)); } catch {}
  try { await db.delete(studentOtps).where(eq(studentOtps.email, TEST_EMAIL)); } catch {}
  try { await db.delete(studentProfiles).where(eq(studentProfiles.email, TEST_EMAIL)); } catch {}
}

before(async () => { await cleanup(); });
after(async () => { await cleanup(); });

async function ensureServerUp(): Promise<void> {
  for (let i = 0; i < 20; i++) {
    try {
      const r = await fetch(`${BASE}/api/student/auth/me`, {
        headers: { Origin: ORIGIN },
      });
      if (r.status === 200 || r.status === 401) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`API server not reachable at ${BASE} — start the dev workflow first`);
}

test("full dashboard flow: OTP login → /me → /dashboard → quest → logout", async () => {
  await ensureServerUp();

  // 1) Send OTP
  const sendRes = await fetch(`${BASE}/api/student/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email: TEST_EMAIL }),
  });
  assert.equal(sendRes.status, 200, "send-otp must succeed");
  const sendBody = await sendRes.json() as { devCode?: string };
  assert.ok(sendBody.devCode, "dev mode must echo devCode for tests");
  const code = sendBody.devCode!;

  // 2) Verify OTP and capture cookie
  const verifyRes = await fetch(`${BASE}/api/student/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email: TEST_EMAIL, code }),
  });
  assert.equal(verifyRes.status, 200, "verify-otp must succeed");
  const setCookie = verifyRes.headers.get("set-cookie") || "";
  assert.match(setCookie, /student_session=/, "must set student_session cookie");
  assert.match(setCookie, /HttpOnly/i, "cookie must be HttpOnly");
  assert.match(setCookie, /SameSite=Lax/i, "cookie must be SameSite=Lax");
  const cookie = setCookie.split(";")[0];

  // 3) /me — authenticated
  const meRes = await fetch(`${BASE}/api/student/auth/me`, {
    headers: { Cookie: cookie, Origin: ORIGIN },
  });
  assert.equal(meRes.status, 200);
  const meBody = await meRes.json() as { authenticated: boolean; email: string };
  assert.equal(meBody.authenticated, true);
  assert.equal(meBody.email, TEST_EMAIL);

  // 4) /dashboard returns the linked profile payload
  const dashRes = await fetch(`${BASE}/api/student/dashboard`, {
    headers: { Cookie: cookie, Origin: ORIGIN, "x-student-tz": "Asia/Riyadh" },
  });
  assert.equal(dashRes.status, 200);
  const dash = await dashRes.json() as {
    profile: { email: string; xp: number; streakDays: number };
    skills: Array<{ key: string; value: number }>;
    passport: { name: string; stamps: unknown[]; lockedAdventures: unknown[] };
    quests: Array<{ id: string }>;
  };
  assert.equal(dash.profile.email, TEST_EMAIL);
  assert.ok(Array.isArray(dash.skills) && dash.skills.length === 6, "6 skills");
  assert.ok(Array.isArray(dash.passport.stamps), "passport.stamps is an array");
  assert.ok(Array.isArray(dash.passport.lockedAdventures), "passport.lockedAdventures is an array");
  assert.ok(Array.isArray(dash.quests), "quests is an array");
  const xpBefore = dash.profile.xp;

  // 5) Complete a quest → XP must rise, streak must start
  const questRes = await fetch(`${BASE}/api/student/quests/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie, Origin: ORIGIN, "x-student-tz": "Asia/Riyadh" },
    body: JSON.stringify({ questId: "word" }),
  });
  assert.equal(questRes.status, 200);
  const quest = await questRes.json() as { xp: number; streakDays: number; xpGained: number };
  assert.ok(quest.xpGained > 0, "quest must award XP");
  assert.equal(quest.xp, xpBefore + quest.xpGained, "total XP = before + gained");
  assert.ok(quest.streakDays >= 1, "streak must be at least 1 after activity");

  // 6) Logout revokes the cookie server-side
  const logoutRes = await fetch(`${BASE}/api/student/auth/logout`, {
    method: "POST",
    headers: { Cookie: cookie, Origin: ORIGIN },
  });
  assert.equal(logoutRes.status, 200);

  // 7) /me with the (now-revoked) cookie → 401
  const meAfter = await fetch(`${BASE}/api/student/auth/me`, {
    headers: { Cookie: cookie, Origin: ORIGIN },
  });
  assert.equal(meAfter.status, 401, "revoked session must reject /me");
});

test("words/save + track-content: persistence visible on next /dashboard load", async () => {
  await ensureServerUp();

  // Login as a fresh student
  const email = `last-mile-${RUN_ID}@arwithen-test.invalid`;
  const send = await fetch(`${BASE}/api/student/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email }),
  });
  const { devCode } = await send.json() as { devCode: string };
  const verify = await fetch(`${BASE}/api/student/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email, code: devCode }),
  });
  const cookie = (verify.headers.get("set-cookie") || "").split(";")[0];
  assert.ok(cookie.startsWith("student_session="), "must have session cookie");

  // Save the word of the day
  const dashRes1 = await fetch(`${BASE}/api/student/dashboard`, {
    headers: { Cookie: cookie, Origin: ORIGIN },
  });
  const dash1 = await dashRes1.json() as { wordOfDay: { en: string; ar: string } };
  const word = dash1.wordOfDay;

  const saveRes = await fetch(`${BASE}/api/student/words/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie, Origin: ORIGIN },
    body: JSON.stringify({ en: word.en, ar: word.ar }),
  });
  assert.equal(saveRes.status, 200);
  const save = await saveRes.json() as { savedWords: Array<{ en: string }> };
  assert.ok(save.savedWords.some((w) => w.en === word.en), "saved word must appear in response");

  // Track content read
  const trackRes = await fetch(`${BASE}/api/student/track-content`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie, Origin: ORIGIN },
    body: JSON.stringify({ type: "article", id: "test-article-id", slug: "test-article", title: "Test Article" }),
  });
  assert.equal(trackRes.status, 200);

  // Reload dashboard — both should be reflected
  const dashRes2 = await fetch(`${BASE}/api/student/dashboard`, {
    headers: { Cookie: cookie, Origin: ORIGIN },
  });
  const dash2 = await dashRes2.json() as {
    savedWords: Array<{ en: string }>;
    continueItem: { type: string; slug?: string; title?: string } | null;
  };
  assert.ok(dash2.savedWords.some((w) => w.en === word.en), "savedWords should persist on reload");
  assert.ok(dash2.continueItem, "continueItem should exist after track-content");
  assert.equal(dash2.continueItem?.type, "article");
  assert.equal(dash2.continueItem?.slug, "test-article");

  // Saving the same word again must be idempotent
  const saveAgain = await fetch(`${BASE}/api/student/words/save`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie, Origin: ORIGIN },
    body: JSON.stringify({ en: word.en, ar: word.ar }),
  });
  assert.equal(saveAgain.status, 200);
  const saveAgainBody = await saveAgain.json() as { savedWords: Array<{ en: string }> };
  const occurrences = saveAgainBody.savedWords.filter((w) => w.en === word.en).length;
  assert.equal(occurrences, 1, "duplicate save must not create duplicate entries");

  // Cleanup this email's profile/sessions
  try { await db.delete(studentSessions).where(eq(studentSessions.email, email)); } catch {}
  try { await db.delete(studentOtps).where(eq(studentOtps.email, email)); } catch {}
  try { await db.delete(studentProfiles).where(eq(studentProfiles.email, email)); } catch {}
});

test("OTP lockout: 5 wrong codes lock the OTP and even the correct code is rejected after", async () => {
  await ensureServerUp();
  const email = `lockout-${RUN_ID}@arwithen-test.invalid`;

  // Issue an OTP; capture the real devCode for the final correct-attempt assertion.
  const send = await fetch(`${BASE}/api/student/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email }),
  });
  assert.equal(send.status, 200);
  const { devCode } = await send.json() as { devCode?: string };
  assert.ok(devCode, "dev code required for this test");

  // Submit 5 deliberately-wrong codes.
  // MAX_ATTEMPTS = 5, so on the 6th request the OTP must be locked.
  for (let i = 0; i < 5; i++) {
    const wrong = String(100000 + ((Number(devCode) + 1 + i) % 900000));
    const res = await fetch(`${BASE}/api/student/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: ORIGIN },
      body: JSON.stringify({ email, code: wrong }),
    });
    assert.equal(res.status, 401, `wrong attempt #${i + 1} must be 401, got ${res.status}`);
  }

  // 6th attempt — even with the CORRECT code — must be rejected with 429,
  // because the per-OTP attempt counter has reached MAX_ATTEMPTS.
  const correct = await fetch(`${BASE}/api/student/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email, code: devCode }),
  });
  assert.equal(correct.status, 429, "correct code after 5 wrong attempts must lock out the OTP");

  // A fresh OTP must work again (lockout is per-OTP, not per-email).
  const reSend = await fetch(`${BASE}/api/student/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email }),
  });
  assert.equal(reSend.status, 200);
  const { devCode: nextCode } = await reSend.json() as { devCode?: string };
  assert.ok(nextCode);
  const recover = await fetch(`${BASE}/api/student/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: ORIGIN },
    body: JSON.stringify({ email, code: nextCode }),
  });
  assert.equal(recover.status, 200, "fresh OTP must succeed after lockout");

  // Cleanup
  try { await db.delete(studentSessions).where(eq(studentSessions.email, email)); } catch {}
  try { await db.delete(studentOtps).where(eq(studentOtps.email, email)); } catch {}
  try { await db.delete(studentProfiles).where(eq(studentProfiles.email, email)); } catch {}
});

test("CSRF guard: cross-origin send-otp is rejected", async () => {
  await ensureServerUp();
  const res = await fetch(`${BASE}/api/student/auth/send-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://evil.example.com" },
    body: JSON.stringify({ email: `csrf-${RUN_ID}@arwithen-test.invalid` }),
  });
  assert.ok(res.status === 403 || res.status === 401, `expected 401/403 for cross-origin, got ${res.status}`);
});
