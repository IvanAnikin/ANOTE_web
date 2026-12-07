"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { PillLink } from "@/components/ui/Pill";
import type { Dictionary } from "@/lib/dictionary-types";
import { trackEvent } from "@/lib/analytics";

/** Hero "Podívejte se, jak to funguje" fires this so the clip starts at once. */
export const PLAY_DEMO_VIDEO_EVENT = "anote:play-demo-video";

/**
 * Muted, looping app demo. Horizontal (16:9) on wider screens, vertical (9:16)
 * on phones. The file is fetched a little before the player reaches the
 * viewport, plays while visible and pauses when it leaves. The hero button
 * starts it inside the tap, which also gets past iOS Low Power Mode. If the
 * browser still refuses autoplay, a play button shows over the poster. With
 * prefers-reduced-motion it does not autoplay and shows controls instead.
 */
function DemoClip({ lang, label, playLabel }: { lang: "cs" | "en"; label: string; playLabel: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [vertical, setVertical] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [near, setNear] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const visible = useRef(false);
  const playTracked = useRef(false);

  const format = vertical ? "9x16" : "16x9";
  const base = `/videos/anote-demo-${lang}-${format}`;
  const src = `${base}.mp4`;

  const tryPlay = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    // React renders `muted` only as a property; iOS Safari wants it set before play().
    el.muted = true;
    el.defaultMuted = true;
    if (el.getAttribute("src") !== src) {
      el.setAttribute("src", src);
      el.load();
    }
    el.play().then(
      () => setBlocked(false),
      () => setBlocked(true),
    );
  }, [src]);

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

  // The source is set imperatively, never through React: re-assigning the same
  // src on a re-render would restart the load and cut off a play() just begun.
  useEffect(() => {
    const el = ref.current;
    if (!el || !near || el.getAttribute("src") === src) return;
    el.setAttribute("src", src);
    el.load();
  }, [near, src]);

  // Start fetching well before the player scrolls into view (the file is ~1–1.7 MB).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: "800px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [vertical]);

  // Play while at least a quarter of the player is on screen, pause otherwise.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        if (reducedMotion) return;
        if (entry.isIntersecting) tryPlay();
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion, vertical, tryPlay]);

  // The hero button: play inside the tap, then the smooth scroll brings it into view.
  useEffect(() => {
    if (reducedMotion) return;
    const onRequest = () => {
      setNear(true);
      tryPlay();
    };
    window.addEventListener(PLAY_DEMO_VIDEO_EVENT, onRequest);
    return () => window.removeEventListener(PLAY_DEMO_VIDEO_EVENT, onRequest);
  }, [reducedMotion, tryPlay]);

  return (
    <div
      className={`relative mx-auto overflow-hidden rounded-[28px] bg-white p-1.5 shadow-[0_60px_120px_-40px_rgba(53,194,212,0.35)] ${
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
        muted
        loop
        playsInline
        autoPlay={!reducedMotion}
        controls={reducedMotion}
        preload={near ? "auto" : "none"}
        aria-label={label}
        onCanPlay={() => {
          if (visible.current && !reducedMotion && ref.current?.paused) tryPlay();
        }}
        onPlay={() => {
          setBlocked(false);
          // Once per page view: the clip autoplays (muted) when scrolled into view.
          if (playTracked.current) return;
          playTracked.current = true;
          trackEvent("video_play", { location: "demo_video" });
        }}
      />
      {blocked && !reducedMotion && (
        <button
          type="button"
          onClick={tryPlay}
          aria-label={playLabel}
          className="absolute inset-0 m-auto grid size-20 cursor-pointer place-items-center rounded-full bg-white/90 text-ink shadow-[0_20px_40px_-12px_rgba(10,18,20,0.45)] backdrop-blur transition-transform hover:scale-105"
        >
          <Play className="ml-1 size-8 fill-current" aria-hidden="true" />
        </button>
      )}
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
        <h2 className="display mx-auto max-w-4xl text-center text-[clamp(2.4rem,6vw,4.8rem)] text-white">{t.heading}</h2>

        <div className="mt-14 sm:mt-20">
          <DemoClip lang={lang} label={t.videoLabel} playLabel={lang === "cs" ? "Přehrát video" : "Play video"} />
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
