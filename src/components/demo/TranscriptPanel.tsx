"use client";

import { useCallback, useRef, useState } from "react";
import { AudioLines, Check, Copy, Loader2 } from "lucide-react";
import { PillButton } from "@/components/ui/Pill";
import { SwapRolesButton, TranscriptText } from "@/components/ui/Transcript";
import { canSwapRoles } from "@/lib/speakers";

interface TranscriptPanelProps {
  transcript: string;
  isTranscribing: boolean;
  /** The whole recording is being transcribed with the speakers told apart. */
  isRecognizingSpeakers?: boolean;
  /** Swap "Lékař" and "Pacient" (the report is written again). */
  onSwapSpeakers?: () => void;
  swapDisabled?: boolean;
  dict: {
    transcriptLabel: string;
    transcriptPlaceholder: string;
    transcribing: string;
    recognizingSpeakers: string;
    swapSpeakers: string;
    copyButton: string;
    copied: string;
  };
}

export function TranscriptPanel({
  transcript,
  isTranscribing,
  isRecognizingSpeakers = false,
  onSwapSpeakers,
  swapDisabled = false,
  dict,
}: TranscriptPanelProps) {
  const [copied, setCopied] = useState(false);
  const prevTranscriptRef = useRef("");

  // Track if transcript changed for fade-in effect
  const transcriptChanged = transcript !== prevTranscriptRef.current;
  if (transcriptChanged) {
    prevTranscriptRef.current = transcript;
  }

  const handleCopy = useCallback(async () => {
    if (!transcript) return;
    await navigator.clipboard.writeText(transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [transcript]);

  return (
    <div className="flex h-full flex-col rounded-[28px] border border-border bg-white shadow-[var(--shadow-sm)]">
      <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-5 pb-1 pt-5 sm:px-6">
        <h3 className="display-tight text-[22px] text-ink" id="transcript-heading">
          {dict.transcriptLabel}
        </h3>
        {(isTranscribing || isRecognizingSpeakers) && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-[13px] font-semibold text-primary-dark"
            role="status"
          >
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            {isRecognizingSpeakers ? dict.recognizingSpeakers : dict.transcribing}
          </span>
        )}
      </div>

      <div
        className="min-h-[240px] flex-1 overflow-y-auto px-5 pb-6 pt-3 text-[15px] leading-relaxed text-ink sm:px-6 md:min-h-[320px]"
        role="region"
        aria-labelledby="transcript-heading"
        aria-live="polite"
        aria-atomic="false"
      >
        {transcript ? (
          <TranscriptText text={transcript} className="animate-fade-in" />
        ) : isTranscribing ? (
          <div className="space-y-3 pt-1" aria-hidden="true">
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-5/6" />
            <div className="skeleton h-4 w-4/6" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-3/4" />
          </div>
        ) : (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-4 text-center md:min-h-[280px]">
            <span className="grid size-12 place-items-center rounded-full bg-mist text-primary-dark" aria-hidden="true">
              <AudioLines className="size-5" />
            </span>
            <p className="max-w-[16rem] text-[15px] text-text-secondary">
              {dict.transcriptPlaceholder}
            </p>
          </div>
        )}
      </div>

      {transcript && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3 sm:px-5">
          {onSwapSpeakers && canSwapRoles(transcript) && (
            <SwapRolesButton
              onClick={onSwapSpeakers}
              label={dict.swapSpeakers}
              disabled={swapDisabled}
              className="mr-auto"
            />
          )}
          <PillButton
            tone="light"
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
        </div>
      )}
    </div>
  );
}
