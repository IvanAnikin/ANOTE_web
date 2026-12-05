/** Shared checks for audio sent to the speech-to-text routes. */

/** Azure OpenAI transcription takes at most 25 MB per file. */
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
/**
 * Whole recordings for speaker recognition. The phone sends 8 kHz WAV
 * (~0.96 MB a minute), so this covers a visit of about 1 h 40 min; browser
 * recordings (Opus) are far smaller.
 */
export const MAX_DIARIZE_BYTES = 95 * 1024 * 1024;

const EXT_BY_MIME: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/mpga": "mp3",
  "audio/mp4": "m4a",
  "audio/m4a": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "m4a",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/wave": "wav",
  "audio/ogg": "ogg",
  "audio/webm": "webm",
  "video/webm": "webm",
  "video/mp4": "mp4",
};
const KNOWN_EXT = new Set(["mp3", "mp4", "mpeg", "mpga", "m4a", "wav", "webm", "ogg", "flac"]);

/** A neutral file name that keeps the real format (the uploader's own name is not passed on). */
export function audioFileName(file: Blob): string {
  const name = file instanceof File ? file.name : "";
  const fromName = name?.split(".").pop()?.toLowerCase();
  if (fromName && KNOWN_EXT.has(fromName)) return `audio.${fromName}`;
  const mimeBase = file.type?.split(";")[0]?.trim().toLowerCase() ?? "";
  return `audio.${EXT_BY_MIME[mimeBase] ?? "webm"}`;
}

export type AudioUpload = { ok: true; file: Blob } | { ok: false; status: number; code: string };

/** Read the `file` field of a multipart request and check size and type. */
export async function readAudioUpload(request: Request, maxBytes = MAX_AUDIO_BYTES): Promise<AudioUpload> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes + 64 * 1024) return { ok: false, status: 413, code: "file_too_large" };
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return { ok: false, status: 400, code: "invalid_body" };
  }
  const file = form.get("file");
  if (!file || !(file instanceof Blob)) return { ok: false, status: 400, code: "no_audio" };
  if (file.size > maxBytes) return { ok: false, status: 413, code: "file_too_large" };
  const mimeBase = file.type?.split(";")[0]?.trim() ?? "";
  if (mimeBase && !mimeBase.startsWith("audio/") && !mimeBase.startsWith("video/")) {
    return { ok: false, status: 400, code: "invalid_audio" };
  }
  return { ok: true, file };
}
