import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

/**
 * A modern phone body: graphite frame, dynamic island, screen that clips its
 * content. Width is set by the caller; height follows the 9:19.5 screen.
 */
export function Phone({
  children,
  className,
  screenClassName,
  topColor = "#ffffff",
}: {
  children: ReactNode;
  className?: string;
  screenClassName?: string;
  /** Colour behind the island, matched to the top of the screen content. */
  topColor?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[9/19.5] rounded-[17%/8%] bg-[#0d1517] p-[3.2%] shadow-[0_50px_90px_-40px_rgba(10,18,20,0.55),0_0_0_1px_rgba(255,255,255,0.06)_inset]",
        className,
      )}
    >
      <div
        className={cn("relative h-full w-full overflow-hidden rounded-[14%/6.6%]", screenClassName)}
        style={{ backgroundColor: topColor }}
      >
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[1.6%] z-20 h-[3.6%] w-[32%] -translate-x-1/2 rounded-full bg-black"
        />
        {children}
      </div>
    </div>
  );
}

/**
 * A real app screenshot set in the phone, below a status-bar band. `base` is
 * the path without suffix; pre-sized, sharpened variants (-280/-520/-760.webp)
 * let the browser pick one close to the device pixels instead of shrinking a
 * large bitmap inside a rotated frame, which is what blurs small UI text.
 */
export function PhoneScreenshot({
  base,
  alt,
  topColor,
  sizes,
  className,
  priority,
}: {
  base: string;
  alt: string;
  topColor: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Phone className={className} topColor={topColor}>
      <img
        src={`${base}-520.webp`}
        srcSet={`${base}-280.webp 280w, ${base}-520.webp 520w, ${base}-760.webp 760w`}
        sizes={sizes}
        alt={alt}
        width={520}
        height={1079}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="absolute inset-x-0 bottom-0 top-[6.5%] h-[93.5%] w-full object-cover object-top"
      />
    </Phone>
  );
}
