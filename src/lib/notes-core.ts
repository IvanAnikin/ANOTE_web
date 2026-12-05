/**
 * Pure helpers for synced notes (web app + POST /api/sync).
 *
 * No path-alias or relative imports, so tests/notes-core.test.mjs can load this
 * file directly with `node --experimental-strip-types`.
 *
 * Storage: Azure Table `anotenotes`, PartitionKey = sha256(normalized e-mail),
 * RowKey = note id. A Table string property holds at most 64 KiB (32 768 UTF-16
 * units), so transcript and report are split into `transcript_0..N` /
 * `report_0..N` columns of at most CHUNK_CHARS each.
 */
import { createHash } from "node:crypto";

export const NOTES_TABLE = "anotenotes";
export const CHUNK_CHARS = 30_000;
export const MAX_NOTE_CHARS = 400_000;
export const MAX_NOTES_PER_SYNC = 100;
export const PREVIEW_CHARS = 240;

const ID_RE = /^[0-9a-f-]{8,64}$/i;

export const VISIT_TYPE_LABELS: Record<string, string> = {
  default: "Automatická detekce",
  initial: "Vstupní vyšetření",
  followup: "Kontrolní návštěva",
  gastroscopy: "Gastroskopie",
  colonoscopy: "Koloskopie",
  ultrasound: "Ultrazvuk",
  orthopedic_short: "Ortopedie – krátká",
  orthopedic_extended: "Ortopedie – rozšířená",
  rehabilitation_short: "Rehabilitace – krátká",
  rehabilitation_extended: "Rehabilitace – rozšířená",
  dental_initial: "Stomatologie – vstupní prohlídka",
  dental_general: "Stomatologie – obecný záznam",
};

/** Visit types offered for a new recording on the web, by account edition. */
export function visitTypesForEdition(edition: string | undefined | null): string[] {
  switch ((edition ?? "").toLowerCase()) {
    case "dental":
      return ["dental_general", "dental_initial"];
    case "orthopedic":
      return ["orthopedic_short", "orthopedic_extended"];
    case "rehabilitation":
      return ["rehabilitation_short", "rehabilitation_extended"];
    default:
      return ["default", "initial", "followup", "gastroscopy", "colonoscopy", "ultrasound"];
  }
}

export function visitTypeLabel(visitType: string): string {
  return VISIT_TYPE_LABELS[visitType] ?? "Zpráva";
}

/** Title of a saved note: "Automatická detekce" names the choice, not the result. */
export function noteTitle(visitType: string): string {
  return visitType === "default" || !VISIT_TYPE_LABELS[visitType] ? "Lékařská zpráva" : VISIT_TYPE_LABELS[visitType];
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function partitionKeyFor(email: string): string {
  return createHash("sha256").update(normalizeEmail(email)).digest("hex");
}

/** A note as exchanged with the mobile app (sync contract v1). */
export interface SyncNote {
  id: string;
  created_at: string;
  updated_at: string;
  deleted: boolean;
  visit_type: string;
  duration_seconds: number;
  word_count: number;
  transcript: string;
  report: string;
}

/** List row for the web UI (no full texts). */
export interface NoteSummary {
  id: string;
  created_at: string;
  updated_at: string;
  visit_type: string;
  duration_seconds: number;
  word_count: number;
  preview: string;
  source: string;
}

export type TableEntity = Record<string, unknown> & { partitionKey: string; rowKey: string };

/**
 * Split text into chunks of at most `size` UTF-16 units without cutting a
 * surrogate pair in half (an unpaired surrogate is not valid in Table storage).
 */
export function chunkText(text: string, size = CHUNK_CHARS): string[] {
  if (!text) return [];
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    let end = Math.min(i + size, text.length);
    if (end < text.length) {
      const code = text.charCodeAt(end - 1);
      if (code >= 0xd800 && code <= 0xdbff) end -= 1; // keep the pair together
    }
    chunks.push(text.slice(i, end));
    i = end;
  }
  return chunks;
}

