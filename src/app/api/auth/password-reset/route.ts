import type { NextRequest } from "next/server";
import { isSameOrigin } from "@/lib/auth-core";
import { backendUrl, json, publicHost, rateLimited } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ask the backend to e-mail a password-change link. The backend answers the
 * same for unknown addresses (no account probing), and so do we.
 */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request.headers.get("origin"), request.headers.get("sec-fetch-site"), publicHost(request))) {
    return json({ detail: "forbidden_origin" }, { status: 403 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(`reset:${ip}`, 10, 60 * 60 * 1000)) return json({ detail: "rate_limited" }, { status: 429 });

  let email = "";
  try {
    const body = await request.json();
    email = typeof body.email === "string" ? body.email.trim() : "";
  } catch {
    /* fall through */
  }
  if (!email || !email.includes("@")) return json({ detail: "invalid_email" }, { status: 400 });

  const base = backendUrl();
  if (!base) return json({ detail: "auth_not_configured" }, { status: 503 });
  try {
    const res = await fetch(`${base}/auth/password-reset/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
    if (res.status >= 500) return json({ detail: "reset_failed" }, { status: 502 });
  } catch {
    return json({ detail: "network" }, { status: 502 });
  }
  return json({ ok: true }, { status: 202 });
}
