---
name: Benign tsc errors on Express route params
description: Why `tsc --noEmit` reports string|string[] errors in server/routes that are safe to ignore
---

`npx tsc --noEmit` reports many `Argument of type 'string | string[]' is not
assignable to parameter of type 'string'` (TS2345) and `No overload matches`
(TS2769) errors on `req.params.*` / `req.query.*` inside `server/routes/*.ts`
(e.g. centers.ts, adventure.ts, trainers.ts). These come from the Express 5
`@types` `RouteParameters` inference and exist project-wide.

**Why:** The build does NOT run tsc — `dev` uses `tsx watch` and `build` uses
`vite build` (esbuild), neither of which type-checks. So these errors never block
boot or deploy. They are pre-existing noise, not regressions you introduced.

**How to apply:** When adding a new route file, mirror the existing pattern
(`isValidUUID(req.params.id)` guard, then use `req.params.id` directly in Drizzle
`eq(...)`). Do NOT add casts/coercions just to silence tsc — that would diverge
from every other route file. To check whether YOUR change added a real type
regression, diff tsc output against an existing route file (centers.ts) and ignore
the identical string|string[] lines.