function joinChunks(entity: Record<string, unknown>, prefix: string): string {
  const parts = toInt(entity[`${prefix}_parts`]);
  let out = "";
  for (let i = 0; i < parts; i++) {
    const v = entity[`${prefix}_${i}`];
    if (typeof v === "string") out += v;
  }
  return out;
}

/** Table numbers may come back as plain numbers or `{ value, type: "Int64" }`. */
export function toInt(v: unknown): number {
  if (v && typeof v === "object" && "value" in (v as Record<string, unknown>)) {
    v = (v as { value: unknown }).value;
  }
  const n = typeof v === "string" ? Number.parseInt(v, 10) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? Math.trunc(n) : 0;
}

function toBool(v: unknown): boolean {
  return v === true || v === "true";
}

export function countWords(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/**
 * Short preview for lists: the report body without its boilerplate first lines
 * ("Lékařská zpráva", "Datum: …"), else the transcript.
 */
export function makePreview(report: string, transcript: string): string {
  const titles = new Set(["lékařská zpráva", ...Object.values(VISIT_TYPE_LABELS).map((l) => l.toLowerCase())]);
  const lines = report
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => !titles.has(l.toLowerCase())) // report title line
    .filter((l) => !/^-?\s*datum\b/i.test(l))
    .filter((l) => !/:\s*$/.test(l)) // section headings
    .filter((l) => !/(^[-•]\s*|:\s*)neuvedeno\.?$/i.test(l)) // empty fields
    .map((l) => l.replace(/^[-•*]\s+/, ""));
  const source = lines.length ? lines.join(" · ") : transcript.trim().replace(/\s+/g, " ");
  if (source.length <= PREVIEW_CHARS) return source;
  return `${source.slice(0, PREVIEW_CHARS - 1).trimEnd()}…`;
}

export function noteToEntity(
  partitionKey: string,
  note: SyncNote,
  meta: { serverUpdatedAt: string; source: string; deviceId?: string },
): TableEntity {
  const transcript = note.deleted ? "" : note.transcript;
  const report = note.deleted ? "" : note.report;
  const t = chunkText(transcript);
  const r = chunkText(report);
  const entity: TableEntity = {
    partitionKey,
    rowKey: note.id,
    created_at: note.created_at,
    updated_at: note.updated_at,
    server_updated_at: meta.serverUpdatedAt,
    deleted: note.deleted,
    visit_type: note.visit_type,
    duration_seconds: note.duration_seconds,
    word_count: note.word_count,
    source: meta.source,
    device_id: meta.deviceId ?? "",
    preview: note.deleted ? "" : makePreview(report, transcript),
    transcript_parts: t.length,
    report_parts: r.length,
  };
  t.forEach((c, i) => (entity[`transcript_${i}`] = c));
  r.forEach((c, i) => (entity[`report_${i}`] = c));
  return entity;
}

export function entityToNote(entity: Record<string, unknown>): SyncNote {
  const deleted = toBool(entity.deleted);
  return {
    id: String(entity.rowKey ?? entity.RowKey ?? ""),
    created_at: String(entity.created_at ?? ""),
    updated_at: String(entity.updated_at ?? ""),
    deleted,
    visit_type: String(entity.visit_type ?? "default"),
    duration_seconds: toInt(entity.duration_seconds),
    word_count: toInt(entity.word_count),
    transcript: deleted ? "" : joinChunks(entity, "transcript"),
    report: deleted ? "" : joinChunks(entity, "report"),
  };
}

export function entityToSummary(entity: Record<string, unknown>): NoteSummary {
  return {
    id: String(entity.rowKey ?? entity.RowKey ?? ""),
    created_at: String(entity.created_at ?? ""),
    updated_at: String(entity.updated_at ?? ""),
    visit_type: String(entity.visit_type ?? "default"),
    duration_seconds: toInt(entity.duration_seconds),
    word_count: toInt(entity.word_count),
    preview: String(entity.preview ?? ""),
    source: String(entity.source ?? ""),
  };
}

/** Columns needed for list rows (keeps list queries small). */
export const SUMMARY_COLUMNS = [
  "RowKey",
  "created_at",
  "updated_at",
  "deleted",
  "visit_type",
  "duration_seconds",
  "word_count",
  "preview",
  "source",
];

