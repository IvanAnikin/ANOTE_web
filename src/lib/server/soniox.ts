import { assignRoles, labelledTranscript, tokensToTurns, type SpeakerTurn } from "@/lib/speakers";

/**
 * Speech-to-text that tells voices apart: Soniox async API, EU region (the
 * audio and transcript stay in the EU). The key is a project key of the EU
 * project, so the global endpoint rejects it.
 *
 * Each call uploads the recording, transcribes it with speaker diarization,
 * reads the result and then deletes both the file and the transcription at
 * Soniox, also when something fails on the way.
 */

const BASE = process.env.SONIOX_BASE_URL || "https://api.eu.soniox.com";
const MODEL = process.env.SONIOX_MODEL || "stt-async-v6";
const POLL_MS = 1000;

export function sonioxConfigured(): boolean {
  return !!process.env.SONIOX_API_KEY;
}

export class SonioxError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

export interface DiarizedTranscript {
  /** Labelled lines ("Lékař: …"), or plain text when only one voice spoke. */
  transcript: string;
  /** How many voices were heard. */
  speakers: number;
  turns: SpeakerTurn[];
}

async function call<T>(path: string, init: RequestInit & { signal: AbortSignal }): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.SONIOX_API_KEY}`, ...(init.headers ?? {}) },
  });
  if (!res.ok) {
    // The body can echo request details; log only the status.
    throw new SonioxError(`soniox ${init.method ?? "GET"} ${path.split("/").slice(0, 3).join("/")} ${res.status}`, res.status);
  }
  return (res.status === 204 ? null : await res.json()) as T;
}

/**
 * Transcribe one recording with speakers. `timeoutMs` bounds the whole job
 * (upload, transcription and download).
 */
export async function transcribeWithSpeakers(
  audio: Blob,
  fileName: string,
  { timeoutMs = 170_000, signal }: { timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<DiarizedTranscript> {
  if (!sonioxConfigured()) throw new SonioxError("soniox not configured");
  const deadline = AbortSignal.timeout(timeoutMs);
  const sig = signal ? AbortSignal.any([signal, deadline]) : deadline;
  // Cleanup must run even after the job timed out or the client left.
  const cleanupSignal = () => AbortSignal.timeout(15_000);

  const form = new FormData();
  form.append("file", audio, fileName);
  const file = await call<{ id: string }>("/v1/files", { method: "POST", body: form, signal: sig });
  let transcriptionId: string | null = null;
  try {
    const job = await call<{ id: string }>("/v1/transcriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        file_id: file.id,
        language_hints: ["cs"],
        enable_speaker_diarization: true,
        // A medical `context` was tried (2026-12): no measurable gain.
      }),
      signal: sig,
    });
    transcriptionId = job.id;
    for (;;) {
      const status = await call<{ status: string; error_message?: string }>(`/v1/transcriptions/${job.id}`, { signal: sig });
      if (status.status === "completed") break;
      if (status.status === "error") throw new SonioxError(`soniox transcription error: ${status.error_message ?? ""}`);
      await new Promise((resolve, reject) => {
        const t = setTimeout(resolve, POLL_MS);
        sig.addEventListener("abort", () => {
          clearTimeout(t);
          reject(sig.reason);
        }, { once: true });
      });
    }
    const result = await call<{ tokens?: { text: string; speaker?: string | null }[] }>(
      `/v1/transcriptions/${job.id}/transcript`,
      { signal: sig },
    );
    const turns = tokensToTurns(result.tokens ?? []);
    const roles = assignRoles(turns);
    return {
      transcript: labelledTranscript(turns, roles),
      speakers: new Set(turns.map((t) => t.speaker)).size,
      turns,
    };
  } finally {
    if (transcriptionId) {
      await call(`/v1/transcriptions/${transcriptionId}`, { method: "DELETE", signal: cleanupSignal() }).catch((e) =>
        console.error("soniox cleanup (transcription) failed:", (e as Error)?.message),
      );
    }
    await call(`/v1/files/${file.id}`, { method: "DELETE", signal: cleanupSignal() }).catch((e) =>
      console.error("soniox cleanup (file) failed:", (e as Error)?.message),
    );
  }
}
