import type { Express } from "express";
import { db } from "../db";
import { articles, articleCategories, articleTags, articleTagLinks } from "@shared/schema";
import { eq, desc, asc, and, ne, ilike, or, sql } from "drizzle-orm";
import { requireAdminAuth, requirePermission } from "./adminAuth";

function generateSlug(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[أإآ]/g, 'a').replace(/[ب]/g, 'b').replace(/[ت]/g, 't')
    .replace(/[ث]/g, 'th').replace(/[ج]/g, 'j').replace(/[ح]/g, 'h')
    .replace(/[خ]/g, 'kh').replace(/[د]/g, 'd').replace(/[ذ]/g, 'th')
    .replace(/[ر]/g, 'r').replace(/[ز]/g, 'z').replace(/[س]/g, 's')
    .replace(/[ش]/g, 'sh').replace(/[ص]/g, 's').replace(/[ض]/g, 'd')
    .replace(/[ط]/g, 't').replace(/[ظ]/g, 'z').replace(/[ع]/g, 'a')
    .replace(/[غ]/g, 'gh').replace(/[ف]/g, 'f').replace(/[ق]/g, 'q')
    .replace(/[ك]/g, 'k').replace(/[ل]/g, 'l').replace(/[م]/g, 'm')
    .replace(/[ن]/g, 'n').replace(/[ه]/g, 'h').replace(/[و]/g, 'w')
    .replace(/[ي]/g, 'y').replace(/[ة]/g, 'h').replace(/[ء]/g, '')
    .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'article-' + Date.now().toString(36);
}

