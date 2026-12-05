import type { NextRequest } from "next/server";
import { authenticate, json, rateLimited } from "@/lib/server/auth";
import { MAX_DIARIZE_BYTES, audioFileName, readAudioUpload } from "@/lib/server/audio-upload";
import { sonioxConfigured, transcribeWithSpeakers } from "@/lib/server/soniox";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 180;

/**
 * The whole consultation, transcribed with the speakers told apart
 * ("Lékař: …", "Pacient: …"), for the signed-in web app and the mobile app
 * (Bearer token). 503 when Soniox is not configured: callers then keep the
 * transcript they already have.
 */
export async function POST(request: NextRequest) {
  const user = await authenticate(request, { write: true });
  if (user instanceof Response) return user;
  if (!sonioxConfigured()) return json({ detail: "diarization_not_configured" }, { status: 503 });
  if (rateLimited(`app-diarize:${user.email}`, 60, 60 * 60 * 1000)) {
    return json({ detail: "rate_limited" }, { status: 429 });
  }
  const upload = await readAudioUpload(request, MAX_DIARIZE_BYTES);
  if (!upload.ok) return json({ detail: upload.code }, { status: upload.status });

  try {
    const result = await transcribeWithSpeakers(upload.file, audioFileName(upload.file), { signal: request.signal });
    return json({ transcript: result.transcript, speakers: result.speakers });
  } catch (e) {
    console.error("Diarize failed:", (e as Error)?.message);
    return json({ detail: "transcription_failed" }, { status: 502 });
  }
}
