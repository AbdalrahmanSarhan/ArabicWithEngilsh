import { db } from "../db";
import { studentProfiles, registrations, discoverySubmissions, adventureResults } from "@shared/schema";
import { eq } from "drizzle-orm";

/**
 * XP awarded per legacy activity record. Public so admin/UI can stay in sync.
 */
export const LEGACY_XP = {
  discovery: 30,
  adventure: 50,
  registration: 100,
} as const;

interface CreditedActivity {
  discovery: string[];
  adventure: string[];
  registration: string[];
}

interface RecomputeResult {
  changed: boolean;
  xpAdded: number;
  badgesAdded: string[];
}

function emptyCredited(): CreditedActivity {
  return { discovery: [], adventure: [], registration: [] };
}

function normalizeCredited(raw: unknown): CreditedActivity {
  if (!raw || typeof raw !== "object") return emptyCredited();
  const r = raw as Partial<CreditedActivity>;
  return {
    discovery: Array.isArray(r.discovery) ? r.discovery.filter((s): s is string => typeof s === "string") : [],
    adventure: Array.isArray(r.adventure) ? r.adventure.filter((s): s is string => typeof s === "string") : [],
    registration: Array.isArray(r.registration) ? r.registration.filter((s): s is string => typeof s === "string") : [],
  };
}

/**
 * Idempotent profile sync. Awards XP and badges for any new
 * Discovery / Adventure / Registration records the student has on file
 * since the last sync. Safe to call from POST routes after each insert
 * AND on login — duplicate runs are no-ops.
 *
 * Returns whether anything changed and the deltas, mainly for testing.
 */
export async function recomputeStudentProfile(rawEmail: string): Promise<RecomputeResult> {
  const email = String(rawEmail || "").trim().toLowerCase();
  if (!email) return { changed: false, xpAdded: 0, badgesAdded: [] };

  const [profile] = await db.select({
    id: studentProfiles.id,
    xp: studentProfiles.xp,
    streakDays: studentProfiles.streakDays,
    lastActiveOn: studentProfiles.lastActiveOn,
    unlockedBadges: studentProfiles.unlockedBadges,
    creditedActivity: studentProfiles.creditedActivity,
  }).from(studentProfiles).where(eq(studentProfiles.email, email)).limit(1);

  if (!profile) return { changed: false, xpAdded: 0, badgesAdded: [] };

  const credited = normalizeCredited(profile.creditedActivity);
  const badges = new Set<string>(Array.isArray(profile.unlockedBadges) ? profile.unlockedBadges : []);
  const badgesBefore = badges.size;
  let xpDelta = 0;
  let mostRecent: Date | null = null;

  const trackActivity = (d: Date | null | undefined) => {
    if (!d) return;
    if (!mostRecent || d > mostRecent) mostRecent = d;
  };

  // ---- Discovery ----
  let discoveries: Array<{ id: string; createdAt: Date | null }> = [];
  try {
    discoveries = await db.select({
      id: discoverySubmissions.id,
      createdAt: discoverySubmissions.createdAt,
    }).from(discoverySubmissions).where(eq(discoverySubmissions.email, email));
  } catch {}
  for (const row of discoveries) {
    trackActivity(row.createdAt);
    if (!credited.discovery.includes(row.id)) {
      credited.discovery.push(row.id);
      xpDelta += LEGACY_XP.discovery;
    }
  }
  if (discoveries.length > 0) badges.add("discovery_complete");

  // ---- Adventure ----
  let adventures: Array<{ id: string; createdAt: Date | null }> = [];
  try {
    adventures = await db.select({
      id: adventureResults.id,
      createdAt: adventureResults.createdAt,
    }).from(adventureResults).where(eq(adventureResults.email, email));
  } catch {}
  for (const row of adventures) {
    trackActivity(row.createdAt);
    if (!credited.adventure.includes(row.id)) {
      credited.adventure.push(row.id);
      xpDelta += LEGACY_XP.adventure;
    }
  }
  if (adventures.length > 0) badges.add("first_adventure");
  if (adventures.length >= 3) badges.add("adventure_explorer");

  // ---- Registrations ----
  let regs: Array<{ id: string; createdAt: Date | null }> = [];
  try {
    regs = await db.select({
      id: registrations.id,
      createdAt: registrations.createdAt,
    }).from(registrations).where(eq(registrations.email, email));
  } catch {}
  for (const row of regs) {
    trackActivity(row.createdAt);
    if (!credited.registration.includes(row.id)) {
      credited.registration.push(row.id);
      xpDelta += LEGACY_XP.registration;
    }
  }
  if (regs.length > 0) badges.add("enrolled_student");

  // ---- Streak / lastActive ----
  // Recompute never DOWNGRADES the streak (quest XP keeps it alive); it
  // only bumps to 1 if a fresh legacy activity is within the last day.
  let streakDays = profile.streakDays || 0;
  let lastActiveOn = profile.lastActiveOn || null;
  if (mostRecent) {
    const ageMs = Date.now() - (mostRecent as Date).getTime();
    if (ageMs < 24 * 60 * 60 * 1000) streakDays = Math.max(streakDays, 1);
    const dateStr = (mostRecent as Date).toISOString().slice(0, 10);
    if (!lastActiveOn || dateStr > lastActiveOn) lastActiveOn = dateStr;
  }

  const badgesAddedCount = badges.size - badgesBefore;
  const changed = xpDelta > 0
    || badgesAddedCount > 0
    || streakDays !== (profile.streakDays || 0)
    || lastActiveOn !== (profile.lastActiveOn || null);

  if (!changed) return { changed: false, xpAdded: 0, badgesAdded: [] };

  await db.update(studentProfiles).set({
    xp: (profile.xp || 0) + xpDelta,
    streakDays,
    lastActiveOn,
    unlockedBadges: Array.from(badges),
    creditedActivity: credited,
    updatedAt: new Date(),
  }).where(eq(studentProfiles.id, profile.id));

  // Compute "added" badges for return value (cheap diff)
  const before = new Set(Array.isArray(profile.unlockedBadges) ? profile.unlockedBadges : []);
  const badgesAdded: string[] = [];
  badges.forEach((b) => { if (!before.has(b)) badgesAdded.push(b); });

  return { changed: true, xpAdded: xpDelta, badgesAdded };
}

/**
 * Fire-and-forget convenience wrapper for write-path hooks. Errors are
 * logged but never thrown — student-profile sync should never break the
 * primary write (Discovery submission, Adventure result, Registration).
 */
export function syncStudentProfileBackground(email: string | null | undefined): void {
  if (!email) return;
  recomputeStudentProfile(email).catch((e) => {
    console.error("[student-profile-sync] background recompute failed:", e);
  });
}
