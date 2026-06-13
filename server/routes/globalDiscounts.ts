import type { Express } from "express";
import { db } from "../db";
import { globalDiscounts, courses, services, centers } from "@shared/schema";
import { eq, and, desc, asc } from "drizzle-orm";

function pickCenterSummary(center: any) {
  if (!center) return null;
  return {
    id: center.id,
    slug: center.slug,
    nameAr: center.nameAr,
    nameEn: center.nameEn,
    logoUrl: center.logoUrl,
    city: center.city,
    country: center.country,
    moneyModel: center.moneyModel,
    isVerified: center.isVerified,
    leadWhatsapp: center.leadWhatsapp,
    leadPhone: center.leadPhone,
    leadEmail: center.leadEmail,
  };
}
import { requireAdminAuth, requirePermission } from "./adminAuth";

function applyAdjustment(price: number, percent: number, type: string): number {
  if (type === 'markup') {
    return Math.round(price * (100 + percent) / 100);
  }
  return Math.round(price * (100 - percent) / 100);
}

interface AppliedAdjustmentInfo {
  id: string;
  nameAr: string;
  adjustmentType: string;
  adjustmentPercent: number;
  sortOrder: number;
}

function getActiveDiscounts(allDiscounts: typeof globalDiscounts.$inferSelect[]) {
  const now = new Date();
  return allDiscounts
    .filter(d => {
      if (d.startDate && new Date(d.startDate) > now) return false;
      if (d.endDate && new Date(d.endDate) < now) return false;
      return true;
    })
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

function applyStackedAdjustmentsToCourse(
  course: typeof courses.$inferSelect,
  activeDiscounts: typeof globalDiscounts.$inferSelect[]
) {
  const adminPrice = (course as any).adminPrice as number | null;
  const baseIndividual = adminPrice || course.individualPrice || 0;
  const baseDuo = course.duoPrice || 0;
  const baseGroup = course.groupPrice || 0;

  let individualPrice = baseIndividual;
  let duoPrice = baseDuo;
  let groupPrice = baseGroup;
  let anyShowOnWebsite = false;
  const appliedAdjustments: AppliedAdjustmentInfo[] = [];

  for (const adj of activeDiscounts) {
    const courseCreatedAfterDiscount = course.createdAt && adj.createdAt
      && new Date(course.createdAt) > new Date(adj.createdAt);
    const applies = adj.applyToAll ||
      (adj.appliedCourseIds && adj.appliedCourseIds.includes(course.id)) ||
      (adj.applyToNewCourses && courseCreatedAfterDiscount);

    if (!applies) continue;

    const percent = adj.adjustmentPercent || adj.discountPercent || 0;
    const type = adj.adjustmentType || 'discount';

    if (percent === 0) continue;

    individualPrice = applyAdjustment(individualPrice, percent, type);
    duoPrice = applyAdjustment(duoPrice, percent, type);
    groupPrice = applyAdjustment(groupPrice, percent, type);

    if (adj.showOnWebsite !== false) anyShowOnWebsite = true;

    appliedAdjustments.push({
      id: adj.id,
      nameAr: adj.nameAr,
      adjustmentType: type,
      adjustmentPercent: percent,
      sortOrder: adj.sortOrder ?? 0,
    });
  }

  const hasDiscount = appliedAdjustments.length > 0;
  const effectiveDiscountPercent = hasDiscount && baseIndividual > 0
    ? Math.round(((baseIndividual - individualPrice) / baseIndividual) * 100)
    : 0;

  const originalPackages = (course as any).pricingPackages as Array<{planType: string; sessions: number; duration: number; priceUSD: number; priceJOD: number}> | null;
  let discountedPackages = originalPackages;
  if (hasDiscount && originalPackages && originalPackages.length > 0) {
    discountedPackages = originalPackages.map(pkg => {
      let pkgPriceUSD = pkg.priceUSD;
      let pkgPriceJOD = pkg.priceJOD;
      for (const adj of appliedAdjustments) {
        pkgPriceUSD = applyAdjustment(pkgPriceUSD, adj.adjustmentPercent, adj.adjustmentType);
        pkgPriceJOD = applyAdjustment(pkgPriceJOD, adj.adjustmentPercent, adj.adjustmentType);
      }
      return { ...pkg, priceUSD: pkgPriceUSD, priceJOD: pkgPriceJOD, originalPriceUSD: pkg.priceUSD, originalPriceJOD: pkg.priceJOD };
    });
  }

  return {
    ...course,
    originalIndividualPrice: baseIndividual,
    originalDuoPrice: baseDuo,
    originalGroupPrice: baseGroup,
    individualPrice: hasDiscount ? individualPrice : baseIndividual,
    duoPrice: hasDiscount ? duoPrice : baseDuo,
    groupPrice: hasDiscount ? groupPrice : baseGroup,
    pricingPackages: discountedPackages,
    discountPercent: Math.max(0, effectiveDiscountPercent),
    adjustmentType: appliedAdjustments.length > 0 ? appliedAdjustments[appliedAdjustments.length - 1].adjustmentType : 'discount',
    adjustmentPercent: Math.abs(effectiveDiscountPercent),
    discountName: appliedAdjustments.map(a => a.nameAr).join(' + '),
    hasDiscount,
    showOnWebsite: anyShowOnWebsite,
    appliedAdjustments,
  };
}

function applyStackedAdjustmentsToService(
  service: typeof services.$inferSelect,
  activeDiscounts: typeof globalDiscounts.$inferSelect[]
) {
  let priceFrom = service.priceFrom || 0;
  let priceTo = service.priceTo || 0;
  let anyShowOnWebsite = false;
  const appliedAdjustments: AppliedAdjustmentInfo[] = [];

  for (const adj of activeDiscounts) {
    if (!adj.applyToServices) continue;
    const applies = adj.applyToAll ||
      (adj.appliedServiceIds && adj.appliedServiceIds.includes(service.id));
    if (!applies) continue;

    const percent = adj.adjustmentPercent || adj.discountPercent || 0;
    const type = adj.adjustmentType || 'discount';

    if (percent === 0) continue;

    priceFrom = applyAdjustment(priceFrom, percent, type);
    priceTo = applyAdjustment(priceTo, percent, type);

    if (adj.showOnWebsite !== false) anyShowOnWebsite = true;

    appliedAdjustments.push({
      id: adj.id,
      nameAr: adj.nameAr,
      adjustmentType: type,
      adjustmentPercent: percent,
      sortOrder: adj.sortOrder ?? 0,
    });
  }

  const hasDiscount = appliedAdjustments.length > 0;
  const origFrom = service.priceFrom || 0;
  const effectiveDiscountPercent = hasDiscount && origFrom > 0
    ? Math.round(((origFrom - priceFrom) / origFrom) * 100)
    : 0;

  return {
    ...service,
    originalPriceFrom: service.priceFrom,
    originalPriceTo: service.priceTo,
    priceFrom: hasDiscount && service.priceFrom ? priceFrom : service.priceFrom,
    priceTo: hasDiscount && service.priceTo ? priceTo : service.priceTo,
    discountPercent: Math.max(0, effectiveDiscountPercent),
    adjustmentType: appliedAdjustments.length > 0 ? appliedAdjustments[appliedAdjustments.length - 1].adjustmentType : 'discount',
    adjustmentPercent: Math.abs(effectiveDiscountPercent),
    discountName: appliedAdjustments.map(a => a.nameAr).join(' + '),
    hasDiscount,
    showOnWebsite: anyShowOnWebsite,
    appliedAdjustments,
  };
}

export function registerGlobalDiscountRoutes(app: Express): void {
  app.get("/api/global-discounts/active", async (_req, res) => {
    try {
      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true))
        .orderBy(asc(globalDiscounts.sortOrder), desc(globalDiscounts.createdAt));

      const active = getActiveDiscounts(allDiscounts);
      res.json(active);
    } catch (error) {
      console.error("Error fetching active discounts:", error);
      res.status(500).json({ message: "Failed to fetch discounts" });
    }
  });

  app.get("/api/courses/slug/:slug/with-discounts", async (req, res) => {
    try {
      const [course] = await db.select().from(courses)
        .where(eq(courses.slug, req.params.slug));

      if (!course || course.approvalStatus !== "approved" || !course.isActive) {
        return res.status(404).json({ message: "Course not found" });
      }

      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true));

      const activeDiscounts = getActiveDiscounts(allDiscounts);
      const result = applyStackedAdjustmentsToCourse(course, activeDiscounts);

      let center = null;
      if (course.centerId) {
        const [c] = await db.select().from(centers).where(eq(centers.id, course.centerId));
        center = pickCenterSummary(c);
      }

      res.json({ ...result, center });
    } catch (error) {
      console.error("Error fetching course with discounts:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  app.get("/api/courses/with-discounts", async (_req, res) => {
    try {
      const allCourses = await db.select().from(courses)
        .where(and(eq(courses.isActive, true), eq(courses.approvalStatus, "approved")))
        .orderBy(asc(courses.sortOrder), desc(courses.createdAt));

      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true));

      const activeDiscounts = getActiveDiscounts(allDiscounts);

      const allCenters = await db.select().from(centers);
      const centerMap = new Map(allCenters.map((c) => [c.id, c]));

      const coursesWithDiscounts = allCourses.map(course => ({
        ...applyStackedAdjustmentsToCourse(course, activeDiscounts),
        center: course.centerId ? pickCenterSummary(centerMap.get(course.centerId)) : null,
      }));

      res.json(coursesWithDiscounts);
    } catch (error) {
      console.error("Error fetching courses with discounts:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get("/api/services/with-discounts", async (_req, res) => {
    try {
      const allServices = await db.select().from(services)
        .where(eq(services.isActive, true))
        .orderBy(desc(services.createdAt));

      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true));

      const activeDiscounts = getActiveDiscounts(allDiscounts);

      const servicesWithDiscounts = allServices.map(service =>
        applyStackedAdjustmentsToService(service, activeDiscounts)
      );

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

      const allDiscounts = await db.select().from(globalDiscounts)
        .where(eq(globalDiscounts.isActive, true));

      const activeDiscounts = getActiveDiscounts(allDiscounts);
      const result = applyStackedAdjustmentsToService(service, activeDiscounts);

      res.json(result);
    } catch (error) {
      console.error("Error fetching service with discounts:", error);
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  app.get("/api/admin/global-discounts", requireAdminAuth, requirePermission("discounts"), async (_req, res) => {
    try {
      const allDiscounts = await db.select().from(globalDiscounts)
        .orderBy(asc(globalDiscounts.sortOrder), desc(globalDiscounts.createdAt));
      res.json(allDiscounts);
    } catch (error) {
      console.error("Error fetching discounts:", error);
      res.status(500).json({ message: "Failed to fetch discounts" });
    }
  });

  app.post("/api/admin/global-discounts", requireAdminAuth, requirePermission("discounts"), async (req, res) => {
    try {
      const { nameAr, nameEn, adjustmentType, adjustmentPercent, discountPercent, appliedCourseIds, appliedServiceIds, applyToAll, applyToNewCourses, applyToServices, isActive, showOnWebsite, startDate, endDate, sortOrder } = req.body;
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
        sortOrder: sortOrder ?? 0,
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
      const { nameAr, nameEn, adjustmentType, adjustmentPercent, discountPercent, appliedCourseIds, appliedServiceIds, applyToAll, applyToNewCourses, applyToServices, isActive, showOnWebsite, startDate, endDate, sortOrder } = req.body;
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
          sortOrder: sortOrder ?? 0,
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
