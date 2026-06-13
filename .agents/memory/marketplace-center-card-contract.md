---
name: Marketplace center card data contract
description: Both center-listing endpoints must return the same center DTO fields because one shared card renders them.
---

`/centers` (`/api/centers`) and the category results page `/categories/:category`
(`/api/marketplace/categories/:category`) render the SAME shared `CenterCard`
(`src/components/marketplace/CenterCard.tsx`). They also share filter primitives
(`src/components/marketplace/filterControls.tsx`).

So both endpoints must populate the same center DTO fields the card reads —
notably `courseCount`, `trainerCount`, `priceRange`. `trainerCount` is the count
of approved `trainerApplications` by `centerId` (category-independent, same on
both endpoints).

**Why:** the two pages previously drifted — different card look and the category
endpoint was missing `trainerCount` — and the user asked to unify them.

**How to apply:** when you add/change a field `CenterCard` displays, update BOTH
endpoints' center DTOs in lockstep, or the cards diverge between the two pages.
