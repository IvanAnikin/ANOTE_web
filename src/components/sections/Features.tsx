"use client";

import { usePathname } from "next/navigation";
import { TypeIn } from "@/components/animations/TypeIn";
import { TranscriptionModes } from "@/components/sections/TranscriptionModes";
import { TemplateMarquee } from "@/components/sections/TemplateMarquee";
import { TimeCalculator } from "@/components/sections/TimeCalculator";
import type { Dictionary } from "@/lib/dictionary-types";

export function Features({ dict }: { dict: Dictionary }) {
  const t = dict.features;
  const pathname = usePathname();
  const lang = pathname.startsWith("/en") ? "en" : "cs";

  return (
    <section id="features" className="relative overflow-hidden pb-28 sm:pb-36">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-6">
        <TypeIn
          as="h2"
          lines={[t.heading]}
          className="display mx-auto max-w-4xl text-center text-[clamp(2.6rem,6.4vw,5rem)] text-ink"
        />
        <div className="mt-20 sm:mt-28">
          <TranscriptionModes dict={dict} />
        </div>
      </div>

      <div className="mt-28 sm:mt-40">
        <TemplateMarquee dict={dict} lang={lang} />
      </div>

      <div className="mt-28 sm:mt-40">
        <TimeCalculator dict={dict} lang={lang} />
      </div>
    </section>
  );
}
