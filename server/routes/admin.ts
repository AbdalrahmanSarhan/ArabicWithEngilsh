import type { Express } from "express";
import { db } from "../db";
import { registrations, courses, coupons, payments, users } from "@shared/schema";
import { sql, count, sum, eq } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";

export function registerAdminRoutes(app: Express): void {
  // Dashboard statistics
  app.get("/api/admin/stats", requireAdminAuth, async (_req, res) => {
    try {
      const [
        [regCount],
        [courseCount],
        [couponCount],
        [userCount],
        [paymentStats],
        registrationsByStatus,
        registrationsByPath,
      ] = await Promise.all([
        db.select({ count: count() }).from(registrations),
        db.select({ count: count() }).from(courses),
        db.select({ count: count() }).from(coupons),
        db.select({ count: count() }).from(users),
        db.select({
          totalAmount: sum(payments.amount),
          count: count(),
        }).from(payments).where(eq(payments.status, "completed")),
        db.select({
          status: registrations.status,
          count: count(),
        }).from(registrations).groupBy(registrations.status),
        db.select({
          path: registrations.registrationPath,
          count: count(),
        }).from(registrations).groupBy(registrations.registrationPath),
      ]);

      res.json({
        totalRegistrations: regCount?.count || 0,
        totalCourses: courseCount?.count || 0,
        totalCoupons: couponCount?.count || 0,
        totalUsers: userCount?.count || 0,
        totalRevenue: paymentStats?.totalAmount || 0,
        totalPayments: paymentStats?.count || 0,
        registrationsByStatus,
        registrationsByPath,
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  // Recent activity
  app.get("/api/admin/activity", requireAdminAuth, async (_req, res) => {
    try {
      const [recentRegistrations, recentPayments] = await Promise.all([
        db.select().from(registrations).orderBy(sql`${registrations.createdAt} DESC`).limit(10),
        db.select().from(payments).orderBy(sql`${payments.createdAt} DESC`).limit(10),
      ]);

      res.json({
        recentRegistrations,
        recentPayments,
      });
    } catch (error) {
      console.error("Error fetching activity:", error);
      res.status(500).json({ message: "Failed to fetch activity" });
    }
  });
}
