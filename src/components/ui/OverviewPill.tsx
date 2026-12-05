"use client";

import { PillLink, type PillSize, type PillTone } from "@/components/ui/Pill";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * "Můj přehled": takes a signed-in visitor back to the web app (/app). It is
 * rendered next to the demo button it replaces and only shown when
 * <html data-auth="in"> (see lib/auth-hint.ts); give the demo button
 * `signed-out-only`. Same tone and size as that button, so nothing moves.
 */
export function OverviewPill({
  label,
  location,
  tone = "ink",
  size = "md",
  knob,
  className,
  onClick,
}: {
  label: string;
  location: string;
  tone?: PillTone;
  size?: PillSize;
  knob?: boolean;
  className?: string;
  onClick?: () => void;
}) {
  return (
    // /app has its own root layout: a full page load, not a client transition.
    <PillLink
      native
      href="/app"
      tone={tone}
      size={size}
      knob={knob}
      className={cn("signed-in-only", className)}
      onClick={() => {
        onClick?.();
        trackEvent("app_overview_click", { location });
      }}
    >
      {label}
    </PillLink>
  );
}
