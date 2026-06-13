---
name: trainers.ts / repo build & typecheck reality
description: Why tsc errors in server/routes/trainers.ts (and similar) don't block, and how this app is actually built/run.
---

# Build & typecheck reality for this repo

`server/routes/trainers.ts` (and other server route files) emit many tsc errors
under `npx tsc --noEmit`: `Argument of type 'string | string[]' is not
assignable to 'string'` on `req.params.id`, and Drizzle `eq()` overload
complaints. These appear at dozens of untouched lines — they are a **pre-existing
systemic pattern**, not regressions from any one change.

**Why they don't block anything:**
- The app runs via `tsx watch server/index.ts` (esbuild — strips types, no type
  check) — see the `dev` npm script.
- The build is `vite build` (frontend only; esbuild). There is **no** `check` /
  `typecheck` npm script and the backend is never tsc-compiled in CI/build.

**How to apply:** Don't try to "fix" the whole file's tsc noise as part of a
feature task. To verify your own work, run `npx tsc --noEmit` and grep for **your
changed files only** (frontend `.tsx` should be clean). When matching the
existing style in server routes, follow the established `req.params.id` +
`eq(table.col, req.params.id)` pattern already used throughout the file rather
than inventing a stricter pattern.
