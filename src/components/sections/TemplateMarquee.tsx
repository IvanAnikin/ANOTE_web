"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";
import type { Locale } from "@/lib/i18n";

const cardTones = [
  "bg-white border border-border text-ink",
  "bg-ink text-white",
  "bg-[#e3f6f3] text-ink",
  "bg-white border border-border text-ink",
  "bg-[#e9ebff] text-ink",
  "bg-ink text-white",
];

/** Exam templates as two counter-moving rows: the templates, then the report's own sections. */
export function TemplateMarquee({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const item = dict.features.items[1];
  const types = dict.visitTypes.types;
  const sections = dict.reportShowcase.reportSections.map((s) => s.title);
  const reportTypesHref = lang === "cs" ? "/typy-zprav" : "/en/report-types";

  const typeCards = (hidden: boolean) =>
    types.map((vt, i) => {
      const dark = cardTones[i % cardTones.length].includes("bg-ink");
      return (
        <li
          key={`${hidden ? "b" : "a"}-${vt.name}`}
          aria-hidden={hidden || undefined}
          className={cn(
            "flex w-[280px] shrink-0 flex-col rounded-[28px] p-6 sm:w-[310px] sm:p-7",
            cardTones[i % cardTones.length],
          )}
        >
          <p className="display-tight text-[26px]">{vt.name}</p>
          <ul className="mt-6 flex flex-wrap gap-1.5">
            {vt.sections.map((s) => (
              <li
                key={s}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[12.5px] font-medium",
                  dark ? "bg-white/10 text-white/80" : "bg-ink/[0.05] text-text-secondary",
                )}
              >
                {s}
              </li>
            ))}
          </ul>
        </li>
      );
    });

  const sectionPills = (hidden: boolean) =>
    sections.map((s) => {
      const [abbr, ...rest] = s.split(" — ");
      return (
        <li
          key={`${hidden ? "b" : "a"}-${s}`}
          aria-hidden={hidden || undefined}
          className="flex shrink-0 items-center gap-2.5 rounded-full border border-border bg-white py-2 pl-2 pr-5 shadow-[var(--shadow-sm)]"
        >
          <span className="wide grid h-8 min-w-8 place-items-center rounded-full bg-spectrum px-2 text-[12px] font-bold text-ink">
            {rest.length ? abbr : abbr.slice(0, 2)}
          </span>
          <span className="whitespace-nowrap text-[14px] font-medium text-ink">{rest.length ? rest.join(" — ") : abbr}</span>
        </li>
      );
    });

  return (
    <div>
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <h3 className="display-tight text-[clamp(2.2rem,4.4vw,3.5rem)] text-ink">{item.title}</h3>
          </div>
          <div>
            <p className="text-[17px] leading-relaxed text-text-secondary">{item.body}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-mist px-3 py-1 text-[13px] font-medium text-text-secondary">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {item.badge}
            </span>
            <Link
              href={reportTypesHref}
              className="group inline-flex items-center gap-2 text-[15px] font-semibold text-ink"
            >
              {dict.nav.reportTypes}
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="marquee-mask mt-14 space-y-4 overflow-hidden py-2">
        <ul className="marquee" style={{ ["--marquee-duration" as string]: "70s" }}>
          {typeCards(false)}
          {typeCards(true)}
        </ul>
        <ul className="marquee" data-reverse="" style={{ ["--marquee-duration" as string]: "55s" }}>
          {sectionPills(false)}
          {sectionPills(true)}
        </ul>
      </div>
    </div>
  );
}
