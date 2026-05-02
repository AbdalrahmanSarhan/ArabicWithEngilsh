import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, integer, jsonb, index } from "drizzle-orm/pg-core";

export const studentOtps = pgTable("student_otps", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email", { length: 255 }).notNull(),
  codeHash: varchar("code_hash", { length: 128 }).notNull(),
  attempts: integer("attempts").notNull().default(0),
  expiresAt: timestamp("expires_at").notNull(),
  consumedAt: timestamp("consumed_at"),
  ipAddress: varchar("ip_address", { length: 64 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => [index("idx_student_otps_email").on(t.email)]);

export const studentProfiles = pgTable("student_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email", { length: 255 }).notNull().unique(),
  displayName: varchar("display_name", { length: 255 }),
  xp: integer("xp").notNull().default(0),
  streakDays: integer("streak_days").notNull().default(0),
  lastActiveOn: varchar("last_active_on", { length: 20 }),
  completedContent: jsonb("completed_content").$type<Array<{ type: string; id: string; title?: string; at: string }>>().default([]),
  completedQuests: jsonb("completed_quests").$type<Array<{ date: string; questId: string; xp: number }>>().default([]),
  savedWords: jsonb("saved_words").$type<Array<{ en: string; ar: string; example?: string; at: string }>>().default([]),
  unlockedBadges: jsonb("unlocked_badges").$type<string[]>().default([]),
  lastSeenContent: jsonb("last_seen_content").$type<{ type: string; id: string; slug?: string; title?: string; at: string } | null>(),
  /**
   * Source-record IDs already credited toward XP. Lets the recompute
   * service stay idempotent: every Discovery/Adventure/Registration row
   * is awarded exactly once, even if the sync runs many times.
   */
  creditedActivity: jsonb("credited_activity").$type<{
    discovery: string[];
    adventure: string[];
    registration: string[];
  }>().default({ discovery: [], adventure: [], registration: [] }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (t) => [index("idx_student_profiles_email").on(t.email)]);

/**
 * Persistent student sessions — the cookie carries this row's id, so logout
 * (revoked_at) and TTL expiry are enforced server-side on every request.
 * Without this table the cookie would be stateless and uninvalidatable.
 */
export const studentSessions = pgTable("student_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email", { length: 255 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  revokedAt: timestamp("revoked_at"),
  ipAddress: varchar("ip_address", { length: 64 }),
  userAgent: varchar("user_agent", { length: 512 }),
  createdAt: timestamp("created_at").defaultNow(),
  lastUsedAt: timestamp("last_used_at").defaultNow(),
}, (t) => [
  index("idx_student_sessions_email").on(t.email),
  index("idx_student_sessions_expires_at").on(t.expiresAt),
]);

export type StudentOtp = typeof studentOtps.$inferSelect;
export type StudentProfile = typeof studentProfiles.$inferSelect;
export type InsertStudentProfile = typeof studentProfiles.$inferInsert;
export type StudentSession = typeof studentSessions.$inferSelect;
export type InsertStudentSession = typeof studentSessions.$inferInsert;
