import type { Express } from "express";
import { db } from "../db";
import { services, type InsertService } from "@shared/schema";
import { eq, desc, asc, and, ne } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

function generateSlug(name: string): string {
  const slugMap: Record<string, string> = {
    'محادثة': 'conversation',
    'تأسيس': 'foundation',
    'آيلتس': 'ielts',
    'توفل': 'toefl',
    'أطفال': 'kids',
    'أعمال': 'business',
    'سفارة': 'embassy',
    'امتحانات': 'exams',
    'عام': 'general',
  };

  for (const [ar, en] of Object.entries(slugMap)) {
    if (name.includes(ar)) {
      return en + '-' + Date.now().toString(36).slice(-4);
    }
  }
  
  return 'service-' + Date.now().toString(36);
}

export function registerServiceRoutes(app: Express): void {
  // Get all active services (public)
  app.get("/api/services", async (_req, res) => {
    try {
      const allServices = await db.select()
        .from(services)
        .where(eq(services.isActive, true))
        .orderBy(asc(services.sortOrder), desc(services.createdAt));
      res.json(allServices);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  // Get single service by slug (public)
  app.get("/api/services/slug/:slug", async (req, res) => {
    try {
      const [service] = await db.select()
        .from(services)
        .where(eq(services.slug, req.params.slug));
      
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      
      if (!service.isActive) {
        return res.status(404).json({ message: "Service not available", inactive: true });
      }
      
      res.json(service);
    } catch (error) {
      console.error("Error fetching service:", error);
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  // Admin: Get all services (including inactive)
  app.get("/api/services/admin/all", requireAdminAuth as any, requirePermission('services') as any, async (_req, res) => {
    try {
      const allServices = await db.select()
        .from(services)
        .orderBy(asc(services.sortOrder), desc(services.createdAt));
      res.json(allServices);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  // Admin: Get single service by ID
  app.get("/api/services/admin/:id", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const [service] = await db.select()
        .from(services)
        .where(eq(services.id, req.params.id));
      
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      
      res.json(service);
    } catch (error) {
      console.error("Error fetching service:", error);
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  // Admin: Create service
  app.post("/api/services/admin", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const data = req.body as InsertService;
      
      // Generate slug if not provided
      if (!data.slug) {
        data.slug = generateSlug(data.nameAr);
      }
      
      // Ensure slug is unique
      const [existing] = await db.select()
        .from(services)
        .where(eq(services.slug, data.slug));
      
      if (existing) {
        data.slug = data.slug + '-' + Date.now().toString(36).slice(-4);
      }
      
      const [newService] = await db.insert(services)
        .values(data)
        .returning();
      
      res.status(201).json(newService);
    } catch (error) {
      console.error("Error creating service:", error);
      res.status(500).json({ message: "Failed to create service" });
    }
  });

  // Admin: Update service
  app.put("/api/services/admin/:id", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const { id } = req.params;
      const data = req.body;
      
      // Check if slug is being changed and ensure uniqueness
      if (data.slug) {
        const [existing] = await db.select()
          .from(services)
          .where(and(eq(services.slug, data.slug), ne(services.id, id)));
        
        if (existing) {
          return res.status(400).json({ message: "Slug already exists" });
        }
      }
      
      data.updatedAt = new Date();
      
      const [updated] = await db.update(services)
        .set(data)
        .where(eq(services.id, id))
        .returning();
      
      if (!updated) {
        return res.status(404).json({ message: "Service not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating service:", error);
      res.status(500).json({ message: "Failed to update service" });
    }
  });

  // Admin: Toggle service status
  app.patch("/api/services/admin/:id/toggle", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const { id } = req.params;
      
      const [service] = await db.select()
        .from(services)
        .where(eq(services.id, id));
      
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      
      const [updated] = await db.update(services)
        .set({ 
          isActive: !service.isActive,
          updatedAt: new Date()
        })
        .where(eq(services.id, id))
        .returning();
      
      res.json(updated);
    } catch (error) {
      console.error("Error toggling service:", error);
      res.status(500).json({ message: "Failed to toggle service" });
    }
  });

  // Admin: Delete service
  app.delete("/api/services/admin/:id", requireAdminAuth as any, requirePermission('services') as any, async (req, res) => {
    try {
      const { id } = req.params;
      
      const [deleted] = await db.delete(services)
        .where(eq(services.id, id))
        .returning();
      
      if (!deleted) {
        return res.status(404).json({ message: "Service not found" });
      }
      
      res.json({ success: true, message: "Service deleted" });
    } catch (error) {
      console.error("Error deleting service:", error);
      res.status(500).json({ message: "Failed to delete service" });
    }
  });

  // Sitemap: Get all active services for sitemap
  app.get("/api/services/sitemap", async (_req, res) => {
    try {
      const activeServices = await db.select({
        slug: services.slug,
        updatedAt: services.updatedAt,
      })
        .from(services)
        .where(eq(services.isActive, true))
        .orderBy(asc(services.sortOrder));
      
      res.json(activeServices);
    } catch (error) {
      console.error("Error fetching sitemap data:", error);
      res.status(500).json({ message: "Failed to fetch sitemap data" });
    }
  });

  // Generate sitemap.xml
  app.get("/sitemap.xml", async (req, res) => {
    try {
      const activeServices = await db.select({
        slug: services.slug,
        updatedAt: services.updatedAt,
      })
        .from(services)
        .where(eq(services.isActive, true));

      const { ebooks, courses, articles, articleCategories } = await import("@shared/schema");
      const activeEbooks = await db.select({
        slug: ebooks.slug,
        updatedAt: ebooks.updatedAt,
      })
        .from(ebooks)
        .where(eq(ebooks.isActive, true));

      const activeCourses = await db.select({
        slug: courses.slug,
        updatedAt: courses.updatedAt,
      })
        .from(courses)
        .where(eq(courses.isActive, true));

      const publishedArticles = await db.select({
        slug: articles.slug,
        updatedAt: articles.updatedAt,
        publishedAt: articles.publishedAt,
      })
        .from(articles)
        .where(eq(articles.status, 'published'));

      const allCategories = await db.select({
        slug: articleCategories.slug,
      })
        .from(articleCategories);
      
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      
      const staticPages = [
        { loc: '/', priority: '1.0', changefreq: 'weekly' },
        { loc: '/services', priority: '0.9', changefreq: 'weekly' },
        { loc: '/ebooks', priority: '0.9', changefreq: 'weekly' },
        { loc: '/guide', priority: '0.8', changefreq: 'weekly' },
        { loc: '/about', priority: '0.7', changefreq: 'monthly' },
        { loc: '/contact', priority: '0.6', changefreq: 'monthly' },
        { loc: '/register', priority: '0.8', changefreq: 'weekly' },
        { loc: '/trainers', priority: '0.7', changefreq: 'monthly' },
        { loc: '/business-model', priority: '0.6', changefreq: 'monthly' },
        { loc: '/terms', priority: '0.3', changefreq: 'yearly' },
        { loc: '/privacy', priority: '0.3', changefreq: 'yearly' },
        { loc: '/marketing-plan', priority: '0.5', changefreq: 'monthly' },
        { loc: '/discover', priority: '0.8', changefreq: 'monthly' },
      ];
      
      let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
      xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
      
      for (const page of staticPages) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}${page.loc}</loc>\n`;
        xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
        xml += `    <priority>${page.priority}</priority>\n`;
        xml += `  </url>\n`;
      }
      
      for (const service of activeServices) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/services/${service.slug}</loc>\n`;
        xml += `    <lastmod>${service.updatedAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.8</priority>\n`;
        xml += `  </url>\n`;
      }

      for (const ebook of activeEbooks) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/ebooks/${ebook.slug}</loc>\n`;
        xml += `    <lastmod>${ebook.updatedAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.8</priority>\n`;
        xml += `  </url>\n`;
      }

      for (const course of activeCourses) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/courses/${course.slug}</loc>\n`;
        xml += `    <lastmod>${course.updatedAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0]}</lastmod>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.9</priority>\n`;
        xml += `  </url>\n`;
      }

      for (const cat of allCategories) {
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/guide/category/${cat.slug}</loc>\n`;
        xml += `    <changefreq>weekly</changefreq>\n`;
        xml += `    <priority>0.7</priority>\n`;
        xml += `  </url>\n`;
      }

      for (const article of publishedArticles) {
        const lastmod = article.updatedAt?.toISOString().split('T')[0] || article.publishedAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0];
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}/guide/${article.slug}</loc>\n`;
        xml += `    <lastmod>${lastmod}</lastmod>\n`;
        xml += `    <changefreq>monthly</changefreq>\n`;
        xml += `    <priority>0.7</priority>\n`;
        xml += `  </url>\n`;
      }
      
      xml += '</urlset>';
      
      res.header('Content-Type', 'application/xml');
      res.send(xml);
    } catch (error) {
      console.error("Error generating sitemap:", error);
      res.status(500).send('Error generating sitemap');
    }
  });
}
