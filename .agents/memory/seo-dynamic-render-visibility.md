---
name: SEO dynamic-render visibility gating
description: Bot-only server-side meta/body injection must mirror the exact same visibility filters as the public JSON APIs, or it leaks non-public content to crawlers.
---

# SEO dynamic-render visibility gating

For crawlers (isBot) the server injects real meta + JSON-LD + crawlable `bodyContent`
into `<div id="root">` (dynamic rendering, NOT SSR). Every dynamic-meta handler that
resolves an entity by slug MUST re-apply the same publish/visibility predicates the
public JSON API uses before returning meta/body — otherwise a known slug exposes
unpublished/inactive content to search engines.

Concrete predicates (keep in lockstep with the public route handlers):
- course: `isActive && approvalStatus === "approved"`
- service / ebook: `isActive === true`
- trainer: `isActive && isPublished`
- center: `isActive === true`
- category pages: validate `isMarketplaceCategory`; resolve trainers via an active
  offering in that category, centers via an active+approved course whose courseType
  matches (mirror `server/routes/marketplace.ts`).

**Why:** injecting a full crawlable body is a bigger exposure than a bare meta tag —
a missing filter turns "SEO for public pages" into "index our unpublished catalog".
Found during review: the pre-existing course/service/ebook handlers matched by slug
only (`if (course)`), so they had to be tightened when body injection was added.

**How to apply:** any new dynamic-meta handler in `server/seoMeta.ts` and any new URL
group in `server/routes/sitemap.ts` must gate on the same filters, and the sitemap
query must match too (e.g. sitemap course query needs `approvalStatus='approved'`, not
just `isActive`). Private singular routes (/center, /trainer, /dashboard, /passport,
/login, /discover, /adventure) stay in NOINDEX_PREFIXES in `server/index.ts` with
exact-or-prefix matching so they don't catch the public plurals /centers, /trainers.
