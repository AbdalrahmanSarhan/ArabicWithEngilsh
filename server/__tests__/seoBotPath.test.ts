import { test, after, before } from "node:test";
import assert from "node:assert/strict";
import { spawn, execSync, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "../db";
import { courses, services, ebooks, trainers, trainerOfferings, centers } from "@shared/schema";
import { eq } from "drizzle-orm";
import { isBot, isPrivatePath } from "../seoMeta";

/**
 * SEO bot-path E2E. Boots the REAL production server (NODE_ENV=production) and
 * drives the exact crawler path in server/index.ts over HTTP:
 *   isProduction block -> isBot(user-agent) -> resolvePageMeta + injectMetaIntoHtml
 * plus the X-Robots-Tag middleware.
 *
 * This is deliberately end-to-end (not a direct function call) so it catches
 * wiring regressions: bot detection not invoked, injection block removed, wrong
 * index path, or header drift. It guards two failure modes:
 *   1. A change silently drops injected SEO for a public route type.
 *   2. A change starts leaking unpublished content (inactive/unapproved course,
 *      inactive service/ebook, unpublished trainer, inactive center) to crawlers.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "../..");
const PORT = process.env.SEO_E2E_PORT || "5199";
const BASE = `http://127.0.0.1:${PORT}`;
const BOT_UA =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";

const RUN_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const S = {
  course: `e2e-seo-course-${RUN_ID}`,
  courseHidden: `e2e-seo-course-hidden-${RUN_ID}`,
  service: `e2e-seo-service-${RUN_ID}`,
  serviceHidden: `e2e-seo-service-hidden-${RUN_ID}`,
  ebook: `e2e-seo-ebook-${RUN_ID}`,
  ebookHidden: `e2e-seo-ebook-hidden-${RUN_ID}`,
  trainer: `e2e-seo-trainer-${RUN_ID}`,
  trainerHidden: `e2e-seo-trainer-hidden-${RUN_ID}`,
  center: `e2e-seo-center-${RUN_ID}`,
  centerHidden: `e2e-seo-center-hidden-${RUN_ID}`,
};

const CATEGORY = "conversation";

const N = {
  course: "دورة اختبار سيو",
  courseHidden: "دورة سيو مخفية",
  service: "خدمة اختبار سيو",
  serviceHidden: "خدمة سيو مخفية",
  ebook: "كتاب اختبار سيو",
  ebookHidden: "كتاب سيو مخفي",
  trainer: "مدرب اختبار سيو",
  trainerHidden: "مدرب سيو مخفي",
  center: "مركز اختبار سيو",
  centerHidden: "مركز سيو مخفي",
};

let publishedTrainerId: string | null = null;
let hiddenTrainerId: string | null = null;
let visibleCenterId: string | null = null;
let server: ChildProcess | null = null;

async function cleanupDb(): Promise<void> {
  const ids = [publishedTrainerId, hiddenTrainerId].filter(Boolean) as string[];
  for (const id of ids) {
    try { await db.delete(trainerOfferings).where(eq(trainerOfferings.trainerId, id)); } catch {}
  }
  for (const slug of Object.values(S)) {
    try { await db.delete(courses).where(eq(courses.slug, slug)); } catch {}
    try { await db.delete(services).where(eq(services.slug, slug)); } catch {}
    try { await db.delete(ebooks).where(eq(ebooks.slug, slug)); } catch {}
    try { await db.delete(trainers).where(eq(trainers.slug, slug)); } catch {}
    try { await db.delete(centers).where(eq(centers.slug, slug)); } catch {}
  }
}

async function seedFixtures(): Promise<void> {
  // Visible center (courses/trainers reference it) + a hidden inactive center.
  const [vc] = await db.insert(centers).values({
    slug: S.center, nameAr: N.center, nameEn: "SEO Test Center",
    tagline: "مركز لاختبار السيو", isActive: true,
  } as any).returning();
  visibleCenterId = vc.id;
  await db.insert(centers).values({
    slug: S.centerHidden, nameAr: N.centerHidden, nameEn: "SEO Hidden Center",
    isActive: false,
  } as any);

  // Course: active + approved (visible) + inactive AND pending (hidden).
  await db.insert(courses).values({
    slug: S.course, nameAr: N.course, nameEn: "SEO Test Course",
    descriptionAr: "وصف دورة اختبار السيو لتعلم الإنجليزية",
    courseType: CATEGORY, level: "beginner", centerId: visibleCenterId,
    isActive: true, approvalStatus: "approved",
  } as any);
  await db.insert(courses).values({
    slug: S.courseHidden, nameAr: N.courseHidden, nameEn: "SEO Hidden Course",
    descriptionAr: "يجب ألا يظهر هذا",
    courseType: CATEGORY, level: "beginner",
    isActive: false, approvalStatus: "pending",
  } as any);

  // Service: active + inactive.
  await db.insert(services).values({
    slug: S.service, nameAr: N.service, nameEn: "SEO Test Service",
    descriptionAr: "وصف خدمة اختبار السيو", isActive: true,
  } as any);
  await db.insert(services).values({
    slug: S.serviceHidden, nameAr: N.serviceHidden, descriptionAr: "مخفي", isActive: false,
  } as any);

  // Ebook: active + inactive.
  await db.insert(ebooks).values({
    slug: S.ebook, titleAr: N.ebook, descriptionAr: "وصف كتاب اختبار السيو", isActive: true,
  } as any);
  await db.insert(ebooks).values({
    slug: S.ebookHidden, titleAr: N.ebookHidden, descriptionAr: "مخفي", isActive: false,
  } as any);

  // Trainer: active + published (with a conversation offering) + unpublished.
  const [pt] = await db.insert(trainers).values({
    slug: S.trainer, nameAr: N.trainer, nameEn: "SEO Test Trainer",
    headline: "مدرب محادثة", bio: "سيرة مدرب اختبار السيو",
    centerId: visibleCenterId, isActive: true, isPublished: true,
  } as any).returning();
  publishedTrainerId = pt.id;
  await db.insert(trainerOfferings).values({
    trainerId: publishedTrainerId, category: CATEGORY, titleAr: "جلسة محادثة",
    format: "individual", deliveryMode: "online", price: 20, isActive: true,
  } as any);
  const [ht] = await db.insert(trainers).values({
    slug: S.trainerHidden, nameAr: N.trainerHidden, nameEn: "SEO Hidden Trainer",
    isActive: true, isPublished: false,
  } as any).returning();
  hiddenTrainerId = ht.id;
}

async function waitForServer(): Promise<void> {
  for (let i = 0; i < 120; i++) {
    try {
      const r = await fetch(`${BASE}/centers`, { headers: { "User-Agent": BOT_UA } });
      if (r.status === 200) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`production server never became ready at ${BASE}`);
}

before(async () => {
  await cleanupDb();
  await seedFixtures();

  // The bot path serves dist/index.html; build the client if it's missing.
  const distIndex = path.join(ROOT, "dist/index.html");
  if (!fs.existsSync(distIndex)) {
    execSync("npx vite build", { cwd: ROOT, stdio: "inherit" });
  }

  server = spawn("npx", ["tsx", "server/index.ts"], {
    cwd: ROOT,
    env: { ...process.env, NODE_ENV: "production", PORT },
    stdio: "ignore",
    detached: true,
  });
  await waitForServer();
}, { timeout: 180000 });

after(async () => {
  if (server?.pid) {
    try { process.kill(-server.pid, "SIGKILL"); } catch {
      try { server.kill("SIGKILL"); } catch {}
    }
  }
  await cleanupDb();
});

// --------------------------------------------------------------------------
// HTTP helpers
// --------------------------------------------------------------------------

async function getBot(p: string): Promise<{ status: number; robots: string | null; html: string }> {
  const res = await fetch(`${BASE}${p}`, { headers: { "User-Agent": BOT_UA } });
  return { status: res.status, robots: res.headers.get("x-robots-tag"), html: await res.text() };
}

async function getRobots(p: string, ua: string): Promise<string | null> {
  const res = await fetch(`${BASE}${p}`, { headers: { "User-Agent": ua } });
  // Drain body so the connection is released promptly.
  await res.text();
  return res.headers.get("x-robots-tag");
}

const ROOT_EMPTY = '<div id="root"></div>';
const INDEXABLE = "index, follow, max-image-preview:large, max-snippet:-1";
const NOINDEX = "noindex, nofollow";

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function assertHead(html: string, opts: { title: string; canonicalPath: string; where: string }): void {
  const { title, canonicalPath, where } = opts;
  assert.match(html, new RegExp(`<title>[^<]*${escapeRe(title)}[^<]*</title>`), `${where}: <title>`);
  assert.match(html, /<meta name="description" content="[^"]+"/, `${where}: meta description`);
  assert.ok(
    html.includes(`<link rel="canonical" href="https://arabwithenglish.com${canonicalPath}`),
    `${where}: canonical points at ${canonicalPath}`,
  );
}

function assertJsonLd(html: string, type: string, where: string): void {
  assert.ok(html.includes(`"@type":"${type}"`), `${where}: JSON-LD @type ${type}`);
  assert.ok(html.includes(`"@type":"BreadcrumbList"`), `${where}: JSON-LD BreadcrumbList`);
}

function assertCrawlableBody(html: string, where: string): void {
  assert.ok(!html.includes(ROOT_EMPTY), `${where}: expected crawlable body injected into #root`);
}

function assertNoCrawlableBody(html: string, where: string): void {
  assert.ok(html.includes(ROOT_EMPTY), `${where}: expected EMPTY #root (no crawlable body)`);
}

// --------------------------------------------------------------------------
// Pure decision logic (complements the HTTP coverage)
// --------------------------------------------------------------------------

test("isBot detects crawlers and ignores real browsers", () => {
  assert.equal(isBot(BOT_UA), true);
  assert.equal(isBot("facebookexternalhit/1.1"), true);
  assert.equal(isBot(BROWSER_UA), false);
  assert.equal(isBot(undefined), false);
});

test("isPrivatePath: dashboards private, marketplace listings indexable", () => {
  for (const p of ["/center", "/trainer", "/dashboard", "/passport", "/login", "/discover", "/adventure", "/center/x", "/admin", "/api/courses"]) {
    assert.equal(isPrivatePath(p), true, `${p} must be private`);
  }
  for (const p of ["/centers", "/trainers", "/centers/x", "/trainers/x", "/categories", "/categories/conversation", "/courses/x"]) {
    assert.equal(isPrivatePath(p), false, `${p} must stay indexable`);
  }
});

// --------------------------------------------------------------------------
// X-Robots-Tag headers over real HTTP
// --------------------------------------------------------------------------

test("private routes return X-Robots-Tag noindex", async () => {
  for (const p of ["/center", "/trainer", "/dashboard", "/passport", "/login", "/discover", "/adventure"]) {
    assert.equal(await getRobots(p, BROWSER_UA), NOINDEX, `${p} must be noindex`);
  }
});

test("public marketplace listings /centers and /trainers stay indexable", async () => {
  assert.equal(await getRobots("/centers", BROWSER_UA), INDEXABLE, "/centers indexable");
  assert.equal(await getRobots("/trainers", BROWSER_UA), INDEXABLE, "/trainers indexable");
});

// --------------------------------------------------------------------------
// Positive: injected SEO per public route type (bot User-Agent, over HTTP)
// --------------------------------------------------------------------------

test("course page: Course + BreadcrumbList JSON-LD, meta, crawlable body", async () => {
  const { status, robots, html } = await getBot(`/courses/${S.course}`);
  assert.equal(status, 200);
  assert.equal(robots, INDEXABLE);
  assertHead(html, { title: N.course, canonicalPath: `/courses/${S.course}`, where: "course" });
  assertJsonLd(html, "Course", "course");
  assertCrawlableBody(html, "course");
  assert.ok(html.includes(N.course), "course: body mentions the course name");
});

test("service page: Service + BreadcrumbList JSON-LD, meta, crawlable body", async () => {
  const { status, robots, html } = await getBot(`/services/${S.service}`);
  assert.equal(status, 200);
  assert.equal(robots, INDEXABLE);
  assertHead(html, { title: N.service, canonicalPath: `/services/${S.service}`, where: "service" });
  assertJsonLd(html, "Service", "service");
  assertCrawlableBody(html, "service");
});

test("ebook page: Book + BreadcrumbList JSON-LD, meta, crawlable body", async () => {
  const { status, robots, html } = await getBot(`/ebooks/${S.ebook}`);
  assert.equal(status, 200);
  assert.equal(robots, INDEXABLE);
  assertHead(html, { title: N.ebook, canonicalPath: `/ebooks/${S.ebook}`, where: "ebook" });
  assertJsonLd(html, "Book", "ebook");
  assertCrawlableBody(html, "ebook");
});

test("trainer profile: Person + BreadcrumbList JSON-LD, meta, crawlable body", async () => {
  const { status, robots, html } = await getBot(`/trainers/${S.trainer}`);
  assert.equal(status, 200);
  assert.equal(robots, INDEXABLE);
  assertHead(html, { title: N.trainer, canonicalPath: `/trainers/${S.trainer}`, where: "trainer" });
  assertJsonLd(html, "Person", "trainer");
  assertCrawlableBody(html, "trainer");
  assert.ok(html.includes(N.trainer), "trainer: body mentions the trainer name");
});

test("center profile: Organization + BreadcrumbList JSON-LD, meta, crawlable body with its course", async () => {
  const { status, robots, html } = await getBot(`/centers/${S.center}`);
  assert.equal(status, 200);
  assert.equal(robots, INDEXABLE);
  assertHead(html, { title: N.center, canonicalPath: `/centers/${S.center}`, where: "center" });
  assertJsonLd(html, "Organization", "center");
  assertCrawlableBody(html, "center");
  assert.ok(html.includes(N.center), "center: body mentions the center name");
  assert.ok(html.includes(N.course), "center: body lists its approved course");
});

test("centers list page: CollectionPage + BreadcrumbList JSON-LD, crawlable body", async () => {
  const { status, robots, html } = await getBot("/centers");
  assert.equal(status, 200);
  assert.equal(robots, INDEXABLE);
  assertHead(html, { title: "المراكز التعليمية", canonicalPath: "/centers", where: "centers-list" });
  assertJsonLd(html, "CollectionPage", "centers-list");
  assertCrawlableBody(html, "centers-list");
  assert.ok(html.includes(N.center), "centers-list: body lists the active center");
});

test("category overview page: CollectionPage + BreadcrumbList JSON-LD, crawlable body", async () => {
  const { status, robots, html } = await getBot(`/categories/${CATEGORY}`);
  assert.equal(status, 200);
  assert.equal(robots, INDEXABLE);
  assertHead(html, { title: "محادثة", canonicalPath: `/categories/${CATEGORY}`, where: "category" });
  assertJsonLd(html, "CollectionPage", "category");
  assertCrawlableBody(html, "category");
});

test("categories list page: CollectionPage + BreadcrumbList JSON-LD, crawlable body", async () => {
  const { status, robots, html } = await getBot("/categories");
  assert.equal(status, 200);
  assert.equal(robots, INDEXABLE);
  assertHead(html, { title: "تصنيفات تعلم الإنجليزية", canonicalPath: "/categories", where: "categories-list" });
  assertJsonLd(html, "CollectionPage", "categories-list");
  assertCrawlableBody(html, "categories-list");
});

// --------------------------------------------------------------------------
// Negative: unpublished content must fall back to generic meta with NO
// crawlable body (never leaked to crawlers), even for a bot User-Agent.
// --------------------------------------------------------------------------

const GENERIC_TITLE_FRAGMENT = "تعلم الإنجليزية بطريقة عربية";

test("inactive + unapproved course: generic meta, no crawlable body, name not leaked", async () => {
  const { html } = await getBot(`/courses/${S.courseHidden}`);
  assert.match(html, new RegExp(escapeRe(GENERIC_TITLE_FRAGMENT)), "hidden course: generic title");
  assert.ok(!html.includes('"@type":"Course"'), "hidden course: no Course JSON-LD");
  assert.ok(!html.includes(N.courseHidden), "hidden course: name must not leak");
  assertNoCrawlableBody(html, "hidden course");
});

test("inactive service: generic meta, no crawlable body, name not leaked", async () => {
  const { html } = await getBot(`/services/${S.serviceHidden}`);
  assert.ok(!html.includes('"@type":"Service"'), "hidden service: no Service JSON-LD");
  assert.ok(!html.includes(N.serviceHidden), "hidden service: name must not leak");
  assertNoCrawlableBody(html, "hidden service");
});

test("inactive ebook: generic meta, no crawlable body, name not leaked", async () => {
  const { html } = await getBot(`/ebooks/${S.ebookHidden}`);
  assert.ok(!html.includes('"@type":"Book"'), "hidden ebook: no Book JSON-LD");
  assert.ok(!html.includes(N.ebookHidden), "hidden ebook: name must not leak");
  assertNoCrawlableBody(html, "hidden ebook");
});

test("unpublished trainer: generic meta, no crawlable body, name not leaked", async () => {
  const { html } = await getBot(`/trainers/${S.trainerHidden}`);
  assert.ok(!html.includes('"@type":"Person"'), "hidden trainer: no Person JSON-LD");
  assert.ok(!html.includes(N.trainerHidden), "hidden trainer: name must not leak");
  assertNoCrawlableBody(html, "hidden trainer");
});

test("inactive center: generic meta, no crawlable body, name not leaked", async () => {
  const { html } = await getBot(`/centers/${S.centerHidden}`);
  assert.ok(!html.includes(N.centerHidden), "hidden center: name must not leak");
  assertNoCrawlableBody(html, "hidden center");
});
