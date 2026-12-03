"use client";

import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { TypeIn } from "@/components/animations/TypeIn";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

// Czech visit-type names → Czech-only specialty pages (/obory/*). English
// names do not match, so the English site renders no links.
const specialtyLinks: Record<string, string> = {
  "Ambulantní vyšetření": "/obory/interna",
  "Kontrolní vyšetření": "/obory/prakticky-lekar",
  Gastroskopie: "/obory/gastroenterologie",
  Kolonoskopie: "/obory/gastroenterologie",
  Ultrazvuk: "/obory/sonografie",
};

const tones = [
  "bg-white border border-border text-ink",
  "bg-[#e3f6f3] text-ink",
  "bg-white border border-border text-ink",
  "bg-[#e9ebff] text-ink",
  "bg-white border border-border text-ink",
  "bg-ink text-white",
];

export function VisitTypes({ dict }: { dict: Dictionary }) {
  const t = dict.visitTypes;
  return (
    <section id="visit-types" className="pb-28 sm:pb-36">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <TypeIn as="h2" lines={[t.heading]} className="display text-[clamp(2.4rem,6vw,4.6rem)] text-ink" />
          <p className="mt-5 text-lg text-text-secondary sm:text-xl">{t.subheading}</p>
        </div>

        <ul className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.types.map((vt, i) => {
            const dark = i === t.types.length - 1;
            const href = specialtyLinks[vt.name];
            return (
              <li
                key={vt.name}
                className={cn(
                  "group relative flex min-h-[260px] flex-col rounded-[28px] p-7 transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[var(--shadow-lg)]",
                  tones[i % tones.length],
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="display-tight text-[28px]">{vt.name}</h3>
                  {dark && (
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-spectrum text-ink">
                      <Sparkles className="size-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <ul className="mt-auto flex flex-wrap gap-1.5 pt-10">
                  {vt.sections.map((s, j) => (
                    <li
                      key={j}
                      className={cn(
                        "rounded-full px-3 py-1 text-[13px] font-medium",
                        dark ? "bg-white/10 text-white/80" : "bg-ink/[0.05] text-text-secondary",
                      )}
                    >
                      {s}
                    </li>
                  ))}
                </ul>
                {href && (
                  <Link
                    href={href}
                    className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink after:absolute after:inset-0 after:rounded-[28px]"
                  >
                    Více o oboru
                    <ArrowUpRight
                      className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
