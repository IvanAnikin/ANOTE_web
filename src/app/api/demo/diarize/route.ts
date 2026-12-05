import type { NextRequest } from "next/server";
import { isRateLimited } from "@/lib/demo-rate-limit";
import { audioFileName, readAudioUpload } from "@/lib/server/audio-upload";
import { sonioxConfigured, transcribeWithSpeakers } from "@/lib/server/soniox";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 180;

function clientIp(request: NextRequest): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/**
 * Demo: the whole recording, sent once after Stop, transcribed with the
 * speakers told apart ("Lékař: …", "Pacient: …"). 503 when Soniox is not
 * configured; the demo then keeps its live transcript.
 */
export async function POST(request: NextRequest) {
  if (!sonioxConfigured()) {
    return Response.json({ error: "Speaker recognition not configured" }, { status: 503 });
  }
  if (isRateLimited(clientIp(request), "diarize")) {
    return Response.json({ error: "Rate limit exceeded. Try again later." }, { status: 429 });
  }
  const upload = await readAudioUpload(request);
  if (!upload.ok) return Response.json({ error: upload.code }, { status: upload.status });

  try {
    const result = await transcribeWithSpeakers(upload.file, audioFileName(upload.file), { signal: request.signal });
    return Response.json({ transcript: result.transcript, speakers: result.speakers });
  } catch (e) {
    console.error("Demo diarize failed:", (e as Error)?.message);
    return Response.json({ error: "Transcription failed" }, { status: 502 });
  }
}
