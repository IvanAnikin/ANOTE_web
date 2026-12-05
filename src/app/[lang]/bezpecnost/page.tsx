import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, locales, type Locale } from "@/lib/i18n";
import { siteConfig } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { CtaBand } from "@/components/sections/CtaBand";

const Privacy = dynamic(() =>
  import("@/components/sections/Privacy").then((m) => m.Privacy)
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
  const t = dict.securityPage;
  return pageMetadata("security", lang as Locale, t.title, t.description);
}

export default async function BezpecnostPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.securityPage;
  const prefix = lang === "cs" ? "" : "/en";
  const demoSlug = "demo";

  return (
    <main>
      <PageHeader title={t.title.replace(" — ANOTE", "")} subtitle={t.subtitle} />
      <Privacy dict={dict} />
      <CtaBand
        heading={dict.demoPage.ctaHeading}
        primary={{ href: `${prefix}/${demoSlug}`, label: dict.nav.tryDemo, signedInLabel: dict.nav.myOverview }}
        location="security_page"
      />
    </main>
  );
}
