"use client";

import { useCallback, useState } from "react";
import { Check, CheckCircle2, Copy, Download, FileText, Loader2 } from "lucide-react";
import { PillButton } from "@/components/ui/Pill";

interface ReportPanelProps {
  report: string;
  isGenerating: boolean;
  visitType: string;
  visitTypeLabel: string;
  dict: {
    reportLabel: string;
    reportPlaceholder: string;
    generating: string;
    copyButton: string;
    downloadButton: string;
    copied: string;
    complete: string;
  };
  isComplete: boolean;
}

export function ReportPanel({
  report,
  isGenerating,
  visitType,
  visitTypeLabel,
  dict,
  isComplete,
}: ReportPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!report) return;
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [report]);

  const handleDownload = useCallback(() => {
    if (!report) return;
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "anote-report.txt";
    a.click();
    URL.revokeObjectURL(url);
  }, [report]);

  return (
    <div className="relative isolate flex h-full flex-col overflow-hidden rounded-[28px] bg-ink text-white shadow-[var(--shadow-xl)]">
      <div
        aria-hidden="true"
        className="absolute -right-28 -top-28 -z-10 size-80 rounded-full bg-[radial-gradient(closest-side,rgba(53,194,212,0.22),transparent)]"
      />
      <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 pb-1 pt-5 sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <h3 className="display-tight text-[22px] text-white" id="report-heading">
            {dict.reportLabel}
          </h3>
          {visitType !== "default" && report && (
            <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-[12px] font-semibold text-white/85">
              {visitTypeLabel}
            </span>
          )}
        </div>
        {isGenerating && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3 py-1.5 text-[13px] font-semibold text-aqua"
            role="status"
          >
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            {dict.generating}
          </span>
        )}
        {isComplete && report && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-3 py-1.5 text-[13px] font-semibold text-emerald-300"
            role="status"
          >
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
            {dict.complete}
          </span>
        )}
      </div>

      <div
        className="min-h-[240px] flex-1 overflow-y-auto px-5 pb-6 pt-3 text-[15px] leading-relaxed text-white/80 sm:px-6 md:min-h-[320px]"
        role="region"
        aria-labelledby="report-heading"
        aria-live="polite"
        aria-atomic="false"
      >
        {report ? (
          <div className="whitespace-pre-wrap break-words animate-fade-in">
            {report.split("\n").map((line, i) => {
              if (
                line.trim() &&
                !line.startsWith(" ") &&
                line.endsWith(":") &&
                line.length < 60
              ) {
                return (
                  <p key={i} className="mt-4 font-semibold text-white first:mt-0">
                    {line}
                  </p>
                );
              }
              if (line.trim() === "") {
                return <br key={i} />;
              }
              return <p key={i}>{line}</p>;
            })}
          </div>
        ) : isGenerating ? (
          <div className="space-y-3 pt-1" aria-hidden="true">
            <div className="h-5 w-48 rounded-lg bg-white/[0.14] motion-safe:animate-pulse" />
            <div className="h-4 w-full rounded-lg bg-white/[0.08] motion-safe:animate-pulse" />
            <div className="h-4 w-5/6 rounded-lg bg-white/[0.08] motion-safe:animate-pulse" />
            <div className="h-4 w-full rounded-lg bg-white/[0.08] motion-safe:animate-pulse" />
            <div className="mt-4 h-5 w-40 rounded-lg bg-white/[0.14] motion-safe:animate-pulse" />
            <div className="h-4 w-full rounded-lg bg-white/[0.08] motion-safe:animate-pulse" />
            <div className="h-4 w-3/4 rounded-lg bg-white/[0.08] motion-safe:animate-pulse" />
          </div>
        ) : (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-4 text-center md:min-h-[280px]">
            <span className="grid size-12 place-items-center rounded-full bg-spectrum text-ink" aria-hidden="true">
              <FileText className="size-5" />
            </span>
            <p className="max-w-[16rem] text-[15px] text-white/65">
              {dict.reportPlaceholder}
            </p>
          </div>
        )}
      </div>

      {report && (
        <div className="flex flex-wrap justify-end gap-2 border-t border-white/10 px-4 py-3 sm:px-5">
          <PillButton
            tone="white"
            onClick={handleCopy}
            icon={
              copied ? (
                <Check className="size-4 text-success" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )
            }
            aria-label={copied ? dict.copied : dict.copyButton}
          >
            {copied ? dict.copied : dict.copyButton}
          </PillButton>
          <PillButton
            tone="onDark"
            onClick={handleDownload}
            icon={<Download className="size-4" aria-hidden="true" />}
            aria-label={dict.downloadButton}
          >
            {dict.downloadButton}
          </PillButton>
        </div>
      )}
    </div>
  );
}
