"use client";

import { Timer } from "lucide-react";
import { usePathname } from "next/navigation";
import { TypewriterText } from "@/components/animations/TypewriterText";
import { CountUp } from "@/components/animations/CountUp";
import { TypeIn } from "@/components/animations/TypeIn";
import { Accordion } from "@/components/ui/Accordion";
import { PillLink } from "@/components/ui/Pill";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

export function ReportShowcase({ dict }: { dict: Dictionary }) {
  const t = dict.reportShowcase;
  const pathname = usePathname();
  const firstSegment = pathname.split("/")[1];
  const lang = firstSegment === "cs" || firstSegment === "en" ? firstSegment : "cs";
  const accordionItems = t.reportSections.map((s, i) => ({
    id: String(i),
    title: s.title,
    content: s.content,
  }));

  const timer = (
    <span className="tabular inline-flex items-center gap-2 rounded-full bg-ink py-2 pl-2 pr-4 text-[14px] font-semibold text-white shadow-[var(--shadow-md)]">
      <span className="grid size-7 place-items-center rounded-full bg-spectrum text-ink">
        <Timer className="size-4" aria-hidden="true" />
      </span>
      <CountUp end={12} duration={1200} className="font-bold" /> {t.timer}
    </span>
  );

  return (
    <section id="report-showcase" className="pb-28 pt-8 sm:pb-36">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        <TypeIn as="h2" lines={[t.heading]} className="display mx-auto max-w-4xl text-center text-[clamp(2.4rem,6vw,4.6rem)] text-ink" />

        <div className="mt-16 grid items-start gap-5 lg:grid-cols-[1fr_auto_1.15fr] lg:gap-0">
          {/* Conversation */}
          <div className="rounded-[32px] border border-border bg-white p-6 shadow-[var(--shadow-md)] sm:p-8 lg:mr-6">
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-text-tertiary">{t.transcriptLabel}</h3>
            <ol className="mt-6 space-y-4">
              {t.dialogue.map((line, i) => {
                const doctor = line.speaker === "doctor";
                return (
                  <li key={i} className={cn("flex", doctor ? "justify-start" : "justify-end")}>
                    <div
                      className={cn(
                        "max-w-[88%] rounded-[20px] px-4 py-3 text-[15px] leading-relaxed",
                        doctor ? "rounded-tl-md bg-mist text-ink" : "rounded-tr-md bg-ink text-white",
                      )}
                    >
                      <span
                        className={cn(
                          "mb-1 block text-[12px] font-semibold",
                          doctor ? "text-primary-dark" : "text-[#aab3ff]",
                        )}
                      >
                        {doctor ? t.speakers.doctor : t.speakers.patient}
                      </span>
                      {i === 0 ? <TypewriterText text={line.text} speed={25} /> : line.text}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Processing */}
          <div className="flex flex-col items-center justify-center gap-3 py-2 lg:h-full lg:py-0">
            <span aria-hidden="true" className="hidden h-24 w-[3px] rounded-full bg-gradient-to-b from-transparent via-aqua to-periwinkle lg:block" />
            {timer}
            <span className="text-[13px] font-medium text-text-tertiary">{t.arrowLabel}</span>
            <span aria-hidden="true" className="hidden h-24 w-[3px] rounded-full bg-gradient-to-b from-periwinkle via-aqua to-transparent lg:block" />
          </div>

          {/* Report */}
          <div className="rounded-[32px] bg-ink p-3 shadow-[var(--shadow-xl)] lg:ml-6">
            <p className="px-4 pb-3 pt-4 text-[13px] font-semibold uppercase tracking-[0.12em] text-white/50">
              {dict.howItWorks.chips.report}
            </p>
            <Accordion items={accordionItems} />
          </div>
        </div>

        <div className="mt-16 flex justify-center">
          <PillLink href={`/${lang}/demo`} size="lg">
            {dict.demoVideo.cta}
          </PillLink>
        </div>
      </div>
    </section>
  );
}
