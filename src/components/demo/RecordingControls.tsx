"use client";

import { useCallback, useRef, useState } from "react";
import { Mic, MicOff, RotateCcw, Square, Upload } from "lucide-react";
import { PillButton } from "@/components/ui/Pill";
import type { DemoStatus } from "@/hooks/useDemoSession";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface RecordingControlsProps {
  status: DemoStatus;
  isSupported: boolean;
  elapsedSeconds: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onUpload: (file: File) => void;
  onReset: () => void;
  dict: {
    recordButton: string;
    stopButton: string;
    uploadButton: string;
    newRecordingButton: string;
    timerLabel: string;
    maxDuration: string;
    uploadHint: string;
    dragDropHint: string;
    micDenied: string;
    micPermissionTitle: string;
    unsupportedBrowser: string;
  };
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const MAX_DURATION_DISPLAY = "10:00";
const ACCEPTED_AUDIO = ".mp3,.wav,.m4a,.webm,.ogg";
const ACCEPTED_MIME_TYPES = [
  "audio/mpeg",
  "audio/wav",
  "audio/x-wav",
  "audio/mp4",
  "audio/x-m4a",
  "audio/webm",
  "audio/ogg",
];

const WAVE = [0.45, 0.8, 0.55, 1, 0.65, 0.9, 0.4, 0.75, 0.95, 0.5, 0.7, 0.85, 0.45, 0.6];

/* The record control: a big round button with its label underneath, like the app. */
const recordButton =
  "group mx-auto flex min-w-40 cursor-pointer flex-col items-center gap-3 rounded-[28px] px-4 py-1 disabled:cursor-not-allowed";
const recordCircle =
  "relative grid size-24 place-items-center rounded-full transition-transform duration-300 ease-[var(--ease-out-expo)]";
const recordCircleLive = "group-hover:scale-105 group-active:scale-95";
const tealCircle = "bg-[#3a9688] shadow-[0_16px_36px_-14px_rgba(8,120,110,0.85)]";
const recordLabel = "text-[15px] font-semibold text-ink";

export function RecordingControls({
  status,
  isSupported,
  elapsedSeconds,
  onStartRecording,
  onStopRecording,
  onUpload,
  onReset,
  dict,
}: RecordingControlsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const isIdle = status === "idle";
  const isRecording = status === "recording";
  const isComplete = status === "complete";
  const isError = status === "error";
  const isBusy =
    status === "uploading" ||
    status === "processing" ||
    status === "generating";

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        trackEvent("demo_start", { method: "upload" });
        onUpload(file);
      }
      // Reset input so re-uploading the same file triggers change
      e.target.value = "";
    },
    [onUpload],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);
      if (isBusy || isRecording) return;

      const file = e.dataTransfer.files?.[0];
      if (file && (file.type.startsWith("audio/") || ACCEPTED_MIME_TYPES.includes(file.type))) {
        trackEvent("demo_start", { method: "upload" });
        onUpload(file);
      }
    },
    [isBusy, isRecording, onUpload],
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      if (!isBusy && !isRecording) setIsDragOver(true);
    },
    [isBusy, isRecording],
  );

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  return (
    <div className="space-y-5">
      {/* Record / Stop button */}
      {isRecording ? (
        <button
          type="button"
          className={recordButton}
          onClick={onStopRecording}
          aria-label={dict.stopButton}
        >
          <span
            className={cn(
              recordCircle,
              recordCircleLive,
              "bg-record shadow-[0_16px_36px_-12px_rgba(240,70,60,0.85)]",
            )}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-record opacity-25 motion-safe:animate-ping"
            />
            <Square className="relative size-8 fill-white text-white" aria-hidden="true" />
          </span>
          <span className={recordLabel}>{dict.stopButton}</span>
        </button>
      ) : isComplete || isError ? (
        <button type="button" className={recordButton} onClick={onReset} aria-label={dict.newRecordingButton}>
          <span className={cn(recordCircle, recordCircleLive, tealCircle)}>
            {isError ? (
              <RotateCcw className="size-8 text-white" aria-hidden="true" />
            ) : (
              <Mic className="size-8 text-white" aria-hidden="true" />
            )}
          </span>
          <span className={recordLabel}>{dict.newRecordingButton}</span>
        </button>
      ) : (
        <button
          type="button"
          className={cn(recordButton, !isSupported && "opacity-50")}
          onClick={onStartRecording}
          disabled={!isSupported || isBusy}
          aria-label={dict.recordButton}
        >
          <span className={cn(recordCircle, tealCircle, isIdle && isSupported && recordCircleLive)}>
            {isBusy ? (
              <span
                aria-hidden="true"
                className="size-8 animate-spin rounded-full border-[3px] border-white border-r-transparent"
              />
            ) : (
              <span aria-hidden="true" className="size-9 rounded-full bg-white" />
            )}
          </span>
          <span className={recordLabel}>{dict.recordButton}</span>
        </button>
      )}

      {/* Timer */}
      {isRecording && (
        <div className="text-center" role="timer" aria-live="polite" aria-atomic="true">
          <p
            className="display tabular text-[44px] leading-none text-ink"
            aria-label={`${dict.timerLabel}: ${formatTime(elapsedSeconds)}`}
          >
            {formatTime(elapsedSeconds)}{" "}
            <span className="text-base font-medium tracking-normal text-text-secondary">/ {MAX_DURATION_DISPLAY}</span>
          </p>
          <div className="mx-auto mt-4 flex h-8 max-w-[180px] items-center gap-[3px]" aria-hidden="true">
            {WAVE.map((h, i) => (
              <span
                key={i}
                className="wave-bar w-[4px] flex-1 rounded-full bg-gradient-to-t from-record to-[#ff8a7a]"
                style={{ height: `${h * 100}%`, animationDelay: `${(i % 7) * 110}ms` }}
              />
            ))}
          </div>
          <p className="mt-3 text-[13px] text-text-secondary">{dict.maxDuration}</p>
        </div>
      )}

      {/* Upload with drag-and-drop */}
      {!isRecording && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "rounded-[24px] border-2 border-dashed p-4 text-center transition-[border-color,background-color] duration-300 sm:p-5",
            isDragOver ? "border-primary bg-primary/[0.06]" : "border-ink/15 bg-mist/60",
            isBusy && "cursor-not-allowed opacity-50",
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_AUDIO}
            onChange={handleFileChange}
            className="hidden"
            id="audio-upload"
            aria-label={dict.uploadButton}
          />
          <PillButton
            tone="light"
            className="w-full"
            icon={<Upload className="size-[18px]" aria-hidden="true" />}
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy || isRecording}
            loading={status === "uploading"}
            aria-label={dict.uploadButton}
          >
            {dict.uploadButton}
          </PillButton>
          <p className="mt-3 text-balance text-[13px] leading-snug text-text-secondary">
            {dict.dragDropHint}
          </p>
          <p className="tabular mt-1 text-balance text-[13px] leading-snug text-text-secondary">
            {dict.uploadHint}
          </p>
        </div>
      )}

      {/* Unsupported browser message */}
      {!isSupported && (
        <div
          className="flex gap-3 rounded-[20px] border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"
          role="alert"
        >
          <MicOff className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
          <div>
            <p className="mb-1 font-semibold">{dict.micPermissionTitle}</p>
            <p>{dict.unsupportedBrowser}</p>
          </div>
        </div>
      )}
    </div>
  );
}
