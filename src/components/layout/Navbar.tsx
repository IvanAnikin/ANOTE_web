"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { PillLink } from "@/components/ui/Pill";
import { OverviewPill } from "@/components/ui/OverviewPill";
import { trackEvent } from "@/lib/analytics";
import type { Dictionary } from "@/lib/dictionary-types";
import type { Locale } from "@/lib/i18n";

export function Navbar({
  lang,
  dict,
}: {
  lang: Locale;
  dict: Dictionary;
}) {
  const t = dict.nav;
  const prefix = lang === "cs" ? "" : "/en";
  const pathname = usePathname();

  // Localized slugs for EN
  const reportTypesHref =
    lang === "cs" ? `${prefix}/typy-zprav` : "/en/report-types";
  const pricingHref = lang === "cs" ? `${prefix}/cenik` : "/en/pricing";
  const kontaktHref = lang === "cs" ? `${prefix}/kontakt` : "/en/contact";
  const demoHref = `${prefix}/demo`;
  const faqHref = `${prefix}/faq`;

  // "Jak to funguje" — anchor on homepage, navigate+hash on other pages
  const isHomepage = pathname === "/" || pathname === "/en" || pathname === "/cs";
  const howItWorksHref = isHomepage
    ? "#how-it-works"
    : `${prefix || "/"}#how-it-works`;

  const navLinks = [
    { label: t.howItWorks, href: howItWorksHref },
    { label: t.reportTypes, href: reportTypesHref },
    // Czech-only section, no English counterpart.
    ...(lang === "cs" ? [{ label: "Obory", href: "/obory" }] : []),
    { label: t.pricing, href: pricingHref },
    { label: t.faq, href: faqHref },
    { label: t.contact, href: kontaktHref },
  ];

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const otherLocale = lang === "cs" ? "en" : "cs";
  const signInLabel = t.signIn;
  const localePrefix = otherLocale === "cs" ? "/" : "/en";

  const isActive = (href: string) =>
    !href.includes("#") && (pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label="Hlavní navigace"
        className={cn(
          "relative mx-auto flex h-[60px] max-w-[1180px] items-center justify-between rounded-full border pl-5 pr-2 transition-[background-color,border-color,box-shadow] duration-500",
          scrolled || mobileOpen
            ? "border-white/70 bg-white/75 shadow-[0_18px_40px_-24px_rgba(10,18,20,0.35)] backdrop-blur-xl"
            : "border-white/60 bg-white/55 backdrop-blur-md",
        )}
      >
        <Link href={lang === "cs" ? "/" : "/en"} aria-label="ANOTE" className="rounded-full">
          <Logo />
        </Link>

        {/* Tighter links below 1280 px: at 1024 px the centred list ran into
            "EN" + "Vyzkoušet demo" on the right. */}
        <ul className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-0.5 lg:flex xl:gap-1">
          {navLinks.map((link) => {
            const cls = cn(
              "rounded-full px-2.5 py-2 text-[14.5px] font-medium transition-colors whitespace-nowrap xl:px-3.5",
              isActive(link.href)
                ? "bg-ink/[0.06] text-ink"
                : "text-text-secondary hover:bg-ink/[0.04] hover:text-ink",
            );
            return (
              <li key={link.href}>
                {link.href.startsWith("#") ? (
                  <a href={link.href} className={cls}>
                    {link.label}
                  </a>
                ) : (
                  <Link href={link.href} className={cls} aria-current={isActive(link.href) ? "page" : undefined}>
                    {link.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1.5">
          {/* Switching language swaps <html lang>, analytics context and JSON-LD: a full page load, not a client transition. */}
          <a
            href={localePrefix}
            hrefLang={otherLocale}
            className="hidden h-11 items-center rounded-full px-3.5 text-[13px] font-semibold tracking-[0.06em] text-text-secondary transition-colors hover:bg-ink/[0.04] hover:text-ink sm:inline-flex"
          >
            {otherLocale.toUpperCase()}
          </a>
          {/* Signed-in web app (Czech only, its own root layout: a full page load).
              Signed in, the pill below leads there instead, so the icon goes. */}
          <a
            href="/app"
            aria-label={signInLabel}
            title={signInLabel}
            className="signed-out-only hidden h-11 items-center gap-2 rounded-full px-3 text-[14.5px] font-medium whitespace-nowrap text-text-secondary transition-colors hover:bg-ink/[0.04] hover:text-ink sm:inline-flex lg:hidden xl:inline-flex"
          >
            <UserRound className="size-[18px]" aria-hidden="true" />
          </a>
          <span className="hidden sm:block">
            <PillLink
              href={demoHref}
              className="signed-out-only"
              onClick={() => trackEvent("cta_click", { location: "navbar" })}
            >
              {t.tryDemo}
            </PillLink>
            <OverviewPill label={t.myOverview} location="navbar" />
          </span>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full text-ink transition-colors hover:bg-ink/[0.05] lg:hidden cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
          >
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span
                className={cn(
                  "absolute left-0 h-[2px] w-5 rounded-full bg-current transition-all duration-300",
                  mobileOpen ? "top-[5px] rotate-45" : "top-0",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 h-[2px] w-5 rounded-full bg-current transition-all duration-300",
                  mobileOpen ? "top-[5px] -rotate-45" : "top-[10px]",
                )}
              />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile sheet */}
      <div
        id="mobile-menu"
        hidden={!mobileOpen}
        className="lg:hidden fixed inset-x-3 top-[84px] bottom-3 overflow-y-auto rounded-[28px] border border-white/70 bg-white/90 p-6 shadow-[var(--shadow-xl)] backdrop-blur-xl animate-fade-in"
      >
        <ul className="flex flex-col">
          {[...navLinks, { label: t.demo, href: demoHref }].map((link) => (
            <li key={link.href} className="border-b border-border/70 last:border-0">
              {link.href.startsWith("#") ? (
                <a
                  href={link.href}
                  className="display-tight block py-4 text-[28px] text-ink"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  href={link.href}
                  className="display-tight block py-4 text-[28px] text-ink"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3">
          <PillLink
            href={demoHref}
            size="lg"
            className="signed-out-only w-full"
            onClick={() => {
              setMobileOpen(false);
              trackEvent("cta_click", { location: "navbar" });
            }}
          >
            {t.tryDemo}
          </PillLink>
          <OverviewPill
            label={t.myOverview}
            location="navbar"
            size="lg"
            className="w-full"
            onClick={() => setMobileOpen(false)}
          />
          <PillLink native href="/app" tone="light" size="lg" className="signed-out-only w-full">
            {signInLabel}
          </PillLink>
          <PillLink native href={localePrefix} hrefLang={otherLocale} tone="light" size="lg" className="w-full">
            {otherLocale === "en" ? "English" : "Čeština"}
          </PillLink>
        </div>
      </div>
    </header>
  );
}
