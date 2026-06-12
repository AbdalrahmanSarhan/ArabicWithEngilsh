---
name: Secure session cookies on localhost
description: Why curl/localhost auth tests fail even when login succeeds
---

Express-session here issues the cookie with `Secure; SameSite=None`. The app
runs behind an HTTPS proxy that sets `X-Forwarded-Proto: https`; with `trust proxy`
enabled, express-session only emits `Set-Cookie` when it believes the connection
is secure.

**Why:** A plain `curl http://localhost:5000/...login` returns 200 with the body
but **no Set-Cookie header**, so follow-up authed requests get 401. This looks like
a broken session when it is just the secure-cookie gate.

**How to apply:** When smoke-testing any session-based auth (admin, center, etc.)
from the shell, pass `-H 'X-Forwarded-Proto: https'` on every request and reuse a
cookie jar (`-c`/`-b`). Real browser traffic goes through the HTTPS proxy so it
works without any change.
