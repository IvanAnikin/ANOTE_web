import { cn } from "@/lib/utils";

/** The app icon's teal ring, drawn as SVG so it stays crisp at any size. */
export function Ring({ className, strokeClass = "stroke-primary" }: { className?: string; strokeClass?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <circle cx="12" cy="12" r="8.6" fill="none" strokeWidth="6.4" className={strokeClass} />
    </svg>
  );
}

/** ANOTE wordmark: "AN", the teal ring standing in for the "O", "TE" — the same
 *  construction as the large footer wordmark and the anote.cz brand. */
export function Logo({ className, tone = "ink" }: { className?: string; tone?: "ink" | "white" }) {
  return (
    <span
      className={cn(
        "wide inline-flex items-center gap-[0.04em] text-[21px] font-semibold leading-none tracking-[-0.01em]",
        tone === "white" ? "text-white" : "text-ink",
        className,
      )}
    >
      <span aria-hidden="true">AN</span>
      <Ring className="size-[0.74em] translate-y-[0.01em]" />
      <span aria-hidden="true">TE</span>
      <span className="sr-only">ANOTE</span>
    </span>
  );
}
