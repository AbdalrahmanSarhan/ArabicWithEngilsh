import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, integer } from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Trainer booking
// A student's booking of one concrete trainer time slot for a specific
// offering. Money is collected by the platform (PayPal) and a commission is
// computed server-side from the trainer's commissionPercent. The owning slot
// is held (status='booked', booking_id set) the moment a pending booking is
// created, so a slot can never be double-booked. Abandoned pending holds
// expire (expiresAt) and are lazily released back to 'free'.
//
// Amounts are integer USD (matching trainer_offerings.price); currency +
// displayAmount are informational only (what the visitor saw in their local
// currency) and are never used for charging.
// ---------------------------------------------------------------------------
export const trainerBookings = pgTable("trainer_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),

  trainerId: varchar("trainer_id").notNull(),
  offeringId: varchar("offering_id").notNull(),
  // One LIVE booking per slot. Uniqueness is enforced by a PARTIAL unique index
  // (idx_trainer_bookings_active_slot, see server/index.ts) that excludes
  // cancelled/expired rows, so a freed slot stays re-bookable while the cancelled
  // booking is kept for history. Not declared .unique() here because Drizzle can't
  // express the partial predicate — the raw migration owns it.
  slotId: varchar("slot_id").notNull(),
  // Snapshot of the owning center (if any) at booking time.
  centerId: varchar("center_id"),

  // Student contact
  studentName: varchar("student_name", { length: 255 }).notNull(),
  studentEmail: varchar("student_email", { length: 255 }).notNull(),
  studentPhone: varchar("student_phone", { length: 50 }),

  // Snapshots so the booking is self-describing even if the offering/slot
  // later changes.
  category: varchar("category", { length: 50 }),
  slotDate: varchar("slot_date", { length: 10 }).notNull(),
  slotStartTime: varchar("slot_start_time", { length: 5 }).notNull(),
  slotEndTime: varchar("slot_end_time", { length: 5 }).notNull(),

  // Money (integer USD)
  amountUsd: integer("amount_usd").notNull(),
  // Informational only — what the visitor saw in their local currency.
  currency: varchar("currency", { length: 10 }),
  displayAmount: integer("display_amount"),
  // Commission snapshot + computed amount (integer USD)
  commissionPercent: integer("commission_percent").default(0),
  commissionAmount: integer("commission_amount").default(0),

  // pending | capturing | awaiting_review | paid | confirmed | completed | no_show | cancelled | expired
  // 'awaiting_review' = a manual (local) payment was submitted with a receipt and
  // is waiting for an admin to verify it. Unlike 'pending', it has no expiry, so
  // the pending-hold sweeper (releaseExpiredHolds) never reclaims its slot.
  // 'completed' / 'no_show' = post-session outcomes set by the trainer after a
  // confirmed session; both keep the slot reserved (never freed back to 'free').
  status: varchar("status", { length: 20 }).default("pending").notNull(),

  // Payment linkage (stored directly on the booking; the registration-centric
  // payments table does not apply to bookings).
  paymentProvider: varchar("payment_provider", { length: 30 }),
  // The concrete method the student chose: 'paypal' | 'cliq' | 'wallet' | 'bank'.
  paymentMethod: varchar("payment_method", { length: 30 }),
  paypalOrderId: varchar("paypal_order_id", { length: 100 }),
  transactionId: varchar("transaction_id", { length: 100 }),
  // Uploaded receipt image/PDF for manual (local) payments — an object-storage
  // path served via /objects/uploads/...; null for PayPal bookings.
  paymentProofUrl: varchar("payment_proof_url", { length: 500 }),

  // Pending-hold expiry (ISO timestamp). After this, the hold may be released.
  expiresAt: timestamp("expires_at"),

  // Marketing attribution captured from the visitor's session (ad/post deep
  // links). Informational only — used to attribute ad-driven bookings. Mirrors
  // the page_views analytics columns (varchar(200)).
  utmSource: varchar("utm_source", { length: 200 }),
  utmMedium: varchar("utm_medium", { length: 200 }),
  utmCampaign: varchar("utm_campaign", { length: 200 }),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type TrainerBooking = typeof trainerBookings.$inferSelect;
export type InsertTrainerBooking = typeof trainerBookings.$inferInsert;
