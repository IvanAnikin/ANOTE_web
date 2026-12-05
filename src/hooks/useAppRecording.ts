"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMediaRecorder } from "./useMediaRecorder";

export type RecordingPhase =
  | "idle"
  | "recording"
  | "finishing" // last segments are being transcribed
  | "generating" // report
  | "saving"
  | "error";

const MIN_SEGMENT_BYTES = 1000;
const MIN_WORDS = 4;
const MAX_DURATION_SECONDS = 60 * 60;
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

/** The server picks Whisper's decoder from the file name: name the blob after its real format. */
function uploadName(blob: Blob): string {
  if (blob instanceof File && blob.name) return blob.name;
  const type = blob.type.split(";")[0].trim().toLowerCase();
  const ext =
    type.includes("mp4") || type.includes("m4a") || type.includes("aac")
      ? "m4a"
      : type.includes("ogg")
        ? "ogg"
        : type.includes("wav")
          ? "wav"
          : type.includes("mpeg") || type.includes("mp3")
            ? "mp3"
            : "webm";
  return `audio.${ext}`;
}

class SessionExpired extends Error {}

async function transcribe(blob: Blob): Promise<string> {
  const form = new FormData();
  form.append("file", blob, uploadName(blob));
  const res = await fetch("/api/app/transcribe", { method: "POST", body: form });
  if (res.status === 401) throw new SessionExpired();
  if (!res.ok) throw new Error(`transcribe ${res.status}`);
  const data = (await res.json()) as { transcript?: string };
  return (data.transcript ?? "").trim();
}

/**
 * The whole recording with the speakers told apart ("Lékař: …"), or null
 * when that is not available (not configured, failed): the caller keeps the
 * transcript it has. Only an expired session is thrown.
 */
async function recognizeSpeakers(blob: Blob): Promise<string | null> {
  if (blob.size < MIN_SEGMENT_BYTES) return null;
  let res: Response;
  try {
    const form = new FormData();
    form.append("file", blob, uploadName(blob));
    res = await fetch("/api/app/diarize", { method: "POST", body: form });
  } catch {
    return null;
  }
  if (res.status === 401) throw new SessionExpired();
  if (!res.ok) return null;
  const data = (await res.json().catch(() => ({}))) as { transcript?: string };
  return data.transcript?.trim() || null;
}

async function generateReport(transcript: string, visitType: string): Promise<string> {
  const res = await fetch("/api/app/report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ transcript, visit_type: visitType }),
  });
  if (res.status === 401) throw new SessionExpired();
  if (!res.ok) throw new Error(`report ${res.status}`);
  const data = (await res.json()) as { report?: string };
  return data.report ?? "";
}

