import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { PageHeader } from "@/components/layout/PageHeader";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang as Locale);
  const t = dict.ochranaSoukromi;
  return pageMetadata("privacy", lang as Locale, t.title, t.description);
}

export default async function OchranaSoukromiPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.ochranaSoukromi;

  return (
    <main>
      <article>
        <PageHeader title={t.heading} subtitle={t.lastUpdated} />
        <div className="mx-auto max-w-[46rem] space-y-12 px-5 pb-24 sm:space-y-14 sm:px-6 sm:pb-32">
          {t.sections.map((section, i) => (
            <section key={i}>
              <h2 className="display-tight text-[clamp(1.5rem,3vw,1.9rem)] text-ink">{section.heading}</h2>
              {"subsections" in section && section.subsections ? (
                <div className="mt-6 space-y-7">
                  {section.subsections.map((sub, j) => (
                    <div key={j}>
                      <h3 className="text-[18px] font-semibold tracking-[-0.01em] text-ink">{sub.heading}</h3>
                      <p className="mt-2 max-w-[68ch] text-[17px] leading-[1.75] text-text-secondary">{sub.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 max-w-[68ch] text-[17px] leading-[1.75] text-text-secondary">{section.content}</p>
              )}
            </section>
          ))}

          <p className="rounded-[24px] border border-border bg-mist/70 px-5 py-4 text-[14px] leading-relaxed text-text-secondary sm:px-6 sm:py-5">
            {t.note}
          </p>
        </div>
      </article>
    </main>
  );
}
