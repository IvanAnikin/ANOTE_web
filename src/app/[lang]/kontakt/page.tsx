import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Locale } from "@/lib/i18n";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { BottomCTA } from "@/components/sections/BottomCTA";
import { TypeIn } from "@/components/animations/TypeIn";
import { Mail, Phone } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang as Locale);
  const t = dict.kontakt;
  return pageMetadata("contact", lang as Locale, t.title, t.description);
}

export default async function KontaktPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const t = dict.kontakt;

  return (
    <main>
      {/* Direct contact info */}
      <section className="relative isolate overflow-hidden pb-16 pt-36 sm:pb-20 sm:pt-44">
        <div className="aurora" aria-hidden="true" />
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-6">
          <TypeIn
            as="h1"
            trigger="load"
            lines={[t.heading]}
            className="display mx-auto text-[clamp(2.8rem,7.4vw,5.6rem)] text-ink"
          />
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            {t.subheading}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <TrackedLink
              href={`mailto:${t.email}`}
              eventName="email_click"
              eventProps={{ location: "contact_page" }}
              className="inline-flex items-center gap-3 rounded-full border border-border bg-white py-2 pl-2 pr-5 text-[16px] font-semibold text-ink shadow-[var(--shadow-sm)] transition-colors hover:border-ink/25"
            >
              <span className="grid size-10 place-items-center rounded-full bg-ink text-white">
                <Mail className="size-[18px]" aria-hidden="true" />
              </span>
              <span>
                <span className="sr-only">{t.emailLabel}: </span>
                {t.email}
              </span>
            </TrackedLink>
            {t.phones.map((phone) => (
              <TrackedLink
                key={phone}
                href={`tel:${phone.replace(/\s/g, "")}`}
                eventName="phone_click"
                eventProps={{ location: "contact_page" }}
                className="tabular inline-flex items-center gap-3 rounded-full border border-border bg-white py-2 pl-2 pr-5 text-[16px] font-semibold text-ink shadow-[var(--shadow-sm)] transition-colors hover:border-ink/25"
              >
                <span className="grid size-10 place-items-center rounded-full bg-spectrum text-ink">
                  <Phone className="size-[18px]" aria-hidden="true" />
                </span>
                <span>
                  <span className="sr-only">{t.phoneLabel}: </span>
                  {phone}
                </span>
              </TrackedLink>
            ))}
          </div>
        </div>
      </section>

      {/* Reuse the contact form */}
      <BottomCTA dict={dict} />
    </main>
  );
}
