"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, FileAudio, Mic, Square } from "lucide-react";
import { TranscriptText } from "@/components/ui/Transcript";
import { useAppRecording, type RecordingPhase } from "@/hooks/useAppRecording";
import { visitTypeLabel } from "@/lib/notes-core";
import { cn } from "@/lib/utils";

const WAVE = [0.45, 0.8, 0.55, 1, 0.65, 0.9, 0.4, 0.75, 0.95, 0.5, 0.7, 0.85, 0.45, 0.6];
const ACCEPT = ".mp3,.wav,.m4a,.webm,.ogg,audio/*";

function clock(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

const STEPS: { phase: RecordingPhase; label: string }[] = [
  { phase: "finishing", label: "Dokončuji přepis" },
  { phase: "generating", label: "Píšu zprávu" },
  { phase: "saving", label: "Ukládám do účtu" },
];

export function NewRecording({ visitTypes }: { visitTypes: string[] }) {
  const router = useRouter();
  const [visitType, setVisitType] = useState(visitTypes[0] ?? "default");
  const fileRef = useRef<HTMLInputElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const rec = useAppRecording({
    visitType,
    onSaved: (id) => router.push(`/app/zpravy/${id}`),
  });

  const recording = rec.phase === "recording";
  const processing = rec.phase === "finishing" || rec.phase === "generating" || rec.phase === "saving";
  const busy = recording || processing;

  // Keep the newest words in view.
  useEffect(() => {
    const el = transcriptRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [rec.transcript]);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
      {/* Controls */}
      <section className="flex min-w-0 flex-col gap-6 rounded-[32px] border border-border bg-white p-6 shadow-[var(--shadow-sm)] sm:p-8">
        <fieldset disabled={busy} className="min-w-0">
          <legend className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-text-secondary">Typ zprávy</legend>
          <div role="radiogroup" className="no-scrollbar -mx-6 flex gap-2 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {visitTypes.map((vt) => (
              <button
                key={vt}
                type="button"
                role="radio"
                aria-checked={visitType === vt}
                onClick={() => setVisitType(vt)}
                className={cn(
                  "min-h-10 shrink-0 cursor-pointer rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition-colors duration-300 disabled:cursor-not-allowed",
                  visitType === vt
                    ? "bg-ink text-white shadow-[0_8px_18px_-10px_rgba(10,18,20,0.6)]"
                    : "bg-mist text-text-secondary hover:bg-[#e8eeee] hover:text-ink",
                  busy && visitType !== vt && "opacity-50",
                )}
              >
                {visitTypeLabel(vt)}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col items-center gap-4 rounded-[28px] bg-mist/60 px-4 py-6 sm:gap-5 sm:py-10">
          <p className="display tabular text-[52px] leading-none text-ink" aria-live="off">
            {clock(rec.elapsedSeconds)}
          </p>

          <div className="flex h-8 items-center gap-[3px]" aria-hidden="true">
            {WAVE.map((h, i) => (
              <span
                key={i}
                className={cn("w-[3px] rounded-full bg-primary", recording ? "wave-bar" : "opacity-25")}
                style={{ height: `${h * 100}%`, animationDelay: `${i * 70}ms` }}
              />
            ))}
          </div>

          {!processing && (
            <button
              type="button"
              onClick={recording ? rec.stop : rec.start}
              disabled={!rec.isSupported}
              className="group flex cursor-pointer flex-col items-center gap-3 rounded-[28px] px-4 py-1 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span
                className={cn(
                  "grid size-24 place-items-center rounded-full text-white transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-105 group-active:scale-95",
                  recording
                    ? "bg-record shadow-[0_16px_36px_-14px_rgba(240,70,60,0.85)]"
                    : "bg-[#3a9688] shadow-[0_16px_36px_-14px_rgba(8,120,110,0.85)]",
                )}
              >
                {recording ? <Square className="size-8 fill-current" aria-hidden="true" /> : <Mic className="size-9" aria-hidden="true" />}
              </span>
              <span className="text-[15px] font-semibold text-ink">{recording ? "Ukončit a vytvořit zprávu" : "Začít nahrávat"}</span>
            </button>
          )}

          {processing && (
            <ol className="flex w-full max-w-[18rem] flex-col gap-3" aria-live="polite">
              {STEPS.map((s, i) => {
                const current = STEPS.findIndex((x) => x.phase === rec.phase);
                const state = i < current ? "done" : i === current ? "active" : "todo";
                return (
                  <li key={s.phase} className="flex items-center gap-3">
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full",
                        state === "done" && "bg-primary text-white",
                        state === "active" && "bg-white text-primary-dark shadow-[var(--shadow-sm)]",
                        state === "todo" && "bg-white/70 text-text-tertiary",
                      )}
                    >
                      {state === "done" ? (
                        <Check className="size-4" aria-hidden="true" />
                      ) : state === "active" ? (
                        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
                      ) : (
                        <span className="tabular text-[13px] font-semibold">{i + 1}</span>
                      )}
                    </span>
                    <span className={cn("text-[15px] font-semibold", state === "todo" ? "text-text-tertiary" : "text-ink")}>
                      {s.label}
                      {state === "active" && "…"}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          {recording && (
            <p className="flex items-center gap-2 text-[14px] font-medium text-text-secondary" role="status">
              <span className="animate-pulse-dot size-2 rounded-full bg-record" aria-hidden="true" />
              Nahrávám{rec.pendingSegments > 0 ? " · přepisuji" : ""}
            </p>
          )}
        </div>

        {!rec.isSupported && (
          <p role="alert" className="flex items-start gap-2 rounded-[20px] bg-error/[0.07] px-4 py-3 text-[15px] text-[#b91c1c]">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Tenhle prohlížeč neumí nahrávat zvuk. Zkuste aktuální Chrome, Edge, Firefox nebo Safari.
          </p>
        )}

        {rec.phase === "error" && rec.error && (
          <div role="alert" className="flex flex-col gap-3 rounded-[20px] bg-error/[0.07] px-4 py-3 text-[15px] text-[#b91c1c]">
            <p className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {rec.error}
            </p>
            <div className="flex gap-2">
              {rec.transcript.trim() && (
                <button
                  type="button"
                  onClick={rec.retry}
                  className="h-10 cursor-pointer rounded-full bg-ink px-4 text-[14px] font-semibold text-white hover:bg-ink-3"
                >
                  Vytvořit zprávu z přepisu
                </button>
              )}
              <button
                type="button"
                onClick={rec.reset}
                className="h-10 cursor-pointer rounded-full border border-[#b91c1c]/30 bg-white px-4 text-[14px] font-semibold text-ink hover:border-ink/25"
              >
                Nahrát znovu
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-border pt-5 text-[14px] text-text-secondary">
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full py-1 font-semibold text-primary-dark transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileAudio className="size-4" aria-hidden="true" />
            Nahrát zvukový soubor
          </button>
          <input
            ref={fileRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void rec.upload(f);
            }}
          />
          <p>Nahrávání rozhovoru vyžaduje souhlas pacienta. Zvuk se po přepisu nikde neukládá.</p>
        </div>
      </section>

      {/* Live transcript */}
      <section
        aria-label="Přepis"
        className="flex min-h-[20rem] flex-col rounded-[32px] border border-border bg-white shadow-[var(--shadow-sm)] lg:min-h-[34rem]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-6 py-4 sm:px-8">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-text-secondary">Přepis</h2>
          {rec.recognizing ? (
            <span
              role="status"
              className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[13px] font-semibold text-primary-dark"
            >
              <span className="size-3 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" />
              Rozlišuji lékaře a pacienta
            </span>
          ) : (
            (recording || rec.pendingSegments > 0) && (
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[13px] font-semibold text-primary-dark">
                <span className="animate-pulse-dot size-1.5 rounded-full bg-primary" aria-hidden="true" />
                Živě
              </span>
            )
          )}
        </div>
        <div
          ref={transcriptRef}
          aria-live="polite"
          className="max-h-[60vh] flex-1 overflow-y-auto px-6 py-5 sm:px-8 sm:py-6 lg:max-h-[34rem]"
        >
          {rec.transcript ? (
            <TranscriptText text={rec.transcript} className="animate-fade-in text-[16px] leading-[1.75] text-ink" />
          ) : (
            <p className="text-[15px] leading-relaxed text-text-tertiary">
              {recording
                ? "Poslouchám… první slova se objeví za pár vteřin."
                : processing
                  ? "Přepisuji nahrávku…"
                  : "Po spuštění nahrávání se tu bude průběžně objevovat přepis rozhovoru."}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
