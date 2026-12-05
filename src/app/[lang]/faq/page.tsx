import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, locales, type Locale } from "@/lib/i18n";
import { siteConfig } from "@/lib/constants";
import { PageHeader } from "@/components/layout/PageHeader";
import { CtaBand } from "@/components/sections/CtaBand";

const FAQ = dynamic(() =>
  import("@/components/sections/FAQ").then((m) => m.FAQ)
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
  const t = dict.faqPage;
  return pageMetadata("faq", lang as Locale, t.title, t.description);
}

function FAQJsonLd({ dict, lang }: { dict: Awaited<ReturnType<typeof getDictionary>>; lang: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
    inLanguage: lang === "cs" ? "cs-CZ" : "en-US",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export default async function FAQPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.faqPage;
  const prefix = lang === "cs" ? "" : "/en";
  const kontaktSlug = lang === "cs" ? "kontakt" : "contact";

  return (
    <main>
      <FAQJsonLd dict={dict} lang={lang} />
      <PageHeader title={t.title.replace(" — ANOTE", "")} />
      <FAQ dict={dict} />
      <CtaBand
        heading={lang === "cs" ? "Máte další otázky?" : "Have more questions?"}
        primary={{ href: `${prefix}/${kontaktSlug}`, label: dict.bottomCta.ctaOnlyButton }}
        secondary={{ href: `${prefix}/demo`, label: dict.nav.tryDemo, signedInLabel: dict.nav.myOverview }}
        location="faq_page"
      />
    </main>
  );
}
