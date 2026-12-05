import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, locales, type Locale } from "@/lib/i18n";
import { siteConfig } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { CtaBand } from "@/components/sections/CtaBand";

const Pricing = dynamic(() =>
  import("@/components/sections/Pricing").then((m) => m.Pricing)
);

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang as Locale);
  const t = dict.pricingPage;
  return pageMetadata("pricing", lang as Locale, t.title, t.description);
}

export default async function CenikPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.pricingPage;
  const prefix = lang === "cs" ? "" : "/en";
  const kontaktSlug = lang === "cs" ? "kontakt" : "contact";

  return (
    <main>
      <PageHeader title={dict.pricing.heading} subtitle={t.subtitle} />
      <Pricing dict={dict} />
      <CtaBand
        heading={dict.bottomCta.ctaOnlyHeading}
        primary={{ href: `${prefix}/${kontaktSlug}`, label: dict.bottomCta.ctaOnlyButton }}
        secondary={{ href: `${prefix}/demo`, label: dict.nav.tryDemo, signedInLabel: dict.nav.myOverview }}
        location="pricing_page"
      />
    </main>
  );
}
