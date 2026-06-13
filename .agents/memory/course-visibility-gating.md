---
name: Course public-visibility gating
description: Rule for which course read endpoints are public vs admin and how they must be gated, after the center-managed-courses feature.
---

# Course public-visibility gating

Any **public** course read endpoint MUST filter `isActive = true AND approvalStatus = 'approved'`.
This applies to list and detail routes, including the discount-wrapped variants
(`/api/courses/active`, `/api/courses/with-discounts`, `/api/courses/slug/:slug[/with-discounts]`,
`/api/courses/:id`, and course reads inside `centers.ts` / `marketplace.ts`).

`GET /api/courses` (the bare list) is **admin-only** (`requireAdminAuth`) and intentionally returns
`approvalStatus='approved'` courses including **inactive** ones. It is the admin management grid; all
its consumers are admin pages. Pending/rejected center courses are handled by a separate admin review panel.

**Why:** center-submitted courses can be `pending`/`rejected`/inactive. If a public read forgets either
condition, an unapproved or admin-deactivated course leaks publicly. The bare list must stay admin-only
because the admin needs to see inactive approved courses to re-activate them — gating it by `isActive`
would break admin management, and leaving it unauthenticated leaked inactive courses.

**How to apply:** when adding/auditing any course-returning endpoint, decide public vs admin first.
Public → add both filters explicitly. Admin management → require auth, do not add `isActive` filter.
Course mutations on `/api/center/me/courses` reset to `pending` + `isActive=false`; admin approve sets
`approved` + active, reject sets `rejected` + inactive + `reviewNotes`.
