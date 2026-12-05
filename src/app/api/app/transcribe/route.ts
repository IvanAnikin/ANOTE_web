import type { NextRequest } from "next/server";
import { authenticate, json, rateLimited } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 25 * 1024 * 1024;

/** Whisper picks the decoder from the file extension, so it must match the real format. */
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

function whisperFileName(file: Blob): string {
  const name = file instanceof File ? file.name : "";
  const fromName = name?.split(".").pop()?.toLowerCase();
  if (fromName && KNOWN_EXT.has(fromName)) return `audio.${fromName}`;
  const mimeBase = file.type?.split(";")[0]?.trim().toLowerCase() ?? "";
  return `audio.${EXT_BY_MIME[mimeBase] ?? "webm"}`;
}

/**
 * Speech-to-text for recordings made in the signed-in web app (Azure OpenAI,
 * Sweden Central, same deployment as the mobile app). No prompt: the mobile
 * team saw Whisper repeat even a short prompt during silent stretches.
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request, { write: true });
  if (user instanceof Response) return user;
  if (rateLimited(`app-transcribe:${user.email}`, 600, 60 * 60 * 1000)) {
    return json({ detail: "rate_limited" }, { status: 429 });
  }

  const endpoint = process.env.AZURE_WHISPER_ENDPOINT ?? "";
  const apiKey = process.env.AZURE_WHISPER_KEY ?? "";
  if (!endpoint || !apiKey) return json({ detail: "transcription_not_configured" }, { status: 503 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ detail: "invalid_body" }, { status: 400 });
  }
  const file = form.get("file");
  if (!file || !(file instanceof Blob)) return json({ detail: "no_audio" }, { status: 400 });
  if (file.size > MAX_FILE_SIZE) return json({ detail: "file_too_large" }, { status: 413 });
  const mimeBase = file.type?.split(";")[0]?.trim() ?? "";
  if (mimeBase && !mimeBase.startsWith("audio/") && !mimeBase.startsWith("video/")) {
    return json({ detail: "invalid_audio" }, { status: 400 });
  }

  const azureForm = new FormData();
  azureForm.append("file", file, whisperFileName(file));
  azureForm.append("language", "cs");
  azureForm.append("response_format", "json");

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "api-key": apiKey },
      body: azureForm,
      signal: AbortSignal.timeout(120_000),
    });
    if (!res.ok) {
      console.error("Whisper API error:", res.status);
      return json({ detail: "transcription_failed" }, { status: 502 });
    }
    const data = (await res.json()) as { text?: string };
    return json({ transcript: (data.text ?? "").trim() });
  } catch (e) {
    console.error("Whisper request failed:", (e as Error)?.message);
    return json({ detail: "transcription_failed" }, { status: 502 });
  }
}
