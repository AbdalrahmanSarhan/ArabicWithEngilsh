import { test, after } from "node:test";
import assert from "node:assert/strict";
import { db } from "../db";
import {
  studentProfiles,
  registrations,
  discoverySubmissions,
  adventureResults,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { recomputeStudentProfile, LEGACY_XP } from "../services/studentProfileSync";

/** Integration tests for recomputeStudentProfile against the real DB. */

const RUN_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const TEST_EMAIL = `sync-test-${RUN_ID}@arwithen-test.invalid`;

async function cleanup(): Promise<void> {
  try { await db.delete(registrations).where(eq(registrations.email, TEST_EMAIL)); } catch {}
  try { await db.delete(discoverySubmissions).where(eq(discoverySubmissions.email, TEST_EMAIL)); } catch {}
  try { await db.delete(adventureResults).where(eq(adventureResults.email, TEST_EMAIL)); } catch {}
  try { await db.delete(studentProfiles).where(eq(studentProfiles.email, TEST_EMAIL)); } catch {}
}

after(async () => {
  await cleanup();
});

test("recomputeStudentProfile awards XP for legacy activity", async () => {
  await cleanup();

  await db.insert(discoverySubmissions).values({
    name: "Sync Test", email: TEST_EMAIL, userType: "student",
    goal: "conversation", level: "beginner", learningStyle: "visual",
    studyTime: "evening",
  });
  await db.insert(adventureResults).values({
    name: "Sync Test", email: TEST_EMAIL, answers: [],
    score: 5, totalQuestions: 5,
  });
  await db.insert(registrations).values({
    fullName: "Sync Test", email: TEST_EMAIL, registrationPath: "now",
  });

  await db.insert(studentProfiles).values({
    email: TEST_EMAIL,
    displayName: "Sync Test",
  }).onConflictDoNothing();

  const result = await recomputeStudentProfile(TEST_EMAIL);

  assert.equal(result.changed, true, "first run should change the profile");
  assert.equal(
    result.xpAdded,
    LEGACY_XP.discovery + LEGACY_XP.adventure + LEGACY_XP.registration,
    "XP delta should equal sum of legacy XP awards",
  );
  assert.ok(result.badgesAdded.includes("discovery_complete"));
  assert.ok(result.badgesAdded.includes("first_adventure"));
  assert.ok(result.badgesAdded.includes("enrolled_student"));

  const [profile] = await db.select().from(studentProfiles)
    .where(eq(studentProfiles.email, TEST_EMAIL));
  assert.ok(profile);
  assert.equal(
    profile.xp,
    LEGACY_XP.discovery + LEGACY_XP.adventure + LEGACY_XP.registration,
  );
  assert.equal(profile.streakDays, 1, "fresh activity should produce a 1-day streak");
});

test("recomputeStudentProfile is idempotent — re-running awards nothing", async () => {
  const second = await recomputeStudentProfile(TEST_EMAIL);
  assert.equal(second.changed, false, "second run must be a no-op");
  assert.equal(second.xpAdded, 0);
});

test("recomputeStudentProfile credits NEW activity that arrived after first sync", async () => {
  await db.insert(discoverySubmissions).values({
    name: "Sync Test", email: TEST_EMAIL, userType: "student",
    goal: "ielts", level: "intermediate", learningStyle: "auditory",
    studyTime: "morning",
  });

  const result = await recomputeStudentProfile(TEST_EMAIL);
  assert.equal(result.changed, true, "new submission should trigger an update");
  assert.equal(result.xpAdded, LEGACY_XP.discovery, "only the new row should be credited");
});

test("recomputeStudentProfile preserves quest-earned XP", async () => {
  // Quest XP must survive recompute — recompute only ADDS, never replaces.
  await db.update(studentProfiles)
    .set({ xp: 1000 })
    .where(eq(studentProfiles.email, TEST_EMAIL));

  await db.insert(adventureResults).values({
    name: "Sync Test", email: TEST_EMAIL, answers: [],
    score: 5, totalQuestions: 5,
  });
  await recomputeStudentProfile(TEST_EMAIL);

  const [profile] = await db.select().from(studentProfiles)
    .where(eq(studentProfiles.email, TEST_EMAIL));
  assert.ok(profile);
  assert.equal(
    profile.xp,
    1000 + LEGACY_XP.adventure,
    "quest XP must survive recompute; only the new adventure XP is added",
  );
});

test("recomputeStudentProfile is a no-op when no profile row exists", async () => {
  const result = await recomputeStudentProfile(`nobody-${RUN_ID}@arwithen-test.invalid`);
  assert.equal(result.changed, false);
  assert.equal(result.xpAdded, 0);
});
