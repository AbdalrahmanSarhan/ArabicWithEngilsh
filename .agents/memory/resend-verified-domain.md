---
name: Resend verified sender domain
description: Which domain is verified in the user's Resend account and why sender addresses must use it
---
The user's Resend account (key updated July 2026) has only **arwithen.com** verified — NOT arabicwithenglish.com.

**Why:** Resend rejects any send whose from-address domain isn't verified in the account ("domain is not verified" error), which silently broke student OTP login emails.

**How to apply:** Any new email feature must use a from-address @arwithen.com (or the DB email_senders rows, which already use it). Never hardcode arabicwithenglish.com as a sender. The Resend fallback sender lives in the server email service (`getResendClient()`).
