"use client";

import { useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { AudioLines, FileText, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

type Mode = "local" | "cloud";

/**
 * Where does the audio go? The visitor flips the mode and the route redraws:
 * on-device keeps the transcriber inside the phone, cloud moves it out.
 * Every label is a fact from the privacy policy and FAQ.
 */
export function TranscriptionModes({ dict, headingLevel = "h3" }: { dict: Dictionary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const item = dict.features.items[0];
  const m = dict.features.modes;
  const [mode, setMode] = useState<Mode>("local");
  const reduce = useReducedMotion();
  const local = mode === "local";
  const routeColor = local ? "from-primary to-aqua" : "from-aqua to-periwinkle";
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 30 };

  const Transcriber = (
    <motion.div
      layoutId="transcriber"
      transition={spring}
      className={cn(
        "flex items-center gap-3 rounded-2xl border px-4 py-3.5",
        local ? "border-primary/25 bg-white" : "border-periwinkle/40 bg-white",
      )}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-full text-white",
          local ? "bg-primary" : "bg-[#6f7cf0]",
        )}
      >
        <AudioLines className="size-[18px]" aria-hidden="true" />
      </span>
      <span className="text-[15px] font-semibold text-ink">{local ? m.localTranscribe : m.cloudTranscribe}</span>
    </motion.div>
  );

  // A segment of the ribbon: same gradient and round caps, redrawn whenever the mode flips.
  const Link = ({ label }: { label: string }) => (
    <div className="flex h-14 items-center gap-3 pl-[19px]">
      <motion.span
        key={mode}
        initial={{ scaleY: reduce ? 1 : 0 }}
        animate={{ scaleY: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={cn("-my-1 h-[calc(100%+8px)] w-3 origin-top rounded-full bg-gradient-to-b", routeColor)}
      />
      <span className="rounded-full bg-mist px-2.5 py-1 text-[12px] font-semibold text-text-secondary">{label}</span>
    </div>
  );

  return (
    <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
      <div>
        <Heading className="display-tight text-[clamp(2.2rem,4.4vw,3.5rem)] text-ink">{item.title}</Heading>
        <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-text-secondary">{item.body}</p>

        <div
          role="radiogroup"
          aria-label={m.switchLabel}
          className="mt-9 inline-flex rounded-full border border-border bg-white p-1.5 shadow-[var(--shadow-sm)]"
        >
          {(["local", "cloud"] as const).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={mode === value}
              onClick={() => setMode(value)}
              className={cn(
                "relative h-11 rounded-full px-6 text-[15px] font-semibold transition-colors cursor-pointer",
                mode === value ? "text-white" : "text-text-secondary hover:text-ink",
              )}
            >
              {mode === value && (
                <motion.span
                  layoutId="mode-pill"
                  transition={spring}
                  className={cn("absolute inset-0 rounded-full", value === "local" ? "bg-ink" : "bg-[#3b45a8]")}
                />
              )}
              <span className="relative">{value === "local" ? m.local : m.cloud}</span>
            </button>
          ))}
        </div>
      </div>

      <LayoutGroup>
        <div className="relative rounded-[36px] border border-border bg-mist/70 p-5 sm:p-8" aria-live="polite">
          {/* Phone boundary */}
          <motion.div
            layout
            transition={spring}
            className="relative rounded-[26px] border-2 border-dashed border-ink/15 bg-white/60 p-4 pt-9 sm:p-5 sm:pt-10"
          >
            <span className="absolute left-5 top-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-text-tertiary">
              {m.phone}
            </span>
            <motion.div
              layout
              transition={spring}
              className="flex items-center gap-3 rounded-2xl border border-border bg-white px-4 py-3.5"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-record text-white">
                <Mic className="size-[18px]" aria-hidden="true" />
              </span>
              <span className="text-[15px] font-semibold text-ink">{dict.howItWorks.chips.recording}</span>
            </motion.div>
            {local && (
              <>
                <Link label={m.audio} />
                {Transcriber}
              </>
            )}
          </motion.div>

          {!local && (
            <>
              <Link label={m.audio} />
              {Transcriber}
            </>
          )}

          <Link label={m.text} />

          <motion.div
            layout
            transition={spring}
            className="flex items-center gap-3 rounded-2xl bg-ink px-4 py-3.5 text-white"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-spectrum text-ink">
              <FileText className="size-[18px]" aria-hidden="true" />
            </span>
            <span className="text-[15px] font-semibold">{m.reportNode}</span>
          </motion.div>

          <motion.ul layout transition={spring} className="mt-6 space-y-2 text-[14px] leading-relaxed text-text-secondary">
            <li className="flex gap-2.5">
              <span
                aria-hidden="true"
                className={cn("mt-[7px] size-2 shrink-0 rounded-full", local ? "bg-primary" : "bg-[#6f7cf0]")}
              />
              {local ? m.localNote : m.cloudNote}
            </li>
            <li className="flex gap-2.5">
              <span aria-hidden="true" className="mt-[7px] size-2 shrink-0 rounded-full bg-ink" />
              {m.reportNote}
            </li>
          </motion.ul>
        </div>
      </LayoutGroup>
    </div>
  );
}
