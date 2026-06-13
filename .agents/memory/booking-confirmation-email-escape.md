---
name: Booking confirmation emails escape user input
description: Untrusted booking fields are interpolated into trusted email HTML and must be HTML-escaped.
---

# Booking confirmation emails must escape user-controlled values

`sendBookingConfirmationEmails` (and any similar templated transactional email)
builds HTML by string-interpolating booking fields — `studentName`,
offering/category title, date/time, delivery mode — then sends it as trusted
platform HTML to both the student and the trainer.

**Rule:** HTML-escape every dynamic value before it goes into the email HTML body
(and the intro/greeting lines), not just table cells. Subjects and DB log fields
(`recipientName`) are plain text / headers, not HTML, so they don't need escaping.

**Why:** `studentName` is public, attacker-controllable booking input. Interpolated
raw, a value like `<img src=x onerror=...>` yields HTML/content injection in the
email (phishing links, layout spoofing, tracking pixels) delivered as if from the
platform.

**How to apply:** keep a local `esc()` helper in the email builder and wrap each
interpolated dynamic value. When adding new templated emails that embed
user-provided data, escape at the interpolation site by default.
