// Run: npm test
// Pure helpers behind /[lang]/zmena-hesla (src/lib/password-reset.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isPasswordResetPath,
  readResetToken,
  resetOutcome,
  searchWithoutToken,
  validateNewPassword,
} from "../src/lib/password-reset.ts";

test("client validation: length ≥ 8 (code points) and match", () => {
  assert.equal(validateNewPassword("short", "short"), "too_short");
  assert.equal(validateNewPassword("1234567", "1234567"), "too_short");
  assert.equal(validateNewPassword("12345678", "12345679"), "mismatch");
  assert.equal(validateNewPassword("12345678", "12345678"), null);
  assert.equal(validateNewPassword("žluťoučký", "žluťoučký"), null);
  assert.equal(validateNewPassword("😀😀😀😀", "😀😀😀😀"), "too_short");
});

test("token is read from the query and stripped from it", () => {
  assert.equal(readResetToken("?token=abc"), "abc");
  assert.equal(readResetToken("?token="), null);
  assert.equal(readResetToken(""), null);
  assert.equal(searchWithoutToken("?token=abc"), "");
  assert.equal(searchWithoutToken("?token=abc&x=1"), "?x=1");
});

test("API responses map to UI states", () => {
  assert.equal(resetOutcome(200, { ok: true }), "success");
  assert.equal(resetOutcome(200, null), "error");
  assert.equal(resetOutcome(400, { detail: "invalid_token" }), "expired_token");
  assert.equal(resetOutcome(400, { detail: "expired_token" }), "expired_token");
  assert.equal(resetOutcome(400, { detail: "weak_password" }), "weak_password");
  assert.equal(resetOutcome(400, { detail: "something_else" }), "error");
  assert.equal(resetOutcome(429, null), "rate_limited");
  assert.equal(resetOutcome(500, null), "error");
});

test("analytics are skipped on the reset route only", () => {
  assert.ok(isPasswordResetPath("/cs/zmena-hesla"));
  assert.ok(isPasswordResetPath("/en/zmena-hesla"));
  assert.ok(isPasswordResetPath("/zmena-hesla"));
  assert.ok(!isPasswordResetPath("/cs/kontakt"));
  assert.ok(!isPasswordResetPath("/cs/clanky/zmena-heslaxyz"));
  assert.ok(!isPasswordResetPath(null));
});

test("reset-link request: e-mail check and API outcome", async () => {
  const { isPlausibleEmail, requestOutcome } = await import("../src/lib/password-reset.ts");
  assert.ok(isPlausibleEmail("olga@example.com"));
  assert.ok(isPlausibleEmail("  olga@example.com "));
  assert.ok(!isPlausibleEmail("olga"));
  assert.ok(!isPlausibleEmail("olga@example"));
  assert.ok(!isPlausibleEmail(""));
  assert.equal(requestOutcome(202), "sent");
  assert.equal(requestOutcome(200), "sent");
  assert.equal(requestOutcome(429), "rate_limited");
  assert.equal(requestOutcome(500), "error");
  assert.equal(requestOutcome(422), "error");
});
