import type { NextRequest } from "next/server";
import { MAX_NOTE_CHARS, visitTypeLabel } from "@/lib/notes-core";
import { authenticate, json } from "@/lib/server/auth";
import { createNote, listNotes } from "@/lib/server/notes-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** List the user's notes (no texts). Optional `q` (preview search) and `type` filters. */
export async function GET(request: NextRequest) {
  const user = await authenticate(request);
  if (user instanceof Response) return user;
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const type = request.nextUrl.searchParams.get("type") ?? "";
  try {
    let notes = await listNotes(user.email);
    if (type) notes = notes.filter((n) => n.visit_type === type);
    if (q) {
      notes = notes.filter(
        (n) => n.preview.toLowerCase().includes(q) || visitTypeLabel(n.visit_type).toLowerCase().includes(q),
      );
    }
    return json({ notes });
  } catch (e) {
    console.error("list notes failed:", (e as Error)?.message);
    return json({ detail: "storage_unavailable" }, { status: 502 });
  }
}

/** Save a note recorded on the web. */
export async function POST(request: NextRequest) {
  const user = await authenticate(request, { write: true });
  if (user instanceof Response) return user;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ detail: "invalid_body" }, { status: 400 });
  }
  const transcript = typeof body.transcript === "string" ? body.transcript : "";
  const report = typeof body.report === "string" ? body.report : "";
  if (!transcript.trim() && !report.trim()) return json({ detail: "empty_note" }, { status: 400 });
  if (transcript.length + report.length > MAX_NOTE_CHARS) return json({ detail: "note_too_large" }, { status: 413 });
  const visit = typeof body.visit_type === "string" && body.visit_type ? body.visit_type.slice(0, 64) : "default";
  const duration = Math.max(0, Math.min(Math.trunc(Number(body.duration_seconds) || 0), 24 * 3600));
  const createdMs = typeof body.created_at === "string" ? Date.parse(body.created_at) : NaN;
  const createdAt =
    Number.isFinite(createdMs) && Math.abs(Date.now() - createdMs) < 7 * 24 * 3600 * 1000
      ? new Date(createdMs).toISOString()
      : undefined;
  try {
    const note = await createNote(user.email, {
      transcript,
      report,
      visit_type: visit,
      duration_seconds: duration,
      created_at: createdAt,
    });
    return json({ id: note.id }, { status: 201 });
  } catch (e) {
    console.error("create note failed:", (e as Error)?.message);
    return json({ detail: "storage_unavailable" }, { status: 502 });
  }
}
