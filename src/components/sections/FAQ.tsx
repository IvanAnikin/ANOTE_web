"use client";

import { Accordion } from "@/components/ui/Accordion";
import type { Dictionary } from "@/lib/dictionary-types";

export function FAQ({ dict }: { dict: Dictionary }) {
  const t = dict.faq;
  const faqItems = t.items.map((item, i) => ({
    id: String(i),
    title: item.q,
    content: item.a,
  }));

  return (
    <section id="faq" className="pb-24 sm:pb-32">
      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        <h2 className="sr-only">{t.heading}</h2>
        <Accordion items={faqItems} />
      </div>
    </section>
  );
}
