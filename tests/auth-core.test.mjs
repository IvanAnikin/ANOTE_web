// Run: npm test
// Token helpers behind /api/sync and the web session (src/lib/auth-core.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import { SignJWT } from "jose";
import {
  TokenError,
  bearerToken,
  checkUserForClaims,
  isSameOrigin,
  mintAccessToken,
  signSessionToken,
  userRowFromEntity,
  verifyAccessToken,
  verifySessionToken,
} from "../src/lib/auth-core.ts";

const SECRET = "test-secret-for-unit-tests-only-0123456789";
const OTHER = "another-secret-0123456789-abcdefghijklmnop";
const key = (s) => new TextEncoder().encode(s);
const now = () => Math.floor(Date.now() / 1000);

/** A token shaped like the backend's (auth/service.py _issue). */
function backendToken({ typ = "access", exp = now() + 900, sub = "doc@example.cz", ver = 1, secret = SECRET } = {}) {
  return new SignJWT({ ver, edition: "", typ }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setSubject(sub).setIssuedAt(now()).setExpirationTime(exp).sign(key(secret));
}

async function rejects(promise, code) {
  await assert.rejects(promise, (e) => e instanceof TokenError && e.code === code);
}

test("backend access tokens verify; wrong type, secret or expiry are rejected", async () => {
  const claims = await verifyAccessToken(await backendToken(), SECRET);
  assert.deepEqual({ sub: claims.sub, ver: claims.ver }, { sub: "doc@example.cz", ver: 1 });
  await rejects(verifyAccessToken(await backendToken({ typ: "refresh" }), SECRET), "invalid_token");
  await rejects(verifyAccessToken(await backendToken({ secret: OTHER }), SECRET), "invalid_token");
  await rejects(verifyAccessToken(await backendToken({ exp: now() - 10 }), SECRET), "token_expired");
  await rejects(verifyAccessToken("", SECRET), "missing_token");
  await rejects(verifyAccessToken("garbage.token.here", SECRET), "invalid_token");
});

test("a web session token is not accepted as an access token and vice versa", async () => {
  const session = await signSessionToken({ sub: "doc@example.cz", ver: 3 }, SECRET);
  const c = await verifySessionToken(session, SECRET);
  assert.equal(c.ver, 3);
  await rejects(verifyAccessToken(session, SECRET), "invalid_token");
  await rejects(verifySessionToken(await backendToken(), SECRET), "invalid_token");
});

test("minted access tokens carry the backend's claims", async () => {
  const t = await mintAccessToken({ sub: "doc@example.cz", ver: 2, edition: "dental" }, SECRET);
  const c = await verifyAccessToken(t, SECRET);
  assert.equal(c.ver, 2);
  assert.equal(c.edition, "dental");
});

test("user row checks: exists, enabled, same token_version", () => {
  const row = userRowFromEntity({ rowKey: "doc@example.cz", token_version: { value: "2", type: "Int64" }, display_name: "Dr. X" });
  assert.equal(row.tokenVersion, 2);
  assert.equal(row.disabled, false);
  assert.equal(checkUserForClaims({ sub: "doc@example.cz", ver: 2 }, row), row);
  assert.throws(() => checkUserForClaims({ sub: "doc@example.cz", ver: 1 }, row), TokenError); // password changed
  assert.throws(() => checkUserForClaims({ sub: "doc@example.cz", ver: 2 }, { ...row, disabled: true }), TokenError);
  assert.throws(() => checkUserForClaims({ sub: "doc@example.cz", ver: 2 }, null), TokenError);
  assert.throws(() => checkUserForClaims({ sub: "other@example.cz", ver: 2 }, row), TokenError);
  // Rows created before token_version existed count as version 1.
  assert.equal(userRowFromEntity({ RowKey: "a@b.cz" }).tokenVersion, 1);
});

test("bearer header parsing", () => {
  assert.equal(bearerToken("Bearer abc.def"), "abc.def");
  assert.equal(bearerToken("bearer   xyz "), "xyz");
  assert.equal(bearerToken("Basic abc"), "");
  assert.equal(bearerToken(null), "");
});

test("same-origin guard for cookie writes", () => {
  assert.equal(isSameOrigin("https://anote.anikin.cz", null, "anote.anikin.cz"), true);
  assert.equal(isSameOrigin("https://evil.example", null, "anote.anikin.cz"), false);
  assert.equal(isSameOrigin("null", null, "anote.anikin.cz"), false);
  assert.equal(isSameOrigin(null, "same-origin", "anote.anikin.cz"), true);
  assert.equal(isSameOrigin(null, "cross-site", "anote.anikin.cz"), false);
  assert.equal(isSameOrigin(null, null, "anote.anikin.cz"), false);
});
