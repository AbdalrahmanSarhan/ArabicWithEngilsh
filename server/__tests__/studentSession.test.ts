import { test } from "node:test";
import assert from "node:assert/strict";
import { signSession, parseSession, readCookieFromHeader } from "../utils/studentSession";

const SECRET = "test-secret-please-do-not-use-in-prod";
const OTHER_SECRET = "different-secret";

test("signSession + parseSession round-trip preserves email and expiry", () => {
  const email = "student@example.com";
  const exp = Date.now() + 60_000;
  const token = signSession(email, exp, SECRET);
  const parsed = parseSession(token, SECRET);
  assert.ok(parsed, "token should parse");
  assert.equal(parsed!.email, email);
  assert.equal(parsed!.expiresAt, exp);
});

test("parseSession rejects tokens signed with a different secret", () => {
  const token = signSession("student@example.com", Date.now() + 60_000, SECRET);
  assert.equal(parseSession(token, OTHER_SECRET), null);
});

test("parseSession rejects expired tokens", () => {
  const token = signSession("student@example.com", Date.now() - 1000, SECRET);
  assert.equal(parseSession(token, SECRET), null);
});

test("parseSession rejects tampered signature", () => {
  const token = signSession("student@example.com", Date.now() + 60_000, SECRET);
  const parts = token.split(".");
  // Flip the last char of the signature (replace with a clearly different b64url char)
  const sig = parts[2];
  const flipped = (sig[sig.length - 1] === "A" ? "B" : "A");
  parts[2] = sig.slice(0, -1) + flipped;
  assert.equal(parseSession(parts.join("."), SECRET), null);
});

test("parseSession rejects tampered email", () => {
  const exp = Date.now() + 60_000;
  const token = signSession("alice@example.com", exp, SECRET);
  const parts = token.split(".");
  // Replace email b64 with a different one but keep the original signature.
  parts[0] = Buffer.from("mallory@example.com", "utf8").toString("base64")
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  assert.equal(parseSession(parts.join("."), SECRET), null);
});

test("parseSession rejects malformed input", () => {
  assert.equal(parseSession(null, SECRET), null);
  assert.equal(parseSession("", SECRET), null);
  assert.equal(parseSession("not.a.valid.token", SECRET), null);
  assert.equal(parseSession("only-one-part", SECRET), null);
  assert.equal(parseSession("a.b", SECRET), null);
});

test("parseSession rejects invalid email format inside token", () => {
  // Forge a token whose payload is "not-an-email" — signature will validate,
  // but emailIsValid() must reject it.
  const exp = Date.now() + 60_000;
  const token = signSession("not-an-email", exp, SECRET);
  assert.equal(parseSession(token, SECRET), null);
});

test("readCookieFromHeader extracts the named cookie", () => {
  const header = "foo=1; student_session=abc.def.ghi; bar=2";
  assert.equal(readCookieFromHeader(header, "student_session"), "abc.def.ghi");
  assert.equal(readCookieFromHeader(header, "foo"), "1");
  assert.equal(readCookieFromHeader(header, "missing"), null);
  assert.equal(readCookieFromHeader(undefined, "student_session"), null);
});

test("readCookieFromHeader URL-decodes cookie values", () => {
  const header = "student_session=hello%40world";
  assert.equal(readCookieFromHeader(header, "student_session"), "hello@world");
});
