/**
 * Pure helpers for the password-reset page (/[lang]/zmena-hesla).
 * No imports, so tests/password-reset.test.mjs can load this file directly.
 */

export const MIN_PASSWORD_LENGTH = 8;

/** Route segment of the page. Analytics and the cookie banner are skipped on it. */
export const PASSWORD_RESET_SEGMENT = "zmena-hesla";

export type PasswordInputError = "too_short" | "mismatch";

/** Client-side checks before calling the API. Length counts code points, not UTF-16 units. */
export function validateNewPassword(
  password: string,
  confirmation: string,
): PasswordInputError | null {
  if (Array.from(password).length < MIN_PASSWORD_LENGTH) return "too_short";
  if (password !== confirmation) return "mismatch";
  return null;
}

/** Reads `token` from a query string such as `?token=abc`. Empty or missing → null. */
export function readResetToken(search: string): string | null {
  const token = new URLSearchParams(search).get("token")?.trim();
  return token ? token : null;
}

/** The query string with `token` removed ("" when nothing else is left). */
export function searchWithoutToken(search: string): string {
  const params = new URLSearchParams(search);
  params.delete("token");
  const rest = params.toString();
  return rest ? `?${rest}` : "";
}

export type ResetOutcome =
  | "success"
  | "expired_token"
  | "weak_password"
  | "rate_limited"
  | "error";

/** Maps the POST /auth/password-reset/confirm response to a UI state. */
export function resetOutcome(status: number, body: unknown): ResetOutcome {
  const detail =
    body && typeof body === "object" && "detail" in body
      ? (body as { detail?: unknown }).detail
      : undefined;

  if (status === 200) {
    const ok = body && typeof body === "object" && (body as { ok?: unknown }).ok === true;
    return ok ? "success" : "error";
  }
  if (status === 429) return "rate_limited";
  if (status === 400) {
    if (detail === "invalid_token" || detail === "expired_token") return "expired_token";
    if (detail === "weak_password") return "weak_password";
  }
  return "error";
}

/** True for paths of the password-reset page, with or without a locale prefix. */
export function isPasswordResetPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return pathname.split("/").includes(PASSWORD_RESET_SEGMENT);
}

/** Loose e-mail check before asking the API to send a reset link. */
export function isPlausibleEmail(value: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim());
}

export type RequestOutcome = "sent" | "rate_limited" | "error";

/**
 * Maps the POST /auth/password-reset/request response to a UI state.
 * The API answers 202 whether or not the account exists, so "sent" never
 * says that it does.
 */
export function requestOutcome(status: number): RequestOutcome {
  if (status === 202 || status === 200) return "sent";
  if (status === 429) return "rate_limited";
  return "error";
}
