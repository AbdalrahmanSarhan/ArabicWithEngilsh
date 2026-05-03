import type { Express } from "express";
import { db } from "../db";
import { registrations, courses, coupons, payments, users, articles } from "@shared/schema";
import { sql, count, sum, eq, gte, lt, and, desc } from "drizzle-orm";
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

  // Rich KPI metrics with period-over-period comparisons
  app.get("/api/admin/kpis", requireAdminAuth, async (_req, res) => {
    try {
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startOfYesterday = new Date(startOfToday); startOfYesterday.setDate(startOfYesterday.getDate() - 1);
      const startOfWeek = new Date(startOfToday); startOfWeek.setDate(startOfWeek.getDate() - 6);
      const startOfPrevWeek = new Date(startOfWeek); startOfPrevWeek.setDate(startOfPrevWeek.getDate() - 7);
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

      const [
        [todayRegs],
        [yesterdayRegs],
        [weekRegs],
        [prevWeekRegs],
        [monthRevenue],
        [prevMonthRevenue],
        [pendingPayments],
        [refundedPayments],
        [allRegs],
        [confirmedRegs],
        [paidRegs],
        [completedPayCount],
        [totalArticles],
        [publishedArticles],
        [totalArticleViews],
        regsByCourse,
        topArticles,
        [activeCoupons],
        [discountTotal],
      ] = await Promise.all([
        db.select({ c: count() }).from(registrations).where(gte(registrations.createdAt, startOfToday)),
        db.select({ c: count() }).from(registrations).where(and(gte(registrations.createdAt, startOfYesterday), lt(registrations.createdAt, startOfToday))),
        db.select({ c: count() }).from(registrations).where(gte(registrations.createdAt, startOfWeek)),
        db.select({ c: count() }).from(registrations).where(and(gte(registrations.createdAt, startOfPrevWeek), lt(registrations.createdAt, startOfWeek))),
        db.select({ s: sum(payments.amount) }).from(payments).where(and(eq(payments.status, "completed"), gte(payments.createdAt, startOfMonth))),
        db.select({ s: sum(payments.amount) }).from(payments).where(and(eq(payments.status, "completed"), gte(payments.createdAt, startOfPrevMonth), lt(payments.createdAt, startOfMonth))),
        db.select({ s: sum(payments.amount), c: count() }).from(payments).where(eq(payments.status, "pending")),
        db.select({ s: sum(payments.amount), c: count() }).from(payments).where(eq(payments.status, "refunded")),
        db.select({ c: count() }).from(registrations),
        db.select({ c: count() }).from(registrations).where(eq(registrations.status, "confirmed")),
        db.select({ c: count() }).from(registrations).where(eq(registrations.paymentStatus, "paid")),
        db.select({ c: count(), s: sum(payments.amount) }).from(payments).where(eq(payments.status, "completed")),
        db.select({ c: count() }).from(articles),
        db.select({ c: count() }).from(articles).where(eq(articles.status, "published")),
        db.select({ s: sum(articles.views) }).from(articles),
        db.select({ courseType: registrations.courseType, c: count() }).from(registrations).where(gte(registrations.createdAt, startOfMonth)).groupBy(registrations.courseType).orderBy(desc(count())).limit(5),
        db.select({ id: articles.id, titleAr: articles.titleAr, slug: articles.slug, views: articles.views }).from(articles).where(eq(articles.status, "published")).orderBy(desc(articles.views)).limit(5),
        db.select({ c: count() }).from(coupons).where(eq(coupons.isActive, true)),
        db.select({ s: sum(registrations.couponDiscount) }).from(registrations),
      ]);

      const [
        [draftArticlesCount],
        [zeroViewsCount],
        articlesByCategory,
        [expiredCoupons],
        [unusedCoupons],
        [pendingRegsCount],
        [staleArticlesCount],
      ] = await Promise.all([
        db.select({ c: count() }).from(articles).where(eq(articles.status, "draft")),
        db.select({ c: count() }).from(articles).where(and(eq(articles.status, "published"), eq(articles.views, 0))),
        db.select({ categoryId: articles.categoryId, c: count() }).from(articles).where(eq(articles.status, "published")).groupBy(articles.categoryId),
        db.select({ c: count() }).from(coupons).where(eq(coupons.isActive, false)),
        db.select({ c: count() }).from(coupons).where(and(eq(coupons.isActive, true), eq(coupons.currentUsage, 0))),
        db.select({ c: count() }).from(registrations).where(eq(registrations.status, "pending")),
        db.select({ c: count() }).from(articles).where(and(eq(articles.status, "published"), lt(articles.publishedAt, new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)))),
      ]);

      const pct = (curr: number, prev: number): number => {
        if (!prev) return curr > 0 ? 100 : 0;
        return Math.round(((curr - prev) / prev) * 100);
      };

      const totalRegs = Number(allRegs?.c || 0);
      const confirmed = Number(confirmedRegs?.c || 0);
      const paid = Number(paidRegs?.c || 0);
      const completedCount = Number(completedPayCount?.c || 0);
      const completedSum = Number(completedPayCount?.s || 0);

      res.json({
        registrations: {
          today: Number(todayRegs?.c || 0),
          yesterday: Number(yesterdayRegs?.c || 0),
          dayChangePct: pct(Number(todayRegs?.c || 0), Number(yesterdayRegs?.c || 0)),
          week: Number(weekRegs?.c || 0),
          prevWeek: Number(prevWeekRegs?.c || 0),
          weekChangePct: pct(Number(weekRegs?.c || 0), Number(prevWeekRegs?.c || 0)),
          total: totalRegs,
          approvalRatePct: totalRegs ? Math.round((confirmed / totalRegs) * 100) : 0,
          paymentConversionPct: totalRegs ? Math.round((paid / totalRegs) * 100) : 0,
          topCoursesThisMonth: regsByCourse.map(r => ({ courseType: r.courseType, c: Number(r.c) })),
        },
        revenue: {
          thisMonth: Number(monthRevenue?.s || 0),
          prevMonth: Number(prevMonthRevenue?.s || 0),
          monthChangePct: pct(Number(monthRevenue?.s || 0), Number(prevMonthRevenue?.s || 0)),
          totalCompleted: completedSum,
          aov: completedCount ? Math.round(completedSum / completedCount) : 0,
          pendingValue: Number(pendingPayments?.s || 0),
          pendingCount: Number(pendingPayments?.c || 0),
          refundedValue: Number(refundedPayments?.s || 0),
          refundedCount: Number(refundedPayments?.c || 0),
          totalDiscountGiven: Number(discountTotal?.s || 0),
        },
        content: {
          totalArticles: Number(totalArticles?.c || 0),
          publishedArticles: Number(publishedArticles?.c || 0),
          totalViews: Number(totalArticleViews?.s || 0),
          topArticles: topArticles.map(a => ({ ...a, views: Number(a.views || 0) })),
        },
        marketing: {
          activeCoupons: Number(activeCoupons?.c || 0),
          inactiveCoupons: Number(expiredCoupons?.c || 0),
          unusedActiveCoupons: Number(unusedCoupons?.c || 0),
        },
        suggestions: {
          draftArticles: Number(draftArticlesCount?.c || 0),
          zeroViewArticles: Number(zeroViewsCount?.c || 0),
          staleArticles: Number(staleArticlesCount?.c || 0),
          pendingRegistrations: Number(pendingRegsCount?.c || 0),
          articlesByCategory: articlesByCategory.map(r => ({
            categoryId: r.categoryId,
            c: Number(r.c),
          })),
        },
      });
    } catch (error) {
      console.error("Error fetching admin KPIs:", error);
      res.status(500).json({ message: "Failed to fetch KPIs" });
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
