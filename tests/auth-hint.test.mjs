// Run: npm test
// "Signed in" hint for the public pages (src/lib/auth-hint.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SIGNED_IN_HINT_COOKIE,
  SIGNED_IN_HINT_SCRIPT,
  clearSignedInHintCookie,
  hasSignedInHint,
  signedInHintCookie,
} from "../src/lib/auth-hint.ts";
import { signSessionToken, verifySessionToken } from "../src/lib/auth-core.ts";

test("hint cookie is readable by page scripts and scoped like the session", () => {
  const c = signedInHintCookie(2592000, true);
  assert.equal(c, "anote_signed_in=1; Path=/; Max-Age=2592000; SameSite=Lax; Secure");
  assert.doesNotMatch(c, /HttpOnly/i);
  assert.equal(signedInHintCookie(12.7, false), "anote_signed_in=1; Path=/; Max-Age=12; SameSite=Lax");
  assert.equal(signedInHintCookie(-5, false), "anote_signed_in=1; Path=/; Max-Age=0; SameSite=Lax");
  assert.equal(clearSignedInHintCookie(true), "anote_signed_in=; Path=/; Max-Age=0; SameSite=Lax; Secure");
  assert.equal(SIGNED_IN_HINT_COOKIE, "anote_signed_in");
});

test("hint is read only from its own cookie", () => {
  assert.equal(hasSignedInHint("anote_signed_in=1"), true);
  assert.equal(hasSignedInHint("a=b; anote_signed_in=1; c=d"), true);
  assert.equal(hasSignedInHint("anote_signed_in=1;"), true);
  assert.equal(hasSignedInHint(""), false);
  assert.equal(hasSignedInHint(null), false);
  assert.equal(hasSignedInHint("anote_signed_in="), false);
  assert.equal(hasSignedInHint("anote_signed_in=10"), false);
  assert.equal(hasSignedInHint("xanote_signed_in=1"), false);
  assert.equal(hasSignedInHint("anote_session=abc"), false);
});

function runHeadScript(cookie) {
  const attrs = {};
  const listeners = {};
  const documentElement = {
    setAttribute: (k, v) => (attrs[k] = v),
    removeAttribute: (k) => delete attrs[k],
  };
  const document = {
    cookie,
    hidden: false,
    documentElement,
    addEventListener: (e, f) => (listeners[`doc:${e}`] = f),
  };
  const window = { addEventListener: (e, f) => (listeners[`win:${e}`] = f) };
  new Function("document", "window", SIGNED_IN_HINT_SCRIPT)(document, window);
  return { attrs, listeners, document };
}

test("head script marks <html data-auth=in> only with the hint", () => {
  assert.deepEqual(runHeadScript("a=1; anote_signed_in=1").attrs, { "data-auth": "in" });
  assert.deepEqual(runHeadScript("anote_signed_in=10").attrs, {});
  assert.deepEqual(runHeadScript("").attrs, {});
});

test("head script follows sign-out in another tab and back/forward cache", () => {
  const { attrs, listeners, document } = runHeadScript("anote_signed_in=1");
  assert.equal(attrs["data-auth"], "in");
  document.cookie = "";
  listeners["doc:visibilitychange"]();
  assert.equal(attrs["data-auth"], undefined);
  document.cookie = "anote_signed_in=1";
  listeners["win:pageshow"]();
  assert.equal(attrs["data-auth"], "in");
});

test("verified session exposes its expiry for the hint's Max-Age", async () => {
  const secret = "test-secret-for-unit-tests-only-0123456789";
  const now = Math.floor(Date.now() / 1000);
  const token = await signSessionToken({ sub: "doc@example.cz", ver: 1 }, secret, now);
  const claims = await verifySessionToken(token, secret);
  assert.equal(claims.exp, now + 30 * 24 * 60 * 60);
});
