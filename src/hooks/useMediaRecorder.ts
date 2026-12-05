"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createSpeechVad, type SpeechVad } from "@/lib/speech-vad";

export interface UseMediaRecorderOptions {
  /** Called after each standalone audio segment is recorded */
  onChunk?: (segmentBlob: Blob) => void;
  /**
   * Called when recording stops with the final segment and, with
   * `keepFullRecording`, the whole recording as one file.
   */
  onStop?: (lastSegmentBlob: Blob, fullRecording?: Blob) => void;
  /** Repeating segment duration after any `initialTimeslices` (default 20000) */
  timeslice?: number;
  /** Initial segment durations, in ms, before the repeating `timeslice` */
  initialTimeslices?: readonly number[];
  /**
   * Also record the whole session as one file (a second recorder on the same
   * stream), for the final pass that tells the speakers apart.
   */
  keepFullRecording?: boolean;
}

export interface UseMediaRecorderReturn {
  isRecording: boolean;
  isSupported: boolean;
  elapsedSeconds: number;
  start: () => Promise<void>;
  stop: () => void;
}

export function useMediaRecorder({
  onChunk,
  onStop,
  timeslice = 20_000,
  initialTimeslices = [],
  keepFullRecording = false,
}: UseMediaRecorderOptions = {}): UseMediaRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  // Default to true to avoid hydration mismatch; update client-side in effect
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    setIsSupported(
      typeof navigator !== "undefined" &&
      !!navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== "undefined",
    );
  }, []);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const currentChunksRef = useRef<Blob[]>([]);
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const segmentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const segmentRotationIndexRef = useRef(0);
  const mimeTypeRef = useRef("audio/webm");
  const stoppingRef = useRef(false);
  const vadRef = useRef<SpeechVad | null>(null);
  // The whole session as one file (only with keepFullRecording).
  const fullRecorderRef = useRef<MediaRecorder | null>(null);
  const fullStoppedRef = useRef<Promise<Blob | undefined>>(Promise.resolve(undefined));

  // Keep latest callbacks in refs to avoid stale closures
  const onChunkRef = useRef(onChunk);
  onChunkRef.current = onChunk;
  const onStopRef = useRef(onStop);
  onStopRef.current = onStop;

  // Minimum segment size to be considered valid audio (skip empty/tiny segments)
  const MIN_SEGMENT_BYTES = 1000;

  const cleanup = useCallback(() => {
    if (elapsedTimerRef.current) {
      clearInterval(elapsedTimerRef.current);
      elapsedTimerRef.current = null;
    }
    if (segmentTimerRef.current) {
      clearTimeout(segmentTimerRef.current);
      segmentTimerRef.current = null;
    }
    vadRef.current?.destroy();
    vadRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    mediaRecorderRef.current = null;
    fullRecorderRef.current = null;
  }, []);

  /** Start the whole-session recorder; its file arrives through fullStoppedRef. */
  const startFullRecording = useCallback((stream: MediaStream, mimeType: string) => {
    const chunks: Blob[] = [];
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch {
      fullStoppedRef.current = Promise.resolve(undefined);
      return;
    }
    fullRecorderRef.current = recorder;
    fullStoppedRef.current = new Promise((resolve) => {
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => resolve(chunks.length ? new Blob(chunks, { type: mimeType }) : undefined);
      recorder.onerror = () => resolve(undefined);
    });
    // Collect in pieces so a long session never waits on one huge buffer.
    recorder.start(5_000);
  }, []);

  const scheduleSegmentRotation = useCallback(() => {
    const delay =
      initialTimeslices[segmentRotationIndexRef.current] ?? timeslice;
    segmentRotationIndexRef.current += 1;
    segmentTimerRef.current = setTimeout(() => {
      segmentTimerRef.current = null;
      const recorder = mediaRecorderRef.current;
      if (recorder && recorder.state !== "inactive" && !stoppingRef.current) {
        recorder.stop();
      }
    }, delay);
  }, [initialTimeslices, timeslice]);

  // Start a new recording segment on the existing stream.
  // Each segment produces a standalone, valid audio file.
  const startSegment = useCallback(() => {
    const stream = streamRef.current;
    if (!stream || stoppingRef.current) return;

    currentChunksRef.current = [];
    const mimeType = mimeTypeRef.current;
    const recorder = new MediaRecorder(stream, { mimeType });
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        currentChunksRef.current.push(e.data);
      }
    };

    recorder.onstop = () => {
      const segmentBlob = new Blob(currentChunksRef.current, { type: mimeType });
      if (stoppingRef.current) {
        // User requested final stop — always signal (consumer filters tiny blobs),
        // together with the whole recording once its recorder has flushed.
        // A recorder that never reports back must not hold up the result.
        const full = Promise.race([
          fullStoppedRef.current,
          new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 5_000)),
        ]);
        cleanup();
        setIsRecording(false);
        void full.then((fullBlob) => onStopRef.current?.(segmentBlob, fullBlob));
      } else {
        // Periodic segment rotation — skip tiny/empty segments and, when VAD
        // is enabled, segments where no speech frame was detected.
        const vad = vadRef.current;
        const speechSeen = !vad || vad.disabled || vad.hasSpeech();
        vad?.consume();
        if (segmentBlob.size >= MIN_SEGMENT_BYTES && speechSeen) {
          onChunkRef.current?.(segmentBlob);
        }
        startSegment();
      }
    };

    recorder.start();
    scheduleSegmentRotation();
  }, [cleanup, scheduleSegmentRotation]);

  const start = useCallback(async () => {
    if (mediaRecorderRef.current) return;
    stoppingRef.current = false;

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    // Stop pressed while the permission prompt was open: release the mic and
    // hand the consumer an empty final segment instead of a recorder that
    // never starts while its timer keeps running.
    if (stoppingRef.current) {
      stream.getTracks().forEach((t) => t.stop());
      onStopRef.current?.(new Blob([], { type: "audio/webm" }));
      return;
    }

    streamRef.current = stream;
    setElapsedSeconds(0);

    const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : "audio/webm";
    mimeTypeRef.current = mimeType;

    // Record from the first second. VAD is best-effort and its model and WASM
    // come from a CDN, which can take seconds: awaiting it here lost the
    // opening words and let a Stop pressed meanwhile vanish (the recorder
    // then never started and the timer ran on). Until VAD is ready, segments
    // upload unfiltered, the same fallback as when it fails to load.
    segmentRotationIndexRef.current = 0;
    fullStoppedRef.current = Promise.resolve(undefined);
    if (keepFullRecording) startFullRecording(stream, mimeType);
    startSegment();
    setIsRecording(true);

    void createSpeechVad(stream).then((vad) => {
      if (streamRef.current !== stream || stoppingRef.current) {
        vad.destroy();
        return;
      }
      vadRef.current = vad;
    });

    // Elapsed timer
    elapsedTimerRef.current = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
  }, [cleanup, startSegment, keepFullRecording, startFullRecording]);

  const stop = useCallback(() => {
    // Clear segment rotation first to prevent races
    if (segmentTimerRef.current) {
      clearTimeout(segmentTimerRef.current);
      segmentTimerRef.current = null;
    }
    stoppingRef.current = true;
    const full = fullRecorderRef.current;
    if (full && full.state !== "inactive") full.stop();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }
  }, []);

  return { isRecording, isSupported, elapsedSeconds, start, stop };
}
