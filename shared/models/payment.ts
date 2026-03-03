import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, integer, text, jsonb, index } from "drizzle-orm/pg-core";

// Payment table
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  
  // References
  registrationId: varchar("registration_id").references(() => registrations.id),
  userId: varchar("user_id"),
  
  // Payment details
  amount: integer("amount").notNull(),
  currency: varchar("currency", { length: 10 }).default("USD"),
  
  // Payment method
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(), // credit_card, e_wallet, bank_transfer, cash
  paymentProvider: varchar("payment_provider", { length: 50 }), // stripe, orange_money, zain_cash, etc.
  
  // Transaction info
  transactionId: varchar("transaction_id", { length: 255 }),
  
  // Payment proof (receipt image URL)
  paymentProofUrl: text("payment_proof_url"),
  
  // Status
  status: varchar("status", { length: 50 }).default("pending"), // pending, completed, failed, refunded
  
  // Description
  description: text("description"),
  
  // Metadata (for payment gateway responses)
  metadata: jsonb("metadata"),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_payments_registration_id").on(table.registrationId),
]);

// Import registrations for reference
import { registrations } from "./registration";

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;
