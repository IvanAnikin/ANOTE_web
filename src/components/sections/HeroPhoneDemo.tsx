"use client";

import { useCallback, useEffect, useRef } from "react";
import { History, Mic, Plus, RotateCcw, Settings, Square } from "lucide-react";
import { useDemoSession } from "@/hooks/useDemoSession";
import { Phone } from "@/components/ui/Phone";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * The working demo, dressed as the real app's light theme: record on the
 * phone, watch the live transcript, get the report. Same session hook and
 * API routes as /demo.
 */
export function HeroPhoneDemo({ dict, className }: { dict: Dictionary; className?: string }) {
  const t = dict.demoPage;
  const session = useDemoSession();
  const transcriptRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  // Non-blocking backend pre-warm
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/demo/health", { method: "GET", signal: c.signal, cache: "no-store" }).catch(() => {});
    return () => c.abort();
  }, []);

  useEffect(() => {
    if (transcriptRef.current) transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
  }, [session.transcript]);

  useEffect(() => {
    if (reportRef.current) reportRef.current.scrollTop = reportRef.current.scrollHeight;
  }, [session.report]);

  // Analytics: report complete
  const prevReportRef = useRef("");
  useEffect(() => {
    if (
      session.report &&
      session.report !== prevReportRef.current &&
      !session.isGenerating &&
      session.status === "complete"
    ) {
      trackEvent("demo_report_generated", { location: "hero_phone" });
      prevReportRef.current = session.report;
    }
  }, [session.report, session.isGenerating, session.status]);

  const handleStartRecording = useCallback(() => {
    trackEvent("demo_start", { method: "recording", location: "hero_phone" });
    session.startRecording();
  }, [session]);

  const isIdle = session.status === "idle";
  const isRecording = session.status === "recording";
  const isBusy =
    session.status === "uploading" || session.status === "processing" || session.status === "generating";
  const isComplete = session.status === "complete";
  const isError = session.status === "error";

  const statusLabel = isRecording
    ? formatTime(session.elapsedSeconds)
    : isBusy
      ? t.processing
      : isComplete
        ? t.complete
        : "9:41";

  const lines = (widths: string[], tone = "bg-[#dfe7ea]") => (
    <div className="space-y-2.5">
      {widths.map((w, i) => (
        <div key={i} className={cn("h-[7px] rounded-full", tone)} style={{ width: w }} />
      ))}
    </div>
  );

  function screen() {
    if (isIdle) {
      // A labelled sample report until the visitor records their own.
      const sample = [0, 3, 4].map((i) => dict.reportShowcase.reportSections[i]).filter(Boolean);
      return (
        <div className="h-full overflow-hidden [mask-image:linear-gradient(to_bottom,#000_70%,transparent)]">
          <span className="inline-flex rounded-full bg-[#e8f4f2] px-2 py-0.5 text-[10px] font-semibold text-[#2f7f73]">
            {t.sampleLabel}
          </span>
          <div className="mt-2.5 space-y-2.5 text-[10.5px] leading-[1.5] text-[#1d2a2d]">
            {sample.map((s) => (
              <p key={s.title}>
                <span className="block font-semibold">{s.title}</span>
                {s.content}
              </p>
            ))}
          </div>
        </div>
      );
    }
    if (isRecording) {
      return (
        <div ref={transcriptRef} className="no-scrollbar h-full overflow-y-auto">
          {session.transcript ? (
            <p className="whitespace-pre-wrap break-words text-[11px] leading-[1.55] text-[#1d2a2d]">
              {session.transcript}
            </p>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-8 items-center gap-[3px]" aria-hidden="true">
                {[0.5, 0.9, 0.6, 1, 0.7, 0.45, 0.85, 0.55].map((h, i) => (
                  <span
                    key={i}
                    className="wave-bar w-[3px] rounded-full bg-primary"
                    style={{ height: `${h * 100}%`, animationDelay: `${i * 90}ms` }}
                  />
                ))}
              </div>
              <span className="text-[11px] text-[#55666a]">{t.transcriptPlaceholder}</span>
            </div>
          )}
        </div>
      );
    }
    if (isBusy) {
      return (
        <div className="space-y-5">
          <div className="skeleton h-[9px] w-[46%]" />
          <div className="space-y-2.5">
            {["90%", "76%", "84%", "60%"].map((w, i) => (
              <div key={i} className="skeleton h-[7px]" style={{ width: w }} />
            ))}
          </div>
          <p className="text-[11px] text-[#55666a]">{session.status === "generating" ? t.generating : t.processing}</p>
        </div>
      );
    }
    const content = isError ? (session.error ?? "Error") : session.report;
    return (
      <div ref={reportRef} className="no-scrollbar h-full overflow-y-auto">
        <p
          className={cn(
            "whitespace-pre-wrap break-words text-[11px] leading-[1.55]",
            isError ? "text-error" : "text-[#1d2a2d]",
          )}
        >
          {content}
        </p>
      </div>
    );
  }

  function recordButton() {
    const base =
      "relative grid size-[58px] place-items-center rounded-full transition-transform duration-300 active:scale-95 cursor-pointer";
    if (isIdle) {
      return (
        <button
          type="button"
          onClick={session.isSupported ? handleStartRecording : undefined}
          disabled={!session.isSupported}
          aria-label={session.isSupported ? t.recordButton : t.unsupportedBrowser}
          className={cn(
            base,
            "bg-[#3a9688] shadow-[0_12px_28px_-10px_rgba(8,120,110,0.8)] hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-[#3a9688] opacity-30 motion-safe:animate-ping" />
          <span className="relative size-[22px] rounded-full bg-white" />
        </button>
      );
    }
    if (isRecording) {
      return (
        <button
          type="button"
          onClick={session.stopRecording}
          aria-label={t.stopButton}
          className={cn(base, "bg-record shadow-[0_12px_28px_-10px_rgba(240,70,60,0.85)] hover:scale-105")}
        >
          <Square className="size-5 fill-white text-white" />
        </button>
      );
    }
    if (isBusy) {
      return (
        <div className={cn(base, "bg-[#3a9688]/60 cursor-default")} role="status" aria-label={t.processing}>
          <span className="size-5 animate-spin rounded-full border-2 border-white border-r-transparent" />
        </div>
      );
    }
    return (
      <button
        type="button"
        onClick={session.reset}
        aria-label={t.newRecordingButton}
        className={cn(base, "bg-[#3a9688] shadow-[0_12px_28px_-10px_rgba(8,120,110,0.8)] hover:scale-105")}
      >
        {isError ? <RotateCcw className="size-5 text-white" /> : <Mic className="size-5 text-white" />}
      </button>
    );
  }

  return (
    <Phone className={className} topColor="#ffffff">
      <div className="flex h-full flex-col bg-[#f1f5f9]">
        {/* status bar + app bar (white, like the app) */}
        <div className="bg-white px-[7%] pb-3 pt-[5.5%]">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#0f172a]">
            <span className={cn("tabular", isRecording && "text-record")}>
              {isRecording && (
                <span className="mr-1 inline-block size-1.5 rounded-full bg-record align-middle animate-pulse-dot" />
              )}
              {statusLabel}
            </span>
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-[7px] w-[3px] rounded-[1px] bg-current" />
              <span className="h-[9px] w-[3px] rounded-[1px] bg-current" />
              <span className="h-[11px] w-[3px] rounded-[1px] bg-current" />
              <span className="ml-1 h-[9px] w-[18px] rounded-[3px] border border-current p-[1px]">
                <span className="block h-full w-3/4 rounded-[1px] bg-current" />
              </span>
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between text-[#0f172a]">
            <History className="size-[17px]" aria-hidden="true" />
            <span className="wide text-[15px] font-medium tracking-[0.04em]">ANOTE</span>
            <Settings className="size-[17px]" aria-hidden="true" />
          </div>
        </div>

        {/* document card */}
        <div className="mx-[4.5%] mt-3 min-h-0 flex-1 rounded-[18px] border border-[#e2e8f0] bg-white p-4">
          <p className="mb-3 text-[11.5px] font-medium text-[#0f172a]">
            {isRecording ? t.transcriptLabel : t.reportLabel}
          </p>
          <div className="h-[calc(100%-1.75rem)]">{screen()}</div>
        </div>

        {/* bottom controls */}
        <div className="relative px-[6%] pb-[9%] pt-4">
          {isIdle && session.isSupported ? (
            <div className="mb-3 flex h-[26px] justify-center">
              <div className="relative whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-semibold leading-none text-white shadow-[var(--shadow-md)]">
                {t.phoneDemoHint}
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-full -mt-[5px] size-2.5 -translate-x-1/2 rotate-45 bg-ink"
                />
              </div>
            </div>
          ) : (
            <div className="mb-3 flex h-[26px] items-center justify-between">
              <span className="rounded-full border border-[#cbd5e1] px-3 py-1 text-[10.5px] font-medium text-[#3a9688]">
                {t.transcriptLabel}
              </span>
              <span className="size-4 rounded-[4px] border-[1.5px] border-[#475569]" aria-hidden="true" />
            </div>
          )}

          <div className="relative flex items-center justify-center">
            {recordButton()}
            <span
              aria-hidden="true"
              className="absolute left-[calc(50%+46px)] grid size-9 place-items-center rounded-full border border-[#dbe3ea] text-[#475569]"
            >
              <Plus className="size-4" />
            </span>
          </div>
        </div>
      </div>
    </Phone>
  );
}
