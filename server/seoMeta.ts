import { db } from "./db";
import {
  courses,
  services,
  articles,
  ebooks,
  articleCategories,
  trainers,
  trainerOfferings,
  centers,
} from "../shared/schema";
import { landingPages } from "../shared/models/landingPage";
import {
  MARKETPLACE_CATEGORIES,
  getCategoryMeta,
  isMarketplaceCategory,
} from "../shared/models/categories";
import { eq, and, desc, asc, inArray } from "drizzle-orm";
import {
  articleContentToHtml,
  buildArticlePageHtml,
  buildCategoryPageHtml,
  buildGuidePageHtml,
  buildCoursePageHtml,
  buildServicePageHtml,
  buildEbookPageHtml,
  buildCentersListPageHtml,
  buildCenterProfilePageHtml,
  buildTrainerProfilePageHtml,
  buildCategoriesListPageHtml,
  buildCategoryOverviewPageHtml,
  buildCategoryTrainersPageHtml,
  buildCategoryCentersPageHtml,
} from "./utils/contentToHtml";

function estimateWordCount(content: string | null): number {
  if (!content) return 0;
  const stripped = content
    .replace(/:::\w+/g, "")
    .replace(/[#*|`\[\]()>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const arabicWords = (stripped.match(/[\u0600-\u06FF]+/g) || []).length;
  const englishWords = (stripped.match(/[a-zA-Z]+/g) || []).length;
  return arabicWords + englishWords;
}

const BASE_URL = "https://arabwithenglish.com";
const SITE_NAME = "عربي مع إنجليزي";
const DEFAULT_OG_IMAGE = `${BASE_URL}/images/og-image.png`;

// og:image / twitter:image must be absolute or unfurls silently fail. Stored
// avatar/cover URLs may be relative (object storage / uploads) or already
// absolute; fall back to the default OG image when missing.
function toAbsoluteImageUrl(url: string | null | undefined): string {
  if (!url) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return `${BASE_URL}${url}`;
  return DEFAULT_OG_IMAGE;
}

interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  ogType?: string;
  ogImage?: string;
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  articleSection?: string;
  articleTags?: string[];
  jsonLd?: Record<string, any> | Record<string, any>[];
  bodyContent?: string;
}

const staticPages: Record<string, PageMeta> = {
  "/": {
    title: "عربي مع إنجليزي | تعلم الإنجليزية بطريقة عربية",
    description:
      "منصة عربي مع إنجليزي - تعلّم الإنجليزية للعمل والسفر والحياة اليومية مع مدربين متخصصين. دورات محادثة، تأسيس، IELTS، وأكثر. ابدأ رحلتك الآن!",
    canonical: BASE_URL + "/",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      name: SITE_NAME,
      url: BASE_URL,
      description: "منصة تعليمية متكاملة لتعلم الإنجليزية للعرب",
      logo: `${BASE_URL}/ازرق.svg`,
      inLanguage: ["ar", "en"],
    },
  },
  "/about": {
    title: "من نحن | عربي مع إنجليزي",
    description:
      "تعرف على فريق عربي مع إنجليزي ورسالتنا في تعليم الإنجليزية للعرب بطريقة مبتكرة وفعالة. مدربون متخصصون وخبرة واسعة.",
    canonical: BASE_URL + "/about",
    ogType: "profile",
  },
  "/contact": {
    title: "تواصل معنا | عربي مع إنجليزي",
    description:
      "تواصل مع فريق عربي مع إنجليزي. نحن هنا لمساعدتك في رحلة تعلم الإنجليزية. راسلنا عبر البريد أو واتساب.",
    canonical: BASE_URL + "/contact",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: "تواصل معنا",
      url: BASE_URL + "/contact",
    },
  },
  "/services": {
    title: "خدماتنا | عربي مع إنجليزي",
    description:
      "اكتشف خدمات عربي مع إنجليزي: دورات محادثة، تأسيس، IELTS، إنجليزي أعمال، وأكثر. خدمات مصممة لتناسب احتياجاتك.",
    canonical: BASE_URL + "/services",
  },
  "/register": {
    title: "سجل الآن | عربي مع إنجليزي",
    description:
      "سجل الآن في منصة عربي مع إنجليزي وابدأ رحلة تعلم الإنجليزية. دورات تفاعلية مع مدربين متخصصين.",
    canonical: BASE_URL + "/register",
  },
  "/discover": {
    title: "اكتشف مستواك | عربي مع إنجليزي",
    description:
      "اختبر مستواك في الإنجليزية واكتشف المسار المناسب لك. اختبار مجاني وسريع مع توصيات مخصصة.",
    canonical: BASE_URL + "/discover",
  },
  "/feedback": {
    title: "آراء الطلاب | عربي مع إنجليزي",
    description:
      "شاركنا رأيك وتجربتك مع منصة عربي مع إنجليزي. ملاحظاتك تساعدنا على التطوير المستمر.",
    canonical: BASE_URL + "/feedback",
  },
  "/trainers": {
    title: "انضم كمدرب | عربي مع إنجليزي",
    description:
      "انضم لفريق مدربي عربي مع إنجليزي. فرصة لمدربي الإنجليزية المتميزين للعمل مع طلاب من جميع أنحاء الوطن العربي.",
    canonical: BASE_URL + "/trainers",
  },
  "/privacy": {
    title: "سياسة الخصوصية | عربي مع إنجليزي",
    description:
      "سياسة الخصوصية لمنصة عربي مع إنجليزي. تعرف على كيفية حماية بياناتك الشخصية.",
    canonical: BASE_URL + "/privacy",
  },
  "/terms": {
    title: "شروط الاستخدام | عربي مع إنجليزي",
    description: "شروط وأحكام استخدام منصة عربي مع إنجليزي التعليمية.",
    canonical: BASE_URL + "/terms",
  },
  "/business-model": {
    title: "نموذج العمل | عربي مع إنجليزي",
    description:
      "تعرف على نموذج عمل منصة عربي مع إنجليزي وكيف نقدم خدمات تعليمية متميزة لتعلم الإنجليزية.",
    canonical: BASE_URL + "/business-model",
  },
  "/marketing-plan": {
    title: "خطة التسويق | عربي مع إنجليزي",
    description: "خطة التسويق والاستراتيجية لمنصة عربي مع إنجليزي التعليمية.",
    canonical: BASE_URL + "/marketing-plan",
  },
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function breadcrumbLd(items: { name: string; item: string }[]): Record<string, any> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.item,
    })),
  };
}

