import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
    <main className="pt-32 pb-24 bg-background">
      <div className="mx-auto max-w-md px-6">
        <h1 className="text-3xl font-extrabold text-text-primary mb-3">{t.heading}</h1>
        <PasswordResetForm t={t} />
      </div>
    </main>
  );
}
