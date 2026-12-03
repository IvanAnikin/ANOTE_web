import { cn } from "@/lib/utils";

/** The app icon's teal ring, drawn as SVG so it stays crisp at any size. */
export function Ring({ className, strokeClass = "stroke-primary" }: { className?: string; strokeClass?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <circle cx="12" cy="12" r="8.6" fill="none" strokeWidth="6.4" className={strokeClass} />
    </svg>
  );
}

/** Ring + ANOTE wordmark. */
export function Logo({ className, tone = "ink" }: { className?: string; tone?: "ink" | "white" }) {
  return (
    <span
      className={cn(
        "wide inline-flex items-center gap-2 text-[19px] font-semibold tracking-[0.02em]",
        tone === "white" ? "text-white" : "text-ink",
        className,
      )}
    >
      <Ring className="size-[22px]" />
      ANOTE
    </span>
  );
}
