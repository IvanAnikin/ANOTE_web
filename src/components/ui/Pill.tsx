"use client";

import Link from "next/link";
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type PillTone = "ink" | "light" | "onDark" | "white";
export type PillSize = "md" | "lg";

const toneStyles: Record<PillTone, string> = {
  ink: "bg-ink text-white shadow-[0_14px_30px_-14px_rgba(10,18,20,0.7)] hover:bg-ink-3",
  light:
    "bg-white/80 text-ink border border-border backdrop-blur hover:border-ink/25 hover:bg-white",
  onDark: "bg-white/[0.07] text-white border border-white/15 hover:bg-white/[0.12] hover:border-white/30",
  white: "bg-white text-ink shadow-[0_14px_30px_-16px_rgba(0,0,0,0.6)] hover:bg-white/90",
};

const sizeStyles: Record<PillSize, { base: string; knob: string; plain: string }> = {
  md: { base: "h-11 text-[15px] pl-5", knob: "pr-1.5 gap-3", plain: "pr-5 gap-2" },
  lg: { base: "h-14 text-base pl-6", knob: "pr-2 gap-4", plain: "pr-6 gap-2.5" },
};

/** The round spectrum knob that carries the arrow on primary pills. */
export function ArrowKnob({ size = "md" }: { size?: PillSize }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bg-spectrum relative grid place-items-center rounded-full text-ink transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5",
        size === "lg" ? "size-10" : "size-8",
      )}
    >
      <ArrowRight
        className={cn(
          "transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-rotate-45",
          size === "lg" ? "size-[18px]" : "size-4",
        )}
        strokeWidth={2.25}
      />
    </span>
  );
}

function pillClass(tone: PillTone, size: PillSize, knob: boolean, className?: string) {
  const s = sizeStyles[size];
  return cn(
    "group inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-full font-semibold tracking-[-0.01em] transition-[background-color,border-color,box-shadow,transform] duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
    s.base,
    knob ? s.knob : s.plain,
    toneStyles[tone],
    className,
  );
}

interface PillLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** Render a plain <a> (full page load) instead of a client-side Link. */
  native?: boolean;
  tone?: PillTone;
  size?: PillSize;
  knob?: boolean;
  icon?: ReactNode;
}

export function PillLink({
  href,
  tone = "ink",
  size = "md",
  knob,
  icon,
  native,
  className,
  children,
  ...props
}: PillLinkProps) {
  const withKnob = knob ?? tone === "ink";
  const inner = (
    <>
      {icon}
      <span>{children}</span>
      {withKnob && <ArrowKnob size={size} />}
    </>
  );
  return native ? (
    <a href={href} className={pillClass(tone, size, withKnob, className)} {...props}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={pillClass(tone, size, withKnob, className)} {...props}>
      {inner}
    </Link>
  );
}

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: PillTone;
  size?: PillSize;
  knob?: boolean;
  icon?: ReactNode;
  loading?: boolean;
}

export const PillButton = forwardRef<HTMLButtonElement, PillButtonProps>(function PillButton(
  { tone = "ink", size = "md", knob, icon, loading, className, children, disabled, type = "button", ...props },
  ref,
) {
  const withKnob = knob ?? tone === "ink";
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={pillClass(tone, size, withKnob, className)}
      {...props}
    >
      {loading ? (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
      ) : (
        icon
      )}
      <span>{children}</span>
      {withKnob && <ArrowKnob size={size} />}
    </button>
  );
});
