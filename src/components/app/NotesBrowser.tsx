"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, Globe, History, Mic, RefreshCw, Search, Smartphone, X } from "lucide-react";
import { PillLink } from "@/components/ui/Pill";
import { dayKey, formatDayHeading, formatDuration, formatTime, plural } from "@/lib/app-format";
import { visitTypeLabel, type NoteSummary } from "@/lib/notes-core";
import { cn } from "@/lib/utils";

function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

export function NotesBrowser({ notes, nowIso }: { notes: NoteSummary[]; nowIso: string }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<string>("");
  const now = useMemo(() => new Date(nowIso), [nowIso]);

  const types = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of notes) counts.set(n.visit_type, (counts.get(n.visit_type) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  }, [notes]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return notes.filter(
      (n) =>
        (!type || n.visit_type === type) &&
        (!q || normalize(n.preview).includes(q) || normalize(visitTypeLabel(n.visit_type)).includes(q)),
    );
  }, [notes, query, type]);

  const groups = useMemo(() => {
    const out: { key: string; items: NoteSummary[] }[] = [];
    for (const n of filtered) {
      const key = dayKey(n.created_at);
      const last = out[out.length - 1];
      if (last && last.key === key) last.items.push(n);
      else out.push({ key, items: [n] });
    }
    return out;
  }, [filtered]);

  if (notes.length === 0) return <EmptyState />;

  return (
    <section aria-label="Zprávy" className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <label className="relative block">
          <span className="sr-only">Hledat ve zprávách</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-text-tertiary" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Hledat ve zprávách…"
            className="h-12 w-full rounded-full border border-border bg-white pl-11 pr-11 text-base text-ink shadow-[var(--shadow-sm)] placeholder:text-text-tertiary transition-[border-color,box-shadow] duration-300 hover:border-ink/20 focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Vymazat hledání"
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-text-secondary hover:bg-ink/[0.05] hover:text-ink"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </label>

        {types.length > 1 && (
          <div role="radiogroup" aria-label="Typ zprávy" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <TypeChip active={!type} onClick={() => setType("")}>
              Vše
            </TypeChip>
            {types.map((t) => (
              <TypeChip key={t} active={type === t} onClick={() => setType(type === t ? "" : t)}>
                {visitTypeLabel(t)}
              </TypeChip>
            ))}
          </div>
        )}
      </div>

      {groups.length === 0 ? (
        <div className="rounded-[28px] border border-border bg-white p-8 text-center">
          <p className="text-[17px] font-semibold text-ink">Nic jsme nenašli</p>
          <p className="mt-1 text-[15px] text-text-secondary">Zkuste jiné slovo nebo zrušte filtr.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setType("");
            }}
            className="mt-4 inline-flex h-10 cursor-pointer items-center rounded-full border border-border px-4 text-[14px] font-semibold text-ink hover:border-ink/25"
          >
            Zobrazit vše
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {groups.map((g) => (
            <div key={g.key}>
              <h2 className="mb-3 flex items-baseline justify-between gap-3 px-1">
                <span className="text-[13px] font-semibold uppercase tracking-[0.12em] text-text-secondary">
                  {formatDayHeading(g.key, now)}
                </span>
                <span className="tabular text-[13px] text-text-tertiary">
                  {g.items.length} {plural(g.items.length, "zpráva", "zprávy", "zpráv")}
                </span>
              </h2>
              <ul className="flex flex-col gap-2.5">
                {g.items.map((n) => (
                  <li key={n.id}>
                    <NoteRow note={n} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function TypeChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={cn(
        "h-10 shrink-0 cursor-pointer rounded-full px-4 text-[14px] font-semibold whitespace-nowrap transition-colors duration-300",
        active ? "bg-ink text-white shadow-[0_8px_18px_-10px_rgba(10,18,20,0.6)]" : "bg-mist text-text-secondary hover:bg-[#e8eeee] hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}

function NoteRow({ note }: { note: NoteSummary }) {
  const SourceIcon = note.source === "web" ? Globe : Smartphone;
  return (
    <Link
      href={`/app/zpravy/${note.id}`}
      className="group flex items-start gap-4 rounded-[24px] border border-border bg-white p-4 transition-[box-shadow,transform,border-color] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:border-ink/10 hover:shadow-[var(--shadow-lg)] sm:p-5"
    >
      <div className="flex w-12 shrink-0 flex-col items-start pt-0.5 sm:w-14">
        <span className="tabular text-[17px] font-semibold text-ink">{formatTime(note.created_at)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="rounded-full bg-ink/[0.05] px-2.5 py-0.5 text-[13px] font-medium text-text-secondary">
            {visitTypeLabel(note.visit_type)}
          </span>
          <span className="inline-flex items-center gap-1 text-[13px] text-text-tertiary">
            <SourceIcon className="size-3.5" aria-hidden="true" />
            <span className="sr-only">{note.source === "web" ? "Z webu" : "Z mobilu"}</span>
            {note.duration_seconds > 0 && <span className="tabular">{formatDuration(note.duration_seconds)}</span>}
            {note.duration_seconds > 0 && note.word_count > 0 && <span aria-hidden="true">·</span>}
            {note.word_count > 0 && (
              <span className="tabular">
                {note.word_count} {plural(note.word_count, "slovo", "slova", "slov")}
              </span>
            )}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-text-secondary">
          {note.preview || <span className="italic">Bez textu</span>}
        </p>
      </div>
      <ChevronRight
        className="mt-1 size-5 shrink-0 text-text-tertiary transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:text-ink"
        aria-hidden="true"
      />
    </Link>
  );
}

function EmptyState() {
  const steps = [
    { icon: Smartphone, text: "Otevřete aplikaci ANOTE v telefonu." },
    { icon: History, text: "Klepněte vlevo nahoře na Historii." },
    { icon: RefreshCw, text: "Zvolte „Synchronizovat s webem“." },
  ];
  return (
    <section className="rounded-[32px] border border-border bg-white p-6 shadow-[var(--shadow-sm)] sm:p-10">
      <h2 className="display-tight text-[clamp(1.6rem,4vw,2.2rem)] text-ink">Zatím tu nejsou žádné zprávy</h2>
      <p className="mt-3 max-w-[40rem] text-[16px] leading-relaxed text-text-secondary">
        Zprávy z mobilní aplikace se sem dostanou synchronizací. Zprávu můžete nahrát i přímo tady na webu.
      </p>
      <ol className="mt-8 grid gap-3 sm:grid-cols-3">
        {steps.map(({ icon: Icon, text }, i) => (
          <li key={text} className="flex items-center gap-3 rounded-[20px] bg-mist/70 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-primary-dark shadow-[var(--shadow-sm)]">
              <Icon className="size-[18px]" aria-hidden="true" />
            </span>
            <span className="text-[15px] leading-snug text-ink">
              <span className="tabular mr-1 font-semibold">{i + 1}.</span>
              {text}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-8">
        <PillLink href="/app/nova" size="lg" icon={<Mic className="size-[18px]" aria-hidden="true" />}>
          Nahrát zprávu na webu
        </PillLink>
      </div>
    </section>
  );
}
