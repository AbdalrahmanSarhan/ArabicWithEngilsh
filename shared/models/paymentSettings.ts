import { pgTable, varchar, text, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const paymentSettings = pgTable("payment_settings", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  methodId: varchar("method_id", { length: 50 }).notNull().unique(),
  nameAr: varchar("name_ar", { length: 100 }).notNull(),
  nameEn: varchar("name_en", { length: 100 }),
  description: text("description"),
  icon: varchar("icon", { length: 50 }),
  
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  
  accountName: varchar("account_name", { length: 200 }),
  accountNumber: varchar("account_number", { length: 100 }),
  bankName: varchar("bank_name", { length: 100 }),
  iban: varchar("iban", { length: 50 }),
  cliqAlias: varchar("cliq_alias", { length: 50 }),
  walletNumber: varchar("wallet_number", { length: 50 }),
  
  apiClientId: varchar("api_client_id", { length: 255 }),
  apiMode: varchar("api_mode", { length: 20 }).default('sandbox'),
  webhookUrl: varchar("webhook_url", { length: 500 }),
  
  instructions: text("instructions"),
  processingTime: varchar("processing_time", { length: 100 }),
  fees: varchar("fees", { length: 100 }),
  minAmount: integer("min_amount").default(0),
  maxAmount: integer("max_amount"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type PaymentSetting = typeof paymentSettings.$inferSelect;
export type InsertPaymentSetting = typeof paymentSettings.$inferInsert;
