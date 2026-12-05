import type { NextRequest } from "next/server";
import { MAX_NOTE_CHARS } from "@/lib/notes-core";
import { authenticate, json } from "@/lib/server/auth";
import { deleteNote, getNote, swapTranscriptRoles, updateReport } from "@/lib/server/notes-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ID_RE = /^[0-9a-f-]{8,64}$/i;

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Ctx) {
  const user = await authenticate(request);
  if (user instanceof Response) return user;
  const { id } = await params;
  if (!ID_RE.test(id)) return json({ detail: "not_found" }, { status: 404 });
  try {
    const note = await getNote(user.email, id);
    return note ? json({ note }) : json({ detail: "not_found" }, { status: 404 });
  } catch (e) {
    console.error("get note failed:", (e as Error)?.message);
    return json({ detail: "storage_unavailable" }, { status: 502 });
  }
}

/**
 * Edit the report text, or `{ "swap_speakers": true }` to swap the doctor and
 * patient labels of the transcript. The transcript's words stay as recorded.
 */
export async function PATCH(request: NextRequest, { params }: Ctx) {
  const user = await authenticate(request, { write: true });
  if (user instanceof Response) return user;
  const { id } = await params;
  if (!ID_RE.test(id)) return json({ detail: "not_found" }, { status: 404 });
  let body: { report?: unknown; swap_speakers?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ detail: "invalid_body" }, { status: 400 });
  }
  if (body?.swap_speakers === true) {
    try {
      const note = await swapTranscriptRoles(user.email, id);
      return note
        ? json({ note: { id: note.id, updated_at: note.updated_at, transcript: note.transcript } })
        : json({ detail: "not_found" }, { status: 404 });
    } catch (e) {
      console.error("swap speakers failed:", (e as Error)?.message);
      return json({ detail: "storage_unavailable" }, { status: 502 });
    }
  }
  const report = body?.report;
  if (typeof report !== "string") return json({ detail: "invalid_report" }, { status: 400 });
  if (report.length > MAX_NOTE_CHARS) return json({ detail: "note_too_large" }, { status: 413 });
  try {
    const note = await updateReport(user.email, id, report);
    return note ? json({ note: { id: note.id, updated_at: note.updated_at } }) : json({ detail: "not_found" }, { status: 404 });
  } catch (e) {
    console.error("update note failed:", (e as Error)?.message);
    return json({ detail: "storage_unavailable" }, { status: 502 });
  }
}

export async function DELETE(request: NextRequest, { params }: Ctx) {
  const user = await authenticate(request, { write: true });
  if (user instanceof Response) return user;
  const { id } = await params;
  if (!ID_RE.test(id)) return json({ detail: "not_found" }, { status: 404 });
  try {
    return (await deleteNote(user.email, id)) ? json({ ok: true }) : json({ detail: "not_found" }, { status: 404 });
  } catch (e) {
    console.error("delete note failed:", (e as Error)?.message);
    return json({ detail: "storage_unavailable" }, { status: 502 });
  }
}
