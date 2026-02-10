import type { Express } from "express";
import { db } from "../db";
import { globalDiscounts, courses, services } from "@shared/schema";
import { eq, desc, asc } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

function applyAdjustment(price: number, percent: number, type: string): number {
  if (type === 'markup') {
    return Math.round(price * (100 + percent) / 100);
  }
  return Math.round(price * (100 - percent) / 100);
}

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
        .orderBy(asc(courses.sortOrder), desc(courses.createdAt));

      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true));

      const activeDiscounts = allDiscounts.filter(d => {
        if (d.startDate && new Date(d.startDate) > now) return false;
        if (d.endDate && new Date(d.endDate) < now) return false;
        return true;
      });

      const coursesWithDiscounts = allCourses.map(course => {
        let bestPercent = 0;
        let bestType = 'discount';
        let bestName = '';
        let bestShowOnWebsite = true;

        for (const adj of activeDiscounts) {
          const courseCreatedAfterDiscount = course.createdAt && adj.createdAt
            && new Date(course.createdAt) > new Date(adj.createdAt);
          const applies = adj.applyToAll ||
            (adj.appliedCourseIds && adj.appliedCourseIds.includes(course.id)) ||
            (adj.applyToNewCourses && courseCreatedAfterDiscount);

          if (!applies) continue;

          const percent = adj.adjustmentPercent || adj.discountPercent || 0;
          const type = adj.adjustmentType || 'discount';

          if (percent > bestPercent) {
            bestPercent = percent;
            bestType = type;
            bestName = adj.nameAr;
            bestShowOnWebsite = adj.showOnWebsite !== false;
          }
        }

        if (bestPercent === 0) {
          return {
            ...course,
            originalIndividualPrice: course.individualPrice,
            originalDuoPrice: course.duoPrice,
            originalGroupPrice: course.groupPrice,
            discountPercent: 0,
            adjustmentType: 'discount',
            adjustmentPercent: 0,
            discountName: '',
            hasDiscount: false,
            showOnWebsite: false,
          };
        }

        return {
          ...course,
          originalIndividualPrice: course.individualPrice,
          originalDuoPrice: course.duoPrice,
          originalGroupPrice: course.groupPrice,
          individualPrice: applyAdjustment(course.individualPrice || 0, bestPercent, bestType),
          duoPrice: applyAdjustment(course.duoPrice || 0, bestPercent, bestType),
          groupPrice: applyAdjustment(course.groupPrice || 0, bestPercent, bestType),
          discountPercent: bestType === 'discount' ? bestPercent : 0,
          adjustmentType: bestType,
          adjustmentPercent: bestPercent,
          discountName: bestName,
          hasDiscount: true,
          showOnWebsite: bestShowOnWebsite,
        };
      });

      res.json(coursesWithDiscounts);
    } catch (error) {
      console.error("Error fetching courses with discounts:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get("/api/services/with-discounts", async (_req, res) => {
    try {
      const now = new Date();

      const allServices = await db.select().from(services)
        .where(eq(services.isActive, true))
        .orderBy(desc(services.createdAt));

      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true));

      const activeDiscounts = allDiscounts.filter(d => {
        if (d.startDate && new Date(d.startDate) > now) return false;
        if (d.endDate && new Date(d.endDate) < now) return false;
        return true;
      });

      const servicesWithDiscounts = allServices.map(service => {
        let bestPercent = 0;
        let bestType = 'discount';
        let bestName = '';
        let bestShowOnWebsite = true;

        for (const adj of activeDiscounts) {
          if (!adj.applyToServices) continue;

          const applies = adj.applyToAll ||
            (adj.appliedServiceIds && adj.appliedServiceIds.includes(service.id));

          if (!applies) continue;

          const percent = adj.adjustmentPercent || adj.discountPercent || 0;
          const type = adj.adjustmentType || 'discount';

          if (percent > bestPercent) {
            bestPercent = percent;
            bestType = type;
            bestName = adj.nameAr;
            bestShowOnWebsite = adj.showOnWebsite !== false;
          }
        }

        if (bestPercent === 0) {
          return {
            ...service,
            originalPriceFrom: service.priceFrom,
            originalPriceTo: service.priceTo,
            discountPercent: 0,
            adjustmentType: 'discount',
            adjustmentPercent: 0,
            discountName: '',
            hasDiscount: false,
            showOnWebsite: false,
          };
        }

        return {
          ...service,
          originalPriceFrom: service.priceFrom,
          originalPriceTo: service.priceTo,
          priceFrom: service.priceFrom ? applyAdjustment(service.priceFrom, bestPercent, bestType) : null,
          priceTo: service.priceTo ? applyAdjustment(service.priceTo, bestPercent, bestType) : null,
          discountPercent: bestType === 'discount' ? bestPercent : 0,
          adjustmentType: bestType,
          adjustmentPercent: bestPercent,
          discountName: bestName,
          hasDiscount: true,
          showOnWebsite: bestShowOnWebsite,
        };
      });

      res.json(servicesWithDiscounts);
    } catch (error) {
      console.error("Error fetching services with discounts:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.get("/api/services/slug/:slug/with-discounts", async (req, res) => {
    try {
      const [service] = await db.select().from(services)
        .where(eq(services.slug, req.params.slug));

      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }

      const now = new Date();
      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true));

      const activeDiscounts = allDiscounts.filter(d => {
        if (d.startDate && new Date(d.startDate) > now) return false;
        if (d.endDate && new Date(d.endDate) < now) return false;
        return true;
      });

      let bestPercent = 0;
      let bestType = 'discount';
      let bestName = '';
      let bestShowOnWebsite = true;

      for (const adj of activeDiscounts) {
        if (!adj.applyToServices) continue;
        const applies = adj.applyToAll ||
          (adj.appliedServiceIds && adj.appliedServiceIds.includes(service.id));
        if (!applies) continue;

        const percent = adj.adjustmentPercent || adj.discountPercent || 0;
        const type = adj.adjustmentType || 'discount';

        if (percent > bestPercent) {
          bestPercent = percent;
          bestType = type;
          bestName = adj.nameAr;
          bestShowOnWebsite = adj.showOnWebsite !== false;
        }
      }

      if (bestPercent === 0) {
        return res.json({
          ...service,
          originalPriceFrom: service.priceFrom,
          originalPriceTo: service.priceTo,
          hasDiscount: false,
          showOnWebsite: false,
        });
      }

      res.json({
        ...service,
        originalPriceFrom: service.priceFrom,
        originalPriceTo: service.priceTo,
        priceFrom: service.priceFrom ? applyAdjustment(service.priceFrom, bestPercent, bestType) : null,
        priceTo: service.priceTo ? applyAdjustment(service.priceTo, bestPercent, bestType) : null,
        adjustmentType: bestType,
        adjustmentPercent: bestPercent,
        discountName: bestName,
        hasDiscount: true,
        showOnWebsite: bestShowOnWebsite,
      });
    } catch (error) {
      console.error("Error fetching service with discounts:", error);
      res.status(500).json({ message: "Failed to fetch service" });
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
      const { nameAr, nameEn, adjustmentType, adjustmentPercent, discountPercent, appliedCourseIds, appliedServiceIds, applyToAll, applyToNewCourses, applyToServices, isActive, showOnWebsite, startDate, endDate } = req.body;
      const type = adjustmentType || 'discount';
      const percent = adjustmentPercent ?? discountPercent ?? 0;

      if (!nameAr || percent === undefined) {
        return res.status(400).json({ message: "الاسم والنسبة مطلوبان" });
      }
      if (type === 'discount' && (percent < 0 || percent > 100)) {
        return res.status(400).json({ message: "نسبة الخصم يجب أن تكون بين 0 و 100" });
      }
      if (type === 'markup' && percent < 0) {
        return res.status(400).json({ message: "نسبة الزيادة يجب أن تكون أكبر من 0" });
      }

      const [newDiscount] = await db.insert(globalDiscounts).values({
        nameAr,
        nameEn: nameEn || '',
        adjustmentType: type,
        adjustmentPercent: percent,
        discountPercent: type === 'discount' ? percent : 0,
        appliedCourseIds: applyToAll ? [] : (appliedCourseIds || []),
        appliedServiceIds: applyToServices ? (applyToAll ? [] : (appliedServiceIds || [])) : [],
        applyToAll: applyToAll || false,
        applyToNewCourses: applyToNewCourses || false,
        applyToServices: applyToServices || false,
        isActive: isActive !== false,
        showOnWebsite: showOnWebsite !== false,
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
      const { nameAr, nameEn, adjustmentType, adjustmentPercent, discountPercent, appliedCourseIds, appliedServiceIds, applyToAll, applyToNewCourses, applyToServices, isActive, showOnWebsite, startDate, endDate } = req.body;
      const type = adjustmentType || 'discount';
      const percent = adjustmentPercent ?? discountPercent ?? 0;

      if (type === 'discount' && percent !== undefined && (percent < 0 || percent > 100)) {
        return res.status(400).json({ message: "نسبة الخصم يجب أن تكون بين 0 و 100" });
      }

      const [updated] = await db.update(globalDiscounts)
        .set({
          nameAr,
          nameEn,
          adjustmentType: type,
          adjustmentPercent: percent,
          discountPercent: type === 'discount' ? percent : 0,
          appliedCourseIds: applyToAll ? [] : (appliedCourseIds || []),
          appliedServiceIds: applyToServices ? (applyToAll ? [] : (appliedServiceIds || [])) : [],
          applyToAll,
          applyToNewCourses,
          applyToServices: applyToServices || false,
          isActive,
          showOnWebsite: showOnWebsite !== false,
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
