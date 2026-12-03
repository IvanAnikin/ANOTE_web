"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { AudioLines, FileText, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

type Mode = "local" | "cloud";

// Cards inside the dashed phone box sit 2px border + 16/20px padding in from
// its edge; cards outside get the same inset, so every icon shares one axis.
const BOX_INSET = "px-[18px] sm:px-[22px]";

/** A node on the route: icon disc + label, lifted above the ribbon. */
function Node({
  icon,
  iconClass,
  label,
  className,
  iconRef,
  layoutId,
  spring,
}: {
  icon: ReactNode;
  iconClass: string;
  label: string;
  className: string;
  iconRef?: RefObject<HTMLSpanElement | null>;
  layoutId?: string;
  spring: object;
}) {
  return (
    <motion.div
      layout
      layoutId={layoutId}
      transition={spring}
      className={cn("relative z-10 flex items-center gap-3 rounded-2xl border px-4 py-3.5", className)}
    >
      <span ref={iconRef} className={cn("grid size-9 shrink-0 place-items-center rounded-full", iconClass)}>
        {icon}
      </span>
      <span className="text-[15px] font-semibold">{label}</span>
    </motion.div>
  );
}

/** The gap between two nodes; the ribbon shows through it, labelled with what travels. */
function Hop({ label }: { label: string }) {
  return (
    <div className="flex h-12 items-center pl-[54px]">
      <span className="relative z-10 rounded-full bg-white px-2.5 py-1 text-[13px] font-semibold text-text-secondary shadow-[var(--shadow-sm)]">
        {label}
      </span>
    </div>
  );
}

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
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 30 };

  // One continuous ribbon from the first icon's centre to the last one's,
  // measured once the layout animation has settled.
  const panelRef = useRef<HTMLDivElement>(null);
  const firstIcon = useRef<HTMLSpanElement>(null);
  const lastIcon = useRef<HTMLSpanElement>(null);
  const [axis, setAxis] = useState<{ x: number; top: number; height: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const panel = panelRef.current?.getBoundingClientRect();
      const a = firstIcon.current?.getBoundingClientRect();
      const b = lastIcon.current?.getBoundingClientRect();
      if (!panel || !a || !b) return;
      const top = a.top + a.height / 2 - panel.top;
      setAxis({
        x: a.left + a.width / 2 - panel.left,
        top,
        height: b.top + b.height / 2 - panel.top - top,
      });
    };
    measure();
    const settle = window.setTimeout(measure, reduce ? 0 : 650);
    const ro = new ResizeObserver(measure);
    if (panelRef.current) ro.observe(panelRef.current);
    return () => {
      window.clearTimeout(settle);
      ro.disconnect();
    };
  }, [mode, reduce]);

  const transcriber = (
    <Node
      layoutId="transcriber"
      spring={spring}
      icon={<AudioLines className="size-[18px]" aria-hidden="true" />}
      iconClass={local ? "bg-primary text-white" : "bg-[#6f7cf0] text-white"}
      label={local ? m.localTranscribe : m.cloudTranscribe}
      className={local ? "border-primary/25 bg-white text-ink" : "border-periwinkle/40 bg-white text-ink"}
    />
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
        <div
          ref={panelRef}
          className="relative isolate rounded-[36px] border border-border bg-mist/70 p-5 sm:p-8"
          aria-live="polite"
        >
          {/* The route: one ribbon through every icon, redrawn when the mode flips. */}
          {axis && (
            <motion.span
              key={mode}
              aria-hidden="true"
              initial={{ scaleY: reduce ? 1 : 0 }}
              animate={{ scaleY: 1 }}
              transition={reduce ? { duration: 0 } : { duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "absolute z-0 w-3 origin-top rounded-full bg-gradient-to-b",
                local ? "from-primary via-aqua to-primary" : "from-aqua via-periwinkle to-primary",
              )}
              style={{ left: axis.x - 6, top: axis.top, height: axis.height }}
            />
          )}

          {/* Phone boundary */}
          <motion.div
            layout
            transition={spring}
            className="relative rounded-[26px] border-2 border-dashed border-ink/15 p-4 pt-9 sm:p-5 sm:pt-10"
          >
            <span className="absolute left-5 top-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-text-tertiary">
              {m.phone}
            </span>
            <Node
              spring={spring}
              iconRef={firstIcon}
              icon={<Mic className="size-[18px]" aria-hidden="true" />}
              iconClass="bg-record text-white"
              label={dict.howItWorks.chips.recording}
              className="border-border bg-white text-ink"
            />
            {local && (
              <>
                <Hop label={m.audio} />
                {transcriber}
              </>
            )}
          </motion.div>

          <div className={BOX_INSET}>
            {!local && (
              <>
                <Hop label={m.audio} />
                {transcriber}
              </>
            )}
            <Hop label={m.text} />
            <Node
              spring={spring}
              iconRef={lastIcon}
              icon={<FileText className="size-[18px]" aria-hidden="true" />}
              iconClass="bg-spectrum text-ink"
              label={m.reportNode}
              className="border-ink bg-ink text-white"
            />
          </div>

          <motion.ul layout transition={spring} className="mt-6 space-y-2 text-[15px] leading-relaxed text-text-secondary">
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
