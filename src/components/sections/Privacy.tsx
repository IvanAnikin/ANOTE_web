"use client";

import { Building2, Globe2, KeyRound, Lock, Smartphone, Trash2 } from "lucide-react";
import { TranscriptionModes } from "@/components/sections/TranscriptionModes";
import type { Dictionary } from "@/lib/dictionary-types";

// Same order as dictionary privacy.features: encryption, on-device, EU residency,
// zero retention, token auth, self-host.
const icons = [Lock, Smartphone, Globe2, Trash2, KeyRound, Building2];

/**
 * Security page body: first the data path itself (where audio and text go in
 * each mode), then the safeguards as a plain, scannable list.
 */
export function Privacy({ dict }: { dict: Dictionary }) {
  const t = dict.privacy;
  return (
    <section id="privacy" className="pb-28 sm:pb-36">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        <TranscriptionModes dict={dict} headingLevel="h2" />

        <div className="mt-28 sm:mt-36">
          <h2 className="display-tight text-[clamp(2rem,4vw,3.2rem)] text-ink">{t.heading}</h2>
          <dl className="mt-10 grid border-t border-border sm:grid-cols-2 sm:gap-x-16">
            {t.features.map((f, i) => {
              const Icon = icons[i] ?? Lock;
              return (
                <div key={f.title} className="flex gap-5 border-b border-border py-7">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mist text-primary-dark">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <dt className="text-[19px] font-semibold text-ink">{f.title}</dt>
                    <dd className="mt-1.5 text-[16px] leading-relaxed text-text-secondary">{f.detail}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}
