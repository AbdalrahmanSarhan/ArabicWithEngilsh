import { db } from "../db";
import { articles, articleCategories, articleTags, articleTagLinks } from "@shared/models/article";
import { eq } from "drizzle-orm";
import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface CategoryData {
  name_ar: string;
  name_en: string;
  slug: string;
  description_ar: string;
  description_en: string;
  icon: string;
  color: string;
  sort_order: number;
}

interface ArticleData {
  title_ar: string;
  title_en: string | null;
  slug: string;
  excerpt_ar: string | null;
  excerpt_en: string | null;
  content_ar: string;
  content_en: string | null;
  category_slug: string;
  level?: string;
  tags?: string[];
  views: number;
  reading_time_minutes: number;
  is_featured: boolean;
  status: string;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string[] | null;
  published_at: string | null;
}

export async function seedArticlesData() {
  try {
    const existingCategories = await db.select().from(articleCategories);
    const categoriesPath = join(__dirname, "../data/articleCategories.json");
    const categoriesData: CategoryData[] = JSON.parse(readFileSync(categoriesPath, "utf8"));

    if (existingCategories.length === 0) {
      console.log("Seeding article categories...");
      await db.insert(articleCategories).values(
        categoriesData.map(c => ({
          nameAr: c.name_ar,
          nameEn: c.name_en,
          slug: c.slug,
          descriptionAr: c.description_ar,
          descriptionEn: c.description_en,
          icon: c.icon,
          color: c.color,
          sortOrder: c.sort_order,
        }))
      );
      console.log("Article categories seeded successfully");
    } else {
      const existingCatSlugs = new Set(existingCategories.map(c => c.slug));
      const newCategories = categoriesData.filter(c => !existingCatSlugs.has(c.slug));
      if (newCategories.length > 0) {
        await db.insert(articleCategories).values(
          newCategories.map(c => ({
            nameAr: c.name_ar,
            nameEn: c.name_en,
            slug: c.slug,
            descriptionAr: c.description_ar,
            descriptionEn: c.description_en,
            icon: c.icon,
            color: c.color,
            sortOrder: c.sort_order,
          }))
        );
        console.log(`  Added ${newCategories.length} new category(ies)`);
      }
    }

    const existingArticles = await db.select().from(articles);
    const articlesPath = join(__dirname, "../data/articles.json");
    const articlesData: ArticleData[] = JSON.parse(readFileSync(articlesPath, "utf8"));

    const seoArticlesPath = join(__dirname, "../data/seoArticles.json");
    if (existsSync(seoArticlesPath)) {
      const seoArticlesData: ArticleData[] = JSON.parse(readFileSync(seoArticlesPath, "utf8"));
      articlesData.push(...seoArticlesData);
    }

    const allCategories = await db.select().from(articleCategories);
    const catIdMap: Record<string, string> = {};
    allCategories.forEach(c => { catIdMap[c.slug] = c.id; });

    if (Object.keys(catIdMap).length === 0) {
      console.error("No article categories found, cannot seed articles");
      return;
    }

    const existingSlugs = new Set(existingArticles.map(a => a.slug));
    const missingArticles = articlesData.filter(a => !existingSlugs.has(a.slug));

    if (missingArticles.length > 0) {
      console.log(`Syncing ${missingArticles.length} new article(s)...`);
      for (const a of missingArticles) {
        const categoryId = catIdMap[a.category_slug];
        if (!categoryId) {
          console.warn(`Skipping article "${a.slug}": category "${a.category_slug}" not found`);
          continue;
        }
        const [newArticle] = await db.insert(articles).values({
          titleAr: a.title_ar,
          titleEn: a.title_en,
          slug: a.slug,
          excerptAr: a.excerpt_ar,
          excerptEn: a.excerpt_en,
          contentAr: a.content_ar,
          contentEn: a.content_en,
          categoryId,
          level: a.level || 'all',
          views: a.views,
          readingTimeMinutes: a.reading_time_minutes,
          isFeatured: a.is_featured,
          status: a.status,
          seoTitle: a.seo_title,
          seoDescription: a.seo_description,
          seoKeywords: a.seo_keywords,
          publishedAt: a.published_at ? new Date(a.published_at) : new Date(),
        }).returning();

        if (a.tags && a.tags.length > 0 && newArticle) {
          const allTags = await db.select().from(articleTags);
          const tagMap: Record<string, string> = {};
          allTags.forEach(t => { tagMap[t.slug] = t.id; });
          const linkValues = a.tags.map(slug => tagMap[slug]).filter(Boolean).map(tagId => ({
            articleId: newArticle.id,
            tagId,
          }));
          if (linkValues.length > 0) {
            await db.insert(articleTagLinks).values(linkValues);
          }
        }

        console.log(`  Added article: ${a.slug}`);
      }
    } else {
      console.log(`All ${existingArticles.length} articles are up to date`);
    }

    await seedArticleTags();
    await updateExistingArticleLevels(articlesData, catIdMap);
  } catch (error) {
    console.error("Error seeding articles data:", error);
  }
}

async function seedArticleTags() {
  try {
    const tagsPath = join(__dirname, "../data/articleTags.json");
    if (!existsSync(tagsPath)) return;

    const tagsData: { name_ar: string; name_en: string; slug: string; skill_category?: string }[] = JSON.parse(readFileSync(tagsPath, "utf8"));
    const existingTags = await db.select().from(articleTags);
    const existingSlugs = new Set(existingTags.map(t => t.slug));

    const newTags = tagsData.filter(t => !existingSlugs.has(t.slug));
    if (newTags.length > 0) {
      await db.insert(articleTags).values(
        newTags.map(t => ({
          nameAr: t.name_ar,
          nameEn: t.name_en,
          slug: t.slug,
        }))
      );
      console.log(`  Added ${newTags.length} article tag(s)`);
    }
  } catch (error) {
    console.error("Error seeding article tags:", error);
  }
}

async function updateExistingArticleLevels(articlesData: ArticleData[], catIdMap: Record<string, string>) {
  try {
    const existingArticles = await db.select().from(articles);
    const allTags = await db.select().from(articleTags);
    const tagMap: Record<string, string> = {};
    allTags.forEach(t => { tagMap[t.slug] = t.id; });

    for (const a of articlesData) {
      const existing = existingArticles.find(e => e.slug === a.slug);
      if (!existing) continue;

      const updates: Record<string, any> = {};

      if (a.level && existing.level !== a.level) {
        updates.level = a.level;
      }

      const expectedCategoryId = catIdMap[a.category_slug];
      if (expectedCategoryId && existing.categoryId !== expectedCategoryId) {
        updates.categoryId = expectedCategoryId;
      }

      if (Object.keys(updates).length > 0) {
        await db.update(articles).set(updates).where(eq(articles.id, existing.id));
        if (updates.categoryId) {
          console.log(`  Updated category for: ${a.slug} -> ${a.category_slug}`);
        }
      }

      if (a.tags && a.tags.length > 0) {
        const existingLinks = await db.select().from(articleTagLinks).where(eq(articleTagLinks.articleId, existing.id));
        if (existingLinks.length === 0) {
          const linkValues = a.tags.map(slug => tagMap[slug]).filter(Boolean).map(tagId => ({
            articleId: existing.id,
            tagId,
          }));
          if (linkValues.length > 0) {
            await db.insert(articleTagLinks).values(linkValues);
          }
        }
      }
    }
  } catch (error) {
    console.error("Error updating article levels:", error);
  }
}
