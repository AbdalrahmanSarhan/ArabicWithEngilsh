import { pgTable, varchar, text, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export type AdminRole = 'super_admin' | 'admin' | 'moderator' | 'viewer';

export interface AdminPermissions {
  dashboard: boolean;
  registrations: boolean;
  users: boolean;
  courses: boolean;
  coupons: boolean;
  payments: boolean;
  paymentSettings: boolean;
  reports: boolean;
  settings: boolean;
  adminUsers: boolean;
  emails: boolean;
  services: boolean;
  previews: boolean;
  discounts: boolean;
  ebooks: boolean;
  designSystem: boolean;
  contentProtection: boolean;
  trainers: boolean;
  marketing: boolean;
  crm: boolean;
  articles: boolean;
  messaging: boolean;
  centers: boolean;
}

export const defaultPermissions: Record<AdminRole, AdminPermissions> = {
  super_admin: {
    dashboard: true,
    registrations: true,
    users: true,
    courses: true,
    coupons: true,
    payments: true,
    paymentSettings: true,
    reports: true,
    settings: true,
    adminUsers: true,
    emails: true,
    services: true,
    previews: true,
    discounts: true,
    ebooks: true,
    designSystem: true,
    contentProtection: true,
    trainers: true,
    marketing: true,
    crm: true,
    articles: true,
    messaging: true,
    centers: true,
  },
  admin: {
    dashboard: true,
    registrations: true,
    users: true,
    courses: true,
    coupons: true,
    payments: true,
    paymentSettings: false,
    reports: true,
    settings: false,
    adminUsers: false,
    emails: true,
    services: true,
    previews: true,
    discounts: true,
    ebooks: true,
    designSystem: true,
    contentProtection: false,
    trainers: true,
    marketing: true,
    crm: true,
    articles: true,
    messaging: true,
    centers: true,
  },
  moderator: {
    dashboard: true,
    registrations: true,
    users: false,
    courses: false,
    coupons: false,
    payments: false,
    paymentSettings: false,
    reports: false,
    settings: false,
    adminUsers: false,
    emails: false,
    services: false,
    previews: false,
    discounts: false,
    ebooks: false,
    designSystem: false,
    contentProtection: false,
    trainers: false,
    marketing: false,
    crm: false,
    articles: false,
    messaging: false,
    centers: false,
  },
  viewer: {
    dashboard: true,
    registrations: false,
    users: false,
    courses: false,
    coupons: false,
    payments: false,
    paymentSettings: false,
    reports: true,
    settings: false,
    adminUsers: false,
    emails: false,
    services: false,
    previews: false,
    discounts: false,
    ebooks: false,
    designSystem: false,
    contentProtection: false,
    trainers: false,
    marketing: false,
    crm: false,
    articles: false,
    messaging: false,
    centers: false,
  },
};

export const adminUsers = pgTable("admin_users", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default('viewer'),
  permissions: jsonb("permissions").$type<AdminPermissions>(),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = typeof adminUsers.$inferInsert;
