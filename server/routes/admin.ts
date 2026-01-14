import type { Express } from "express";
import { db } from "../db";
import { registrations, courses, coupons, payments, users } from "@shared/schema";
import { sql, count, sum, eq } from "drizzle-orm";

export function registerAdminRoutes(app: Express): void {
  // Dashboard statistics
  app.get("/api/admin/stats", async (_req, res) => {
    try {
      // Get counts
      const [regCount] = await db.select({ count: count() }).from(registrations);
      const [courseCount] = await db.select({ count: count() }).from(courses);
      const [couponCount] = await db.select({ count: count() }).from(coupons);
      const [userCount] = await db.select({ count: count() }).from(users);
      
      // Get payment totals
      const [paymentStats] = await db
        .select({
          totalAmount: sum(payments.amount),
          count: count(),
        })
        .from(payments)
        .where(eq(payments.status, "completed"));

      // Get registration by status
      const registrationsByStatus = await db
        .select({
          status: registrations.status,
          count: count(),
        })
        .from(registrations)
        .groupBy(registrations.status);

      // Get registrations by path
      const registrationsByPath = await db
        .select({
          path: registrations.registrationPath,
          count: count(),
        })
        .from(registrations)
        .groupBy(registrations.registrationPath);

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
  app.get("/api/admin/activity", async (_req, res) => {
    try {
      const recentRegistrations = await db
        .select()
        .from(registrations)
        .orderBy(sql`${registrations.createdAt} DESC`)
        .limit(10);

      const recentPayments = await db
        .select()
        .from(payments)
        .orderBy(sql`${payments.createdAt} DESC`)
        .limit(10);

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
