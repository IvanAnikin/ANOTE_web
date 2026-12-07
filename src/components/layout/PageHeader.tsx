"use client";

import { TypeIn } from "@/components/animations/TypeIn";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
}

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <section className="relative isolate overflow-hidden pb-16 pt-36 sm:pb-20 sm:pt-44">
      <div className="aurora" aria-hidden="true" />
      <div className="mx-auto max-w-5xl px-5 text-center sm:px-6">
        <TypeIn
          as="h1"
          trigger="load"
          lines={[title]}
          className="display mx-auto text-[clamp(2.8rem,7.4vw,5.6rem)] text-ink"
        />
        {subtitle && (
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary sm:text-xl">{subtitle}</p>
        )}
      </div>
    </section>
  );
}