// Resolve the published trainers and active centers that offer a given
// marketplace category. Mirrors the resolution used by the live marketplace
// API (trainers via an active offering in the category; centers via an active,
// approved course whose courseType matches) so the crawlable body reflects the
// same listings a human sees.
async function getCategoryEntities(category: string): Promise<{
  trainers: {
    name: string;
    slug: string | null;
    headline: string | null;
    city: string | null;
  }[];
  centers: {
    nameAr: string;
    slug: string | null;
    tagline: string | null;
    city: string | null;
  }[];
}> {
  const publishedTrainers = await db
    .select()
    .from(trainers)
    .where(and(eq(trainers.isActive, true), eq(trainers.isPublished, true)))
    .orderBy(desc(trainers.isFeatured), asc(trainers.sortOrder), desc(trainers.createdAt));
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
  const matchingTrainers = publishedTrainers.filter((t) =>
    offerings.some((o) => o.trainerId === t.id && o.category === category),
  );

  const activeCenters = await db
    .select()
    .from(centers)
    .where(eq(centers.isActive, true))
    .orderBy(desc(centers.isFeatured), asc(centers.sortOrder), desc(centers.createdAt));
  const categoryCourses = activeCenters.length
    ? await db
        .select()
        .from(courses)
        .where(
          and(
            eq(courses.isActive, true),
            eq(courses.approvalStatus, "approved"),
            eq(courses.courseType, category),
          ),
        )
    : [];
  const matchingCenters = activeCenters.filter((c) =>
    categoryCourses.some((co) => co.centerId === c.id),
  );

  return {
    trainers: matchingTrainers.map((t) => ({
      name: t.nameAr || t.nameEn || "مدرب",
      slug: t.slug,
      headline: t.headline,
      city: t.city,
    })),
    centers: matchingCenters.map((c) => ({
      nameAr: c.nameAr,
      slug: c.slug,
      tagline: c.tagline,
      city: c.city,
    })),
  };
}

