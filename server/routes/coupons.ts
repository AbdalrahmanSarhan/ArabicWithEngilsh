import type { Express } from "express";
import { db } from "../db";
import { coupons, type InsertCoupon, couponEvents, registrations } from "@shared/schema";
import { eq, desc, and, sql, gte, lte, count, countDistinct } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";

export function registerCouponRoutes(app: Express): void {
  // Get all coupons (admin only)
  app.get("/api/coupons", requireAdminAuth, async (_req, res) => {
    try {
      const allCoupons = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
      res.json(allCoupons);
    } catch (error) {
      console.error("Error fetching coupons:", error);
      res.status(500).json({ message: "Failed to fetch coupons" });
    }
  });

  // Validate coupon code
  app.get("/api/coupons/validate/:code", async (req, res) => {
    try {
      const now = new Date();
      const [coupon] = await db
        .select()
        .from(coupons)
        .where(
          and(
            eq(coupons.code, req.params.code.toUpperCase()),
            eq(coupons.isActive, true)
          )
        );

      if (!coupon) {
        return res.status(404).json({ valid: false, message: "Coupon not found" });
      }

      // Check validity dates
      if (coupon.validFrom && new Date(coupon.validFrom) > now) {
        return res.json({ valid: false, message: "Coupon not yet valid" });
      }
      if (coupon.validUntil && new Date(coupon.validUntil) < now) {
        return res.json({ valid: false, message: "Coupon expired" });
      }

      // Check usage limits
      if (coupon.maxUsage && coupon.currentUsage && coupon.currentUsage >= coupon.maxUsage) {
        return res.json({ valid: false, message: "Coupon usage limit reached" });
      }

      res.json({
        valid: true,
        coupon: {
          code: coupon.code,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          nameAr: coupon.nameAr,
          nameEn: coupon.nameEn,
        },
      });
    } catch (error) {
      console.error("Error validating coupon:", error);
      res.status(500).json({ message: "Failed to validate coupon" });
    }
  });

  // Get available public coupons for register page
  app.get("/api/coupons/available", async (_req, res) => {
    try {
      const now = new Date();
      const allPublic = await db
        .select()
        .from(coupons)
        .where(
          and(
            eq(coupons.isActive, true),
            eq(coupons.showInRegister, true)
          )
        )
        .orderBy(desc(coupons.discountValue));

      const validCoupons = allPublic.filter(c => {
        if (c.validFrom && new Date(c.validFrom) > now) return false;
        if (c.validUntil && new Date(c.validUntil) < now) return false;
        if (c.maxUsage && c.currentUsage && c.currentUsage >= c.maxUsage) return false;
        return true;
      });

      res.json(validCoupons.map(c => ({
        code: c.code,
        nameAr: c.nameAr,
        nameEn: c.nameEn,
        descriptionAr: c.descriptionAr,
        discountType: c.discountType,
        discountValue: c.discountValue,
        validUntil: c.validUntil,
      })));
    } catch (error) {
      console.error("Error fetching available coupons:", error);
      res.status(500).json({ message: "Failed to fetch available coupons" });
    }
  });

  // Get auto-apply coupon (for pre-launch)
  app.get("/api/coupons/auto-apply", async (_req, res) => {
    try {
      const now = new Date();
      const [coupon] = await db
        .select()
        .from(coupons)
        .where(
          and(
            eq(coupons.isActive, true),
            eq(coupons.isAutoApply, true)
          )
        );

      if (!coupon) {
        return res.json({ coupon: null });
      }

      // Check validity
      if (coupon.validFrom && new Date(coupon.validFrom) > now) {
        return res.json({ coupon: null });
      }
      if (coupon.validUntil && new Date(coupon.validUntil) < now) {
        return res.json({ coupon: null });
      }

      res.json({
        coupon: {
          code: coupon.code,
          discountType: coupon.discountType,
          discountValue: coupon.discountValue,
          nameAr: coupon.nameAr,
          nameEn: coupon.nameEn,
        },
      });
    } catch (error) {
      console.error("Error fetching auto-apply coupon:", error);
      res.status(500).json({ message: "Failed to fetch auto-apply coupon" });
    }
  });

  // Create new coupon
  app.post("/api/coupons", requireAdminAuth, async (req, res) => {
    try {
      const body = req.body;
      const validFrom = body.validFrom ? new Date(body.validFrom) : null;
      const validUntil = body.validUntil ? new Date(body.validUntil) : null;
      const now = new Date();

      if (validUntil && validUntil < now) {
        return res.status(400).json({ message: "تاريخ الانتهاء يجب أن يكون في المستقبل" });
      }
      if (validFrom && validUntil && validFrom >= validUntil) {
        return res.status(400).json({ message: "تاريخ البدء يجب أن يكون قبل تاريخ الانتهاء" });
      }

      const data: InsertCoupon = {
        code: body.code?.toUpperCase(),
        nameAr: body.nameAr || null,
        nameEn: body.nameEn || null,
        discountType: body.discountType || 'percentage',
        discountValue: body.discountValue || 0,
        validFrom,
        validUntil,
        maxUsage: body.maxUsage || null,
        isActive: body.isActive !== undefined ? body.isActive : true,
        isAutoApply: body.isAutoApply || false,
        showInRegister: body.showInRegister || false,
        descriptionAr: body.descriptionAr || null,
      };
      const [newCoupon] = await db.insert(coupons).values(data).returning();
      res.status(201).json(newCoupon);
    } catch (error) {
      console.error("Error creating coupon:", error);
      res.status(500).json({ message: "Failed to create coupon" });
    }
  });

  // Update coupon
  app.put("/api/coupons/:id", requireAdminAuth, async (req, res) => {
    try {
      const body = req.body;
      const updateData: Record<string, any> = { updatedAt: new Date() };
      if (body.code !== undefined) updateData.code = body.code.toUpperCase();
      if (body.nameAr !== undefined) updateData.nameAr = body.nameAr || null;
      if (body.nameEn !== undefined) updateData.nameEn = body.nameEn || null;
      if (body.discountType !== undefined) updateData.discountType = body.discountType;
      if (body.discountValue !== undefined) updateData.discountValue = body.discountValue;
      if (body.validFrom !== undefined) updateData.validFrom = body.validFrom ? new Date(body.validFrom) : null;
      if (body.validUntil !== undefined) updateData.validUntil = body.validUntil ? new Date(body.validUntil) : null;
      if (body.maxUsage !== undefined) updateData.maxUsage = body.maxUsage;
      if (body.isActive !== undefined) updateData.isActive = body.isActive;
      if (body.isAutoApply !== undefined) updateData.isAutoApply = body.isAutoApply;
      if (body.showInRegister !== undefined) updateData.showInRegister = body.showInRegister;
      if (body.descriptionAr !== undefined) updateData.descriptionAr = body.descriptionAr || null;

      const [updated] = await db
        .update(coupons)
        .set(updateData)
        .where(eq(coupons.id, req.params.id))
        .returning();
      if (!updated) {
        return res.status(404).json({ message: "Coupon not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating coupon:", error);
      res.status(500).json({ message: "Failed to update coupon" });
    }
  });

  // Delete coupon
  app.delete("/api/coupons/:id", requireAdminAuth, async (req, res) => {
    try {
      const [deleted] = await db.delete(coupons).where(eq(coupons.id, req.params.id)).returning();
      if (!deleted) {
        return res.status(404).json({ message: "Coupon not found" });
      }
      res.json({ message: "Coupon deleted successfully" });
    } catch (error) {
      console.error("Error deleting coupon:", error);
      res.status(500).json({ message: "Failed to delete coupon" });
    }
  });

  app.post("/api/coupons/track", async (req, res) => {
    try {
      const { couponCode, eventType, sessionId, page } = req.body;
      if (!couponCode || !eventType) {
        return res.status(400).json({ message: "Missing required fields" });
      }
      const validEvents = ["banner_view", "banner_click", "code_applied", "code_copied"];
      if (!validEvents.includes(eventType)) {
        return res.status(400).json({ message: "Invalid event type" });
      }
      await db.insert(couponEvents).values({
        couponCode: couponCode.toUpperCase(),
        eventType,
        sessionId: sessionId || null,
        page: page || null,
      });
      res.json({ ok: true });
    } catch (error) {
      console.error("Error tracking coupon event:", error);
      res.status(200).json({ ok: true });
    }
  });

  app.get("/api/coupons/analytics", requireAdminAuth, async (req, res) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const since = new Date();
      since.setDate(since.getDate() - days);

      const eventStats = await db
        .select({
          couponCode: couponEvents.couponCode,
          eventType: couponEvents.eventType,
          total: count(),
          uniqueSessions: countDistinct(couponEvents.sessionId),
        })
        .from(couponEvents)
        .where(gte(couponEvents.createdAt, since))
        .groupBy(couponEvents.couponCode, couponEvents.eventType);

      const regStats = await db
        .select({
          couponCode: registrations.couponCode,
          totalRegistrations: count(),
          totalRevenue: sql<number>`COALESCE(SUM(${registrations.finalPrice}), 0)`,
          totalDiscount: sql<number>`COALESCE(SUM(${registrations.couponDiscount}), 0)`,
        })
        .from(registrations)
        .where(
          and(
            sql`${registrations.couponCode} IS NOT NULL`,
            gte(registrations.createdAt, since)
          )
        )
        .groupBy(registrations.couponCode);

      const dailyEvents = await db
        .select({
          date: sql<string>`TO_CHAR(${couponEvents.createdAt}, 'YYYY-MM-DD')`,
          couponCode: couponEvents.couponCode,
          eventType: couponEvents.eventType,
          total: count(),
        })
        .from(couponEvents)
        .where(gte(couponEvents.createdAt, since))
        .groupBy(
          sql`TO_CHAR(${couponEvents.createdAt}, 'YYYY-MM-DD')`,
          couponEvents.couponCode,
          couponEvents.eventType
        )
        .orderBy(sql`TO_CHAR(${couponEvents.createdAt}, 'YYYY-MM-DD')`);

      const allCoupons = await db.select().from(coupons).orderBy(desc(coupons.createdAt));

      const analytics = allCoupons.map((c) => {
        const events = eventStats.filter((e) => e.couponCode === c.code);
        const reg = regStats.find((r) => r.couponCode === c.code);
        const views = events.find((e) => e.eventType === "banner_view");
        const clicks = events.find((e) => e.eventType === "banner_click");
        const applied = events.find((e) => e.eventType === "code_applied");
        const copied = events.find((e) => e.eventType === "code_copied");

        const impressions = views?.total || 0;
        const uniqueImpressions = views?.uniqueSessions || 0;
        const totalClicks = (clicks?.total || 0) + (copied?.total || 0);
        const totalApplied = applied?.total || 0;
        const totalRegistrations = reg?.totalRegistrations || 0;

        const clickRate = uniqueImpressions > 0 ? ((totalClicks / uniqueImpressions) * 100) : 0;
        const conversionRate = uniqueImpressions > 0 ? ((totalRegistrations / uniqueImpressions) * 100) : 0;
        const applyRate = uniqueImpressions > 0 ? ((totalApplied / uniqueImpressions) * 100) : 0;

        return {
          id: c.id,
          code: c.code,
          nameAr: c.nameAr,
          nameEn: c.nameEn,
          discountType: c.discountType,
          discountValue: c.discountValue,
          isActive: c.isActive,
          isAutoApply: c.isAutoApply,
          currentUsage: c.currentUsage || 0,
          maxUsage: c.maxUsage,
          impressions,
          uniqueImpressions,
          totalClicks,
          totalApplied,
          totalRegistrations,
          totalRevenue: reg?.totalRevenue || 0,
          totalDiscount: reg?.totalDiscount || 0,
          clickRate: Math.round(clickRate * 10) / 10,
          conversionRate: Math.round(conversionRate * 10) / 10,
          applyRate: Math.round(applyRate * 10) / 10,
        };
      });

      const daily = dailyEvents.map((d) => ({
        date: d.date,
        couponCode: d.couponCode,
        eventType: d.eventType,
        total: d.total,
      }));

      res.json({ analytics, daily, period: days });
    } catch (error) {
      console.error("Error fetching coupon analytics:", error);
      res.status(500).json({ message: "Failed to fetch coupon analytics" });
    }
  });
}
