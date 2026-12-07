import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Crumb } from "@/lib/jsonld";

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Drobečková navigace" className="text-[14px] text-text-secondary">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {crumbs.map((c, i) => (
          <li key={c.path} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-text-tertiary" aria-hidden="true" />}
            {i < crumbs.length - 1 ? (
              <Link
                href={c.path}
                className="font-medium underline decoration-transparent underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/30"
              >
                {c.name}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold text-ink">
                {c.name}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
