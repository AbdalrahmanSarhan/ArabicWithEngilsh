---
name: Booking capture money-safety (platform-collected PayPal)
description: Invariant for platform-collected PayPal booking capture so a hold can never be deleted mid-charge.
---

# Platform-collected booking capture money-safety

For trainer/booking flows where the platform collects payment via PayPal and a
time slot is held while pending:

**Rule:** the lazy-expiry sweep (`releaseExpiredHolds`) must ONLY act on rows whose
status is `pending`. Before calling PayPal capture, the confirm handler must
atomically move the booking out of `pending` into a transient `capturing` status
(conditional UPDATE `WHERE status='pending'`, proceed only if exactly 1 row
matched). Capture, then finalize `WHERE status='capturing'`. On capture
failure/non-COMPLETED, revert to `pending` with a fresh `expiresAt`.

**Why:** without the lock, a concurrent expiry-release running during the capture
window can delete the pending booking and free its slot while PayPal still
charges the card — student charged with no surviving booking row. Moving the row
to `capturing` (which the sweep ignores) guarantees the row survives the charge.

**How to apply:** any time you add another lazy/scheduled sweep that frees holds,
keep it scoped to `pending` only. Any code path that charges money for a held
slot must first claim the row out of `pending`. A booking stuck in `capturing`
(server crash mid-charge) is intentionally NOT auto-released — reconcile against
PayPal instead (see follow-up "free up slots stuck mid-payment").
`captureOrderById` treats PayPal `ALREADY_CAPTURED` as success so a
double-clicked/retried confirm is idempotent rather than a false 402.
