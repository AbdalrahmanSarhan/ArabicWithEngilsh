---
name: Trainer slot uniqueness must be a PARTIAL index
description: Why the unique index on trainer_bookings.slot_id excludes cancelled/expired rows.
---

# trainer_bookings.slot_id uniqueness is partial, not global

The uniqueness guard "one booking per slot" is enforced by a PARTIAL unique index
`idx_trainer_bookings_active_slot ON trainer_bookings(slot_id) WHERE status NOT IN
('cancelled','expired')` — NOT a plain `UNIQUE(slot_id)`.

**Rule:** any status whose flow frees the slot (sets `trainer_time_slots.status='free'`,
`booking_id=null`) must be EXCLUDED from this unique index. Today that is `cancelled`
(admin reject + trainer cancel) and the forward-compatible `expired`. Statuses that
keep the slot (`completed`, `no_show`, and all live ones) stay constrained.

**Why:** a booking is cancelled by setting status='cancelled' and freeing its slot,
but the cancelled ROW is kept for history (it still carries the original slot_id).
With a global `UNIQUE(slot_id)`, the next booking re-claims the now-free slot
(slot update free->booked succeeds) but its INSERT then hits 23505 on the leftover
cancelled row — the booking-create catch maps 23505 to "slot taken", so a freed slot
becomes permanently unbookable. The pending-expiry sweep avoids this only because it
DELETES the pending row; cancel/reject keep the row, so they need the partial index.

**How to apply:** the Drizzle model (`shared/models/trainerBooking.ts`) does NOT
declare `.unique()` on slotId (Drizzle can't express the partial predicate) — the raw
idempotent migration in `server/index.ts` owns it (drops the old global index, creates
the partial one). If you add a new terminal status that frees a slot, add it to the
index's excluded list. Multiple cancelled rows per slot are intentionally allowed.
