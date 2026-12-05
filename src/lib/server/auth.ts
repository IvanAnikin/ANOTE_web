import { cache } from "react";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  TokenError,
  bearerToken,
  checkUserForClaims,
  isSameOrigin,
  userRowFromEntity,
  verifyAccessToken,
  verifySessionToken,
  type TokenClaims,
  type UserRow,
} from "@/lib/auth-core";
import { normalizeEmail } from "@/lib/notes-core";
import { USER_PK, isNotFound, usersTable } from "@/lib/server/tables";

export type { UserRow };

export const backendUrl = () => (process.env.ANOTE_BACKEND_URL ?? "").replace(/\/$/, "");
const jwtSecret = () => process.env.AUTH_JWT_SECRET ?? "";
const sessionSecret = () => process.env.WEB_SESSION_SECRET ?? "";

/** JSON response that no cache may store (everything here is personal data). */
export function json(data: unknown, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  headers.set("Cache-Control", "no-store");
  headers.set("X-Robots-Tag", "noindex, nofollow");
  return Response.json(data, { ...init, headers });
}

export async function loadUser(email: string): Promise<UserRow | null> {
  try {
    const entity = await usersTable().getEntity(USER_PK, normalizeEmail(email));
    return userRowFromEntity(entity as Record<string, unknown>);
  } catch (e) {
    if (isNotFound(e)) return null;
    throw e;
  }
}

async function userForClaims(claims: TokenClaims): Promise<UserRow> {
  return checkUserForClaims(claims, await loadUser(claims.sub));
}

/** Signed-in user from the session cookie, or null. Cached per request. */
export const getSessionUser = cache(async (): Promise<UserRow | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    return await userForClaims(await verifySessionToken(token, sessionSecret()));
  } catch (e) {
    if (e instanceof TokenError) return null;
    throw e;
  }
});

/** Public host of this request (behind Cloudflare + Traefik). */
export function publicHost(request: NextRequest): string | null {
  return (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(",")[0].trim() || null;
}

/**
 * Authenticate an API request: a backend access token (mobile app, Bearer) or
 * the web session cookie. Cookie-authenticated writes must come from this site.
 * Returns the user or an error Response.
 */
export async function authenticate(
  request: NextRequest,
  { write = false, bearerOnly = false }: { write?: boolean; bearerOnly?: boolean } = {},
): Promise<UserRow | Response> {
  const bearer = bearerToken(request.headers.get("authorization"));
  try {
    if (bearer) return await userForClaims(await verifyAccessToken(bearer, jwtSecret()));
    if (bearerOnly) throw new TokenError("missing_token");
    const cookie = request.cookies.get(SESSION_COOKIE)?.value;
    if (!cookie) throw new TokenError("missing_token");
    const user = await userForClaims(await verifySessionToken(cookie, sessionSecret()));
    if (
      write &&
      !isSameOrigin(request.headers.get("origin"), request.headers.get("sec-fetch-site"), publicHost(request))
    ) {
      return json({ detail: "forbidden_origin" }, { status: 403 });
    }
    return user;
  } catch (e) {
    if (e instanceof TokenError) return json({ detail: e.code }, { status: 401 });
    console.error("auth check failed:", (e as Error)?.message);
    return json({ detail: "auth_unavailable" }, { status: 503 });
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

/** Simple in-memory per-key rate limit (one container). */
const buckets = new Map<string, { count: number; resetAt: number }>();
export function rateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  b.count += 1;
  return b.count > max;
}