async function getDynamicMeta(path: string): Promise<PageMeta | null> {
  try {
    if (path === "/guide") {
      const allCategories = await db.select().from(articleCategories);
      const allArticles = await db
        .select({ categoryId: articles.categoryId })
        .from(articles)
        .where(eq(articles.status, "published"));
      const categoriesWithCount = allCategories.map((cat) => ({
        nameAr: cat.nameAr,
        slug: cat.slug,
        descriptionAr: cat.descriptionAr,
        articleCount: allArticles.filter((a) => a.categoryId === cat.id).length,
      }));
      const bodyContent = buildGuidePageHtml(categoriesWithCount);
      return {
        title: "دليل التعلم | عربي مع إنجليزي",
        description:
          "مقالات ودروس مجانية لتعلم الإنجليزية. نصائح عملية، قواعد، مفردات، ومحادثات يومية للمبتدئين والمتقدمين.",
        canonical: BASE_URL + "/guide",
        bodyContent,
      };
    }

    const courseMatch = path.match(/^\/courses\/(.+)$/);
    if (courseMatch) {
      const slug = decodeURIComponent(courseMatch[1]);
      const [course] = await db
        .select()
        .from(courses)
        .where(eq(courses.slug, slug))
        .limit(1);
      if (course && course.isActive && course.approvalStatus === "approved") {
        const title = course.nameAr;
        const desc =
          course.descriptionAr?.substring(0, 160) ||
          `دورة ${title} من ${SITE_NAME}`;
        const courseUrl = `${BASE_URL}/courses/${course.slug}`;
        return {
          title: `${title} | ${SITE_NAME}`,
          description: desc,
          canonical: courseUrl,
          ogType: "product",
          ogImage: course.thumbnailUrl || DEFAULT_OG_IMAGE,
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": "Course",
              name: title,
              description: course.descriptionAr?.substring(0, 300) || desc,
              provider: {
                "@type": "Organization",
                name: SITE_NAME,
                url: BASE_URL,
              },
              url: courseUrl,
              inLanguage: "ar",
            },
            breadcrumbLd([
              { name: "الرئيسية", item: BASE_URL },
              { name: title, item: courseUrl },
            ]),
          ],
          bodyContent: buildCoursePageHtml({
            nameAr: course.nameAr,
            slug: course.slug,
            descriptionAr: course.descriptionAr,
            overview: course.overview,
            level: course.level,
            valueBreakdown: course.valueBreakdown,
          }),
        };
      }
    }

    const serviceMatch = path.match(/^\/services\/(.+)$/);
    if (serviceMatch) {
      const slug = decodeURIComponent(serviceMatch[1]);
      const [service] = await db
        .select()
        .from(services)
        .where(eq(services.slug, slug))
        .limit(1);
      if (service && service.isActive) {
        const title = service.nameAr;
        const desc =
          service.shortDescriptionAr ||
          service.descriptionAr?.substring(0, 160) ||
          `خدمة ${title} من ${SITE_NAME}`;
        const serviceUrl = `${BASE_URL}/services/${service.slug}`;
        return {
          title: `${title} | ${SITE_NAME}`,
          description: desc,
          canonical: serviceUrl,
          ogType: "product",
          ogImage: service.thumbnailUrl || DEFAULT_OG_IMAGE,
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": "Service",
              name: title,
              description:
                service.shortDescriptionAr ||
                service.descriptionAr?.substring(0, 300) ||
                desc,
              provider: {
                "@type": "Organization",
                name: SITE_NAME,
                url: BASE_URL,
              },
              url: serviceUrl,
            },
            breadcrumbLd([
              { name: "الرئيسية", item: BASE_URL },
              { name: "الخدمات", item: `${BASE_URL}/services` },
              { name: title, item: serviceUrl },
            ]),
          ],
          bodyContent: buildServicePageHtml({
            nameAr: service.nameAr,
            descriptionAr: service.descriptionAr,
            shortDescriptionAr: service.shortDescriptionAr,
            features: service.features,
          }),
        };
      }
    }

    const articleMatch = path.match(/^\/guide\/(?!category\/)(.+)$/);
    if (articleMatch) {
      const slug = decodeURIComponent(articleMatch[1]);
      const [articleResult] = await db
        .select({
          article: articles,
          category: articleCategories,
        })
        .from(articles)
        .leftJoin(
          articleCategories,
          eq(articles.categoryId, articleCategories.id),
        )
        .where(and(eq(articles.slug, slug), eq(articles.status, "published")))
        .limit(1);
      if (articleResult) {
        const article = articleResult.article;
        const category = articleResult.category;
        const title = article.seoTitle || article.titleAr;
        const desc =
          article.seoDescription ||
          article.excerptAr ||
          article.contentAr?.substring(0, 160) ||
          `${title} - مقال تعليمي من ${SITE_NAME}`;
        const articleUrl = `${BASE_URL}/guide/${article.slug}`;
        const image = article.ogImage || article.coverImage || DEFAULT_OG_IMAGE;
        const keywords = article.seoKeywords as string[] | null;
        const wordCount = estimateWordCount(article.contentAr);

        const breadcrumbItems: Record<string, any>[] = [
          {
            "@type": "ListItem",
            position: 1,
            name: "الرئيسية",
            item: BASE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "الدليل الشامل",
            item: `${BASE_URL}/guide`,
          },
        ];
        if (category) {
          breadcrumbItems.push({
            "@type": "ListItem",
            position: 3,
            name: category.nameAr,
            item: `${BASE_URL}/guide/category/${category.slug}`,
          });
          breadcrumbItems.push({
            "@type": "ListItem",
            position: 4,
            name: article.titleAr,
            item: articleUrl,
          });
        } else {
          breadcrumbItems.push({
            "@type": "ListItem",
            position: 3,
            name: article.titleAr,
            item: articleUrl,
          });
        }

        const articleLd: Record<string, any> = {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description: desc,
          image: image,
          datePublished: article.publishedAt || article.createdAt,
          dateModified:
            article.updatedAt || article.publishedAt || article.createdAt,
          author: { "@type": "Organization", name: SITE_NAME, url: BASE_URL },
          publisher: {
            "@type": "Organization",
            name: SITE_NAME,
            url: BASE_URL,
            logo: { "@type": "ImageObject", url: `${BASE_URL}/ازرق.svg` },
          },
          mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
          url: articleUrl,
          inLanguage: "ar",
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: BASE_URL },
        };
        if (wordCount > 0) articleLd.wordCount = wordCount;
        if (category) articleLd.articleSection = category.nameAr;
        if (keywords && keywords.length > 0)
          articleLd.keywords = keywords.join(", ");

        const breadcrumbLd = {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: breadcrumbItems,
        };

        const contentHtml = articleContentToHtml(article.contentAr);
        const bodyContent = buildArticlePageHtml({
          title: article.titleAr,
          description: desc,
          contentHtml,
          categoryName: category?.nameAr,
          categorySlug: category?.slug,
          readingTime: article.readingTimeMinutes || undefined,
          publishedAt: article.publishedAt?.toISOString() || undefined,
          slug: article.slug,
        });

        return {
          title: `${title} | ${SITE_NAME}`,
          description: desc,
          canonical: articleUrl,
          ogType: "article",
          ogImage: image,
          keywords: keywords || undefined,
          publishedTime:
            article.publishedAt?.toISOString() ||
            article.createdAt?.toISOString(),
          modifiedTime:
            article.updatedAt?.toISOString() ||
            article.publishedAt?.toISOString(),
          articleSection: category?.nameAr,
          articleTags: keywords,
          jsonLd: [articleLd, breadcrumbLd],
          bodyContent,
        };
      }
    }

    const categoryMatch = path.match(/^\/guide\/category\/(.+)$/);
    if (categoryMatch) {
      const slug = decodeURIComponent(categoryMatch[1]);
      const [category] = await db
        .select()
        .from(articleCategories)
        .where(eq(articleCategories.slug, slug))
        .limit(1);
      if (category) {
        const categoryUrl = `${BASE_URL}/guide/category/${category.slug}`;
        const desc =
          category.descriptionAr ||
          `مقالات ودروس في ${category.nameAr} من ${SITE_NAME}`;

        const categoryArticles = await db
          .select()
          .from(articles)
          .where(
            and(
              eq(articles.categoryId, category.id),
              eq(articles.status, "published"),
            ),
          );

        const collectionLd: Record<string, any> = {
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: category.nameAr,
          description: desc,
          url: categoryUrl,
          inLanguage: "ar",
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: BASE_URL },
          numberOfItems: categoryArticles.length,
        };

        const breadcrumbLd = {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "الرئيسية",
              item: BASE_URL,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "الدليل الشامل",
              item: `${BASE_URL}/guide`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: category.nameAr,
              item: categoryUrl,
            },
          ],
        };

        const bodyContent = buildCategoryPageHtml({
          categoryName: category.nameAr,
          categorySlug: category.slug,
          description: desc,
          articles: categoryArticles.map((a) => ({
            titleAr: a.titleAr,
            slug: a.slug,
            excerptAr: a.excerptAr,
          })),
        });

        return {
          title: `${category.nameAr} | دليل التعلم | ${SITE_NAME}`,
          description: desc,
          canonical: categoryUrl,
          jsonLd: [collectionLd, breadcrumbLd],
          bodyContent,
        };
      }
    }

    const landingMatch = path.match(/^\/l\/(.+)$/);
    if (landingMatch) {
      const slug = decodeURIComponent(landingMatch[1]);
      const [page] = await db
        .select()
        .from(landingPages)
        .where(
          and(eq(landingPages.slug, slug), eq(landingPages.isActive, true)),
        )
        .limit(1);
      if (page) {
        const title = (page.seoTitle as string) || page.titleAr;
        const desc =
          (page.seoDescription as string) ||
          page.description ||
          page.heroSubtitle ||
          `${page.titleAr} - ${SITE_NAME}`;
        const keywords = page.seoKeywords as string[] | null;
        const pageUrl = `${BASE_URL}/l/${page.slug}`;
        const image = page.ogImage || page.heroImage || DEFAULT_OG_IMAGE;
        return {
          title: `${title} | ${SITE_NAME}`,
          description: desc,
          canonical: pageUrl,
          ogImage: image,
          keywords: keywords || undefined,
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: title,
            description: desc,
            url: pageUrl,
            publisher: {
              "@type": "Organization",
              name: SITE_NAME,
              url: BASE_URL,
            },
            inLanguage: "ar",
          },
        };
      }
    }

    const trainerMatch = path.match(/^\/trainers\/([^/]+)$/);
    if (trainerMatch) {
      const slug = decodeURIComponent(trainerMatch[1]);
      const [trainer] = await db
        .select()
        .from(trainers)
        .where(eq(trainers.slug, slug))
        .limit(1);
      if (trainer && trainer.isActive && trainer.isPublished) {
        const offeringRows = await db
          .select()
          .from(trainerOfferings)
          .where(
            and(
              eq(trainerOfferings.trainerId, trainer.id),
              eq(trainerOfferings.isActive, true),
            ),
          )
          .orderBy(asc(trainerOfferings.sortOrder));
        const prices = offeringRows
          .map((o) => o.price)
          .filter((p): p is number => typeof p === "number" && p >= 0);
        const startingPrice = prices.length ? Math.min(...prices) : null;

        const name = trainer.nameAr || trainer.nameEn || "مدرب";
        const headline = trainer.headline?.trim();
        const trainerUrl = `${BASE_URL}/trainers/${trainer.slug}`;
        const image = toAbsoluteImageUrl(trainer.avatarUrl || trainer.coverUrl);

        const descParts: string[] = [];
        if (headline) descParts.push(headline);
        else if (trainer.bio) descParts.push(trainer.bio.substring(0, 140));
        if (startingPrice != null)
          descParts.push(`الجلسات تبدأ من $${startingPrice}`);
        descParts.push(`احجز مع ${name} على ${SITE_NAME}`);
        const desc = descParts.join(" · ").substring(0, 200);

        const personLd: Record<string, any> = {
          "@context": "https://schema.org",
          "@type": "Person",
          name: name,
          url: trainerUrl,
          image: image,
          jobTitle: "مدرب لغة إنجليزية",
          worksFor: { "@type": "Organization", name: SITE_NAME, url: BASE_URL },
        };
        if (headline) personLd.description = headline;
        if (
          Array.isArray(trainer.specializations) &&
          trainer.specializations.length > 0
        ) {
          personLd.knowsAbout = trainer.specializations;
        }
        if (
          typeof trainer.rating === "number" &&
          trainer.rating > 0 &&
          (trainer.ratingCount || 0) > 0
        ) {
          personLd.aggregateRating = {
            "@type": "AggregateRating",
            ratingValue: trainer.rating,
            reviewCount: trainer.ratingCount,
          };
        }

        return {
          title: headline
            ? `${name} — ${headline} | ${SITE_NAME}`
            : `${name} | ${SITE_NAME}`,
          description: desc,
          canonical: trainerUrl,
          ogType: "profile",
          ogImage: image,
          jsonLd: [
            personLd,
            breadcrumbLd([
              { name: "الرئيسية", item: BASE_URL },
              { name: "التصنيفات", item: `${BASE_URL}/categories` },
              { name: name, item: trainerUrl },
            ]),
          ],
          bodyContent: buildTrainerProfilePageHtml({
            name,
            slug: trainer.slug,
            headline: trainer.headline,
            bio: trainer.bio,
            city: trainer.city,
            country: trainer.country,
            specializations: trainer.specializations,
            certifications: trainer.certifications,
            offerings: offeringRows
              .filter((o) => typeof o.price === "number" && o.price >= 0)
              .map((o) => ({
                title: o.titleAr || getCategoryMeta(o.category)?.labelAr || o.category,
                price: o.price,
                durationMinutes: o.sessionDurationMinutes,
              })),
          }),
        };
      }
    }

    const ebookMatch = path.match(/^\/ebooks\/(.+)$/);
    if (ebookMatch) {
      const slug = decodeURIComponent(ebookMatch[1]);
      const [ebook] = await db
        .select()
        .from(ebooks)
        .where(eq(ebooks.slug, slug))
        .limit(1);
      if (ebook && ebook.isActive) {
        const title = ebook.seoTitleAr || ebook.titleAr;
        const desc =
          ebook.seoDescriptionAr ||
          ebook.descriptionAr?.substring(0, 160) ||
          `كتاب ${title} من ${SITE_NAME}`;
        const ebookUrl = `${BASE_URL}/ebooks/${ebook.slug}`;
        return {
          title: `${title} | ${SITE_NAME}`,
          description: desc,
          canonical: ebookUrl,
          ogType: "book",
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": "Book",
              name: title,
              description:
                ebook.seoDescriptionAr ||
                ebook.descriptionAr?.substring(0, 300) ||
                desc,
              publisher: { "@type": "Organization", name: SITE_NAME },
              url: ebookUrl,
              inLanguage: "ar",
            },
            breadcrumbLd([
              { name: "الرئيسية", item: BASE_URL },
              { name: title, item: ebookUrl },
            ]),
          ],
          bodyContent: buildEbookPageHtml({
            titleAr: ebook.titleAr,
            descriptionAr: ebook.descriptionAr,
            shortDescriptionAr: ebook.shortDescriptionAr,
            features: ebook.features,
            pageCount: ebook.pageCount,
          }),
        };
      }
    }

    const centerProfileMatch = path.match(/^\/centers\/([^/]+)$/);
    if (centerProfileMatch) {
      const slug = decodeURIComponent(centerProfileMatch[1]);
      const [center] = await db
        .select()
        .from(centers)
        .where(eq(centers.slug, slug))
        .limit(1);
      if (center && center.isActive) {
        const centerUrl = `${BASE_URL}/centers/${center.slug}`;
        const centerCourses = await db
          .select()
          .from(courses)
          .where(
            and(
              eq(courses.centerId, center.id),
              eq(courses.isActive, true),
              eq(courses.approvalStatus, "approved"),
            ),
          )
          .orderBy(asc(courses.sortOrder));
        const centerTrainers = await db
          .select()
          .from(trainers)
          .where(
            and(
              eq(trainers.centerId, center.id),
              eq(trainers.isActive, true),
              eq(trainers.isPublished, true),
            ),
          )
          .orderBy(asc(trainers.sortOrder));
        const metaDesc =
          center.tagline ||
          center.descriptionAr?.substring(0, 160) ||
          `مركز ${center.nameAr} على ${SITE_NAME}`;
        const image = toAbsoluteImageUrl(center.coverUrl || center.logoUrl);

        const orgLd: Record<string, any> = {
          "@context": "https://schema.org",
          "@type": "Organization",
          name: center.nameAr,
          url: centerUrl,
          description:
            center.descriptionAr?.substring(0, 300) || metaDesc,
          image,
        };
        if (center.logoUrl) orgLd.logo = toAbsoluteImageUrl(center.logoUrl);
        if (center.city || center.country) {
          orgLd.address = {
            "@type": "PostalAddress",
            ...(center.city ? { addressLocality: center.city } : {}),
            ...(center.country ? { addressCountry: center.country } : {}),
          };
        }
        if (typeof center.rating === "number" && center.rating > 0) {
          orgLd.aggregateRating = {
            "@type": "AggregateRating",
            ratingValue: center.rating,
          };
        }

        return {
          title: `${center.nameAr} | ${SITE_NAME}`,
          description: metaDesc,
          canonical: centerUrl,
          ogType: "profile",
          ogImage: image,
          jsonLd: [
            orgLd,
            breadcrumbLd([
              { name: "الرئيسية", item: BASE_URL },
              { name: "المراكز التعليمية", item: `${BASE_URL}/centers` },
              { name: center.nameAr, item: centerUrl },
            ]),
          ],
          bodyContent: buildCenterProfilePageHtml({
            nameAr: center.nameAr,
            slug: center.slug,
            tagline: center.tagline,
            descriptionAr: center.descriptionAr,
            city: center.city,
            country: center.country,
            specialties: center.specialties,
            courses: centerCourses.map((c) => ({
              nameAr: c.nameAr,
              slug: c.slug,
              descriptionAr: c.descriptionAr,
            })),
            trainers: centerTrainers.map((t) => ({
              name: t.nameAr || t.nameEn || "مدرب",
              slug: t.slug,
              bio: t.bio,
            })),
          }),
        };
      }
    }

    if (path === "/centers") {
      const activeCenters = await db
        .select()
        .from(centers)
        .where(eq(centers.isActive, true))
        .orderBy(desc(centers.isFeatured), asc(centers.sortOrder), desc(centers.createdAt));
      const approvedCourses = activeCenters.length
        ? await db
            .select()
            .from(courses)
            .where(and(eq(courses.isActive, true), eq(courses.approvalStatus, "approved")))
        : [];
      const publishedTrainers = activeCenters.length
        ? await db
            .select()
            .from(trainers)
            .where(and(eq(trainers.isActive, true), eq(trainers.isPublished, true)))
        : [];
      const list = activeCenters.map((c) => ({
        nameAr: c.nameAr,
        slug: c.slug,
        city: c.city,
        tagline: c.tagline,
        descriptionAr: c.descriptionAr,
        courseCount: approvedCourses.filter((co) => co.centerId === c.id).length,
        trainerCount: publishedTrainers.filter((t) => t.centerId === c.id).length,
      }));
      const metaDesc =
        "تصفح مراكز تعليم اللغة الإنجليزية المعتمدة على منصة عربي مع إنجليزي وقارن الدورات والمدربين والأسعار.";
      return {
        title: `المراكز التعليمية | ${SITE_NAME}`,
        description: metaDesc,
        canonical: `${BASE_URL}/centers`,
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "المراكز التعليمية",
            description: metaDesc,
            url: `${BASE_URL}/centers`,
            inLanguage: "ar",
            isPartOf: { "@type": "WebSite", name: SITE_NAME, url: BASE_URL },
            numberOfItems: list.length,
          },
          breadcrumbLd([
            { name: "الرئيسية", item: BASE_URL },
            { name: "المراكز التعليمية", item: `${BASE_URL}/centers` },
          ]),
        ],
        bodyContent: buildCentersListPageHtml(list),
      };
    }

    const categoryTrainersMatch = path.match(/^\/categories\/([^/]+)\/trainers$/);
    if (categoryTrainersMatch) {
      const category = decodeURIComponent(categoryTrainersMatch[1]);
      if (isMarketplaceCategory(category)) {
        const meta = getCategoryMeta(category)!;
        const { trainers: catTrainers } = await getCategoryEntities(category);
        const pageUrl = `${BASE_URL}/categories/${category}/trainers`;
        const metaDesc = `مدربون متخصصون في ${meta.labelAr} على منصة عربي مع إنجليزي — قارن الأسعار والتقييمات واحجز جلستك.`;
        return {
          title: `مدربو ${meta.labelAr} | ${SITE_NAME}`,
          description: metaDesc,
          canonical: pageUrl,
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: `مدربو ${meta.labelAr}`,
              description: metaDesc,
              url: pageUrl,
              inLanguage: "ar",
              isPartOf: { "@type": "WebSite", name: SITE_NAME, url: BASE_URL },
              numberOfItems: catTrainers.filter((t) => t.slug).length,
            },
            breadcrumbLd([
              { name: "الرئيسية", item: BASE_URL },
              { name: "التصنيفات", item: `${BASE_URL}/categories` },
              { name: meta.labelAr, item: `${BASE_URL}/categories/${category}` },
              { name: "المدربون", item: pageUrl },
            ]),
          ],
          bodyContent: buildCategoryTrainersPageHtml({
            categoryKey: category,
            labelAr: meta.labelAr,
            trainers: catTrainers,
          }),
        };
      }
    }

    const categoryCentersMatch = path.match(/^\/categories\/([^/]+)\/centers$/);
    if (categoryCentersMatch) {
      const category = decodeURIComponent(categoryCentersMatch[1]);
      if (isMarketplaceCategory(category)) {
        const meta = getCategoryMeta(category)!;
        const { centers: catCenters } = await getCategoryEntities(category);
        const pageUrl = `${BASE_URL}/categories/${category}/centers`;
        const metaDesc = `مراكز تعليمية متخصصة في ${meta.labelAr} على منصة عربي مع إنجليزي.`;
        return {
          title: `مراكز ${meta.labelAr} | ${SITE_NAME}`,
          description: metaDesc,
          canonical: pageUrl,
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: `مراكز ${meta.labelAr}`,
              description: metaDesc,
              url: pageUrl,
              inLanguage: "ar",
              isPartOf: { "@type": "WebSite", name: SITE_NAME, url: BASE_URL },
              numberOfItems: catCenters.filter((c) => c.slug).length,
            },
            breadcrumbLd([
              { name: "الرئيسية", item: BASE_URL },
              { name: "التصنيفات", item: `${BASE_URL}/categories` },
              { name: meta.labelAr, item: `${BASE_URL}/categories/${category}` },
              { name: "المراكز", item: pageUrl },
            ]),
          ],
          bodyContent: buildCategoryCentersPageHtml({
            categoryKey: category,
            labelAr: meta.labelAr,
            centers: catCenters,
          }),
        };
      }
    }

    const categoryOverviewMatch = path.match(/^\/categories\/([^/]+)$/);
    if (categoryOverviewMatch) {
      const category = decodeURIComponent(categoryOverviewMatch[1]);
      if (isMarketplaceCategory(category)) {
        const meta = getCategoryMeta(category)!;
        const { trainers: catTrainers, centers: catCenters } =
          await getCategoryEntities(category);
        const pageUrl = `${BASE_URL}/categories/${category}`;
        const metaDesc =
          meta.descriptionAr ||
          `تعلّم ${meta.labelAr} مع مدربين ومراكز متخصصين على منصة عربي مع إنجليزي.`;
        return {
          title: `${meta.labelAr} | ${SITE_NAME}`,
          description: metaDesc,
          canonical: pageUrl,
          jsonLd: [
            {
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              name: meta.labelAr,
              description: metaDesc,
              url: pageUrl,
              inLanguage: "ar",
              isPartOf: { "@type": "WebSite", name: SITE_NAME, url: BASE_URL },
              numberOfItems:
                catTrainers.filter((t) => t.slug).length +
                catCenters.filter((c) => c.slug).length,
            },
            breadcrumbLd([
              { name: "الرئيسية", item: BASE_URL },
              { name: "التصنيفات", item: `${BASE_URL}/categories` },
              { name: meta.labelAr, item: pageUrl },
            ]),
          ],
          bodyContent: buildCategoryOverviewPageHtml({
            categoryKey: category,
            labelAr: meta.labelAr,
            descriptionAr: meta.descriptionAr,
            trainers: catTrainers,
            centers: catCenters,
          }),
        };
      }
    }

    if (path === "/categories") {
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

      const activeCenters = await db
        .select()
        .from(centers)
        .where(eq(centers.isActive, true));
      const centerIds = activeCenters.map((c) => c.id);
      const activeCourses = centerIds.length
        ? await db
            .select()
            .from(courses)
            .where(and(eq(courses.isActive, true), eq(courses.approvalStatus, "approved")))
        : [];
      const centersByCat = new Map<string, Set<string>>();
      for (const c of activeCourses) {
        if (!c.centerId || !c.courseType) continue;
        if (!centerIds.includes(c.centerId)) continue;
        if (!centersByCat.has(c.courseType)) centersByCat.set(c.courseType, new Set());
        centersByCat.get(c.courseType)!.add(c.centerId);
      }

      const list = MARKETPLACE_CATEGORIES.map((m) => ({
        key: m.key,
        labelAr: m.labelAr,
        descriptionAr: m.descriptionAr,
        trainerCount: trainersByCat.get(m.key)?.size || 0,
        centerCount: centersByCat.get(m.key)?.size || 0,
      })).filter((m) => m.trainerCount + m.centerCount > 0);

      const metaDesc =
        "تصفح تصنيفات تعلّم اللغة الإنجليزية على منصة عربي مع إنجليزي — محادثة، آيلتس، توفل، إنجليزي الأعمال، التأسيس والمزيد — واعثر على المدربين والمراكز المتخصصين.";
      return {
        title: `تصنيفات تعلم الإنجليزية | ${SITE_NAME}`,
        description: metaDesc,
        canonical: `${BASE_URL}/categories`,
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "تصنيفات تعلم الإنجليزية",
            description: metaDesc,
            url: `${BASE_URL}/categories`,
            inLanguage: "ar",
            isPartOf: { "@type": "WebSite", name: SITE_NAME, url: BASE_URL },
            numberOfItems: list.length,
          },
          breadcrumbLd([
            { name: "الرئيسية", item: BASE_URL },
            { name: "التصنيفات", item: `${BASE_URL}/categories` },
          ]),
        ],
        bodyContent: buildCategoriesListPageHtml(list),
      };
    }
  } catch (err) {
    console.error("Error fetching dynamic SEO meta:", err);
  }
  return null;
}

