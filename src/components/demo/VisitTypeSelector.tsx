"use client";

import { useId } from "react";
import type { VisitType } from "@/hooks/useDemoSession";
import { cn } from "@/lib/utils";

const VISIT_TYPE_KEYS: VisitType[] = [
  "default",
  "initial",
  "followup",
  "gastroscopy",
  "colonoscopy",
  "ultrasound",
];

interface VisitTypeSelectorProps {
  value: VisitType;
  onChange: (vt: VisitType) => void;
  label: string;
  options: Record<string, string>;
  disabled?: boolean;
}

/** Segmented pill control: one radio per visit type, the chosen one in ink. */
export function VisitTypeSelector({
  value,
  onChange,
  label,
  options,
  disabled,
}: VisitTypeSelectorProps) {
  // The demo renders twice (desktop + mobile), so each radio group needs its own name.
  const name = useId();

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-3 text-[14px] font-semibold text-ink">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {VISIT_TYPE_KEYS.map((key) => {
          const selected = value === key;
          return (
            <label
              key={key}
              className={cn(
                "inline-flex min-h-10 cursor-pointer select-none items-center rounded-full px-4 py-2 text-[14px] font-semibold leading-tight transition-[background-color,color,opacity] duration-200",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 has-[:disabled]:cursor-not-allowed",
                selected
                  ? "bg-ink text-white shadow-[0_10px_22px_-12px_rgba(10,18,20,0.7)]"
                  : "bg-mist text-text-secondary",
                !selected && (disabled ? "opacity-50" : "hover:bg-[#e6eded] hover:text-ink"),
              )}
            >
              <input
                type="radio"
                name={name}
                value={key}
                checked={selected}
                onChange={() => onChange(key)}
                className="sr-only"
              />
              {options[key] ?? key}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
