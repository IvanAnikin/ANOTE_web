/**
 * Who said what in a consultation transcript.
 *
 * Speech-to-text with diarization (Soniox) tells voices apart but only
 * numbers them ("1", "2"). This module turns those voices into the roles a
 * report needs and writes the transcript as labelled lines:
 *
 *   Lékař: Dobrý den, co vás trápí?
 *   Pacient: Tři dny mě bolí v krku.
 *
 * The labels match the transcripts the report backend is evaluated on
 * (backend/eval_dataset in ANOTE_mobile). Roles are decided here, on the
 * server, for the web and the phone alike; the mobile app only reads and
 * swaps the labels (lib/services/speaker_roles.dart, keep the format in sync).
 */

export type Role = "doctor" | "patient" | "other";

export const ROLE_LABELS: Record<Role, string> = {
  doctor: "Lékař",
  patient: "Pacient",
  other: "Další osoba",
};

export interface SpeakerTurn {
  speaker: string;
  text: string;
}

export interface LabelledLine {
  role: Role;
  label: string;
  text: string;
}

/** Diarized tokens (each carries its own leading space) → turns per voice. */
export function tokensToTurns(tokens: { text: string; speaker?: string | number | null }[]): SpeakerTurn[] {
  const turns: SpeakerTurn[] = [];
  for (const token of tokens) {
    if (!token.text || /^<\w+>$/.test(token.text.trim())) continue;
    const last = turns[turns.length - 1];
    const speaker = token.speaker != null && token.speaker !== "" ? String(token.speaker) : (last?.speaker ?? "1");
    if (last && last.speaker === speaker) last.text += token.text;
    else turns.push({ speaker, text: token.text });
  }
  return turns
    .map((t) => ({ speaker: t.speaker, text: t.text.replace(/\s+/g, " ").trim() }))
    .filter((t) => t.text);
}

// Words a doctor says (questions, instructions, findings) and words only a
// patient says (addressing the doctor). Matched at the start of each word.
// Measured on 16 recordings with known speakers (2026-12): right in all 16,
// where counting question marks swapped the roles in one.
const DOCTOR_WORD =
  /^(posaďte|pojďte|vyšetř|změř|poslechn|doporuč|předepíš|předepisu|nádech|dýchejte|otevřete|lehněte|ukažte|užíváte|berete|kouříte|pijete|máte|jste|bolí|cítíte|pokračujte|kontrol|upravíme|dávk|nález|tlak|saturac|teplota|puls|diagnóz|výborně|rozumím)/;
const PATIENT_WORD = /^(doktore|doktorko|doktor$|děkuj|mě$|mi$)/;

/**
 * Decide which voice is the doctor (most doctor-like speech per word, among
 * voices with a real share of the talk), which is the patient (the other
 * voice that talks most) and call everyone else "other".
 */
export function assignRoles(turns: SpeakerTurn[]): Record<string, Role> {
  const stats = new Map<string, { doctor: number; patient: number; words: number }>();
  let total = 0;
  for (const turn of turns) {
    const s = stats.get(turn.speaker) ?? { doctor: 0, patient: 0, words: 0 };
    stats.set(turn.speaker, s);
    for (const raw of turn.text.toLowerCase().split(/\s+/)) {
      if (!/[\p{L}\p{N}]/u.test(raw)) continue;
      s.words++;
      total++;
      const bare = raw.replace(/[^\p{L}\p{N}]/gu, "");
      if (raw.endsWith("?") || DOCTOR_WORD.test(raw)) s.doctor++;
      if (PATIENT_WORD.test(bare)) s.patient++;
    }
  }
  const roles: Record<string, Role> = {};
  const voices = [...stats.entries()]; // in order of first appearance
  for (const [speaker] of voices) roles[speaker] = "other";
  if (!voices.length) return roles;

  const score = (s: { doctor: number; patient: number; words: number }) =>
    s.words ? (s.doctor - 2 * s.patient) / s.words : -Infinity;
  const candidates = voices.filter(([, s]) => s.words / total > 0.1);
  const pool = candidates.length ? candidates : voices;
  // Stable sort: on a tie the voice heard first (who usually greets) wins.
  const doctor = [...pool].sort((a, b) => score(b[1]) - score(a[1]))[0][0];
  roles[doctor] = "doctor";

  const rest = voices.filter(([speaker]) => speaker !== doctor).sort((a, b) => b[1].words - a[1].words);
  if (rest.length) roles[rest[0][0]] = "patient";
  return roles;
}

/**
 * Labelled lines, one per turn (neighbouring turns of one role are joined).
 * With a single voice there is nobody to tell apart: plain text, no labels.
 */
export function labelledTranscript(turns: SpeakerTurn[], roles = assignRoles(turns)): string {
  if (new Set(turns.map((t) => t.speaker)).size < 2) return turns.map((t) => t.text).join(" ");
  const lines: { role: Role; text: string }[] = [];
  for (const turn of turns) {
    const role = roles[turn.speaker] ?? "other";
    const last = lines[lines.length - 1];
    if (last && last.role === role) last.text += ` ${turn.text}`;
    else lines.push({ role, text: turn.text });
  }
  return lines.map((l) => `${ROLE_LABELS[l.role]}: ${l.text}`).join("\n");
}

const LABEL_RE = /^(Lékařka|Lékař|Pacientka|Pacient|Další osoba):[ \t]?(.*)$/;

function roleOf(label: string): Role {
  if (label.startsWith("Lékař")) return "doctor";
  if (label.startsWith("Pacient")) return "patient";
  return "other";
}

/**
 * The lines of a labelled transcript, or null when it is plain text (older
 * notes, one voice, on-device transcription): then show it as it is.
 */
export function parseLabelled(text: string): LabelledLine[] | null {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return null;
  const out: LabelledLine[] = [];
  for (const line of lines) {
    const m = LABEL_RE.exec(line);
    if (!m) return null;
    out.push({ role: roleOf(m[1]), label: m[1], text: m[2] });
  }
  return out;
}

/** True when the transcript has both a doctor and a patient line to swap. */
export function canSwapRoles(text: string): boolean {
  const lines = parseLabelled(text);
  return !!lines && lines.some((l) => l.role === "doctor") && lines.some((l) => l.role === "patient");
}

const SWAP: Record<string, string> = {
  Lékař: "Pacient",
  Pacient: "Lékař",
  Lékařka: "Pacientka",
  Pacientka: "Lékařka",
};

/** Swap the doctor and patient labels; the words stay exactly as recorded. */
export function swapRoles(text: string): string {
  if (!parseLabelled(text)) return text;
  return text
    .split("\n")
    .map((line) => {
      const m = /^(\s*)(Lékařka|Lékař|Pacientka|Pacient):/.exec(line);
      return m ? `${m[1]}${SWAP[m[2]]}:${line.slice(m[0].length)}` : line;
    })
    .join("\n");
}
