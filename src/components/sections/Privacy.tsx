"use client";

import { Building2, Globe2, KeyRound, Lock, Smartphone, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

// Same order as dictionary privacy.features: encryption, on-device, EU residency,
// zero retention, token auth, self-host.
const icons = [Lock, Smartphone, Globe2, Trash2, KeyRound, Building2];

export function Privacy({ dict }: { dict: Dictionary }) {
  const t = dict.privacy;
  return (
    <section id="privacy" className="pb-28 sm:pb-36">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.features.map((f, i) => {
            const Icon = icons[i] ?? Lock;
            const feature = i === 1; // on-device transcription is the headline privacy fact
            return (
              <li
                key={f.title}
                className={cn(
                  "relative flex min-h-[240px] flex-col overflow-hidden rounded-[28px] p-7 sm:p-8",
                  feature ? "bg-ink text-white" : "border border-border bg-white text-ink",
                )}
              >
                {feature && (
                  <div
                    aria-hidden="true"
                    className="absolute -right-20 -top-20 size-64 rounded-full bg-[radial-gradient(closest-side,rgba(53,194,212,0.35),transparent)]"
                  />
                )}
                <span
                  className={cn(
                    "relative grid size-12 place-items-center rounded-full",
                    feature ? "bg-spectrum text-ink" : "bg-mist text-primary-dark",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="display-tight relative mt-auto pt-10 text-[26px]">{f.title}</h2>
                <p className={cn("relative mt-3 text-[15.5px] leading-relaxed", feature ? "text-white/70" : "text-text-secondary")}>
                  {f.detail}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