export function getPageMeta(path: string): PageMeta | null {
  return staticPages[path] || null;
}

export async function resolvePageMeta(path: string): Promise<PageMeta> {
  const staticMeta = staticPages[path];
  if (staticMeta) return staticMeta;

  const dynamicMeta = await getDynamicMeta(path);
  if (dynamicMeta) return dynamicMeta;

  return {
    title: `${SITE_NAME} | تعلم الإنجليزية بطريقة عربية`,
    description:
      "منصة عربي مع إنجليزي - تعلّم الإنجليزية للعمل والسفر والحياة اليومية مع مدربين متخصصين.",
    canonical: BASE_URL + path,
  };
}

export function injectMetaIntoHtml(html: string, meta: PageMeta): string {
  const ogImage = meta.ogImage || DEFAULT_OG_IMAGE;
  const ogType = meta.ogType || "website";

  let metaTags = `
    <title>${escapeHtml(meta.title)}</title>
    <meta name="description" content="${escapeHtml(meta.description)}" />
    <link rel="canonical" href="${escapeHtml(meta.canonical)}" />`;

  if (meta.keywords && meta.keywords.length > 0) {
    metaTags += `\n    <meta name="keywords" content="${escapeHtml(meta.keywords.join(", "))}" />`;
  }

  metaTags += `
    <meta property="og:title" content="${escapeHtml(meta.title)}" />
    <meta property="og:description" content="${escapeHtml(meta.description)}" />
    <meta property="og:type" content="${ogType}" />
    <meta property="og:url" content="${escapeHtml(meta.canonical)}" />
    <meta property="og:image" content="${escapeHtml(ogImage)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="ar_AR" />
    <meta property="og:site_name" content="${SITE_NAME}" />`;

  if (ogType === "article") {
    if (meta.publishedTime) {
      metaTags += `\n    <meta property="article:published_time" content="${escapeHtml(meta.publishedTime)}" />`;
    }
    if (meta.modifiedTime) {
      metaTags += `\n    <meta property="article:modified_time" content="${escapeHtml(meta.modifiedTime)}" />`;
    }
    if (meta.articleSection) {
      metaTags += `\n    <meta property="article:section" content="${escapeHtml(meta.articleSection)}" />`;
    }
    if (meta.articleTags) {
      for (const tag of meta.articleTags.slice(0, 5)) {
        metaTags += `\n    <meta property="article:tag" content="${escapeHtml(tag)}" />`;
      }
    }
  }

  metaTags += `
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(meta.title)}" />
    <meta name="twitter:description" content="${escapeHtml(meta.description)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImage)}" />`;

  if (meta.jsonLd) {
    const ldArray = Array.isArray(meta.jsonLd) ? meta.jsonLd : [meta.jsonLd];
    for (const ld of ldArray) {
      metaTags += `\n    <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
    }
  }

  html = html.replace(/<title>[^<]*<\/title>/, "");
  html = html.replace(/<meta name="description"[^>]*\/>/, "");
  html = html.replace(/<meta name="keywords"[^>]*\/>/, "");
  html = html.replace(/<link rel="canonical"[^>]*\/>/, "");
  html = html.replace(/<meta property="og:[^"]*"[^>]*\/>/g, "");
  html = html.replace(/<meta property="article:[^"]*"[^>]*\/>/g, "");
  html = html.replace(/<meta name="twitter:[^"]*"[^>]*\/>/g, "");

  html = html.replace("</head>", `${metaTags}\n  </head>`);

  if (meta.bodyContent) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${meta.bodyContent}</div>`,
    );
  }

  return html;
}

