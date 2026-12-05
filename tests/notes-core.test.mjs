// Run: npm test
// Pure helpers behind POST /api/sync and the web app notes (src/lib/notes-core.ts).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CHUNK_CHARS,
  MAX_NOTES_PER_SYNC,
  NoteValidationError,
  changedSinceFilter,
  chunkText,
  entityToNote,
  makePreview,
  noteToEntity,
  parseSyncRequest,
  partitionKeyFor,
  shouldAccept,
  toInt,
} from "../src/lib/notes-core.ts";

const base = {
  id: "0b6f1e1c-2d3e-4f50-8a9b-0c1d2e3f4a5b",
  created_at: "2026-12-05T08:00:00.000Z",
  updated_at: "2026-12-05T08:10:00.000Z",
  deleted: false,
  visit_type: "default",
  duration_seconds: 125,
  word_count: 3,
  transcript: "Bolí mě v krku.",
  report: "Lékařská zpráva\n\nNO (Nynější onemocnění):\n- bolest v krku 3 dny",
};

test("chunking keeps text intact and never splits a surrogate pair", () => {
  assert.deepEqual(chunkText(""), []);
  assert.deepEqual(chunkText("abc", 2), ["ab", "c"]);
  const emoji = "a😀b"; // 😀 is two UTF-16 units at indexes 1–2
  const parts = chunkText(emoji, 2);
  assert.deepEqual(parts, ["a", "😀", "b"]);
  for (const p of parts) assert.ok(p.length <= 2);
  const long = "ř".repeat(CHUNK_CHARS * 2 + 5);
  const chunks = chunkText(long);
  assert.equal(chunks.length, 3);
  assert.equal(chunks.join(""), long);
});

test("note → table entity → note round trip, incl. long texts", () => {
  const transcript = "slovo ".repeat(12_000); // 72 000 chars → 3 chunks
  const note = { ...base, transcript };
  const entity = noteToEntity("pk", note, { serverUpdatedAt: "2026-12-05T09:00:00.000Z", source: "mobile" });
  assert.equal(entity.partitionKey, "pk");
  assert.equal(entity.rowKey, base.id);
  assert.equal(entity.transcript_parts, 3);
  assert.equal(entity.report_parts, 1);
  for (let i = 0; i < 3; i++) assert.ok(String(entity[`transcript_${i}`]).length <= CHUNK_CHARS);
  const back = entityToNote(entity);
  assert.deepEqual(back, note);
});

test("tombstones store no text", () => {
  const entity = noteToEntity("pk", { ...base, deleted: true }, { serverUpdatedAt: "x", source: "web" });
  assert.equal(entity.deleted, true);
  assert.equal(entity.transcript_parts, 0);
  assert.equal(entity.report_parts, 0);
  assert.equal(entity.preview, "");
  const back = entityToNote(entity);
  assert.equal(back.deleted, true);
  assert.equal(back.transcript, "");
});

test("Int64 values from the table SDK are read as numbers", () => {
  assert.equal(toInt({ value: "42", type: "Int64" }), 42);
  assert.equal(toInt(7), 7);
  assert.equal(toInt("x"), 0);
});

test("preview skips boilerplate and empty fields", () => {
  const report =
    "Lékařská zpráva\n\nIdentifikace pacienta:\n- Jméno: neuvedeno\n- Datum návštěvy: 05. 12. 2026\n\nNO (Nynější onemocnění):\n- Hlavní problém: bolest v krku\nRA:\n- neuvedeno";
  assert.equal(makePreview(report, "x"), "Hlavní problém: bolest v krku");
  assert.equal(makePreview("Gastroskopie\n\nNález:\n- Jícen bez nálezu\n- Žaludek: eroze", ""), "Jícen bez nálezu · Žaludek: eroze");
  assert.equal(makePreview("Datum: 05. 12. 2026", "Ahoj   světe"), "Ahoj světe");
  assert.ok(makePreview("", "a".repeat(1000)).length <= 240);
});

test("last writer wins on updated_at; ties keep the server copy", () => {
  assert.equal(shouldAccept("2026-12-05T10:00:00Z", null), true);
  assert.equal(shouldAccept("2026-12-05T10:00:01Z", "2026-12-05T10:00:00.000Z"), true);
  assert.equal(shouldAccept("2026-12-05T10:00:00Z", "2026-12-05T10:00:00.000Z"), false);
  assert.equal(shouldAccept("2026-12-05T09:00:00Z", "2026-12-05T10:00:00.000Z"), false);
  // Different offsets, same instant → tie
  assert.equal(shouldAccept("2026-12-05T11:00:00+01:00", "2026-12-05T10:00:00Z"), false);
});

test("sync request validation", () => {
  const ok = parseSyncRequest({ since: null, notes: [base] });
  assert.equal(ok.since, null);
  assert.equal(ok.notes.length, 1);
  assert.equal(ok.notes[0].updated_at, base.updated_at);

  // Mobile sends local times with an offset: normalized to UTC ISO.
  const local = parseSyncRequest({ notes: [{ ...base, updated_at: "2026-12-05T09:10:00.000+01:00" }] });
  assert.equal(local.notes[0].updated_at, "2026-12-05T08:10:00.000Z");

  // Missing updated_at falls back to created_at
  const noUpd = parseSyncRequest({ notes: [{ ...base, updated_at: undefined }] });
  assert.equal(noUpd.notes[0].updated_at, base.created_at);

  const bad = (body, detail, status = 400) =>
    assert.throws(
      () => parseSyncRequest(body),
      (e) => e instanceof NoteValidationError && e.detail === detail && e.status === status,
    );
  bad({ notes: [{ ...base, id: "../../etc" }] }, "invalid_id");
  bad({ notes: [{ ...base, created_at: "yesterday" }] }, "invalid_date");
  bad({ notes: "x" }, "invalid_notes");
  bad({ since: "nope", notes: [] }, "invalid_since");
  bad({ notes: Array.from({ length: MAX_NOTES_PER_SYNC + 1 }, () => base) }, "too_many_notes", 413);
  bad({ notes: [{ ...base, transcript: "x".repeat(400_001) }] }, "note_too_large", 413);
});

test("duplicate ids in one batch: the newest wins", () => {
  const r = parseSyncRequest({
    notes: [
      { ...base, report: "old", updated_at: "2026-12-05T08:00:00Z" },
      { ...base, report: "new", updated_at: "2026-12-05T09:00:00Z" },
    ],
  });
  assert.equal(r.notes.length, 1);
  assert.equal(r.notes[0].report, "new");
});

test("partition key hides the e-mail and ignores case", () => {
  const a = partitionKeyFor("Doctor@Example.cz ");
  assert.equal(a, partitionKeyFor("doctor@example.cz"));
  assert.match(a, /^[0-9a-f]{64}$/);
});

test("changed-since filter escapes quotes", () => {
  assert.equal(changedSinceFilter(null), undefined);
  assert.equal(changedSinceFilter("2026-12-05T08:00:00.000Z"), "server_updated_at gt '2026-12-05T08:00:00.000Z'");
});
