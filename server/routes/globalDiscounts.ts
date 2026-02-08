import type { Express } from "express";
import { db } from "../db";
import { globalDiscounts, courses } from "@shared/schema";
import { eq, desc, and, inArray } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

export function registerGlobalDiscountRoutes(app: Express): void {
  app.get("/api/global-discounts/active", async (_req, res) => {
    try {
      const now = new Date();
      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true))
        .orderBy(desc(globalDiscounts.createdAt));

      const activeDiscounts = allDiscounts.filter(d => {
        if (d.startDate && new Date(d.startDate) > now) return false;
        if (d.endDate && new Date(d.endDate) < now) return false;
        return true;
      });

      res.json(activeDiscounts);
    } catch (error) {
      console.error("Error fetching active discounts:", error);
      res.status(500).json({ message: "Failed to fetch discounts" });
    }
  });

  app.get("/api/courses/with-discounts", async (_req, res) => {
    try {
      const now = new Date();

      const allCourses = await db.select().from(courses)
        .where(eq(courses.isActive, true))
        .orderBy(desc(courses.createdAt));

      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true));

      const activeDiscounts = allDiscounts.filter(d => {
        if (d.startDate && new Date(d.startDate) > now) return false;
        if (d.endDate && new Date(d.endDate) < now) return false;
        return true;
      });

      const coursesWithDiscounts = allCourses.map(course => {
        let bestDiscount = 0;
        let discountName = '';

        for (const discount of activeDiscounts) {
          const courseCreatedAfterDiscount = course.createdAt && discount.createdAt
            && new Date(course.createdAt) > new Date(discount.createdAt);
          const applies = discount.applyToAll ||
            (discount.appliedCourseIds && discount.appliedCourseIds.includes(course.id)) ||
            (discount.applyToNewCourses && courseCreatedAfterDiscount);

          if (applies && discount.discountPercent > bestDiscount) {
            bestDiscount = discount.discountPercent;
            discountName = discount.nameAr;
          }
        }

        const discountedIndividualPrice = bestDiscount > 0
          ? Math.round(((course.individualPrice || 0) * (100 - bestDiscount)) / 100)
          : course.individualPrice;
        const discountedDuoPrice = bestDiscount > 0
          ? Math.round(((course.duoPrice || 0) * (100 - bestDiscount)) / 100)
          : course.duoPrice;
        const discountedGroupPrice = bestDiscount > 0
          ? Math.round(((course.groupPrice || 0) * (100 - bestDiscount)) / 100)
          : course.groupPrice;

        return {
          ...course,
          originalIndividualPrice: course.individualPrice,
          originalDuoPrice: course.duoPrice,
          originalGroupPrice: course.groupPrice,
          individualPrice: discountedIndividualPrice,
          duoPrice: discountedDuoPrice,
          groupPrice: discountedGroupPrice,
          discountPercent: bestDiscount,
          discountName,
          hasDiscount: bestDiscount > 0,
        };
      });

      res.json(coursesWithDiscounts);
    } catch (error) {
      console.error("Error fetching courses with discounts:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get("/api/admin/global-discounts", requireAdminAuth, requirePermission("discounts"), async (_req, res) => {
    try {
      const allDiscounts = await db.select().from(globalDiscounts)
        .orderBy(desc(globalDiscounts.createdAt));
      res.json(allDiscounts);
    } catch (error) {
      console.error("Error fetching discounts:", error);
      res.status(500).json({ message: "Failed to fetch discounts" });
    }
  });

  app.post("/api/admin/global-discounts", requireAdminAuth, requirePermission("discounts"), async (req, res) => {
    try {
      const { nameAr, nameEn, discountPercent, appliedCourseIds, applyToAll, applyToNewCourses, isActive, startDate, endDate } = req.body;

      if (!nameAr || discountPercent === undefined) {
        return res.status(400).json({ message: "الاسم ونسبة الخصم مطلوبان" });
      }
      if (discountPercent < 0 || discountPercent > 100) {
        return res.status(400).json({ message: "نسبة الخصم يجب أن تكون بين 0 و 100" });
      }

      const [newDiscount] = await db.insert(globalDiscounts).values({
        nameAr,
        nameEn: nameEn || '',
        discountPercent,
        appliedCourseIds: applyToAll ? [] : (appliedCourseIds || []),
        applyToAll: applyToAll || false,
        applyToNewCourses: applyToNewCourses || false,
        isActive: isActive !== false,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
      }).returning();

      res.status(201).json(newDiscount);
    } catch (error) {
      console.error("Error creating discount:", error);
      res.status(500).json({ message: "Failed to create discount" });
    }
  });

  app.put("/api/admin/global-discounts/:id", requireAdminAuth, requirePermission("discounts"), async (req, res) => {
    try {
      const { nameAr, nameEn, discountPercent, appliedCourseIds, applyToAll, applyToNewCourses, isActive, startDate, endDate } = req.body;

      if (discountPercent !== undefined && (discountPercent < 0 || discountPercent > 100)) {
        return res.status(400).json({ message: "نسبة الخصم يجب أن تكون بين 0 و 100" });
      }

      const [updated] = await db.update(globalDiscounts)
        .set({
          nameAr,
          nameEn,
          discountPercent,
          appliedCourseIds: applyToAll ? [] : (appliedCourseIds || []),
          applyToAll,
          applyToNewCourses,
          isActive,
          startDate: startDate ? new Date(startDate) : null,
          endDate: endDate ? new Date(endDate) : null,
          updatedAt: new Date(),
        })
        .where(eq(globalDiscounts.id, req.params.id))
        .returning();

      if (!updated) {
        return res.status(404).json({ message: "Discount not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating discount:", error);
      res.status(500).json({ message: "Failed to update discount" });
    }
  });

  app.patch("/api/admin/global-discounts/:id/toggle", requireAdminAuth, requirePermission("discounts"), async (req, res) => {
    try {
      const [existing] = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.id, req.params.id));

      if (!existing) {
        return res.status(404).json({ message: "Discount not found" });
      }

      const [updated] = await db.update(globalDiscounts)
        .set({ isActive: !existing.isActive, updatedAt: new Date() })
        .where(eq(globalDiscounts.id, req.params.id))
        .returning();

      res.json(updated);
    } catch (error) {
      console.error("Error toggling discount:", error);
      res.status(500).json({ message: "Failed to toggle discount" });
    }
  });

  app.delete("/api/admin/global-discounts/:id", requireAdminAuth, requirePermission("discounts"), async (req, res) => {
    try {
      const [deleted] = await db.delete(globalDiscounts)
        .where(eq(globalDiscounts.id, req.params.id))
        .returning();

      if (!deleted) {
        return res.status(404).json({ message: "Discount not found" });
      }
      res.json({ message: "Discount deleted successfully" });
    } catch (error) {
      console.error("Error deleting discount:", error);
      res.status(500).json({ message: "Failed to delete discount" });
    }
  });
}
