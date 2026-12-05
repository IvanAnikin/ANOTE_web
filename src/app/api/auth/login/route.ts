import type { NextRequest } from "next/server";
import { SESSION_COOKIE, isSameOrigin, signSessionToken, verifyAccessToken } from "@/lib/auth-core";
import { signedInHintCookie } from "@/lib/auth-hint";
import { backendUrl, json, loadUser, publicHost, rateLimited, sessionCookieOptions } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Web sign-in. The password is checked by the ANOTE backend (same accounts,
 * lockout and rate limits as the mobile app). The backend's refresh token is
 * revoked straight away; the web keeps only its own 30-day session cookie.
 */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request.headers.get("origin"), request.headers.get("sec-fetch-site"), publicHost(request))) {
    return json({ detail: "forbidden_origin" }, { status: 403 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(`login:${ip}`, 20, 15 * 60 * 1000)) {
    return json({ detail: "rate_limited" }, { status: 429 });
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ detail: "invalid_body" }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || !password) return json({ detail: "invalid_credentials" }, { status: 401 });

  const base = backendUrl();
  if (!base || !process.env.WEB_SESSION_SECRET || !process.env.AUTH_JWT_SECRET) {
    return json({ detail: "auth_not_configured" }, { status: 503 });
  }

  let data: { access_token?: string; refresh_token?: string; detail?: string };
  let status: number;
  try {
    const res = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
    status = res.status;
    data = await res.json().catch(() => ({}));
  } catch {
    return json({ detail: "network" }, { status: 502 });
  }

  if (status !== 200 || !data.access_token) {
    const detail = data.detail === "locked" ? "locked" : status === 401 ? "invalid_credentials" : "login_failed";
    return json({ detail }, { status: detail === "locked" ? 429 : status === 401 ? 401 : 502 });
  }

  // The web does not use the backend's refresh token: revoke it now.
  if (data.refresh_token) {
    await fetch(`${base}/auth/logout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: data.refresh_token }),
      signal: AbortSignal.timeout(10_000),
    }).catch(() => {});
  }

  try {
    const claims = await verifyAccessToken(data.access_token, process.env.AUTH_JWT_SECRET);
    const user = await loadUser(claims.sub);
    if (!user || user.disabled) return json({ detail: "invalid_credentials" }, { status: 401 });
    const token = await signSessionToken({ sub: user.email, ver: user.tokenVersion }, process.env.WEB_SESSION_SECRET);
    const response = json({
      user: { email: user.email, display_name: user.displayName, clinic: user.clinic, edition: user.edition },
    });
    const opts = sessionCookieOptions();
    response.headers.append(
      "Set-Cookie",
      `${SESSION_COOKIE}=${token}; Path=${opts.path}; Max-Age=${opts.maxAge}; HttpOnly; SameSite=Lax${opts.secure ? "; Secure" : ""}`,
    );
    // Readable twin for the public pages ("Můj přehled" instead of the demo button).
    response.headers.append("Set-Cookie", signedInHintCookie(opts.maxAge, opts.secure));
    return response;
  } catch (e) {
    console.error("web login failed:", (e as Error)?.message);
    return json({ detail: "login_failed" }, { status: 502 });
  }
}
