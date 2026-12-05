"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { Ring } from "@/components/ui/Logo";
import { trackEvent } from "@/lib/analytics";
import { openConsentSettings } from "@/lib/consent";
import type { Dictionary } from "@/lib/dictionary-types";
import type { Locale } from "@/lib/i18n";

export const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61590339076321";
export const INSTAGRAM_URL = "https://www.instagram.com/anote.cz/";

const linkCls = "text-[15px] text-white/60 transition-colors hover:text-white";

export function Footer({
  lang,
  dict,
}: {
  lang: Locale;
  dict: Dictionary;
}) {
  const t = dict.footer;
  const prefix = lang === "cs" ? "" : "/en";
  const homeHref = lang === "cs" ? "/" : "/en";

  // Localized slugs
  const reportTypesHref = lang === "cs" ? `${prefix}/typy-zprav` : "/en/report-types";
  const pricingHref = lang === "cs" ? `${prefix}/cenik` : "/en/pricing";
  const kontaktHref = lang === "cs" ? `${prefix}/kontakt` : "/en/contact";
  const demoHref = `${prefix}/demo`;
  const faqHref = `${prefix}/faq`;
  const termsHref = lang === "cs" ? `${prefix}/podminky` : "/en/terms";
  const privacyHref = lang === "cs" ? `${prefix}/ochrana-soukromi` : "/en/privacy";
  const securityHref = lang === "cs" ? "/bezpecnost" : "/en/security";

  const productLinks = [
    { label: t.productLinks.howItWorks, href: `${homeHref}#how-it-works` },
    { label: t.productLinks.reportTypes, href: reportTypesHref },
    { label: t.productLinks.pricing, href: pricingHref },
    { label: t.productLinks.demo, href: demoHref },
    { label: dict.trustStrip.heading, href: securityHref },
    // Czech-only sections, no English counterpart.
    ...(lang === "cs"
      ? [
          { label: "Obory", href: "/obory" },
          { label: "Články", href: "/clanky" },
        ]
      : []),
  ];

  // `only` pairs the web-app link with its signed-in twin (lib/auth-hint.ts).
  const supportLinks: { label: string; href: string; only?: "signed-out-only" | "signed-in-only" }[] = [
    { label: t.supportLinks.faq, href: faqHref },
    { label: t.supportLinks.contact, href: kontaktHref },
    { label: lang === "cs" ? "Přihlášení do aplikace" : "Sign in to the app", href: "/app", only: "signed-out-only" },
    { label: dict.nav.myOverview, href: "/app", only: "signed-in-only" },
    { label: "anote-appka@outlook.com", href: "mailto:anote-appka@outlook.com" },
    { label: "+420 735 852 353", href: "tel:+420735852353" },
  ];

  const legalLinks = [
    { label: t.legalLinks.terms, href: termsHref },
    { label: t.legalLinks.privacy, href: privacyHref },
  ];

  return (
    <footer className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative isolate mx-auto max-w-[1400px] overflow-hidden rounded-[36px] bg-ink text-white sm:rounded-[48px]">
        <div className="grid gap-12 px-6 pb-10 pt-16 sm:px-12 sm:pt-20 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-16">
          <div>
            <p className="display-tight max-w-xs text-[28px] text-white">{t.tagline}</p>
            <div className="mt-7 flex gap-2">
              <a
                href="mailto:anote-appka@outlook.com"
                onClick={() => trackEvent("email_click", { location: "footer" })}
                className="grid size-11 place-items-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
                aria-label="E-mail"
              >
                <Mail className="size-[18px]" />
              </a>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("social_click", { network: "facebook", location: "footer" })}
                className="grid size-11 place-items-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
                aria-label="Facebook"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-[18px]" aria-hidden="true">
                  <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
                </svg>
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("social_click", { network: "instagram", location: "footer" })}
                className="grid size-11 place-items-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
                aria-label="Instagram"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-[18px]"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4.2" />
                  <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
                </svg>
              </a>
            </div>
          </div>

          <nav aria-label={t.product}>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/55">{t.product}</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {productLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t.support}>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/55">{t.support}</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {supportLinks.map((l) =>
                l.href.startsWith("mailto:") || l.href.startsWith("tel:") ? (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      onClick={() =>
                        trackEvent(l.href.startsWith("mailto:") ? "email_click" : "phone_click", { location: "footer" })
                      }
                      className={`${linkCls} tabular`}
                    >
                      {l.label}
                    </a>
                  </li>
                ) : l.href === "/app" ? (
                  // The web app has its own root layout: a full page load.
                  <li key={l.label} className={l.only}>
                    <a
                      href={l.href}
                      onClick={
                        l.only === "signed-in-only"
                          ? () => trackEvent("app_overview_click", { location: "footer" })
                          : undefined
                      }
                      className={linkCls}
                    >
                      {l.label}
                    </a>
                  </li>
                ) : (
                  <li key={l.href}>
                    <Link href={l.href} className={linkCls}>
                      {l.label}
                    </Link>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <nav aria-label={t.legal}>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.12em] text-white/55">{t.legal}</h2>
            <ul className="mt-5 flex flex-col gap-3">
              {legalLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" onClick={openConsentSettings} className={`${linkCls} cursor-pointer text-left`}>
                  {t.legalLinks.cookieSettings}
                </button>
              </li>
            </ul>
          </nav>
        </div>

        {t.disclaimer && (
          <p className="mx-6 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/45 sm:mx-12 lg:mx-16">
            {t.disclaimer}
          </p>
        )}

        <div className="mx-6 flex flex-col justify-between gap-2 border-t border-white/10 py-6 text-[13px] text-white/45 sm:mx-12 sm:flex-row lg:mx-16">
          <p>{t.copyright.replace("{year}", String(new Date().getFullYear()))}</p>
          <p>Made in Prague</p>
        </div>

        {/* Giant wordmark: the ring stands in for the O, as on the app icon. */}
        <Link
          href={homeHref}
          aria-label="ANOTE"
          className="wide flex select-none items-center justify-center gap-[0.04em] px-4 pb-4 pt-2 text-[clamp(5rem,21vw,19rem)] font-semibold leading-[0.8] tracking-[-0.03em] text-white sm:pb-8"
        >
          <span aria-hidden="true">AN</span>
          <Ring className="size-[0.74em] translate-y-[0.01em]" />
          <span aria-hidden="true">TE</span>
        </Link>
      </div>
    </footer>
  );
}
