import { db } from "../db";
import { studentProfiles, registrations, discoverySubmissions, adventureResults } from "@shared/schema";
import { eq } from "drizzle-orm";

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

/** Idempotent: credits new Discovery/Adventure/Registration rows since last sync. */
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
    displayName: studentProfiles.displayName,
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

  // Track best real name seen across student records so the dashboard can
  // upgrade from the email-prefix fallback once a Discovery/Adventure/
  // Registration submission with a proper name appears.
  let bestName: string | null = null;
  const considerName = (n: string | null | undefined) => {
    const trimmed = (n || "").trim();
    if (trimmed.length < 2) return;
    if (!bestName || trimmed.length > bestName.length) bestName = trimmed;
  };

  // ---- Discovery ----
  let discoveries: Array<{ id: string; name: string | null; createdAt: Date | null }> = [];
  try {
    discoveries = await db.select({
      id: discoverySubmissions.id,
      name: discoverySubmissions.name,
      createdAt: discoverySubmissions.createdAt,
    }).from(discoverySubmissions).where(eq(discoverySubmissions.email, email));
  } catch (e) {
    console.error("[student-profile-sync] discovery query failed:", e);
  }
  for (const row of discoveries) {
    trackActivity(row.createdAt);
    considerName(row.name);
    if (!credited.discovery.includes(row.id)) {
      credited.discovery.push(row.id);
      xpDelta += LEGACY_XP.discovery;
    }
  }
  if (discoveries.length > 0) badges.add("discovery_complete");

  // ---- Adventure ----
  let adventures: Array<{ id: string; name: string | null; createdAt: Date | null }> = [];
  try {
    adventures = await db.select({
      id: adventureResults.id,
      name: adventureResults.name,
      createdAt: adventureResults.createdAt,
    }).from(adventureResults).where(eq(adventureResults.email, email));
  } catch (e) {
    console.error("[student-profile-sync] adventure query failed:", e);
  }
  for (const row of adventures) {
    trackActivity(row.createdAt);
    considerName(row.name);
    if (!credited.adventure.includes(row.id)) {
      credited.adventure.push(row.id);
      xpDelta += LEGACY_XP.adventure;
    }
  }
  if (adventures.length > 0) badges.add("first_adventure");
  if (adventures.length >= 3) badges.add("adventure_explorer");

  // ---- Registrations ----
  let regs: Array<{ id: string; name: string | null; createdAt: Date | null }> = [];
  try {
    regs = await db.select({
      id: registrations.id,
      name: registrations.fullName,
      createdAt: registrations.createdAt,
    }).from(registrations).where(eq(registrations.email, email));
  } catch (e) {
    console.error("[student-profile-sync] registration query failed:", e);
  }
  for (const row of regs) {
    trackActivity(row.createdAt);
    considerName(row.name);
    if (!credited.registration.includes(row.id)) {
      credited.registration.push(row.id);
      xpDelta += LEGACY_XP.registration;
    }
  }
  if (regs.length > 0) badges.add("enrolled_student");

  // Upgrade displayName when a longer real name is now available and the
  // existing one looks like the email-prefix fallback.
  let nextDisplayName: string | null = null;
  const currentName = (profile.displayName || "").trim();
  const fallbackName = email.split("@")[0];
  const looksLikeFallback = !currentName || currentName.toLowerCase() === fallbackName.toLowerCase();
  if (bestName && (looksLikeFallback || (bestName as string).length > currentName.length)) {
    nextDisplayName = bestName;
  }

  // Streak: never downgraded by recompute; bumped to >=1 if activity within last 24h.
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
    || lastActiveOn !== (profile.lastActiveOn || null)
    || nextDisplayName !== null;

  if (!changed) return { changed: false, xpAdded: 0, badgesAdded: [] };

  await db.update(studentProfiles).set({
    xp: (profile.xp || 0) + xpDelta,
    streakDays,
    lastActiveOn,
    unlockedBadges: Array.from(badges),
    creditedActivity: credited,
    ...(nextDisplayName ? { displayName: nextDisplayName } : {}),
    updatedAt: new Date(),
  }).where(eq(studentProfiles.id, profile.id));

  const before = new Set(Array.isArray(profile.unlockedBadges) ? profile.unlockedBadges : []);
  const badgesAdded: string[] = [];
  badges.forEach((b) => { if (!before.has(b)) badgesAdded.push(b); });

  return { changed: true, xpAdded: xpDelta, badgesAdded };
}

/** Fire-and-forget wrapper for write-path hooks; errors logged, never thrown. */
export function syncStudentProfileBackground(email: string | null | undefined): void {
  if (!email) return;
  recomputeStudentProfile(email).catch((e) => {
    console.error("[student-profile-sync] background recompute failed:", e);
  });
}
