import type { NextRequest } from "next/server";
import { NoteValidationError, parseSyncRequest } from "@/lib/notes-core";
import { authenticate, json, rateLimited } from "@/lib/server/auth";
import { syncNotes } from "@/lib/server/notes-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 8 * 1024 * 1024;

/**
 * Mobile ↔ web sync (contract v1): the app pushes changed notes with its
 * backend access token and gets back what changed on the server since its
 * cursor. Last writer wins on `updated_at`.
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request, { bearerOnly: true });
  if (user instanceof Response) return user;

  if (rateLimited(`sync:${user.email}`, 240, 60 * 60 * 1000)) {
    return json({ detail: "rate_limited" }, { status: 429 });
  }

  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > MAX_BODY_BYTES) return json({ detail: "body_too_large" }, { status: 413 });

  let raw: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return json({ detail: "body_too_large" }, { status: 413 });
    raw = JSON.parse(text);
  } catch {
    return json({ detail: "invalid_json" }, { status: 400 });
  }

  try {
    const parsed = parseSyncRequest(raw);
    const result = await syncNotes(user.email, parsed);
    return json(result);
  } catch (e) {
    if (e instanceof NoteValidationError) return json({ detail: e.detail }, { status: e.status });
    console.error("sync failed:", (e as Error)?.message);
    return json({ detail: "sync_failed" }, { status: 502 });
  }
}
