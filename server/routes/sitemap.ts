import type { Express } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { courses, services, ebooks, articles, articleCategories } from "@shared/schema";

const SITE_URL = "https://arabwithenglish.com";

interface SitemapEntry {
  loc: string;
  lastmod?: string;
  changefreq: string;
  priority: string;
}

function toW3CDate(date: Date | null | undefined): string {
  if (!date) return new Date().toISOString().split("T")[0];
  return new Date(date).toISOString().split("T")[0];
}

function buildXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${escapeXml(e.loc)}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function registerSitemapRoutes(app: Express): void {
  app.get("/sitemap.xml", async (_req, res) => {
    try {
      const now = new Date().toISOString().split("T")[0];

      const staticPages: SitemapEntry[] = [
        { loc: `${SITE_URL}/`, lastmod: now, changefreq: "daily", priority: "1.0" },
        { loc: `${SITE_URL}/about`, lastmod: now, changefreq: "monthly", priority: "0.7" },
        { loc: `${SITE_URL}/contact`, lastmod: now, changefreq: "monthly", priority: "0.7" },
        { loc: `${SITE_URL}/services`, lastmod: now, changefreq: "weekly", priority: "0.9" },
        { loc: `${SITE_URL}/register`, lastmod: now, changefreq: "monthly", priority: "0.8" },
        { loc: `${SITE_URL}/guide`, lastmod: now, changefreq: "weekly", priority: "0.8" },
        { loc: `${SITE_URL}/discover`, lastmod: now, changefreq: "monthly", priority: "0.6" },
        { loc: `${SITE_URL}/feedback`, lastmod: now, changefreq: "monthly", priority: "0.5" },
        { loc: `${SITE_URL}/trainers`, lastmod: now, changefreq: "monthly", priority: "0.6" },
        { loc: `${SITE_URL}/privacy`, lastmod: now, changefreq: "yearly", priority: "0.3" },
        { loc: `${SITE_URL}/terms`, lastmod: now, changefreq: "yearly", priority: "0.3" },
      ];

      const [activeCourses, activeServices, activeEbooks, publishedArticles, categories] =
        await Promise.all([
          db.select({ slug: courses.slug, updatedAt: courses.updatedAt }).from(courses).where(eq(courses.isActive, true)),
          db.select({ slug: services.slug, updatedAt: services.updatedAt }).from(services).where(eq(services.isActive, true)),
          db.select({ slug: ebooks.slug, updatedAt: ebooks.updatedAt }).from(ebooks).where(eq(ebooks.isActive, true)),
          db.select({ slug: articles.slug, updatedAt: articles.updatedAt, publishedAt: articles.publishedAt }).from(articles).where(eq(articles.status, "published")),
          db.select({ slug: articleCategories.slug, updatedAt: articleCategories.updatedAt }).from(articleCategories),
        ]);

      const dynamicPages: SitemapEntry[] = [];

      for (const course of activeCourses) {
        if (course.slug) {
          dynamicPages.push({
            loc: `${SITE_URL}/courses/${course.slug}`,
            lastmod: toW3CDate(course.updatedAt),
            changefreq: "weekly",
            priority: "0.8",
          });
        }
      }

      for (const service of activeServices) {
        dynamicPages.push({
          loc: `${SITE_URL}/services/${service.slug}`,
          lastmod: toW3CDate(service.updatedAt),
          changefreq: "weekly",
          priority: "0.8",
        });
      }

      for (const ebook of activeEbooks) {
        dynamicPages.push({
          loc: `${SITE_URL}/ebooks/${ebook.slug}`,
          lastmod: toW3CDate(ebook.updatedAt),
          changefreq: "monthly",
          priority: "0.7",
        });
      }

      for (const category of categories) {
        dynamicPages.push({
          loc: `${SITE_URL}/guide/category/${category.slug}`,
          lastmod: toW3CDate(category.updatedAt),
          changefreq: "weekly",
          priority: "0.7",
        });
      }

      for (const article of publishedArticles) {
        dynamicPages.push({
          loc: `${SITE_URL}/guide/${article.slug}`,
          lastmod: toW3CDate(article.publishedAt || article.updatedAt),
          changefreq: "weekly",
          priority: "0.7",
        });
      }

      const allEntries = [...staticPages, ...dynamicPages];
      const xml = buildXml(allEntries);

      res.set("Content-Type", "application/xml");
      res.set("Cache-Control", "public, max-age=3600");
      res.send(xml);
    } catch (error) {
      console.error("Error generating sitemap:", error);
      res.status(500).set("Content-Type", "application/xml").send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`
      );
    }
  });
}
