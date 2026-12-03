"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TypeIn } from "@/components/animations/TypeIn";
import { PillLink } from "@/components/ui/Pill";
import type { Dictionary } from "@/lib/dictionary-types";
import { trackEvent } from "@/lib/analytics";

/**
 * Muted, looping app demo. Horizontal (16:9) on wider screens, vertical (9:16)
 * on phones; the file is only fetched once the player is near the viewport and
 * it only plays while visible. With prefers-reduced-motion it does not
 * autoplay and shows controls instead.
 */
function DemoClip({ lang, label }: { lang: "cs" | "en"; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [vertical, setVertical] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [near, setNear] = useState(false);
  const playTracked = useRef(false);

  useEffect(() => {
    const narrow = window.matchMedia("(max-width: 639px)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setVertical(narrow.matches);
      setReducedMotion(motionQuery.matches);
    };
    update();
    narrow.addEventListener("change", update);
    motionQuery.addEventListener("change", update);
    return () => {
      narrow.removeEventListener("change", update);
      motionQuery.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
        if (reducedMotion) return;
        if (entry.isIntersecting) void el.play().catch(() => {});
        else el.pause();
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion, vertical]);

  const format = vertical ? "9x16" : "16x9";
  const base = `/videos/anote-demo-${lang}-${format}`;

  return (
    <div
      className={`mx-auto overflow-hidden rounded-[28px] bg-white p-1.5 shadow-[0_60px_120px_-40px_rgba(53,194,212,0.35)] ${
        vertical ? "max-w-sm" : "max-w-5xl"
      }`}
    >
      <video
        key={format}
        ref={ref}
        className="block h-auto w-full rounded-[22px]"
        width={vertical ? 1080 : 1920}
        height={vertical ? 1920 : 1080}
        poster={`${base}.jpg`}
        src={near ? `${base}.mp4` : undefined}
        muted
        loop
        playsInline
        autoPlay={!reducedMotion}
        controls={reducedMotion}
        preload="none"
        aria-label={label}
        onPlay={() => {
          // Once per page view: the clip autoplays (muted) when scrolled into view.
          if (playTracked.current) return;
          playTracked.current = true;
          trackEvent("video_play", { location: "demo_video" });
        }}
      />
    </div>
  );
}

export function DemoVideo({ dict }: { dict: Dictionary }) {
  const t = dict.demoVideo;
  const pathname = usePathname();
  const firstSegment = pathname.split("/")[1];
  const lang = firstSegment === "cs" || firstSegment === "en" ? firstSegment : "cs";

  return (
    <section id="demo-video" className="px-3 sm:px-5">
      <div className="relative isolate mx-auto max-w-[1400px] overflow-hidden rounded-[36px] bg-ink px-5 py-24 text-white sm:rounded-[48px] sm:px-8 sm:py-32">
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[55%] -z-10 h-[70%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(53,194,212,0.22),rgba(142,155,255,0.12)_55%,transparent)] blur-2xl"
        />
        <TypeIn
          as="h2"
          lines={[t.heading]}
          ghost="rgba(255,255,255,0.14)"
          className="display mx-auto max-w-4xl text-center text-[clamp(2.4rem,6vw,4.8rem)] text-white"
        />

        <div className="mt-14 sm:mt-20">
          <DemoClip lang={lang} label={t.videoLabel} />
        </div>

        <div className="mt-14 flex justify-center">
          <PillLink
            href={`/${lang}/demo`}
            tone="white"
            knob
            size="lg"
            onClick={() => trackEvent("cta_click", { location: "demo_video" })}
          >
            {t.cta}
          </PillLink>
        </div>
      </div>
    </section>
  );
}
