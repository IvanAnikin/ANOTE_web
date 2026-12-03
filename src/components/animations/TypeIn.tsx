"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type ElementType } from "react";
import { cn } from "@/lib/utils";

export type TypeInLine = string | { text: string; ink?: string; className?: string };

interface TypeInProps {
  as?: ElementType;
  lines: TypeInLine[];
  className?: string;
  /** "load" types on first paint (pure CSS, LCP-safe); "view" waits until the heading scrolls in. */
  trigger?: "load" | "view";
  /** Milliseconds between characters. */
  speed?: number;
  /** Delay before the first character, in ms. */
  delay?: number;
  /** Ghost colour of not-yet-typed characters (use a light one on dark grounds). */
  ghost?: string;
  caret?: boolean;
  id?: string;
}

/**
 * A heading that writes itself like live speech-to-text. Every character is a
 * real, painted text node from the first render; only its colour animates, so
 * search engines, screen readers and LCP see the finished heading.
 */
export function TypeIn({
  as: Tag = "h2",
  lines,
  className,
  trigger = "view",
  speed = 32,
  delay = 0,
  ghost,
  caret = true,
  id,
}: TypeInProps) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"run" | "armed" | undefined>(
    trigger === "load" ? "run" : undefined,
  );

  useEffect(() => {
    if (trigger !== "view") return;
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Only arm headings the visitor has not seen yet, so nothing visible ever blinks out.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState("armed");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("run");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [trigger]);

  const normalized = lines.map((l) => (typeof l === "string" ? { text: l } : l));
  const label = normalized.map((l) => l.text).join(" ");
  let index = 0;

  const rendered = normalized.map((line, li) => {
    const words = line.text.split(" ");
    return (
      <span
        key={li}
        className={cn("ti-line block", line.className)}
        style={line.ink ? ({ "--ink": line.ink } as CSSProperties) : undefined}
      >
        {words.map((word, wi) => {
          const chars = Array.from(word).map((ch) => {
            const d = delay + index * speed;
            index += 1;
            return (
              <span key={index} className="ti-ch" style={{ "--d": `${d}ms` } as CSSProperties}>
                {ch}
              </span>
            );
          });
          index += 1; // the space counts as a beat
          // The space sits outside the no-wrap word so the line can break there.
          return (
            <Fragment key={wi}>
              <span className="whitespace-nowrap">{chars}</span>
              {wi < words.length - 1 ? " " : null}
            </Fragment>
          );
        })}
        {caret && li === normalized.length - 1 && (
          <span
            aria-hidden="true"
            className="ti-caret"
            style={{ "--caret-d": `${delay + index * speed + 500}ms` } as CSSProperties}
          />
        )}
      </span>
    );
  });

  return (
    <Tag
      ref={ref}
      id={id}
      aria-label={label}
      data-state={state}
      className={cn("ti", className)}
      style={ghost ? ({ "--ti-ghost": ghost } as CSSProperties) : undefined}
    >
      {rendered}
    </Tag>
  );
}
