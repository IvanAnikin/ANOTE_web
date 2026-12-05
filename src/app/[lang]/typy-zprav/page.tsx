import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, locales, type Locale } from "@/lib/i18n";
import { siteConfig } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { CtaBand } from "@/components/sections/CtaBand";

const ReportShowcase = dynamic(() =>
  import("@/components/sections/ReportShowcase").then((m) => m.ReportShowcase)
);
const VisitTypes = dynamic(() =>
  import("@/components/sections/VisitTypes").then((m) => m.VisitTypes)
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
  const t = dict.reportTypesPage;
  return pageMetadata("reportTypes", lang as Locale, t.title, t.description);
}

export default async function TypyZpravPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.reportTypesPage;
  const prefix = lang === "cs" ? "" : "/en";
  const demoSlug = "demo";

  return (
    <main>
      <PageHeader title={t.title.replace(" — ANOTE", "")} subtitle={t.subtitle} />
      <ReportShowcase dict={dict} />
      <VisitTypes dict={dict} />
      <CtaBand
        heading={dict.demoPage.ctaHeading}
        primary={{ href: `${prefix}/${demoSlug}`, label: dict.nav.tryDemo, signedInLabel: dict.nav.myOverview }}
        location="report_types_page"
      />
    </main>
  );
}