async function saveNote(body: {
  transcript: string;
  report: string;
  visit_type: string;
  duration_seconds: number;
  created_at: string;
}): Promise<string> {
  const res = await fetch("/api/notes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 401) throw new SessionExpired();
  if (!res.ok) throw new Error(`save ${res.status}`);
  const data = (await res.json()) as { id: string };
  return data.id;
}

/**
 * Record (or upload) a consultation in the signed-in web app: live transcript
 * from short audio segments, then a report from the backend, then the note is
 * saved to the account. `onSaved(id)` gets the new note id.
 */
export function useAppRecording({ visitType, onSaved }: { visitType: string; onSaved: (id: string) => void }) {
  const [phase, setPhase] = useState<RecordingPhase>("idle");
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingSegments, setPendingSegments] = useState(0);
  const [reportFailed, setReportFailed] = useState(false);
  /** The whole recording is being transcribed with the speakers told apart. */
  const [recognizing, setRecognizing] = useState(false);

  const transcriptRef = useRef("");
  const chainRef = useRef<Promise<void>>(Promise.resolve());
  const failedSegmentsRef = useRef(0);
  const startedAtRef = useRef<string>("");
  const visitTypeRef = useRef(visitType);
  visitTypeRef.current = visitType;
  const onSavedRef = useRef(onSaved);
  onSavedRef.current = onSaved;
  const elapsedRef = useRef(0);

  const fail = useCallback((e: unknown, fallback: string) => {
    if (e instanceof SessionExpired) {
      window.location.assign("/app/prihlaseni");
      return;
    }
    setError(fallback);
    setPhase("error");
  }, []);

  /** Transcribe segments strictly in order, so the text keeps the spoken order. */
  const enqueue = useCallback((blob: Blob) => {
    if (blob.size < MIN_SEGMENT_BYTES) return chainRef.current;
    setPendingSegments((n) => n + 1);
    chainRef.current = chainRef.current.then(async () => {
      try {
        const text = await transcribe(blob);
        if (text) {
          transcriptRef.current = transcriptRef.current ? `${transcriptRef.current} ${text}` : text;
          setTranscript(transcriptRef.current);
        }
      } catch (e) {
        if (e instanceof SessionExpired) throw e;
        failedSegmentsRef.current += 1;
      } finally {
        setPendingSegments((n) => n - 1);
      }
    });
    return chainRef.current;
  }, []);

  const finish = useCallback(
    async (text: string, durationSeconds: number, force = false) => {
      if (!text.trim()) {
        setError("V nahrávce jsme nezachytili žádnou řeč. Zkontrolujte mikrofon a zkuste to znovu.");
        setPhase("error");
        return;
      }
      // A word or two is usually noise that Whisper turned into text, not a consultation.
      if (!force && text.trim().split(/\s+/).length < MIN_WORDS) {
        setError("Nahrávka je moc krátká nebo v ní skoro nic nezaznělo. Můžete nahrávat znovu, nebo zprávu přesto vytvořit.");
        setPhase("error");
        return;
      }
      setPhase("generating");
      let report = "";
      try {
        report = await generateReport(text, visitTypeRef.current);
      } catch (e) {
        if (e instanceof SessionExpired) return fail(e, "");
        setReportFailed(true); // save the transcript anyway; the report can be generated again on the detail page
      }
      setPhase("saving");
      try {
        const id = await saveNote({
          transcript: text,
          report,
          visit_type: visitTypeRef.current,
          duration_seconds: durationSeconds,
          created_at: startedAtRef.current || new Date().toISOString(),
        });
        onSavedRef.current(id);
      } catch (e) {
        fail(e, "Zprávu se nepodařilo uložit. Přepis zůstal na této stránce, zkuste to prosím znovu.");
      }
    },
    [fail],
  );

  const handleStop = useCallback(
    async (lastBlob: Blob, fullRecording?: Blob) => {
      setPhase("finishing");
      // The whole recording goes out at once to tell the speakers apart,
      // while the last live segments finish.
      const speakers = fullRecording ? recognizeSpeakers(fullRecording) : Promise.resolve(null);
      speakers.catch(() => {}); // awaited below; this only marks it handled
      setRecognizing(!!fullRecording);
      let labelled: string | null = null;
      try {
        await enqueue(lastBlob);
        labelled = await speakers;
      } catch (e) {
        setRecognizing(false);
        return fail(e, "");
      }
      setRecognizing(false);
      if (labelled) {
        transcriptRef.current = labelled;
        setTranscript(labelled);
      }
      if (!transcriptRef.current.trim() && failedSegmentsRef.current > 0) {
        setError("Přepis se nepodařil. Zkontrolujte připojení k internetu a zkuste to znovu.");
        setPhase("error");
        return;
      }
      await finish(transcriptRef.current, elapsedRef.current);
    },
    [enqueue, fail, finish],
  );

  const recorder = useMediaRecorder({
    timeslice: 10_000,
    initialTimeslices: [3_000, 4_000, 6_000],
    keepFullRecording: true,
    onChunk: (blob) => {
      enqueue(blob).catch((e) => fail(e, ""));
    },
    onStop: (blob, full) => {
      void handleStop(blob, full);
    },
  });
  elapsedRef.current = recorder.elapsedSeconds;

  useEffect(() => {
    if (recorder.isRecording && recorder.elapsedSeconds >= MAX_DURATION_SECONDS) recorder.stop();
  }, [recorder, recorder.elapsedSeconds, recorder.isRecording]);

  // Leaving the page while recording or processing would lose the note.
  useEffect(() => {
    if (phase === "idle" || phase === "error") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [phase]);

  const start = useCallback(async () => {
    transcriptRef.current = "";
    failedSegmentsRef.current = 0;
    chainRef.current = Promise.resolve();
    startedAtRef.current = new Date().toISOString();
    setTranscript("");
    setError(null);
    setReportFailed(false);
    setPhase("recording");
    try {
      await recorder.start();
    } catch {
      setError("Mikrofon není dostupný. Povolte prohlížeči přístup k mikrofonu a zkuste to znovu.");
      setPhase("error");
    }
  }, [recorder]);

  const stop = useCallback(() => recorder.stop(), [recorder]);

  const upload = useCallback(
    async (file: File) => {
      if (file.size > MAX_UPLOAD_BYTES) {
        setError("Soubor je moc velký. Nahrát jde nejvýš 25 MB.");
        setPhase("error");
        return;
      }
      transcriptRef.current = "";
      startedAtRef.current = new Date().toISOString();
      setTranscript("");
      setError(null);
      setReportFailed(false);
      setPhase("finishing");
      let text = "";
      try {
        setRecognizing(true);
        const labelled = await recognizeSpeakers(file);
        setRecognizing(false);
        text = labelled ?? (await transcribe(file));
      } catch (e) {
        setRecognizing(false);
        return fail(e, "Soubor se nepodařilo přepsat. Podporované formáty jsou MP3, M4A, WAV, WEBM a OGG.");
      }
      transcriptRef.current = text;
      setTranscript(text);
      await finish(text, 0);
    },
    [fail, finish],
  );

  /** Retry after an error: if we already have text, just generate + save again (even if short). */
  const retry = useCallback(async () => {
    if (transcriptRef.current.trim()) {
      setError(null);
      await finish(transcriptRef.current, elapsedRef.current, true);
    } else {
      setError(null);
      setPhase("idle");
    }
  }, [finish]);

  const reset = useCallback(() => {
    transcriptRef.current = "";
    setTranscript("");
    setError(null);
    setPhase("idle");
  }, []);

  return {
    phase,
    transcript,
    error,
    reportFailed,
    pendingSegments,
    recognizing,
    elapsedSeconds: recorder.elapsedSeconds,
    isSupported: recorder.isSupported,
    start,
    stop,
    upload,
    retry,
    reset,
  };
}
