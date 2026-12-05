/**
 * Pure token helpers for the web app (no path-alias or relative imports, so
 * tests/auth-core.test.mjs can load this file directly).
 *
 * Two kinds of HS256 JWT:
 * - backend access tokens (signed with AUTH_JWT_SECRET by the ANOTE backend,
 *   `typ: "access"`, 15 min) — the mobile app sends them to /api/sync, and the
 *   web mints them to call the backend's /report for a signed-in user;
 * - web session tokens (signed with WEB_SESSION_SECRET, `typ: "web"`, 30 days)
 *   kept in the httpOnly `anote_session` cookie.
 * Both carry `sub` (normalized e-mail) and `ver` (the user's token_version), and
 * every request re-checks the users row, so a password change or a disabled
 * account ends all sessions.
 */
import { SignJWT, errors, jwtVerify } from "jose";

export const SESSION_COOKIE = "anote_session";
export const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
export const ACCESS_TTL_SECONDS = 15 * 60;

export type AuthErrorCode = "missing_token" | "invalid_token" | "token_expired";

export class TokenError extends Error {
  code: AuthErrorCode;
  constructor(code: AuthErrorCode) {
    super(code);
    this.code = code;
  }
}

export interface TokenClaims {
  sub: string;
  ver: number;
  edition?: string;
  /** Expiry (seconds since epoch) of a verified token; ignored when signing. */
  exp?: number;
}

function key(secret: string): Uint8Array {
  if (!secret) throw new Error("JWT secret is not configured");
  return new TextEncoder().encode(secret);
}

async function verify(token: string, secret: string, typ: "access" | "web"): Promise<TokenClaims> {
  if (!token) throw new TokenError("missing_token");
  try {
    const { payload } = await jwtVerify(token, key(secret), { algorithms: ["HS256"] });
    if (payload.typ !== typ || typeof payload.sub !== "string" || !payload.sub) {
      throw new TokenError("invalid_token");
    }
    const ver = Number(payload.ver);
    return {
      sub: payload.sub.trim().toLowerCase(),
      ver: Number.isFinite(ver) ? ver : 0,
      edition: typeof payload.edition === "string" ? payload.edition : undefined,
      exp: typeof payload.exp === "number" ? payload.exp : undefined,
    };
  } catch (e) {
    if (e instanceof TokenError) throw e;
    if (e instanceof errors.JWTExpired) throw new TokenError("token_expired");
    throw new TokenError("invalid_token");
  }
}

/** Verify a backend-issued access token (Authorization: Bearer …). */
export function verifyAccessToken(token: string, secret: string): Promise<TokenClaims> {
  return verify(token, secret, "access");
}

/** Verify the web session cookie. */
export function verifySessionToken(token: string, secret: string): Promise<TokenClaims> {
  return verify(token, secret, "web");
}

export function signSessionToken(claims: TokenClaims, secret: string, nowSeconds = Math.floor(Date.now() / 1000)) {
  return new SignJWT({ ver: claims.ver, typ: "web" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(claims.sub)
    .setIssuedAt(nowSeconds)
    .setExpirationTime(nowSeconds + SESSION_TTL_SECONDS)
    .sign(key(secret));
}

/** Same claims the backend puts into its own access tokens (auth/service.py `_issue`). */
export function mintAccessToken(claims: TokenClaims, secret: string, nowSeconds = Math.floor(Date.now() / 1000)) {
  return new SignJWT({ ver: claims.ver, edition: claims.edition ?? "", typ: "access" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(claims.sub)
    .setIssuedAt(nowSeconds)
    .setExpirationTime(nowSeconds + ACCESS_TTL_SECONDS)
    .sign(key(secret));
}

/** The parts of a users-table row the web needs. */
export interface UserRow {
  email: string;
  displayName: string;
  clinic: string;
  edition: string;
  tokenVersion: number;
  disabled: boolean;
}

function num(v: unknown): number {
  if (v && typeof v === "object" && "value" in (v as Record<string, unknown>)) v = (v as { value: unknown }).value;
  const n = typeof v === "string" ? Number.parseInt(v, 10) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : NaN;
}

/** Map a raw `users` table entity (written by the Python backend) to UserRow. */
export function userRowFromEntity(entity: Record<string, unknown> | null | undefined): UserRow | null {
  if (!entity) return null;
  const tv = num(entity.token_version);
  return {
    email: String(entity.rowKey ?? entity.RowKey ?? "").toLowerCase(),
    displayName: typeof entity.display_name === "string" ? entity.display_name : "",
    clinic: typeof entity.clinic === "string" ? entity.clinic : "",
    edition: typeof entity.edition === "string" ? entity.edition : "",
    tokenVersion: Number.isFinite(tv) ? tv : 1,
    disabled: entity.disabled === true || entity.disabled === "true",
  };
}

/** A token is only good while its user exists, is enabled and has the same token_version. */
export function checkUserForClaims(claims: TokenClaims, user: UserRow | null): UserRow {
  if (!user || user.disabled || user.email !== claims.sub || user.tokenVersion !== claims.ver) {
    throw new TokenError("invalid_token");
  }
  return user;
}

/** Bearer token from an Authorization header value ("" when absent). */
export function bearerToken(header: string | null | undefined): string {
  if (!header) return "";
  const m = /^Bearer\s+(.+)$/i.exec(header.trim());
  return m ? m[1].trim() : "";
}

/**
 * CSRF guard for cookie-authenticated writes: the browser's Origin must be this
 * site. `host` is the public host (x-forwarded-host or host).
 */
export function isSameOrigin(origin: string | null, secFetchSite: string | null, host: string | null): boolean {
  if (origin) {
    try {
      return !!host && new URL(origin).host.toLowerCase() === host.toLowerCase();
    } catch {
      return false;
    }
  }
  return secFetchSite === "same-origin";
}
