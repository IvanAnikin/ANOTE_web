import { randomUUID } from "node:crypto";
import { odata } from "@azure/data-tables";
import {
  SUMMARY_COLUMNS,
  changedSinceFilter,
  countWords,
  entityToNote,
  entityToSummary,
  noteToEntity,
  partitionKeyFor,
  shouldAccept,
  type NoteSummary,
  type ParsedSyncRequest,
  type SyncNote,
} from "@/lib/notes-core";
import { isNotFound, notesTable } from "@/lib/server/tables";
import { swapRoles } from "@/lib/speakers";

function nowIso(): string {
  return new Date().toISOString();
}

async function getEntity(pk: string, id: string): Promise<Record<string, unknown> | null> {
  const table = await notesTable();
  try {
    return (await table.getEntity(pk, id)) as Record<string, unknown>;
  } catch (e) {
    if (isNotFound(e)) return null;
    throw e;
  }
}

/** All live (not deleted) notes of a user, newest first, without texts. */
export async function listNotes(email: string): Promise<NoteSummary[]> {
  const table = await notesTable();
  const pk = partitionKeyFor(email);
  const out: NoteSummary[] = [];
  const iter = table.listEntities({
    queryOptions: { filter: odata`PartitionKey eq ${pk}`, select: SUMMARY_COLUMNS },
  });
  for await (const e of iter) {
    if (e.deleted === true) continue;
    out.push(entityToSummary(e as Record<string, unknown>));
  }
  out.sort((a, b) => (a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0));
  return out;
}

/** One live note, or null (missing or deleted). */
export async function getNote(email: string, id: string): Promise<(SyncNote & { source: string }) | null> {
  const e = await getEntity(partitionKeyFor(email), id.toLowerCase());
  if (!e || e.deleted === true) return null;
  return { ...entityToNote(e), source: String(e.source ?? "") };
}

async function write(email: string, note: SyncNote, source: string, serverUpdatedAt: string, deviceId = "") {
  const table = await notesTable();
  // Replace (not merge): a shorter text must not leave stale chunk columns behind.
  await table.upsertEntity(
    noteToEntity(partitionKeyFor(email), note, { serverUpdatedAt, source, deviceId }),
    "Replace",
  );
}

export async function createNote(
  email: string,
  input: { transcript: string; report: string; visit_type: string; duration_seconds: number; created_at?: string },
): Promise<SyncNote> {
  const now = nowIso();
  const note: SyncNote = {
    id: randomUUID(),
    created_at: input.created_at ?? now,
    updated_at: now,
    deleted: false,
    visit_type: input.visit_type,
    duration_seconds: input.duration_seconds,
    word_count: countWords(input.transcript),
    transcript: input.transcript,
    report: input.report,
  };
  await write(email, note, "web", now);
  return note;
}

/** Edit the report from the web. Returns the updated note, or null if gone. */
export async function updateReport(email: string, id: string, report: string): Promise<SyncNote | null> {
  const current = await getNote(email, id);
  if (!current) return null;
  const now = nowIso();
  const note: SyncNote = { ...current, report, updated_at: now };
  await write(email, note, "web", now);
  return note;
}

/**
 * Swap the "Lékař" and "Pacient" labels of the transcript (the words stay as
 * recorded). Returns null when the note does not exist, and the note
 * unchanged when its transcript has no labels to swap.
 */
export async function swapTranscriptRoles(email: string, id: string): Promise<SyncNote | null> {
  const current = await getNote(email, id);
  if (!current) return null;
  const transcript = swapRoles(current.transcript);
  if (transcript === current.transcript) return current;
  const now = nowIso();
  const note: SyncNote = { ...current, transcript, updated_at: now };
  await write(email, note, "web", now);
  return note;
}

/** Delete from the web: keep a tombstone so the phones learn about it on their next sync. */
export async function deleteNote(email: string, id: string): Promise<boolean> {
  const current = await getNote(email, id);
  if (!current) return false;
  const now = nowIso();
  await write(email, { ...current, deleted: true, transcript: "", report: "", updated_at: now }, "web", now);
  return true;
}

export interface SyncResult {
  server_time: string;
  accepted: string[];
  rejected: { id: string; reason: string }[];
  notes: SyncNote[];
}

/** POST /api/sync — see the sync contract (last writer wins on updated_at). */
export async function syncNotes(email: string, req: ParsedSyncRequest): Promise<SyncResult> {
  const table = await notesTable();
  const pk = partitionKeyFor(email);
  // Taken before the writes, so a web edit made meanwhile is still "newer than the cursor".
  const serverTime = nowIso();
  const accepted: string[] = [];
  const rejected: { id: string; reason: string }[] = [];
  const serverCopies = new Map<string, SyncNote>();

  for (const note of req.notes) {
    const existing = await getEntity(pk, note.id);
    if (shouldAccept(note.updated_at, existing ? String(existing.updated_at ?? "") : null)) {
      // server_updated_at = the actual write time (≥ serverTime): another device whose
      // cursor is later than our serverTime still sees this write.
      await write(email, note, "mobile", nowIso(), req.deviceId);
      accepted.push(note.id);
    } else {
      rejected.push({ id: note.id, reason: "older" });
      if (existing) serverCopies.set(note.id, entityToNote(existing));
    }
  }

  const acceptedSet = new Set(accepted);
  const filter = changedSinceFilter(req.since);
  const iter = table.listEntities({
    queryOptions: { filter: filter ? `PartitionKey eq '${pk}' and ${filter}` : odata`PartitionKey eq ${pk}` },
  });
  for await (const e of iter) {
    const note = entityToNote(e as Record<string, unknown>);
    if (acceptedSet.has(note.id)) continue; // the client already has what it just sent
    serverCopies.set(note.id, note);
  }

  return { server_time: serverTime, accepted, rejected, notes: [...serverCopies.values()] };
}
