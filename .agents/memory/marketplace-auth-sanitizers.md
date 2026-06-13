---
name: Marketplace trainer/center auth sanitizers
description: The passwordHash-leak constraint and trainer↔center auth parity for the marketplace self-service login system.
---

# Trainer & Center self-service auth

Trainers and centers each have their own self-service login (loginEmail / passwordHash / lastLoginAt) that mirrors each other almost line-for-line. Trainer auth lives in `server/routes/trainerAuth.ts`, center auth in `server/routes/centerAuth.ts`; admin credential management lives in `trainers.ts` / `centers.ts`.

## Rule: every response path that returns a trainer/center row MUST strip passwordHash
**Why:** the row type includes `passwordHash`; any endpoint that returns a raw row (admin list/detail/create/update, public list/showcase/profile/category, owner `/auth/me` and `/me/profile`, or any future join) leaks the bcrypt hash unless it routes through a sanitizer.
**How to apply:** public paths use `sanitizeTrainerPublic` / `publicTrainer` (and center equivalents); admin paths use `sanitizeTrainerAdmin` / `sanitizeCenterAdmin`. When you add ANY new endpoint returning these entities, wrap the row in the matching sanitizer before `res.json`.

## Rule: trainer/center self-edit is an allow-list, never the raw body
**Why:** owners must not be able to escalate commercial/visibility fields.
**How to apply:** self-edit goes through `buildSelfEditData()` — it copies only profile fields and intentionally omits slug, commission, rating, publish/feature/active/verified flags, sortOrder, center/application links, and credentials. Keep new owner-editable fields inside that builder; admin create/update keep the privileged fields.

## Keep trainer and center in lockstep
Any change to one side (login flow, credentials endpoint contract, lastLoginAt handling, change-password) should be mirrored on the other to avoid drift. Credentials endpoints return `{ hasLogin, loginEmail, lastLoginAt }` on both save and clear (null on clear); login responses return the freshly-updated lastLoginAt.
