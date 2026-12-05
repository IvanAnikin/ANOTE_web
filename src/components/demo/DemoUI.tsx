"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { useDemoSession } from "@/hooks/useDemoSession";
import { RecordingControls } from "./RecordingControls";
import { VisitTypeSelector } from "./VisitTypeSelector";
import { TranscriptPanel } from "./TranscriptPanel";
import { ReportPanel } from "./ReportPanel";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

interface DemoUIProps {
  dict: Dictionary;
}

type MobileTab = "transcript" | "report";

/** The control deck: a white chip panel holding the record button, upload and visit type. */
const deck =
  "rounded-[32px] border border-[#e8eeee] bg-white p-5 shadow-[var(--shadow-chip)] sm:p-6";
const tab =
  "h-11 flex-1 rounded-full text-[15px] font-semibold transition-colors duration-200 cursor-pointer";
const tabOn = "bg-ink text-white";
const tabOff = "text-text-secondary hover:text-ink";

export function DemoUI({ dict }: DemoUIProps) {
  const t = dict.demoPage;
  const session = useDemoSession();
  const [mobileTab, setMobileTab] = useState<MobileTab>("transcript");

  // Non-blocking backend pre-warm on mount. Errors are swallowed so a
  // failing health ping never surfaces to the user or blocks rendering.
  useEffect(() => {
    const controller = new AbortController();
    trackEvent("demo_page_view");
    fetch("/api/demo/health", {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    }).catch(() => {});
    return () => controller.abort();
  }, []);

  // Track report complete
  const prevReportRef = useRef("");
  useEffect(() => {
    if (
      session.report &&
      session.report !== prevReportRef.current &&
      !session.isGenerating &&
      session.status === "complete"
    ) {
      trackEvent("demo_report_generated");
      prevReportRef.current = session.report;
    }
  }, [session.report, session.isGenerating, session.status, session.visitType]);

  const handleStartRecording = useCallback(() => {
    trackEvent("demo_start", { method: "recording" });
    session.startRecording();
  }, [session]);

  const handleStopRecording = useCallback(() => {
    session.stopRecording();
  }, [session]);

  const visitTypeLabel =
    t.visitTypes[session.visitType as keyof typeof t.visitTypes] ??
    session.visitType;

  return (
    <div className="space-y-6">
      {/* Desktop: control deck on the left, transcript and report on the right */}
      <div className="hidden gap-5 md:grid md:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)]">
        {/* Controls column */}
        <div className={cn(deck, "self-start xl:self-stretch")}>
          <RecordingControls
            status={session.status}
            isSupported={session.isSupported}
            elapsedSeconds={session.elapsedSeconds}
            onStartRecording={handleStartRecording}
            onStopRecording={handleStopRecording}
            onUpload={session.uploadFile}
            onReset={session.reset}
            dict={t}
          />
          <div className="mt-6 border-t border-border pt-6">
            <VisitTypeSelector
              value={session.visitType}
              onChange={session.setVisitType}
              label={t.visitTypeLabel}
              options={t.visitTypes}
              disabled={session.status !== "idle"}
            />
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          {/* Transcript column */}
          <TranscriptPanel
            transcript={session.transcript}
            isTranscribing={session.isTranscribing}
            isRecognizingSpeakers={session.isRecognizingSpeakers}
            onSwapSpeakers={session.status === "complete" ? session.swapSpeakers : undefined}
            swapDisabled={session.isGenerating}
            dict={t}
          />

          {/* Report column */}
          <ReportPanel
            report={session.report}
            isGenerating={session.isGenerating}
            visitType={session.visitType}
            visitTypeLabel={visitTypeLabel}
            dict={t}
            isComplete={session.status === "complete"}
          />
        </div>
      </div>

      {/* Mobile: stacked layout */}
      <div className="md:hidden space-y-5">
        {/* Controls always visible */}
        <div className={deck}>
          <RecordingControls
            status={session.status}
            isSupported={session.isSupported}
            elapsedSeconds={session.elapsedSeconds}
            onStartRecording={handleStartRecording}
            onStopRecording={handleStopRecording}
            onUpload={session.uploadFile}
            onReset={session.reset}
            dict={t}
          />

          <div className="mt-6 border-t border-border pt-6">
            <VisitTypeSelector
              value={session.visitType}
              onChange={session.setVisitType}
              label={t.visitTypeLabel}
              options={t.visitTypes}
              disabled={session.status !== "idle"}
            />
          </div>
        </div>

        {/* Tab switcher */}
        <div
          className="flex rounded-full border border-border bg-white p-1.5 shadow-[var(--shadow-sm)]"
          role="tablist"
          aria-label={`${t.transcriptLabel} / ${t.reportLabel}`}
        >
          <button
            role="tab"
            aria-selected={mobileTab === "transcript"}
            aria-controls="panel-transcript"
            id="tab-transcript"
            className={cn(tab, mobileTab === "transcript" ? tabOn : tabOff)}
            onClick={() => setMobileTab("transcript")}
          >
            {t.transcriptLabel}
          </button>
          <button
            role="tab"
            aria-selected={mobileTab === "report"}
            aria-controls="panel-report"
            id="tab-report"
            className={cn(tab, mobileTab === "report" ? tabOn : tabOff)}
            onClick={() => setMobileTab("report")}
          >
            {t.reportLabel}
          </button>
        </div>

        {/* Active tab content */}
        <div
          id={`panel-${mobileTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${mobileTab}`}
        >
          {mobileTab === "transcript" ? (
            <TranscriptPanel
              transcript={session.transcript}
              isTranscribing={session.isTranscribing}
              isRecognizingSpeakers={session.isRecognizingSpeakers}
              onSwapSpeakers={session.status === "complete" ? session.swapSpeakers : undefined}
              swapDisabled={session.isGenerating}
              dict={t}
            />
          ) : (
            <ReportPanel
              report={session.report}
              isGenerating={session.isGenerating}
              visitType={session.visitType}
              visitTypeLabel={visitTypeLabel}
              dict={t}
              isComplete={session.status === "complete"}
            />
          )}
        </div>
      </div>

      {/* Error message */}
      {session.status === "error" && session.error && (
        <div
          className="flex items-start gap-3 rounded-[20px] border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
          {session.error}
        </div>
      )}

      {/* Disclaimer */}
      <p className="mx-auto max-w-2xl pt-2 text-center text-[13px] leading-relaxed text-text-secondary" role="note">
        {t.disclaimer}
      </p>
    </div>
  );
}
