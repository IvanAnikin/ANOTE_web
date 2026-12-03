"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Copy, Mail, Mic } from "lucide-react";
import { TypeIn } from "@/components/animations/TypeIn";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

/** Floating white UI chip, tilted a touch, long soft shadow. */
function Chip({ className, tight, children }: { className?: string; tight?: boolean; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-[20px] border border-[#e8eeee] bg-white shadow-[var(--shadow-chip)]",
        tight ? "p-1.5" : "p-4 sm:p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

function RecordingChips({ dict }: { dict: Dictionary }) {
  const c = dict.howItWorks.chips;
  const wf = dict.features.workflow;
  const bars = [0.35, 0.6, 0.9, 0.5, 0.75, 1, 0.55, 0.8, 0.4, 0.7, 0.95, 0.5, 0.65, 0.85, 0.45, 0.7, 0.55, 0.9, 0.6, 0.4];
  return (
    <div className="relative mx-auto w-full max-w-[360px] py-4">
      <Chip className="-rotate-2">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
            <span className="size-2 rounded-full bg-record animate-pulse-dot" aria-hidden="true" />
            {c.recording}
          </span>
          <Mic className="size-4 text-text-tertiary" aria-hidden="true" />
        </div>
        <p className="display tabular mt-4 text-[52px] text-ink">02:14</p>
        <div className="mt-4 flex h-12 items-center gap-[4px]" aria-hidden="true">
          {bars.map((h, i) => (
            <span
              key={i}
              className="wave-bar w-[5px] flex-1 rounded-full bg-gradient-to-t from-primary to-aqua"
              style={{ height: `${h * 100}%`, animationDelay: `${(i % 7) * 120}ms` }}
            />
          ))}
        </div>
      </Chip>
      <Chip tight className="absolute -bottom-6 right-0 flex rotate-3 items-center gap-2 sm:-right-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2f7f73] px-3 py-1.5 text-[12px] font-semibold text-white">
          <span className="size-2 rounded-full bg-white" aria-hidden="true" />
          {wf.record}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-record px-3 py-1.5 text-[12px] font-semibold text-white">
          <span className="size-2 rounded-[2px] bg-white" aria-hidden="true" />
          {wf.stop}
        </span>
      </Chip>
    </div>
  );
}

function TranscriptChips({ dict }: { dict: Dictionary }) {
  const rs = dict.reportShowcase;
  const m = dict.features.modes;
  return (
    <div className="relative mx-auto w-full max-w-[380px] py-4">
      <Chip className="rotate-2">
        <p className="text-[13px] font-semibold text-ink">{dict.howItWorks.chips.transcript}</p>
        <div className="mt-3 space-y-3">
          {rs.dialogue.slice(0, 3).map((line, i) => (
            <div key={i} className="flex gap-3 text-[13.5px] leading-snug">
              <span
                className={cn(
                  "mt-0.5 h-fit shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  line.speaker === "doctor" ? "bg-primary/10 text-primary-dark" : "bg-periwinkle/15 text-[#4d58c4]",
                )}
              >
                {rs.speakers[line.speaker as "doctor" | "patient"]}
              </span>
              <span className="text-text-secondary">
                {line.text}
                {i === 2 && <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-primary animate-pulse-dot" aria-hidden="true" />}
              </span>
            </div>
          ))}
        </div>
      </Chip>
      <Chip tight className="absolute -bottom-7 -left-2 -rotate-3 sm:-left-8">
        <div className="flex gap-1 text-[12px] font-semibold">
          <span className="rounded-full bg-ink px-3 py-1.5 text-white">{m.local} · Whisper</span>
          <span className="rounded-full px-3 py-1.5 text-text-secondary">{m.cloud}</span>
        </div>
      </Chip>
    </div>
  );
}

function ReportChips({ dict }: { dict: Dictionary }) {
  const rs = dict.reportShowcase;
  const wf = dict.features.workflow;
  const sections = [rs.reportSections[0], rs.reportSections[3], rs.reportSections[4]];
  return (
    <div className="relative mx-auto w-full max-w-[380px] py-4">
      <Chip className="-rotate-[1.5deg]">
        <p className="text-[13px] font-semibold text-ink">{dict.howItWorks.chips.report}</p>
        <dl className="mt-3 divide-y divide-border">
          {sections.map((s) => {
            const [abbr, ...rest] = s.title.split(" — ");
            return (
              <div key={s.title} className="flex gap-3 py-2.5 text-[13px] leading-snug">
                <dt className="wide w-9 shrink-0 font-semibold text-primary-dark">{abbr}</dt>
                <dd className="line-clamp-2 text-text-secondary">
                  <span className="sr-only">{rest.join(" — ")}: </span>
                  {s.content}
                </dd>
              </div>
            );
          })}
        </dl>
      </Chip>
      <Chip tight className="absolute -bottom-6 right-0 flex rotate-2 gap-1.5 sm:-right-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1.5 text-[12px] font-semibold text-ink">
          <Copy className="size-3.5" aria-hidden="true" />
          {wf.copy}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[12px] font-semibold text-white">
          <Mail className="size-3.5" aria-hidden="true" />
          {wf.sendEmail}
        </span>
      </Chip>
    </div>
  );
}

const visuals = [RecordingChips, TranscriptChips, ReportChips];

/** Stacked layout: a spine down the middle, visible in the gaps between cards and chips. */
function spinePath(w: number, h: number) {
  const c = (w / 2).toFixed(1);
  return [
    `M ${c} -6`,
    `C ${(w * 0.3).toFixed(1)} ${(h * 0.16).toFixed(1)}, ${(w * 0.7).toFixed(1)} ${(h * 0.34).toFixed(1)}, ${c} ${(h * 0.5).toFixed(1)}`,
    `C ${(w * 0.3).toFixed(1)} ${(h * 0.66).toFixed(1)}, ${(w * 0.7).toFixed(1)} ${(h * 0.84).toFixed(1)}, ${c} ${(h + 6).toFixed(1)}`,
  ].join(" ");
}

/** The ribbon's route in pixels: down from the heading, weaving past each step's chips. */
function ribbonPath(w: number, h: number) {
  const x = (v: number) => ((v / 100) * w).toFixed(1);
  const y = (v: number) => ((v / 300) * h).toFixed(1);
  return [
    `M ${x(50)} ${y(-6)}`,
    `C ${x(50)} ${y(16)}, ${x(22)} ${y(14)}, ${x(22)} ${y(44)}`,
    `C ${x(22)} ${y(86)}, ${x(78)} ${y(92)}, ${x(78)} ${y(140)}`,
    `C ${x(78)} ${y(190)}, ${x(22)} ${y(196)}, ${x(22)} ${y(240)}`,
    `C ${x(22)} ${y(270)}, ${x(50)} ${y(272)}, ${x(50)} ${y(306)}`,
  ].join(" ");
}

export function HowItWorks({ dict }: { dict: Dictionary }) {
  const t = dict.howItWorks;
  const rowsRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: rowsRef, offset: ["start 80%", "end 65%"] });
  const drawn = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.4 });
  const visible = useTransform(drawn, [0, 0.015], [0, 1]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  // Two columns from lg (rows ≥ ~976px wide): the ribbon weaves; stacked: it runs down the middle.
  const wide = size.w >= 960;

  useEffect(() => {
    const el = rowsRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: Math.round(width), h: Math.round(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <section id="how-it-works" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="display text-[clamp(2.6rem,6.4vw,5rem)] text-ink">{t.heading}</h2>
          <p className="mt-5 text-lg text-text-secondary sm:text-xl">{t.subheading}</p>
        </div>

        <div ref={rowsRef} className="relative mt-20 sm:mt-24">
          {/* The ribbon: one route from the conversation to the report, drawn by the scroll. */}
          {size.w > 0 && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-visible"
              width={size.w}
              height={size.h}
              viewBox={`0 0 ${size.w} ${size.h}`}
              fill="none"
            >
              <defs>
                <linearGradient id="ribbon-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#089999" />
                  <stop offset="35%" stopColor="#35c2d4" />
                  <stop offset="70%" stopColor="#8e9bff" />
                  <stop offset="100%" stopColor="#089999" />
                </linearGradient>
              </defs>
              <motion.path
                d={wide ? ribbonPath(size.w, size.h) : spinePath(size.w, size.h)}
                stroke="url(#ribbon-grad)"
                strokeWidth={wide ? 24 : 14}
                strokeLinecap="round"
                style={{ pathLength: reduce ? 1 : drawn, opacity: reduce ? 1 : visible }}
              />
            </svg>
          )}

          <ol className="relative space-y-20 lg:space-y-28">
            {t.steps.map((step, i) => {
              const Visual = visuals[i] ?? RecordingChips;
              const cardRight = i % 2 === 0;
              return (
                <li key={step.number} className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
                  <div className={cn("relative z-10", cardRight ? "lg:order-2" : "lg:order-1")}>
                    <article className="relative flex flex-col overflow-hidden rounded-[32px] bg-ink p-8 text-white shadow-[var(--shadow-xl)] sm:p-11 lg:min-h-[340px]">
                      <div
                        aria-hidden="true"
                        className="absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(closest-side,rgba(53,194,212,0.28),transparent)]"
                      />
                      <TypeIn
                        as="h3"
                        lines={[step.title]}
                        ghost="rgba(255,255,255,0.14)"
                        className="display relative text-[clamp(2.4rem,4.4vw,3.6rem)] text-white"
                      />
                      <p className="relative mt-auto max-w-[30rem] pt-12 text-[17px] leading-relaxed text-white/70">
                        {step.description}
                      </p>
                    </article>
                  </div>
                  <div className={cn("relative z-10 px-2 sm:px-8", cardRight ? "lg:order-1" : "lg:order-2")}>
                    <Visual dict={dict} />
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
