import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Block, ContentPage } from "@/content/types";
import type { Crumb } from "@/lib/jsonld";
import { Breadcrumbs } from "./Breadcrumbs";
import { ContentCta } from "./ContentCta";
import { RegulatoryDisclaimer } from "./RegulatoryDisclaimer";

function formatDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}. ${m}. ${y}`;
}

/* Read mode: one column, a comfortable measure, more air above a heading than below it. */
const column = "mx-auto max-w-[50rem] px-5 sm:px-6";
const prose = "max-w-[68ch] text-[17px] leading-[1.75] text-text-secondary";

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return <p className={prose}>{block.text}</p>;
    case "ul":
      return (
        <ul className={`${prose} list-disc space-y-2.5 pl-6 marker:text-primary`}>
          {block.items.map((item) => (
            <li key={item} className="pl-1.5">
              {item}
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className={`${prose} list-decimal space-y-2.5 pl-6 marker:font-semibold marker:text-primary-dark`}>
          {block.items.map((item) => (
            <li key={item} className="pl-1.5">
              {item}
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <>
        {/* Phones: one card per row, header labels inline. */}
        <dl className="space-y-3 sm:hidden">
          {block.rows.map((row) => (
            <div key={row[0]} className="rounded-[20px] border border-border bg-white p-5 shadow-[var(--shadow-sm)]">
              <dt className="font-semibold text-ink">{row[0]}</dt>
              {row.slice(1).map((cell, i) => (
                <dd key={i} className="mt-1.5 text-[15px] leading-relaxed text-text-secondary">
                  {block.head.length > 2 && i === 0 ? (
                    <span className="font-medium text-ink">{cell}</span>
                  ) : (
                    cell
                  )}
                </dd>
              ))}
            </div>
          ))}
        </dl>
        <div className="hidden overflow-x-auto rounded-[24px] border border-border bg-white shadow-[var(--shadow-sm)] sm:block">
          <table className="w-full text-left text-[15px]">
            <thead className="bg-mist text-ink">
              <tr>
                {block.head.map((h) => (
                  <th key={h} scope="col" className="px-5 py-3.5 text-[14px] font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row[0]} className="border-t border-border align-top">
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                        {cell}
                      </th>
                    ) : (
                      <td key={i} className="px-5 py-4 leading-relaxed text-text-secondary">
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      );
  }
}

export function ContentPageView({
  page,
  crumbs,
  kind,
}: {
  page: ContentPage;
  crumbs: Crumb[];
  kind: "specialty_page" | "article";
}) {
  return (
    <main>
      <article>
        <header className="relative isolate overflow-hidden pb-12 pt-32 sm:pb-16 sm:pt-40">
          <div className="aurora" aria-hidden="true" />
          <div className={column}>
            <Breadcrumbs crumbs={crumbs} />
            <h1 className="display mt-8 hyphens-auto text-[clamp(2.1rem,5.4vw,3.9rem)] text-ink">
              {page.title}
            </h1>
            <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-text-secondary sm:text-xl">{page.perex}</p>
            {kind === "article" && (
              <p className="tabular mt-6 text-[14px] text-text-secondary">
                ANOTE · <time dateTime={page.published}>{formatDate(page.published)}</time>
                {page.modified !== page.published && (
                  <>
                    {" "}
                    · aktualizováno <time dateTime={page.modified}>{formatDate(page.modified)}</time>
                  </>
                )}
              </p>
            )}
          </div>
        </header>

        <div className={`${column} space-y-14 pb-16 pt-4 sm:space-y-16 sm:pb-20`}>
          {page.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="display-tight max-w-[30ch] text-[clamp(1.6rem,3.2vw,2.15rem)] text-ink">
                {section.heading}
              </h2>
              <div className="mt-5 space-y-5">
                {section.blocks.map((block, i) => (
                  <BlockView key={i} block={block} />
                ))}
              </div>
            </section>
          ))}

          {page.sources && page.sources.length > 0 && (
            <section className="border-t border-border pt-12">
              <h2 className="display-tight text-[1.5rem] text-ink">Zdroje</h2>
              <ol className="mt-5 max-w-[68ch] list-decimal space-y-3 pl-6 text-[15px] leading-relaxed text-text-secondary marker:text-text-secondary">
                {page.sources.map((src) => (
                  <li key={src.url} className="pl-1.5">
                    {src.label}{" "}
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-words font-medium text-primary-dark underline decoration-primary/30 underline-offset-4 transition-colors hover:decoration-primary-dark [overflow-wrap:anywhere]"
                    >
                      {src.url.replace(/^https?:\/\//, "")}
                    </a>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {page.related.length > 0 && (
            <section className="border-t border-border pt-12">
              <h2 className="display-tight text-[1.5rem] text-ink">Související</h2>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {page.related.map((r) => (
                  <li key={r.href}>
                    <Link
                      href={r.href}
                      className="group flex h-full items-center justify-between gap-4 rounded-[20px] border border-border bg-white px-5 py-4 font-semibold leading-snug text-ink transition-[transform,box-shadow,border-color] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:border-ink/10 hover:shadow-[var(--shadow-md)]"
                    >
                      <span>{r.label}</span>
                      <span
                        aria-hidden="true"
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-mist text-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-white"
                      >
                        <ArrowRight className="size-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-rotate-45" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <RegulatoryDisclaimer />
      </article>
      <ContentCta {...page.cta} location={kind} />
    </main>
  );
}