function isoOrNull(v: unknown): string | null {
  if (typeof v !== "string" || !v) return null;
  const ms = Date.parse(v);
  return Number.isFinite(ms) ? new Date(ms).toISOString() : null;
}

export class NoteValidationError extends Error {
  detail: string;
  status: number;
  constructor(detail: string, status = 400) {
    super(detail);
    this.detail = detail;
    this.status = status;
  }
}

/** Validate and normalize one incoming note (throws NoteValidationError). */
export function parseIncomingNote(raw: unknown): SyncNote {
  if (!raw || typeof raw !== "object") throw new NoteValidationError("invalid_note");
  const n = raw as Record<string, unknown>;
  const id = typeof n.id === "string" ? n.id.trim().toLowerCase() : "";
  if (!ID_RE.test(id)) throw new NoteValidationError("invalid_id");
  const created = isoOrNull(n.created_at);
  const updated = isoOrNull(n.updated_at) ?? created;
  if (!created || !updated) throw new NoteValidationError("invalid_date");
  const deleted = n.deleted === true;
  const transcript = typeof n.transcript === "string" ? n.transcript : "";
  const report = typeof n.report === "string" ? n.report : "";
  if (!deleted && transcript.length + report.length > MAX_NOTE_CHARS) {
    throw new NoteValidationError("note_too_large", 413);
  }
  const visit = typeof n.visit_type === "string" && n.visit_type.trim() ? n.visit_type.trim().slice(0, 64) : "default";
  const clampInt = (v: unknown) => Math.min(Math.max(toInt(v), 0), 10_000_000);
  return {
    id,
    created_at: created,
    updated_at: updated,
    deleted,
    visit_type: visit,
    duration_seconds: clampInt(n.duration_seconds),
    word_count: deleted ? 0 : n.word_count === undefined ? countWords(transcript) : clampInt(n.word_count),
    transcript: deleted ? "" : transcript,
    report: deleted ? "" : report,
  };
}

export interface ParsedSyncRequest {
  deviceId: string;
  since: string | null;
  notes: SyncNote[];
}

export function parseSyncRequest(raw: unknown): ParsedSyncRequest {
  if (!raw || typeof raw !== "object") throw new NoteValidationError("invalid_body");
  const b = raw as Record<string, unknown>;
  const list = b.notes === undefined || b.notes === null ? [] : b.notes;
  if (!Array.isArray(list)) throw new NoteValidationError("invalid_notes");
  if (list.length > MAX_NOTES_PER_SYNC) throw new NoteValidationError("too_many_notes", 413);
  let since: string | null = null;
  if (b.since !== undefined && b.since !== null && b.since !== "") {
    since = isoOrNull(b.since);
    if (!since) throw new NoteValidationError("invalid_since");
  }
  const deviceId = typeof b.device_id === "string" ? b.device_id.slice(0, 64) : "";
  const notes = list.map(parseIncomingNote);
  // The same id twice in one batch: keep the newest.
  const byId = new Map<string, SyncNote>();
  for (const n of notes) {
    const prev = byId.get(n.id);
    if (!prev || n.updated_at > prev.updated_at) byId.set(n.id, n);
  }
  return { deviceId, since, notes: [...byId.values()] };
}

/**
 * Last writer wins on `updated_at`: the incoming copy replaces the stored one
 * only when it is strictly newer. Ties keep the server copy.
 */
export function shouldAccept(incomingUpdatedAt: string, existingUpdatedAt: string | null | undefined): boolean {
  if (!existingUpdatedAt) return true;
  const a = Date.parse(incomingUpdatedAt);
  const b = Date.parse(existingUpdatedAt);
  if (!Number.isFinite(b)) return true;
  return a > b;
}

/** OData filter for notes changed on the server after `since` (ISO strings sort chronologically). */
export function changedSinceFilter(since: string | null): string | undefined {
  if (!since) return undefined;
  return `server_updated_at gt '${since.replace(/'/g, "''")}'`;
}
