import { Info } from "lucide-react";

/** Product disclaimer shown on every /obory and /clanky page (ANOTE_legal.md §2.2 wording). */
export function RegulatoryDisclaimer() {
  return (
    <aside className="mx-auto max-w-[50rem] px-5 pb-12 sm:px-6">
      <div className="flex gap-3.5 rounded-[24px] border border-border bg-mist/70 px-5 py-4 sm:px-6 sm:py-5">
        <Info className="mt-0.5 size-[18px] shrink-0 text-primary-dark" aria-hidden="true" />
        <p className="text-[14px] leading-relaxed text-text-secondary">
          ANOTE je softwarový nástroj pro přepis, strukturování a přípravu návrhu zdravotnické
          dokumentace na základě rozhovoru lékaře s pacientem nebo diktátu lékaře. Výstup je pouze
          návrhem a před jakýmkoli klinickým použitím jej musí zkontrolovat, upravit a schválit
          kvalifikovaný zdravotnický pracovník.
        </p>
      </div>
    </aside>
  );
}