const BOT_UA_PATTERNS = [
  /googlebot/i,
  /bingbot/i,
  /yandexbot/i,
  /baiduspider/i,
  /duckduckbot/i,
  /slurp/i,
  /facebookexternalhit/i,
  /twitterbot/i,
  /linkedinbot/i,
  /whatsapp/i,
  /telegrambot/i,
  /discordbot/i,
  /slackbot/i,
  /pinterest/i,
  /embedly/i,
  /redditbot/i,
  /applebot/i,
  /seznambot/i,
  /ia_archiver/i,
  /semrushbot/i,
  /ahrefsbot/i,
  /mj12bot/i,
  /dotbot/i,
  /rogerbot/i,
  /screaming frog/i,
];

export function isBot(userAgent: string | undefined): boolean {
  if (!userAgent) return false;
  return BOT_UA_PATTERNS.some((pattern) => pattern.test(userAgent));
}

// Private / app-only surfaces that must never be indexed. Note the singular
// /center and /trainer (dashboards) are private, while the plural /centers and
// /trainers marketplace listings are public and intentionally excluded here.
export const NOINDEX_PREFIXES = [
  "/admin",
  "/api",
  "/dashboard",
  "/login",
  "/passport",
  "/center",
  "/trainer",
  "/discover",
  "/adventure",
];

// A path is private when it exactly matches a noindex prefix or is nested under
// one (prefix + "/"). Plural marketplace listings like /centers and /trainers
// do NOT match because they never equal a prefix nor start with "prefix/".
export function isPrivatePath(path: string): boolean {
  return NOINDEX_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(prefix + "/"),
  );
}
