import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, boolean, real, integer } from "drizzle-orm/pg-core";

export const exchangeRates = pgTable("exchange_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  currencyCode: varchar("currency_code", { length: 10 }).notNull().unique(),
  currencyNameAr: varchar("currency_name_ar", { length: 100 }).notNull(),
  currencyNameEn: varchar("currency_name_en", { length: 100 }).notNull(),
  symbol: varchar("symbol", { length: 10 }).notNull(),
  rateToUsd: real("rate_to_usd").notNull().default(1),
  flag: varchar("flag", { length: 10 }),
  dialCode: varchar("dial_code", { length: 10 }),
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type ExchangeRate = typeof exchangeRates.$inferSelect;
export type InsertExchangeRate = typeof exchangeRates.$inferInsert;
