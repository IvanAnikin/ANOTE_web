import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KeyRound } from "lucide-react";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { PasswordResetForm } from "@/components/account/PasswordResetForm";

// Reached only from the password-reset e-mail sent by the mobile app backend.
// Not in navigation, not in the sitemap (src/lib/seo.ts routes), never indexed.
// Analytics and the cookie banner are skipped on this route (see SiteAnalytics).
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang as Locale);
  return {
    title: dict.passwordReset.title,
    robots: { index: false, follow: false, nocache: true },
    referrer: "no-referrer",
    alternates: { canonical: null, languages: {} },
  };
}

export default async function ZmenaHeslaPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.passwordReset;

  return (
    <main className="relative isolate overflow-hidden px-4 pb-24 pt-32 sm:pb-32 sm:pt-40">
      <div className="aurora" aria-hidden="true" />
      <div className="mx-auto max-w-[30rem] rounded-[32px] border border-[#e8eeee] bg-white p-6 shadow-[var(--shadow-chip)] sm:p-10">
        <span
          aria-hidden="true"
          className="mb-6 grid size-12 place-items-center rounded-full bg-ink text-white"
        >
          <KeyRound className="size-5" />
        </span>
        <h1 className="display-tight mb-3 text-[clamp(2rem,7vw,2.6rem)] text-ink">{t.heading}</h1>
        <PasswordResetForm t={t} />
      </div>
    </main>
  );
}