export function registerArticleRoutes(app: Express): void {

  app.get("/api/articles", async (_req, res) => {
    try {
      const allArticles = await db.select({
        article: articles,
        category: articleCategories,
      })
        .from(articles)
        .leftJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
        .where(eq(articles.status, 'published'))
        .orderBy(desc(articles.publishedAt));
      res.json(allArticles);
    } catch (error) {
      console.error("Error fetching articles:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  app.get("/api/articles/featured", async (_req, res) => {
    try {
      const featured = await db.select({
        article: articles,
        category: articleCategories,
      })
        .from(articles)
        .leftJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
        .where(and(eq(articles.status, 'published'), eq(articles.isFeatured, true)))
        .orderBy(desc(articles.publishedAt));
      res.json(featured);
    } catch (error) {
      console.error("Error fetching featured articles:", error);
      res.status(500).json({ message: "Failed to fetch featured articles" });
    }
  });

  app.get("/api/articles/search", async (req, res) => {
    try {
      const q = req.query.q as string;
      if (!q || q.trim().length === 0) {
        return res.json([]);
      }
      const searchTerm = `%${q.trim()}%`;
      const results = await db.select({
        article: articles,
        category: articleCategories,
      })
        .from(articles)
        .leftJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
        .where(and(
          eq(articles.status, 'published'),
          or(
            ilike(articles.titleAr, searchTerm),
            ilike(articles.titleEn, searchTerm),
            ilike(articles.excerptAr, searchTerm),
            ilike(articles.excerptEn, searchTerm),
          )
        ))
        .orderBy(desc(articles.publishedAt));
      res.json(results);
    } catch (error) {
      console.error("Error searching articles:", error);
      res.status(500).json({ message: "Failed to search articles" });
    }
  });

  app.get("/api/articles/category/:slug", async (req, res) => {
    try {
      const [category] = await db.select()
        .from(articleCategories)
        .where(eq(articleCategories.slug, req.params.slug));

      if (!category) {
        return res.status(404).json({ message: "Category not found" });
      }

      const categoryArticles = await db.select({
        article: articles,
        category: articleCategories,
      })
        .from(articles)
        .leftJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
        .where(and(eq(articles.status, 'published'), eq(articles.categoryId, category.id)))
        .orderBy(desc(articles.publishedAt));
      res.json(categoryArticles);
    } catch (error) {
      console.error("Error fetching articles by category:", error);
      res.status(500).json({ message: "Failed to fetch articles by category" });
    }
  });

  app.get("/api/articles/slug/:slug", async (req, res) => {
    try {
      const [result] = await db.select({
        article: articles,
        category: articleCategories,
      })
        .from(articles)
        .leftJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
        .where(eq(articles.slug, req.params.slug));

      if (!result) {
        return res.status(404).json({ message: "Article not found" });
      }

      if (result.article.status !== 'published') {
        return res.status(404).json({ message: "Article not available" });
      }

      await db.update(articles).set({ views: sql`${articles.views} + 1` }).where(eq(articles.id, result.article.id));

      const tagLinks = await db.select()
        .from(articleTagLinks)
        .where(eq(articleTagLinks.articleId, result.article.id));

      let tags: any[] = [];
      if (tagLinks.length > 0) {
        const tagIds = tagLinks.map(tl => tl.tagId);
        const allTags = await db.select().from(articleTags);
        tags = allTags.filter(t => tagIds.includes(t.id));
      }

      res.json({ ...result, tags });
    } catch (error) {
      console.error("Error fetching article:", error);
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  app.get("/api/article-categories", async (_req, res) => {
    try {
      const categories = await db.select()
        .from(articleCategories)
        .orderBy(asc(articleCategories.sortOrder));
      res.json(categories);
    } catch (error) {
      console.error("Error fetching article categories:", error);
      res.status(500).json({ message: "Failed to fetch article categories" });
    }
  });

  app.get("/api/article-tags", async (_req, res) => {
    try {
      const tags = await db.select()
        .from(articleTags);
      res.json(tags);
    } catch (error) {
      console.error("Error fetching article tags:", error);
      res.status(500).json({ message: "Failed to fetch article tags" });
    }
  });

  app.get("/api/articles/admin/all", requireAdminAuth as any, requirePermission('articles') as any, async (_req, res) => {
    try {
      const allArticles = await db.select({
        article: articles,
        category: articleCategories,
      })
        .from(articles)
        .leftJoin(articleCategories, eq(articles.categoryId, articleCategories.id))
        .orderBy(desc(articles.createdAt));
      res.json(allArticles);
    } catch (error) {
      console.error("Error fetching articles:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  app.get("/api/articles/admin/:id", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const [article] = await db.select()
        .from(articles)
        .where(eq(articles.id, req.params.id));

      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }

      const tagLinks = await db.select()
        .from(articleTagLinks)
        .where(eq(articleTagLinks.articleId, article.id));

      let tags: any[] = [];
      if (tagLinks.length > 0) {
        const tagIds = tagLinks.map(tl => tl.tagId);
        const allTags = await db.select().from(articleTags);
        tags = allTags.filter(t => tagIds.includes(t.id));
      }

      res.json({ ...article, tags });
    } catch (error) {
      console.error("Error fetching article:", error);
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  app.post("/api/articles/admin", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const body = req.body;

      if (!body.titleAr || typeof body.titleAr !== 'string' || body.titleAr.trim().length === 0) {
        return res.status(400).json({ message: "العنوان بالعربية مطلوب" });
      }

      const data: Record<string, any> = {
        titleAr: body.titleAr.trim(),
        titleEn: body.titleEn?.trim() || null,
        excerptAr: body.excerptAr?.trim() || null,
        excerptEn: body.excerptEn?.trim() || null,
        contentAr: body.contentAr?.trim() || null,
        contentEn: body.contentEn?.trim() || null,
        coverImage: body.coverImage?.trim() || null,
        categoryId: body.categoryId || null,
        readingTimeMinutes: typeof body.readingTimeMinutes === 'number' ? body.readingTimeMinutes : 5,
        level: body.level || 'all',
        isFeatured: typeof body.isFeatured === 'boolean' ? body.isFeatured : false,
        status: body.status || 'draft',
        seoTitle: body.seoTitle?.trim() || null,
        seoDescription: body.seoDescription?.trim() || null,
        seoKeywords: Array.isArray(body.seoKeywords) ? body.seoKeywords.map((k: string) => String(k).trim()).filter(Boolean) : null,
        ogImage: body.ogImage?.trim() || null,
        publishedAt: body.status === 'published' ? new Date() : null,
      };

      let slug = body.slug?.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      if (!slug) {
        slug = generateSlug(data.titleAr as string);
      }

      const [existing] = await db.select().from(articles).where(eq(articles.slug, slug));
      if (existing) {
        slug = slug + '-' + Date.now().toString(36).slice(-4);
      }
      data.slug = slug;

      const [newArticle] = await db.insert(articles)
        .values(data as any)
        .returning();

      if (Array.isArray(body.tagIds) && body.tagIds.length > 0) {
        const tagLinksData = body.tagIds.map((tagId: string) => ({
          articleId: newArticle.id,
          tagId,
        }));
        await db.insert(articleTagLinks).values(tagLinksData);
      }

      res.status(201).json(newArticle);
    } catch (error) {
      console.error("Error creating article:", error);
      res.status(500).json({ message: "Failed to create article" });
    }
  });

  app.put("/api/articles/admin/:id", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body;

      const data: Record<string, any> = { updatedAt: new Date() };

      if (body.titleAr !== undefined) data.titleAr = String(body.titleAr).trim();
      if (body.titleEn !== undefined) data.titleEn = body.titleEn?.trim() || null;
      if (body.excerptAr !== undefined) data.excerptAr = body.excerptAr?.trim() || null;
      if (body.excerptEn !== undefined) data.excerptEn = body.excerptEn?.trim() || null;
      if (body.contentAr !== undefined) data.contentAr = body.contentAr?.trim() || null;
      if (body.contentEn !== undefined) data.contentEn = body.contentEn?.trim() || null;
      if (body.coverImage !== undefined) data.coverImage = body.coverImage?.trim() || null;
      if (body.categoryId !== undefined) data.categoryId = body.categoryId || null;
      if (typeof body.readingTimeMinutes === 'number') data.readingTimeMinutes = body.readingTimeMinutes;
      if (body.level !== undefined) data.level = body.level || 'all';
      if (typeof body.isFeatured === 'boolean') data.isFeatured = body.isFeatured;
      if (body.status !== undefined) {
        data.status = body.status;
        if (body.status === 'published') {
          data.publishedAt = new Date();
        }
      }
      if (body.seoTitle !== undefined) data.seoTitle = body.seoTitle?.trim() || null;
      if (body.seoDescription !== undefined) data.seoDescription = body.seoDescription?.trim() || null;
      if (body.seoKeywords !== undefined) data.seoKeywords = Array.isArray(body.seoKeywords) ? body.seoKeywords.map((k: string) => String(k).trim()).filter(Boolean) : null;
      if (body.ogImage !== undefined) data.ogImage = body.ogImage?.trim() || null;

      if (body.slug !== undefined) {
        const slug = body.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
        const [existing] = await db.select().from(articles).where(and(eq(articles.slug, slug), ne(articles.id, id)));
        if (existing) {
          return res.status(400).json({ message: "Slug already exists" });
        }
        data.slug = slug;
      }

      const [updated] = await db.update(articles)
        .set(data)
        .where(eq(articles.id, id))
        .returning();

      if (!updated) {
        return res.status(404).json({ message: "Article not found" });
      }

      if (Array.isArray(body.tagIds)) {
        await db.delete(articleTagLinks).where(eq(articleTagLinks.articleId, id));
        if (body.tagIds.length > 0) {
          const tagLinksData = body.tagIds.map((tagId: string) => ({
            articleId: id,
            tagId,
          }));
          await db.insert(articleTagLinks).values(tagLinksData);
        }
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating article:", error);
      res.status(500).json({ message: "Failed to update article" });
    }
  });

  app.delete("/api/articles/admin/:id", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const { id } = req.params;

      await db.delete(articleTagLinks).where(eq(articleTagLinks.articleId, id));

      const [deleted] = await db.delete(articles)
        .where(eq(articles.id, id))
        .returning();

      if (!deleted) {
        return res.status(404).json({ message: "Article not found" });
      }

      res.json({ success: true, message: "Article deleted" });
    } catch (error) {
      console.error("Error deleting article:", error);
      res.status(500).json({ message: "Failed to delete article" });
    }
  });

  app.patch("/api/articles/admin/:id/publish", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const { id } = req.params;

      const [article] = await db.select()
        .from(articles)
        .where(eq(articles.id, id));

      if (!article) {
        return res.status(404).json({ message: "Article not found" });
      }

      const newStatus = article.status === 'published' ? 'draft' : 'published';
      const updateData: Record<string, any> = {
        status: newStatus,
        updatedAt: new Date(),
      };
      if (newStatus === 'published') {
        updateData.publishedAt = new Date();
      }

      const [updated] = await db.update(articles)
        .set(updateData)
        .where(eq(articles.id, id))
        .returning();

      res.json(updated);
    } catch (error) {
      console.error("Error toggling article publish status:", error);
      res.status(500).json({ message: "Failed to toggle publish status" });
    }
  });

  app.get("/api/article-categories/admin/all", requireAdminAuth as any, requirePermission('articles') as any, async (_req, res) => {
    try {
      const categories = await db.select()
        .from(articleCategories)
        .orderBy(asc(articleCategories.sortOrder));
      res.json(categories);
    } catch (error) {
      console.error("Error fetching article categories:", error);
      res.status(500).json({ message: "Failed to fetch article categories" });
    }
  });

  app.post("/api/article-categories/admin", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const body = req.body;

      if (!body.nameAr || typeof body.nameAr !== 'string' || body.nameAr.trim().length === 0) {
        return res.status(400).json({ message: "اسم التصنيف بالعربية مطلوب" });
      }

      let slug = body.slug?.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      if (!slug) {
        slug = generateSlug(body.nameAr.trim());
      }

      const [existing] = await db.select().from(articleCategories).where(eq(articleCategories.slug, slug));
      if (existing) {
        slug = slug + '-' + Date.now().toString(36).slice(-4);
      }

      const [newCategory] = await db.insert(articleCategories)
        .values({
          nameAr: body.nameAr.trim(),
          nameEn: body.nameEn?.trim() || '',
          slug,
          descriptionAr: body.descriptionAr?.trim() || null,
          descriptionEn: body.descriptionEn?.trim() || null,
          icon: body.icon?.trim() || null,
          color: body.color?.trim() || '#3498db',
          sortOrder: typeof body.sortOrder === 'number' ? body.sortOrder : 0,
        })
        .returning();

      res.status(201).json(newCategory);
    } catch (error) {
      console.error("Error creating article category:", error);
      res.status(500).json({ message: "Failed to create article category" });
    }
  });

  app.put("/api/article-categories/admin/:id", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body;

      const data: Record<string, any> = { updatedAt: new Date() };

      if (body.nameAr !== undefined) data.nameAr = String(body.nameAr).trim();
      if (body.nameEn !== undefined) data.nameEn = body.nameEn?.trim() || '';
      if (body.descriptionAr !== undefined) data.descriptionAr = body.descriptionAr?.trim() || null;
      if (body.descriptionEn !== undefined) data.descriptionEn = body.descriptionEn?.trim() || null;
      if (body.icon !== undefined) data.icon = body.icon?.trim() || null;
      if (body.color !== undefined) data.color = body.color?.trim() || '#3498db';
      if (typeof body.sortOrder === 'number') data.sortOrder = body.sortOrder;

      if (body.slug !== undefined) {
        const slug = body.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
        const [existing] = await db.select().from(articleCategories).where(and(eq(articleCategories.slug, slug), ne(articleCategories.id, id)));
        if (existing) {
          return res.status(400).json({ message: "Slug already exists" });
        }
        data.slug = slug;
      }

      const [updated] = await db.update(articleCategories)
        .set(data)
        .where(eq(articleCategories.id, id))
        .returning();

      if (!updated) {
        return res.status(404).json({ message: "Category not found" });
      }

      res.json(updated);
    } catch (error) {
      console.error("Error updating article category:", error);
      res.status(500).json({ message: "Failed to update article category" });
    }
  });

  app.delete("/api/article-categories/admin/:id", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const { id } = req.params;

      const [deleted] = await db.delete(articleCategories)
        .where(eq(articleCategories.id, id))
        .returning();

      if (!deleted) {
        return res.status(404).json({ message: "Category not found" });
      }

      res.json({ success: true, message: "Category deleted" });
    } catch (error) {
      console.error("Error deleting article category:", error);
      res.status(500).json({ message: "Failed to delete article category" });
    }
  });

  app.get("/api/article-tags/admin/all", requireAdminAuth as any, requirePermission('articles') as any, async (_req, res) => {
    try {
      const tags = await db.select()
        .from(articleTags);
      res.json(tags);
    } catch (error) {
      console.error("Error fetching article tags:", error);
      res.status(500).json({ message: "Failed to fetch article tags" });
    }
  });

  app.post("/api/article-tags/admin", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const body = req.body;

      if (!body.nameAr || typeof body.nameAr !== 'string' || body.nameAr.trim().length === 0) {
        return res.status(400).json({ message: "اسم الوسم بالعربية مطلوب" });
      }

      let slug = body.slug?.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      if (!slug) {
        slug = generateSlug(body.nameAr.trim());
      }

      const [existing] = await db.select().from(articleTags).where(eq(articleTags.slug, slug));
      if (existing) {
        slug = slug + '-' + Date.now().toString(36).slice(-4);
      }

      const [newTag] = await db.insert(articleTags)
        .values({
          nameAr: body.nameAr.trim(),
          nameEn: body.nameEn?.trim() || null,
          slug,
        })
        .returning();

      res.status(201).json(newTag);
    } catch (error) {
      console.error("Error creating article tag:", error);
      res.status(500).json({ message: "Failed to create article tag" });
    }
  });

  app.delete("/api/article-tags/admin/:id", requireAdminAuth as any, requirePermission('articles') as any, async (req, res) => {
    try {
      const { id } = req.params;

      await db.delete(articleTagLinks).where(eq(articleTagLinks.tagId, id));

      const [deleted] = await db.delete(articleTags)
        .where(eq(articleTags.id, id))
        .returning();

      if (!deleted) {
        return res.status(404).json({ message: "Tag not found" });
      }

      res.json({ success: true, message: "Tag deleted" });
    } catch (error) {
      console.error("Error deleting article tag:", error);
      res.status(500).json({ message: "Failed to delete article tag" });
    }
  });
}
