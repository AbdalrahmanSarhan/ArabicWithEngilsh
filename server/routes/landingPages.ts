import type { Express } from "express";
import { db } from "../db";
import { landingPages } from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[أإآ]/g, 'a').replace(/[ب]/g, 'b').replace(/[ت]/g, 't')
    .replace(/[ث]/g, 'th').replace(/[ج]/g, 'j').replace(/[ح]/g, 'h')
    .replace(/[خ]/g, 'kh').replace(/[د]/g, 'd').replace(/[ذ]/g, 'dh')
    .replace(/[ر]/g, 'r').replace(/[ز]/g, 'z').replace(/[س]/g, 's')
    .replace(/[ش]/g, 'sh').replace(/[ص]/g, 's').replace(/[ض]/g, 'd')
    .replace(/[ط]/g, 't').replace(/[ظ]/g, 'z').replace(/[ع]/g, 'a')
    .replace(/[غ]/g, 'gh').replace(/[ف]/g, 'f').replace(/[ق]/g, 'q')
    .replace(/[ك]/g, 'k').replace(/[ل]/g, 'l').replace(/[م]/g, 'm')
    .replace(/[ن]/g, 'n').replace(/[ه]/g, 'h').replace(/[و]/g, 'w')
    .replace(/[ي]/g, 'y').replace(/[ة]/g, 'h').replace(/[ى]/g, 'a')
    .replace(/[ئ]/g, 'y').replace(/[ؤ]/g, 'w').replace(/[ء]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '')
    || `page-${Date.now()}`;
}

export function registerLandingPageRoutes(app: Express) {
  app.get("/api/landing-pages/slug/:slug", async (req, res) => {
    try {
      const [page] = await db
        .select()
        .from(landingPages)
        .where(eq(landingPages.slug, req.params.slug));

      if (!page || !page.isActive) {
        return res.status(404).json({ error: "الصفحة غير موجودة" });
      }

      await db
        .update(landingPages)
        .set({ views: sql`${landingPages.views} + 1` })
        .where(eq(landingPages.id, page.id));

      res.json(page);
    } catch (error) {
      console.error("Error fetching landing page:", error);
      res.status(500).json({ error: "خطأ في جلب الصفحة" });
    }
  });

  app.post("/api/landing-pages/:id/convert", async (req, res) => {
    try {
      await db
        .update(landingPages)
        .set({ conversions: sql`${landingPages.conversions} + 1` })
        .where(eq(landingPages.id, req.params.id));
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "خطأ في تسجيل التحويل" });
    }
  });

  app.get("/api/landing-pages/admin", requireAdminAuth, async (_req, res) => {
    try {
      const pages = await db
        .select()
        .from(landingPages)
        .orderBy(desc(landingPages.createdAt));
      res.json(pages);
    } catch (error) {
      console.error("Error fetching landing pages:", error);
      res.status(500).json({ error: "خطأ في جلب الصفحات" });
    }
  });

  app.get("/api/landing-pages/admin/:id", requireAdminAuth, async (req, res) => {
    try {
      const [page] = await db
        .select()
        .from(landingPages)
        .where(eq(landingPages.id, req.params.id));
      if (!page) return res.status(404).json({ error: "الصفحة غير موجودة" });
      res.json(page);
    } catch (error) {
      res.status(500).json({ error: "خطأ في جلب الصفحة" });
    }
  });

  app.post("/api/landing-pages/admin", requireAdminAuth, async (req, res) => {
    try {
      const data = req.body;
      const slug = data.slug || generateSlug(data.titleAr || "page");

      const existing = await db.select().from(landingPages).where(eq(landingPages.slug, slug));
      if (existing.length > 0) {
        return res.status(400).json({ error: "هذا الرابط مستخدم بالفعل" });
      }

      const [page] = await db
        .insert(landingPages)
        .values({
          ...data,
          slug,
          sections: data.sections || [],
          seoKeywords: data.seoKeywords || [],
        })
        .returning();

      res.json(page);
    } catch (error) {
      console.error("Error creating landing page:", error);
      res.status(500).json({ error: "خطأ في إنشاء الصفحة" });
    }
  });

  app.put("/api/landing-pages/admin/:id", requireAdminAuth, async (req, res) => {
    try {
      const data = req.body;
      const [page] = await db
        .update(landingPages)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(landingPages.id, req.params.id))
        .returning();

      if (!page) return res.status(404).json({ error: "الصفحة غير موجودة" });
      res.json(page);
    } catch (error) {
      console.error("Error updating landing page:", error);
      res.status(500).json({ error: "خطأ في تحديث الصفحة" });
    }
  });

  app.delete("/api/landing-pages/admin/:id", requireAdminAuth, async (req, res) => {
    try {
      await db.delete(landingPages).where(eq(landingPages.id, req.params.id));
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "خطأ في حذف الصفحة" });
    }
  });
}
