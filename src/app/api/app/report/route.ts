import type { NextRequest } from "next/server";
import { mintAccessToken } from "@/lib/auth-core";
import { MAX_NOTE_CHARS } from "@/lib/notes-core";
import { authenticate, backendUrl, json, rateLimited } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Report for a signed-in web user. Calls the backend's /report with a
 * short-lived access token minted for this user, so the backend sees the real
 * account (not the shared demo token).
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request, { write: true });
  if (user instanceof Response) return user;
  if (rateLimited(`app-report:${user.email}`, 120, 60 * 60 * 1000)) {
    return json({ detail: "rate_limited" }, { status: 429 });
  }

  let body: { transcript?: unknown; visit_type?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ detail: "invalid_body" }, { status: 400 });
  }
  const transcript = typeof body.transcript === "string" ? body.transcript.trim() : "";
  if (!transcript) return json({ detail: "empty_transcript" }, { status: 400 });
  if (transcript.length > MAX_NOTE_CHARS) return json({ detail: "transcript_too_large" }, { status: 413 });
  const visitType = typeof body.visit_type === "string" && body.visit_type ? body.visit_type : "default";

  const base = backendUrl();
  const secret = process.env.AUTH_JWT_SECRET ?? "";
  if (!base || !secret) return json({ detail: "report_not_configured" }, { status: 503 });

  const token = await mintAccessToken({ sub: user.email, ver: user.tokenVersion, edition: user.edition }, secret);
  const call = () =>
    fetch(`${base}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ transcript, language: "cs", visit_type: visitType }),
      signal: AbortSignal.timeout(180_000),
      cache: "no-store",
    });

  try {
    let res = await call();
    if (res.status >= 500) res = await call(); // one retry for cold starts
    if (!res.ok) {
      console.error("backend /report error:", res.status);
      return json({ detail: "report_failed" }, { status: 502 });
    }
    const data = (await res.json()) as { report?: string };
    return json({ report: data.report ?? "" });
  } catch (e) {
    console.error("backend /report failed:", (e as Error)?.message);
    return json({ detail: "report_failed" }, { status: 502 });
  }
}
