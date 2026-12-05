import type { Metadata } from "next";
import { Mic } from "lucide-react";
import { NotesBrowser } from "@/components/app/NotesBrowser";
import { PillLink } from "@/components/ui/Pill";
import { dayKey, firstName, weekStartKey } from "@/lib/app-format";
import { getSessionUser } from "@/lib/server/auth";
import { listNotes } from "@/lib/server/notes-store";
import type { NoteSummary } from "@/lib/notes-core";

export const metadata: Metadata = { title: "Přehled" };
export const dynamic = "force-dynamic";

function greeting(now: Date): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Prague", hour: "numeric", hourCycle: "h23" }).format(now));
  if (hour < 10) return "Dobré ráno";
  if (hour >= 18) return "Dobrý večer";
  return "Dobrý den";
}

export default async function OverviewPage() {
  const user = await getSessionUser();
  if (!user) return null; // the layout redirects

  let notes: NoteSummary[] = [];
  let loadError = false;
  try {
    notes = await listNotes(user.email);
  } catch (e) {
    console.error("overview: list failed:", (e as Error)?.message);
    loadError = true;
  }

  const now = new Date();
  const monday = weekStartKey(now);
  const thisWeek = notes.filter((n) => dayKey(n.created_at) >= monday).length;
  const minutes = Math.round(notes.reduce((s, n) => s + n.duration_seconds, 0) / 60);

  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <section className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="display-tight text-[clamp(2.2rem,6vw,3.6rem)] text-ink">
            {greeting(now)}, {firstName(user.displayName, user.email)}
          </h1>
          <p className="mt-3 max-w-[36rem] text-[17px] leading-relaxed text-text-secondary sm:text-lg">
            Zprávy z mobilní aplikace i z webu na jednom místě.
          </p>
        </div>
        {/* Phones have "Nahrát" in the tab bar. */}
        <span className="hidden sm:block">
          <PillLink href="/app/nova" size="lg" icon={<Mic className="size-[18px]" aria-hidden="true" />}>
            Nová nahrávka
          </PillLink>
        </span>
      </section>

      <section aria-label="Souhrn" className="grid grid-cols-3 gap-3 sm:gap-4">
        <Stat label="Zprávy celkem" value={notes.length} />
        <Stat label="Tento týden" value={thisWeek} />
        <Stat label="Minut nahrávek" value={minutes} />
      </section>

      {loadError ? (
        <div role="alert" className="rounded-[28px] border border-error/30 bg-white p-6 text-[15px] text-ink">
          Zprávy se teď nepodařilo načíst. Zkuste stránku obnovit za chvíli.
        </div>
      ) : (
        <NotesBrowser notes={notes} nowIso={now.toISOString()} />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[24px] border border-border bg-white p-4 shadow-[var(--shadow-sm)] sm:rounded-[28px] sm:p-6">
      <p className="display tabular text-[clamp(1.9rem,6vw,3rem)] leading-none text-ink">{value}</p>
      <p className="mt-2 text-[13px] font-medium leading-snug text-text-secondary sm:mt-3 sm:text-[15px]">{label}</p>
    </div>
  );
}
