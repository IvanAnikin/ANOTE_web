"use client";

import { useId, useState, type CSSProperties } from "react";
import { ArrowRight, Copy, Mail, Square } from "lucide-react";
import { PillLink } from "@/components/ui/Pill";
import { OverviewPill } from "@/components/ui/OverviewPill";
import { trackEvent } from "@/lib/analytics";
import type { Dictionary } from "@/lib/dictionary-types";
import type { Locale } from "@/lib/i18n";

function Slider({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="border-b border-border py-6 first:pt-0 last:border-0 last:pb-0">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-[15px] font-semibold text-ink">
          {label}
        </label>
        <output htmlFor={id} className="tabular rounded-xl bg-mist px-3 py-1.5 text-[17px] font-semibold text-ink">
          {value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-5 w-full"
        style={{ "--pct": `${pct}%` } as CSSProperties}
      />
      <div className="tabular mt-2 flex justify-between text-[12px] text-text-tertiary" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

/** One tap → stop → copy or e-mail, then the visitor's own arithmetic. */
export function TimeCalculator({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const item = dict.features.items[2];
  const wf = dict.features.workflow;
  const c = dict.calculator;
  const [patients, setPatients] = useState(25);
  const [minutes, setMinutes] = useState(6);
  const [days, setDays] = useState(20);
  const monthly = Math.round((patients * minutes * days) / 60);
  const yearly = monthly * 12;
  const fmt = new Intl.NumberFormat(lang === "cs" ? "cs-CZ" : "en-GB");

  const step = "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[14px] font-semibold";

  return (
    <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <h3 className="display-tight text-[clamp(2.2rem,5vw,4rem)] text-ink">{item.title}</h3>
        <p className="mx-auto mt-6 max-w-[36rem] text-[17px] leading-relaxed text-text-secondary">{item.body}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          <span className={`${step} bg-[#2f7f73] text-white`}>
            <span className="size-2.5 rounded-full bg-white" aria-hidden="true" />
            {wf.record}
          </span>
          <ArrowRight className="size-4 text-text-tertiary" aria-hidden="true" />
          <span className={`${step} bg-record text-white`}>
            <Square className="size-3 fill-white" aria-hidden="true" />
            {wf.stop}
          </span>
          <ArrowRight className="size-4 text-text-tertiary" aria-hidden="true" />
          <span className={`${step} border border-border bg-white text-ink`}>
            <Copy className="size-4" aria-hidden="true" />
            {wf.copy}
          </span>
          <span className={`${step} bg-ink text-white`}>
            <Mail className="size-4" aria-hidden="true" />
            {wf.sendEmail}
          </span>
        </div>
      </div>

      <div className="mt-20 grid gap-3 rounded-[36px] border border-border bg-white p-3 shadow-[var(--shadow-lg)] lg:grid-cols-[1.1fr_1fr]">
        <div className="p-5 sm:p-8">
          <h3 className="display-tight text-[clamp(1.6rem,2.6vw,2.1rem)] text-ink">{c.heading}</h3>
          <div className="mt-8">
            <Slider label={c.patients} value={patients} min={5} max={60} onChange={setPatients} />
            <Slider label={c.minutes} value={minutes} min={1} max={20} onChange={setMinutes} />
            <Slider label={c.days} value={days} min={8} max={23} onChange={setDays} />
          </div>
        </div>

        <div className="relative flex flex-col overflow-hidden rounded-[28px] bg-ink p-7 text-white sm:p-10">
          <div
            aria-hidden="true"
            className="absolute -bottom-32 -right-24 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(142,155,255,0.3),transparent)]"
          />
          <p className="relative text-[15px] text-white/65">{c.resultLabel}</p>
          <p className="display tabular relative mt-3 text-[clamp(4.5rem,9vw,7rem)]" aria-live="polite">
            {fmt.format(monthly)}
            <span className="ml-2 text-[0.45em] text-white/60">{c.hours}</span>
          </p>
          <p className="tabular relative mt-2 text-[15px] text-white/65">
            {c.perYear} <span className="font-semibold text-white">{fmt.format(yearly)} {c.hours}</span>
          </p>
          <div className="relative my-8 h-px bg-white/10" />
          <p className="relative max-w-[26rem] text-[17px] leading-relaxed text-white/85">{c.anote}</p>
          <div className="relative mt-auto pt-10">
            <PillLink
              href={`/${lang}/demo`}
              tone="white"
              knob
              className="signed-out-only"
              onClick={() => trackEvent("cta_click", { location: "calculator" })}
            >
              {c.cta}
            </PillLink>
            <OverviewPill label={dict.nav.myOverview} location="calculator" tone="white" knob />
            <p className="mt-5 text-[13px] text-white/50">{c.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
