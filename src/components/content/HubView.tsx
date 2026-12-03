import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ContentPage } from "@/content/types";
import type { Crumb } from "@/lib/jsonld";
import { TypeIn } from "@/components/animations/TypeIn";
import { Breadcrumbs } from "./Breadcrumbs";
import { ContentCta } from "./ContentCta";
import { RegulatoryDisclaimer } from "./RegulatoryDisclaimer";

export function HubView({
  title,
  perex,
  crumbs,
  pages,
  hrefFor,
  kind,
}: {
  title: string;
  perex: string;
  crumbs: Crumb[];
  pages: ContentPage[];
  hrefFor: (slug: string) => string;
  kind: "specialty_page" | "article";
}) {
  return (
    <main>
      <header className="relative isolate overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-40">
        <div className="aurora" aria-hidden="true" />
        <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
          <Breadcrumbs crumbs={crumbs} />
          <TypeIn
            as="h1"
            trigger="load"
            lines={[title]}
            className="display mt-8 max-w-4xl text-[clamp(2.4rem,6.4vw,4.8rem)] text-ink"
          />
          <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-text-secondary sm:text-xl">{perex}</p>
        </div>
      </header>
      <div className="mx-auto max-w-[1180px] px-5 pb-16 sm:px-6 sm:pb-20">
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {pages.map((p) => (
            <li key={p.slug}>
              <Link
                href={hrefFor(p.slug)}
                className="group flex h-full flex-col rounded-[28px] border border-border bg-white p-6 transition-[transform,box-shadow,border-color] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-ink/10 hover:shadow-[var(--shadow-lg)] sm:p-7"
              >
                <h2 className="display-tight text-[1.55rem] text-ink">{p.shortTitle}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">{p.description}</p>
                <span className="mt-auto flex items-center justify-between gap-3 pt-7 text-[15px] font-semibold text-ink">
                  Číst dál
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-mist transition-colors duration-300 group-hover:bg-ink group-hover:text-white"
                  >
                    <ArrowRight className="size-[18px] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-rotate-45" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <RegulatoryDisclaimer />
      <ContentCta
        heading="Vyzkoušejte ANOTE v prohlížeči"
        text="Nahrajte ukázkový rozhovor nebo diktát a podívejte se na návrh zprávy. Bez instalace."
        primary="demo"
        location={kind}
      />
    </main>
  );
}
