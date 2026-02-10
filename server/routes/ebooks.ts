import type { Express } from "express";
import { db } from "../db";
import { ebooks, type InsertEbook } from "@shared/schema";
import { eq, desc, asc, and, ne } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

function generateSlug(name: string): string {
  const slugMap: Record<string, string> = {
    'تعلم': 'learn',
    'مطار': 'airport',
    'مول': 'mall',
    'مطعم': 'restaurant',
    'سفر': 'travel',
    'فندق': 'hotel',
    'مستشفى': 'hospital',
    'عمل': 'work',
    'جامعة': 'university',
  };

  for (const [ar, en] of Object.entries(slugMap)) {
    if (name.includes(ar)) {
      return en + '-' + Date.now().toString(36).slice(-4);
    }
  }
  
  return 'ebook-' + Date.now().toString(36);
}

export function registerEbookRoutes(app: Express): void {
  app.get("/api/ebooks", async (_req, res) => {
    try {
      const allEbooks = await db.select()
        .from(ebooks)
        .where(eq(ebooks.isActive, true))
        .orderBy(asc(ebooks.sortOrder), desc(ebooks.createdAt));
      res.json(allEbooks);
    } catch (error) {
      console.error("Error fetching ebooks:", error);
      res.status(500).json({ message: "Failed to fetch ebooks" });
    }
  });

  app.get("/api/ebooks/slug/:slug", async (req, res) => {
    try {
      const [ebook] = await db.select()
        .from(ebooks)
        .where(eq(ebooks.slug, req.params.slug));
      
      if (!ebook) {
        return res.status(404).json({ message: "Ebook not found" });
      }
      
      if (!ebook.isActive) {
        return res.status(404).json({ message: "Ebook not available", inactive: true });
      }
      
      res.json(ebook);
    } catch (error) {
      console.error("Error fetching ebook:", error);
      res.status(500).json({ message: "Failed to fetch ebook" });
    }
  });

  app.get("/api/ebooks/admin/all", requireAdminAuth as any, requirePermission('ebooks') as any, async (_req, res) => {
    try {
      const allEbooks = await db.select()
        .from(ebooks)
        .orderBy(asc(ebooks.sortOrder), desc(ebooks.createdAt));
      res.json(allEbooks);
    } catch (error) {
      console.error("Error fetching ebooks:", error);
      res.status(500).json({ message: "Failed to fetch ebooks" });
    }
  });

  app.get("/api/ebooks/admin/:id", requireAdminAuth as any, requirePermission('ebooks') as any, async (req, res) => {
    try {
      const [ebook] = await db.select()
        .from(ebooks)
        .where(eq(ebooks.id, req.params.id));
      
      if (!ebook) {
        return res.status(404).json({ message: "Ebook not found" });
      }
      
      res.json(ebook);
    } catch (error) {
      console.error("Error fetching ebook:", error);
      res.status(500).json({ message: "Failed to fetch ebook" });
    }
  });

  app.post("/api/ebooks/admin", requireAdminAuth as any, requirePermission('ebooks') as any, async (req, res) => {
    try {
      const body = req.body;
      
      if (!body.titleAr || typeof body.titleAr !== 'string' || body.titleAr.trim().length === 0) {
        return res.status(400).json({ message: "العنوان بالعربية مطلوب" });
      }

      const data: Partial<InsertEbook> = {
        titleAr: body.titleAr.trim(),
        titleEn: body.titleEn?.trim() || null,
        descriptionAr: body.descriptionAr?.trim() || null,
        descriptionEn: body.descriptionEn?.trim() || null,
        shortDescriptionAr: body.shortDescriptionAr?.trim() || null,
        seoTitleAr: body.seoTitleAr?.trim() || null,
        seoTitleEn: body.seoTitleEn?.trim() || null,
        seoDescriptionAr: body.seoDescriptionAr?.trim() || null,
        seoDescriptionEn: body.seoDescriptionEn?.trim() || null,
        seoKeywords: Array.isArray(body.seoKeywords) ? body.seoKeywords.map((k: string) => String(k).trim()).filter(Boolean) : null,
        canonicalUrl: body.canonicalUrl?.trim() || null,
        icon: body.icon?.trim() || null,
        iconColor: body.iconColor?.trim() || null,
        bgGradient: body.bgGradient?.trim() || null,
        accentColor: body.accentColor?.trim() || null,
        pdfPath: body.pdfPath?.trim() || null,
        pageCount: body.pageCount?.trim() || null,
        isFree: typeof body.isFree === 'boolean' ? body.isFree : true,
        price: body.price?.trim() || null,
        currency: body.currency?.trim() || 'USD',
        previewContent: Array.isArray(body.previewContent) ? body.previewContent : null,
        features: Array.isArray(body.features) ? body.features.map((f: string) => String(f).trim()).filter(Boolean) : null,
        ctaText: body.ctaText?.trim() || null,
        ctaLink: body.ctaLink?.trim() || null,
        isActive: typeof body.isActive === 'boolean' ? body.isActive : true,
        isFeatured: typeof body.isFeatured === 'boolean' ? body.isFeatured : false,
        sortOrder: typeof body.sortOrder === 'number' ? body.sortOrder : 0,
      };

      let slug = body.slug?.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      if (!slug) {
        slug = generateSlug(data.titleAr as string);
      }
      
      const [existing] = await db.select().from(ebooks).where(eq(ebooks.slug, slug));
      if (existing) {
        slug = slug + '-' + Date.now().toString(36).slice(-4);
      }
      data.slug = slug;
      
      const [newEbook] = await db.insert(ebooks)
        .values(data as InsertEbook)
        .returning();
      
      res.status(201).json(newEbook);
    } catch (error) {
      console.error("Error creating ebook:", error);
      res.status(500).json({ message: "Failed to create ebook" });
    }
  });

  app.put("/api/ebooks/admin/:id", requireAdminAuth as any, requirePermission('ebooks') as any, async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body;
      
      const data: Record<string, any> = { updatedAt: new Date() };

      if (body.titleAr !== undefined) data.titleAr = String(body.titleAr).trim();
      if (body.titleEn !== undefined) data.titleEn = body.titleEn?.trim() || null;
      if (body.descriptionAr !== undefined) data.descriptionAr = body.descriptionAr?.trim() || null;
      if (body.descriptionEn !== undefined) data.descriptionEn = body.descriptionEn?.trim() || null;
      if (body.shortDescriptionAr !== undefined) data.shortDescriptionAr = body.shortDescriptionAr?.trim() || null;
      if (body.seoTitleAr !== undefined) data.seoTitleAr = body.seoTitleAr?.trim() || null;
      if (body.seoTitleEn !== undefined) data.seoTitleEn = body.seoTitleEn?.trim() || null;
      if (body.seoDescriptionAr !== undefined) data.seoDescriptionAr = body.seoDescriptionAr?.trim() || null;
      if (body.seoDescriptionEn !== undefined) data.seoDescriptionEn = body.seoDescriptionEn?.trim() || null;
      if (body.seoKeywords !== undefined) data.seoKeywords = Array.isArray(body.seoKeywords) ? body.seoKeywords.map((k: string) => String(k).trim()).filter(Boolean) : null;
      if (body.canonicalUrl !== undefined) data.canonicalUrl = body.canonicalUrl?.trim() || null;
      if (body.icon !== undefined) data.icon = body.icon?.trim() || null;
      if (body.iconColor !== undefined) data.iconColor = body.iconColor?.trim() || null;
      if (body.bgGradient !== undefined) data.bgGradient = body.bgGradient?.trim() || null;
      if (body.accentColor !== undefined) data.accentColor = body.accentColor?.trim() || null;
      if (body.pdfPath !== undefined) data.pdfPath = body.pdfPath?.trim() || null;
      if (body.pageCount !== undefined) data.pageCount = body.pageCount?.trim() || null;
      if (typeof body.isFree === 'boolean') data.isFree = body.isFree;
      if (body.price !== undefined) data.price = body.price?.trim() || null;
      if (body.currency !== undefined) data.currency = body.currency?.trim() || 'USD';
      if (body.previewContent !== undefined) data.previewContent = Array.isArray(body.previewContent) ? body.previewContent : null;
      if (body.features !== undefined) data.features = Array.isArray(body.features) ? body.features.map((f: string) => String(f).trim()).filter(Boolean) : null;
      if (body.ctaText !== undefined) data.ctaText = body.ctaText?.trim() || null;
      if (body.ctaLink !== undefined) data.ctaLink = body.ctaLink?.trim() || null;
      if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
      if (typeof body.isFeatured === 'boolean') data.isFeatured = body.isFeatured;
      if (typeof body.sortOrder === 'number') data.sortOrder = body.sortOrder;

      if (body.slug !== undefined) {
        const slug = body.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
        const [existing] = await db.select().from(ebooks).where(and(eq(ebooks.slug, slug), ne(ebooks.id, id)));
        if (existing) {
          return res.status(400).json({ message: "Slug already exists" });
        }
        data.slug = slug;
      }
      
      const [updated] = await db.update(ebooks)
        .set(data)
        .where(eq(ebooks.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ message: "Ebook not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating ebook:", error);
      res.status(500).json({ message: "Failed to update ebook" });
    }
  });

  app.patch("/api/ebooks/admin/:id/toggle", requireAdminAuth as any, requirePermission('ebooks') as any, async (req, res) => {
    try {
      const { id } = req.params;
      
      const [ebook] = await db.select()
        .from(ebooks)
        .where(eq(ebooks.id, id));
      
      if (!ebook) {
        return res.status(404).json({ message: "Ebook not found" });
      }
      
      const [updated] = await db.update(ebooks)
        .set({ 
          isActive: !ebook.isActive,
          updatedAt: new Date()
        })
        .where(eq(ebooks.id, id))
        .returning();
      
      res.json(updated);
    } catch (error) {
      console.error("Error toggling ebook:", error);
      res.status(500).json({ message: "Failed to toggle ebook" });
    }
  });

  app.delete("/api/ebooks/admin/:id", requireAdminAuth as any, requirePermission('ebooks') as any, async (req, res) => {
    try {
      const { id } = req.params;
      
      const [deleted] = await db.delete(ebooks)
        .where(eq(ebooks.id, id))
        .returning();
      
      if (!deleted) {
        return res.status(404).json({ message: "Ebook not found" });
      }
      
      res.json({ success: true, message: "Ebook deleted" });
    } catch (error) {
      console.error("Error deleting ebook:", error);
      res.status(500).json({ message: "Failed to delete ebook" });
    }
  });

  app.get("/api/ebooks/sitemap", async (_req, res) => {
    try {
      const activeEbooks = await db.select({
        slug: ebooks.slug,
        updatedAt: ebooks.updatedAt,
      })
        .from(ebooks)
        .where(eq(ebooks.isActive, true))
        .orderBy(asc(ebooks.sortOrder));
      
      res.json(activeEbooks);
    } catch (error) {
      console.error("Error fetching ebook sitemap data:", error);
      res.status(500).json({ message: "Failed to fetch sitemap data" });
    }
  });
}
