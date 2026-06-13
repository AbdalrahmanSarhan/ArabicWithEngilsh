---
name: Demo marketplace centers are seeded unconditionally
description: seedDemoCenters() runs on every boot incl. production on purpose; do not gate it to dev.
---

`seedDemoCenters()` (in `server/utils/seedData.ts`, called from `seedAllData`)
inserts a fixed set of demo marketplace centers (+ their courses) on **every**
boot, in all environments including production. It is idempotent/self-healing:
centers and courses are keyed by unique slug, wrapped per-center in a
transaction, and only missing rows are created.

**Why:** the centers side of the category pages
(`/categories/:category/centers`) was empty, and the user explicitly asked for
demo/placeholder centers so the section is never blank. This is a deliberate
product choice, not a dev-only convenience.

**How to apply:** do NOT "helpfully" gate this seed behind `NODE_ENV !==
'production'` — that would re-empty the live centers listings. If real centers
later replace the demos, remove/replace the demo specs intentionally rather than
env-gating the whole function.
