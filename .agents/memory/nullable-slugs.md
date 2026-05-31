---
name: Nullable slugs
description: courses.slug and centers.slug are nullable; link href guards are required
---

In this codebase, `courses.slug` and `centers.slug` are nullable. Rendering a
link like `to={`/courses/${slug}`}` or `to={`/centers/${slug}`}` without a guard
produces broken `/courses/undefined` or `/centers/undefined` URLs.

**Rule:** Always guard slug-based links with a truthiness check, e.g.
`{course.slug && (<Link to={`/courses/${course.slug}`}>…</Link>)}`. For list
pages, filter out slug-less records before rendering linked cards.

**Why:** Two separate architect review findings flagged broken links from
slug-less courses/centers during the centers-marketplace build. Public marketplace
data can include records that have no slug yet.

**How to apply:** Whenever building a card/list/badge that links to a course or
center detail page, confirm the slug exists first (Welcome cards, CoursePage hero,
CentersPage grid, CenterProfilePage course cards all do this).
