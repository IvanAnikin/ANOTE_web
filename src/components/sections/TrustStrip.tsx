"use client";

import { Ban, Globe2, Lock, Smartphone } from "lucide-react";
import { TypeIn } from "@/components/animations/TypeIn";
import { PillLink } from "@/components/ui/Pill";
import type { Dictionary } from "@/lib/dictionary-types";
import type { Locale } from "@/lib/i18n";

const icons = [Lock, Smartphone, Globe2, Ban];

export function TrustStrip({
  lang,
  dict,
}: {
  lang: Locale;
  dict: Dictionary;
}) {
  const t = dict.trustStrip;
  const prefix = lang === "cs" ? "" : "/en";
  const securitySlug = lang === "cs" ? "bezpecnost" : "security";

  return (
    <section className="py-28 sm:py-36">
      <div className="mx-auto max-w-[1180px] px-5 text-center sm:px-6">
        <TypeIn as="h2" lines={[t.heading]} className="display mx-auto max-w-4xl text-[clamp(2.4rem,6vw,4.8rem)] text-ink" />
        <ul className="mx-auto mt-12 flex max-w-4xl flex-wrap justify-center gap-3">
          {t.points.map((point, i) => {
            const Icon = icons[i] ?? Lock;
            return (
              <li
                key={point}
                className="inline-flex items-center gap-3 rounded-full border border-border bg-white py-2.5 pl-2.5 pr-6 text-[16px] font-semibold text-ink shadow-[var(--shadow-sm)] sm:text-[17px]"
              >
                <span className="grid size-10 place-items-center rounded-full bg-mist text-primary-dark">
                  <Icon className="size-[18px]" aria-hidden="true" />
                </span>
                {point}
              </li>
            );
          })}
        </ul>
        <div className="mt-10 flex justify-center">
          <PillLink href={`${prefix}/${securitySlug}`} tone="light" knob>
            {t.link}
          </PillLink>
        </div>
      </div>
    </section>
  );
}
