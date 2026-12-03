"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";
import { PillButton } from "@/components/ui/Pill";
import {
  CONSENT_OPEN_EVENT,
  readConsent,
  saveConsent,
  type ConsentChoice,
} from "@/lib/consent";
import type { Dictionary } from "@/lib/dictionary-types";
import type { Locale } from "@/lib/i18n";

/**
 * Small bottom bar asking for analytics/marketing cookie consent.
 * Both choices have the same visual weight. Hidden until mounted so the
 * server render never shows it to visitors who already chose.
 */
export function CookieConsent({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const t = dict.cookieConsent;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (readConsent() === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (choice: ConsentChoice) => {
    saveConsent(choice);
    setOpen(false);
  };

  const privacyHref = lang === "cs" ? "/ochrana-soukromi" : "/en/privacy";
  // Both choices share one tone and size: neither may look like the default.
  const buttonClass = "flex-1 sm:flex-none";

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-text"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-5"
    >
      <div className="mx-auto flex max-w-[60rem] flex-col gap-4 rounded-[28px] border border-[#e8eeee] bg-white/95 p-4 shadow-[var(--shadow-xl)] backdrop-blur-xl sm:flex-row sm:items-center sm:gap-6 sm:p-3 sm:pl-6">
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className="mt-0.5 hidden size-9 shrink-0 place-items-center rounded-full bg-mist text-ink sm:grid"
          >
            <Cookie className="size-[18px]" />
          </span>
          <p id="cookie-consent-text" className="text-[14px] leading-snug text-text-secondary">
            {t.text}{" "}
            <Link
              href={privacyHref}
              className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 transition-colors hover:decoration-ink"
            >
              {t.privacyLink}
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <PillButton tone="ink" knob={false} className={buttonClass} onClick={() => choose("necessary")}>
            {t.necessaryOnly}
          </PillButton>
          <PillButton tone="ink" knob={false} className={buttonClass} onClick={() => choose("all")}>
            {t.acceptAll}
          </PillButton>
        </div>
      </div>
    </div>
  );
}
