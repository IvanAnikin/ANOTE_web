"use client";

import { Check, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { TypeIn } from "@/components/animations/TypeIn";
import { PillLink } from "@/components/ui/Pill";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

/** Dictionary cells lead with ✅ / ❌; render those as drawn marks, keep the words. */
function Cell({ value, highlight, yesLabel, noLabel }: { value: string; highlight?: boolean; yesLabel: string; noLabel: string }) {
  const yes = value.startsWith("✅");
  const no = value.startsWith("❌");
  const rest = value.replace(/^(✅|❌)\s*/, "");
  return (
    <span className={cn("inline-flex items-center justify-center gap-2", highlight ? "font-semibold text-ink" : "text-text-secondary")}>
      {yes && (
        <span className={cn("grid size-6 place-items-center rounded-full", highlight ? "bg-spectrum text-ink" : "bg-primary/10 text-primary-dark")}>
          <Check className="size-3.5" strokeWidth={3} aria-label={rest ? undefined : yesLabel} />
        </span>
      )}
      {no && (
        <span className="grid size-6 place-items-center rounded-full bg-ink/[0.06] text-text-tertiary">
          <X className="size-3.5" strokeWidth={3} aria-label={rest ? undefined : noLabel} />
        </span>
      )}
      {rest && <span>{rest}</span>}
    </span>
  );
}

export function Pricing({ dict }: { dict: Dictionary }) {
  const t = dict.pricing;
  const pathname = usePathname();
  const firstSegment = pathname.split("/")[1];
  const lang = firstSegment === "cs" || firstSegment === "en" ? firstSegment : "cs";
  const kontaktHref = lang === "cs" ? `/${lang}/kontakt` : `/en/contact`;
  const yes = lang === "cs" ? "Ano" : "Yes";
  const no = lang === "cs" ? "Ne" : "No";

  useEffect(() => {
    trackEvent("pricing_view");
  }, []);

  return (
    <section id="pricing" className="pb-28 sm:pb-36">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        {/* Plan */}
        <div className="relative isolate mx-auto grid max-w-5xl overflow-hidden rounded-[40px] bg-ink text-white shadow-[var(--shadow-xl)] lg:grid-cols-[1fr_1.1fr]">
          <div
            aria-hidden="true"
            className="absolute -left-32 -top-32 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(53,194,212,0.3),transparent)]"
          />
          <div className="flex flex-col p-8 sm:p-12">
            <p className="text-[15px] font-semibold text-white/60">{t.cardLabel}</p>
            <p className="display mt-6 text-[clamp(3rem,6vw,4.6rem)]">{t.price}</p>
            <p className="mt-3 text-lg text-white/70">{t.perUnit}</p>
            <div className="mt-auto pt-12">
              <PillLink
                href={kontaktHref}
                tone="white"
                knob
                size="lg"
                onClick={() => trackEvent("cta_click", { location: "pricing" })}
              >
                {t.cta}
              </PillLink>
            </div>
          </div>
          <ul className="m-3 grid content-start gap-1 rounded-[30px] bg-white p-5 text-ink sm:p-7">
            {t.features.map((f) => (
              <li key={f} className="flex items-center gap-3 rounded-2xl px-2 py-2.5 text-[15.5px]">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary-dark">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Comparison */}
        <div className="mx-auto mt-28 max-w-5xl">
          <TypeIn as="h2" lines={[t.comparisonHeading]} className="display-tight text-center text-[clamp(2rem,4.4vw,3.4rem)] text-ink" />

          {/* Phones: one card per row */}
          <dl className="mt-12 space-y-3 sm:hidden">
            {t.comparisonRows.map((row) => (
              <div key={row.label} className="rounded-[24px] border border-border bg-white p-5">
                <dt className="text-[15px] font-semibold text-ink">{row.label}</dt>
                {row.values.map((v, i) => (
                  <dd key={i} className="mt-3 flex items-center justify-between gap-4 text-[14px]">
                    <span className={cn(i === 0 ? "font-semibold text-ink" : "text-text-tertiary")}>
                      {t.comparisonHeaders[i]}
                    </span>
                    <Cell value={v} highlight={i === 0} yesLabel={yes} noLabel={no} />
                  </dd>
                ))}
              </div>
            ))}
          </dl>

          <div className="mt-12 hidden overflow-hidden rounded-[32px] border border-border bg-white sm:block">
            <table className="w-full text-[15px]">
              <thead>
                <tr>
                  <td className="w-[28%]" />
                  {t.comparisonHeaders.map((h, i) => (
                    <th
                      key={h}
                      scope="col"
                      className={cn(
                        "px-5 py-5 text-center font-semibold",
                        i === 0 ? "bg-ink text-white" : "text-text-secondary",
                      )}
                    >
                      {i === 0 ? <span className="wide tracking-[0.04em]">{h}</span> : h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {t.comparisonRows.map((row) => (
                  <tr key={row.label} className="border-t border-border">
                    <th scope="row" className="px-6 py-5 text-left font-semibold text-ink">
                      {row.label}
                    </th>
                    {row.values.map((v, i) => (
                      <td
                        key={i}
                        className={cn(
                          "px-5 py-5 text-center",
                          i === 0 && "bg-[#f1f9f8]",
                        )}
                      >
                        <Cell value={v} highlight={i === 0} yesLabel={yes} noLabel={no} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
