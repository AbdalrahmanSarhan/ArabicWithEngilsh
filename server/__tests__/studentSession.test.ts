import { test } from "node:test";
import assert from "node:assert/strict";
import { signSession, parseSession, readCookieFromHeader } from "../utils/studentSession";

const SECRET = "test-secret-please-do-not-use-in-prod";
const OTHER_SECRET = "different-secret";

test("signSession + parseSession round-trip preserves subject and expiry", () => {
  const subject = "session-id-123";
  const exp = Date.now() + 60_000;
  const token = signSession(subject, exp, SECRET);
  const parsed = parseSession(token, SECRET);
  assert.ok(parsed, "token should parse");
  assert.equal(parsed!.subject, subject);
  assert.equal(parsed!.expiresAt, exp);
});

test("signSession works with UUID-shaped subjects (the real-world case)", () => {
  const subject = "550e8400-e29b-41d4-a716-446655440000";
  const exp = Date.now() + 60_000;
  const token = signSession(subject, exp, SECRET);
  const parsed = parseSession(token, SECRET);
  assert.ok(parsed);
  assert.equal(parsed!.subject, subject);
});

test("parseSession rejects tokens signed with a different secret", () => {
  const token = signSession("session-id-123", Date.now() + 60_000, SECRET);
  assert.equal(parseSession(token, OTHER_SECRET), null);
});

test("parseSession rejects expired tokens", () => {
  const token = signSession("session-id-123", Date.now() - 1000, SECRET);
  assert.equal(parseSession(token, SECRET), null);
});

test("parseSession rejects tampered signature", () => {
  const token = signSession("session-id-123", Date.now() + 60_000, SECRET);
  const parts = token.split(".");
  const sig = parts[2];
  const flipped = (sig[sig.length - 1] === "A" ? "B" : "A");
  parts[2] = sig.slice(0, -1) + flipped;
  assert.equal(parseSession(parts.join("."), SECRET), null);
});

test("parseSession rejects tampered subject", () => {
  const exp = Date.now() + 60_000;
  const token = signSession("session-alice", exp, SECRET);
  const parts = token.split(".");
  // Replace subject b64 with a different one but keep the original signature.
  parts[0] = Buffer.from("session-mallory", "utf8").toString("base64")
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

test("signSession refuses empty or oversized subjects", () => {
  assert.throws(() => signSession("", Date.now() + 60_000, SECRET));
  assert.throws(() => signSession("x".repeat(513), Date.now() + 60_000, SECRET));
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
