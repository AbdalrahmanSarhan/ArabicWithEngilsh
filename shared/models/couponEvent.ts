import { pgTable, serial, varchar, timestamp, index } from "drizzle-orm/pg-core";

export const couponEvents = pgTable("coupon_events", {
  id: serial("id").primaryKey(),
  couponCode: varchar("coupon_code", { length: 50 }).notNull(),
  eventType: varchar("event_type", { length: 30 }).notNull(),
  sessionId: varchar("session_id", { length: 100 }),
  page: varchar("page", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("idx_coupon_events_code").on(table.couponCode),
  index("idx_coupon_events_created_at").on(table.createdAt),
  index("idx_coupon_events_type").on(table.eventType),
]);

export type CouponEvent = typeof couponEvents.$inferSelect;
export type InsertCouponEvent = typeof couponEvents.$inferInsert;
