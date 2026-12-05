"use client";

import { PillLink } from "@/components/ui/Pill";
import { OverviewPill } from "@/components/ui/OverviewPill";
import { trackEvent } from "@/lib/analytics";

export interface CtaAction {
  href: string;
  label: string;
  /**
   * Label of the "Můj přehled" button (→ /app) that replaces this action for
   * a signed-in visitor (the demo button). See lib/auth-hint.ts.
   */
  signedInLabel?: string;
}

/** Closing call to action for inner pages: a dark stage with one primary pill. */
export function CtaBand({
  heading,
  text,
  primary,
  secondary,
  location,
}: {
  heading: string;
  text?: string;
  primary: CtaAction;
  secondary?: CtaAction;
  location: string;
}) {
  return (
    <section className="px-3 pb-24 pt-8 sm:px-5 sm:pb-32">
      <div className="relative isolate mx-auto max-w-[1400px] overflow-hidden rounded-[36px] bg-ink px-6 py-20 text-center text-white sm:rounded-[48px] sm:py-28">
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-full -z-10 h-[520px] w-[min(1000px,120%)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(53,194,212,0.4),rgba(142,155,255,0.2)_55%,transparent)] blur-xl"
        />
        <h2 className="display mx-auto max-w-4xl text-[clamp(2.4rem,5.6vw,4.5rem)] text-white">{heading}</h2>
        {text && <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/70">{text}</p>}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PillLink
            href={primary.href}
            tone="white"
            knob
            size="lg"
            className={primary.signedInLabel ? "signed-out-only" : undefined}
            onClick={() => trackEvent("cta_click", { location })}
          >
            {primary.label}
          </PillLink>
          {primary.signedInLabel && (
            <OverviewPill label={primary.signedInLabel} location={location} tone="white" knob size="lg" />
          )}
          {secondary && (
            <PillLink
              href={secondary.href}
              tone="onDark"
              size="lg"
              className={secondary.signedInLabel ? "signed-out-only" : undefined}
            >
              {secondary.label}
            </PillLink>
          )}
          {secondary?.signedInLabel && (
            <OverviewPill label={secondary.signedInLabel} location={location} tone="onDark" size="lg" />
          )}
        </div>
      </div>
    </section>
  );
}
