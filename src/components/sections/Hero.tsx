"use client";

import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { AudioLines, Globe2, Play, Smartphone } from "lucide-react";
import { PillButton, PillLink } from "@/components/ui/Pill";
import { PhoneScreenshot } from "@/components/ui/Phone";
import { TypeIn } from "@/components/animations/TypeIn";
import { trackEvent } from "@/lib/analytics";
import { HeroPhoneDemo } from "@/components/sections/HeroPhoneDemo";
import { PLAY_DEMO_VIDEO_EVENT } from "@/components/sections/DemoVideo";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/dictionary-types";

const badgeIcons = [Globe2, Smartphone, AudioLines];

// The arc: live demo in the middle, real app screens fanned around it.
const arc = [
  {
    base: "/screenshots/IMG_0304",
    top: "#263646",
    alt: 2,
    sizes: "232px",
    cls: "hidden lg:block w-[232px] top-[150px] -translate-x-[calc(50%+560px)] -rotate-[13deg]",
    delay: 0.32,
  },
  {
    base: "/screenshots/IMG_0306",
    top: "#1e293b",
    alt: 0,
    sizes: "(min-width: 640px) 244px, 190px",
    cls: "w-[190px] sm:w-[244px] top-[64px] sm:top-[46px] -translate-x-[calc(50%+170px)] sm:-translate-x-[calc(50%+292px)] -rotate-[7deg]",
    delay: 0.2,
  },
  {
    base: "/screenshots/IMG_0305",
    top: "#0e131b",
    alt: 1,
    sizes: "(min-width: 640px) 244px, 190px",
    cls: "w-[190px] sm:w-[244px] top-[64px] sm:top-[46px] -translate-x-[calc(50%-170px)] sm:-translate-x-[calc(50%-292px)] rotate-[7deg]",
    delay: 0.24,
  },
  {
    base: "/screenshots/IMG_0299",
    top: "#ffffff",
    alt: 3,
    sizes: "232px",
    cls: "hidden lg:block w-[232px] top-[150px] -translate-x-[calc(50%-560px)] rotate-[13deg]",
    delay: 0.36,
  },
];

export function Hero({ dict }: { dict: Dictionary }) {
  const t = dict.hero;
  const pathname = usePathname();
  const firstSegment = pathname.split("/")[1];
  const lang = firstSegment === "cs" || firstSegment === "en" ? firstSegment : "cs";
  const reduce = useReducedMotion();

  // Always declare initial/animate: the server renders the initial state, so
  // dropping the props for reduced motion would leave the phones invisible.
  const rise = (delay: number) => ({
    initial: { y: 140, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: reduce
      ? { duration: 0 }
      : { duration: 1.3, delay, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  });

  return (
    <section id="hero" className="relative isolate overflow-hidden pb-24 pt-32 sm:pb-28 sm:pt-40">
      <div className="aurora" aria-hidden="true" />
      <div className="aurora-center" aria-hidden="true" />

      <div className="mx-auto max-w-6xl px-5 text-center sm:px-6">
        {/* The h1 paints on first frame (only its colour animates), so it stays the LCP element. */}
        <TypeIn
          as="h1"
          trigger="load"
          lines={[t.headingLine1, { text: t.headingLine2, ink: "var(--color-primary)" }]}
          className="display mx-auto text-[clamp(2.9rem,8.6vw,6rem)] text-ink"
          speed={42}
          delay={120}
        />

        <p className="mx-auto mt-7 max-w-[35rem] text-[17px] leading-relaxed text-text-secondary sm:text-xl">
          {t.description}
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <PillLink
            href={`/${lang}/demo`}
            size="lg"
            className="w-full max-w-[320px] sm:w-auto"
            onClick={() => trackEvent("cta_click", { location: "hero" })}
          >
            {t.ctaPrimary}
          </PillLink>
          <PillButton
            tone="light"
            size="lg"
            icon={<Play className="size-4 fill-current" />}
            className="w-full max-w-[320px] sm:w-auto"
            onClick={() => {
              // Start the clip inside the tap (iOS allows it even in Low Power Mode), then scroll to it.
              window.dispatchEvent(new Event(PLAY_DEMO_VIDEO_EVENT));
              document.getElementById("demo-video")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            {t.ctaSecondary}
          </PillButton>
        </div>

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[15px] text-text-secondary">
          {t.badges.map((label, i) => {
            const Icon = badgeIcons[i] ?? Globe2;
            return (
              <li key={label} className="inline-flex items-center gap-2">
                <Icon className="size-4 text-primary" strokeWidth={2} aria-hidden="true" />
                {label}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Phone arc */}
      <div className="relative mx-auto mt-14 h-[600px] max-w-[1440px] sm:mt-16 sm:h-[700px]">
        {arc.map((p) => (
          <motion.div
            key={p.base}
            {...rise(p.delay)}
            className={cn(
              "absolute left-1/2",
              p.cls,
            )}
          >
            <PhoneScreenshot base={p.base} sizes={p.sizes} alt={dict.demoVideo.screenshots[p.alt]} topColor={p.top} />
          </motion.div>
        ))}
        <motion.div {...rise(0.1)} className="absolute left-1/2 top-0 z-10 w-[262px] -translate-x-1/2 sm:w-[300px]">
          <HeroPhoneDemo dict={dict} />
        </motion.div>
      </div>
    </section>
  );
}
