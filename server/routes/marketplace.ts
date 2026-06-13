import type { Express } from "express";
import { db } from "../db";
import {
  trainers,
  trainerOfferings,
  trainerTimeSlots,
  trainerApplications,
  centers,
  courses,
} from "@shared/schema";
import { eq, and, asc, desc, gte, inArray } from "drizzle-orm";
import {
  MARKETPLACE_CATEGORIES,
  getCategoryMeta,
  isMarketplaceCategory,
} from "@shared/models/categories";
import {
  sanitizeTrainerPublic,
  priceRangeFor as trainerPriceRangeFor,
  nextAvailableFrom,
  localDateStr,
} from "./trainers";
import { sanitizeCenterPublic, priceRangeFor as centerPriceRangeFor } from "./centers";

// Curated display order for the picker, derived from the single category source.
const ORDER = new Map(MARKETPLACE_CATEGORIES.map((c) => [c.key, c.order]));

export function registerMarketplaceRoutes(app: Express): void {
  // ---------- Category picker: counts of trainers + centers per category ----------
  app.get("/api/marketplace/categories", async (_req, res) => {
    try {
      // Trainers: distinct published trainers per offering category.
      const publishedTrainers = await db
        .select()
        .from(trainers)
        .where(and(eq(trainers.isActive, true), eq(trainers.isPublished, true)));
      const trainerIds = publishedTrainers.map((t) => t.id);

      const offerings = trainerIds.length
        ? await db
            .select()
            .from(trainerOfferings)
            .where(
              and(
                inArray(trainerOfferings.trainerId, trainerIds),
                eq(trainerOfferings.isActive, true),
              ),
            )
        : [];

      const trainersByCat = new Map<string, Set<string>>();
      for (const o of offerings) {
        if (!trainersByCat.has(o.category)) trainersByCat.set(o.category, new Set());
        trainersByCat.get(o.category)!.add(o.trainerId);
      }

      // Centers: distinct active centers offering a course with courseType = category.
      const activeCenters = await db
        .select()
        .from(centers)
        .where(eq(centers.isActive, true));
      const centerIds = activeCenters.map((c) => c.id);

      const activeCourses = centerIds.length
        ? await db.select().from(courses).where(and(eq(courses.isActive, true), eq(courses.approvalStatus, "approved")))
        : [];

      const centersByCat = new Map<string, Set<string>>();
      for (const c of activeCourses) {
        if (!c.centerId || !c.courseType) continue;
        if (!centerIds.includes(c.centerId)) continue;
        if (!centersByCat.has(c.courseType)) centersByCat.set(c.courseType, new Set());
        centersByCat.get(c.courseType)!.add(c.centerId);
      }

      const result = MARKETPLACE_CATEGORIES.map((meta) => {
        const trainerCount = trainersByCat.get(meta.key)?.size || 0;
        const centerCount = centersByCat.get(meta.key)?.size || 0;
        return {
          key: meta.key,
          labelAr: meta.labelAr,
          labelEn: meta.labelEn,
          descriptionAr: meta.descriptionAr,
          icon: meta.icon,
          trainerCount,
          centerCount,
          total: trainerCount + centerCount,
        };
      })
        .filter((c) => c.total > 0)
        .sort((a, b) => (ORDER.get(a.key) || 99) - (ORDER.get(b.key) || 99));

      res.json(result);
    } catch (error) {
      console.error("Error fetching marketplace categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // ---------- Category results: trainers + centers offering a category ----------
  app.get("/api/marketplace/categories/:category", async (req, res) => {
    try {
      const category = String(req.params.category || "").trim();
      if (!isMarketplaceCategory(category)) {
        return res.status(404).json({ message: "Category not found" });
      }
      const meta = getCategoryMeta(category)!;

      // ----- Trainers offering this category -----
      const publishedTrainers = await db
        .select()
        .from(trainers)
        .where(and(eq(trainers.isActive, true), eq(trainers.isPublished, true)))
        .orderBy(desc(trainers.isFeatured), asc(trainers.sortOrder), desc(trainers.createdAt));
      const trainerIds = publishedTrainers.map((t) => t.id);

      const allOfferings = trainerIds.length
        ? await db
            .select()
            .from(trainerOfferings)
            .where(
              and(
                inArray(trainerOfferings.trainerId, trainerIds),
                eq(trainerOfferings.isActive, true),
              ),
            )
        : [];

      // Only trainers with at least one active offering in this category.
      const matchingTrainers = publishedTrainers.filter((t) =>
        allOfferings.some((o) => o.trainerId === t.id && o.category === category),
      );
      const matchingTrainerIds = matchingTrainers.map((t) => t.id);

      const todayStr = localDateStr(new Date());
      const slots = matchingTrainerIds.length
        ? await db
            .select()
            .from(trainerTimeSlots)
            .where(
              and(
                inArray(trainerTimeSlots.trainerId, matchingTrainerIds),
                gte(trainerTimeSlots.date, todayStr),
                eq(trainerTimeSlots.status, "free"),
              ),
            )
        : [];

      const trainerResults = matchingTrainers.map((t) => {
        const myOfferings = allOfferings.filter((o) => o.trainerId === t.id);
        const categoryOfferings = myOfferings.filter((o) => o.category === category);
        const mySlots = slots.filter((s) => s.trainerId === t.id);
        return {
          ...sanitizeTrainerPublic(t),
          categories: Array.from(new Set(myOfferings.map((o) => o.category))),
          // Price range scoped to THIS category, so the card reflects what the
          // student would actually pay for the category they picked.
          priceRange: trainerPriceRangeFor(categoryOfferings),
          offeringCount: categoryOfferings.length,
          nextAvailable: nextAvailableFrom(mySlots),
        };
      });

      // ----- Centers offering this category (via active courses' courseType) -----
      const activeCenters = await db
        .select()
        .from(centers)
        .where(eq(centers.isActive, true))
        .orderBy(desc(centers.isFeatured), asc(centers.sortOrder), desc(centers.createdAt));
      const centerIds = activeCenters.map((c) => c.id);

      const categoryCourses = centerIds.length
        ? await db
            .select()
            .from(courses)
            .where(and(eq(courses.isActive, true), eq(courses.approvalStatus, "approved"), eq(courses.courseType, category)))
        : [];

      // Trainer counts per center, computed the same way the public /api/centers
      // list does (approved applications) so the shared center card matches.
      const approvedCenterTrainers = await db
        .select()
        .from(trainerApplications)
        .where(eq(trainerApplications.status, "approved"));

      const centerResults = activeCenters
        .map((c) => {
          const matched = categoryCourses.filter((co) => co.centerId === c.id);
          if (matched.length === 0) return null;
          return {
            ...sanitizeCenterPublic(c),
            courseCount: matched.length,
            trainerCount: approvedCenterTrainers.filter((t) => t.centerId === c.id).length,
            priceRange: centerPriceRangeFor(matched),
          };
        })
        .filter((c): c is NonNullable<typeof c> => c !== null);

      res.json({
        category: meta.key,
        labelAr: meta.labelAr,
        labelEn: meta.labelEn,
        descriptionAr: meta.descriptionAr,
        icon: meta.icon,
        trainers: trainerResults,
        centers: centerResults,
      });
    } catch (error) {
      console.error("Error fetching category results:", error);
      res.status(500).json({ message: "Failed to fetch category results" });
    }
  });
}
