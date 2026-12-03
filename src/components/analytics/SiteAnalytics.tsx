"use client";

import { usePathname } from "next/navigation";
import { GoogleTagManager } from "@next/third-parties/google";
import { CookieConsent } from "@/components/analytics/CookieConsent";
import { isPasswordResetPath } from "@/lib/password-reset";
import type { Dictionary } from "@/lib/dictionary-types";
import type { Locale } from "@/lib/i18n";

/**
 * GTM and the cookie banner, except on routes that must stay tracker-free
 * (the password-reset page carries a one-time token in its URL). The check
 * matches /cs/zmena-hesla, /en/zmena-hesla and the unprefixed /zmena-hesla
 * alike, so prerendered HTML and the client agree after the proxy rewrite.
 */
export function SiteAnalytics({
  gtmId,
  lang,
  dict,
}: {
  gtmId: string;
  lang: Locale;
  dict: Dictionary;
}) {
  const pathname = usePathname();
  if (isPasswordResetPath(pathname)) return null;
  return (
    <>
      <CookieConsent lang={lang} dict={dict} />
      {gtmId ? <GoogleTagManager gtmId={gtmId} /> : null}
    </>
  );
}
