"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutGrid, Mic, UserRound } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { initials } from "@/lib/app-format";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/app", label: "Přehled", icon: LayoutGrid },
  { href: "/app/nova", label: "Nová nahrávka", icon: Mic },
  { href: "/app/ucet", label: "Účet", icon: UserRound },
];

/** Signed-in chrome: a glass nav pill like the site's, and a bottom tab bar on phones. */
export function AppShell({
  user,
  children,
}: {
  user: { email: string; displayName: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) =>
    href === "/app" ? pathname === "/app" || pathname.startsWith("/app/zpravy") : pathname.startsWith(href);

  return (
    <div className="relative isolate flex min-h-full flex-1 flex-col">
      <div className="aurora print:hidden" aria-hidden="true" />

      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4 print:hidden">
        <nav
          aria-label="Navigace aplikace"
          className={cn(
            "mx-auto flex h-[60px] max-w-[1180px] items-center justify-between rounded-full border pl-5 pr-2 transition-[background-color,border-color,box-shadow] duration-500",
            scrolled
              ? "border-white/70 bg-white/80 shadow-[0_18px_40px_-24px_rgba(10,18,20,0.35)] backdrop-blur-xl"
              : "border-white/60 bg-white/60 backdrop-blur-md",
          )}
        >
          <Link href="/app" aria-label="ANOTE – přehled" className="rounded-full">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-[14.5px] font-medium whitespace-nowrap transition-colors",
                    isActive(href) ? "bg-ink/[0.06] text-ink" : "text-text-secondary hover:bg-ink/[0.04] hover:text-ink",
                  )}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <Link
              href="/app/ucet"
              title={user.displayName || user.email}
              className="flex h-11 items-center gap-2.5 rounded-full pl-1.5 pr-1.5 transition-colors hover:bg-ink/[0.04] md:pr-4"
            >
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-full bg-ink text-[13px] font-semibold tracking-wide text-white"
              >
                {initials(user.displayName, user.email)}
              </span>
              <span className="hidden max-w-[12rem] truncate text-[14.5px] font-medium text-ink md:block">
                {user.displayName || user.email}
              </span>
              <span className="sr-only md:hidden">Účet</span>
            </Link>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-5 pb-32 pt-28 sm:px-6 sm:pt-32 md:pb-24 print:p-0">
        {children}
      </main>

      {/* Phone tab bar */}
      <nav
        aria-label="Navigace aplikace"
        className="fixed inset-x-3 bottom-3 z-40 rounded-[28px] border border-white/70 bg-white/85 p-1.5 shadow-[var(--shadow-xl)] backdrop-blur-xl md:hidden print:hidden"
        style={{ paddingBottom: "max(0.375rem, env(safe-area-inset-bottom))" }}
      >
        <ul className="grid grid-cols-3 gap-1">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive(href) ? "page" : undefined}
                className={cn(
                  "flex h-14 flex-col items-center justify-center gap-1 rounded-[22px] text-[12px] font-semibold transition-colors",
                  isActive(href) ? "bg-ink text-white" : "text-text-secondary hover:bg-ink/[0.04] hover:text-ink",
                )}
              >
                <Icon className="size-[18px]" aria-hidden="true" />
                {label === "Nová nahrávka" ? "Nahrát" : label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
