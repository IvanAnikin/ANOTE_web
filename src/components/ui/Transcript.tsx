import { ArrowLeftRight } from "lucide-react";
import { parseLabelled, type Role } from "@/lib/speakers";
import { cn } from "@/lib/utils";

const CHIP: Record<Role, string> = {
  doctor: "bg-primary/10 text-primary-dark",
  patient: "bg-periwinkle/15 text-[#3d48b8]",
  other: "bg-ink/[0.06] text-text-secondary",
};

/**
 * A transcript as a dialogue when it carries speaker labels ("Lékař: …"),
 * otherwise as plain text. Copying keeps the "Lékař: …" form.
 */
export function TranscriptText({ text, className }: { text: string; className?: string }) {
  const lines = parseLabelled(text);
  if (!lines) {
    return <p className={cn("whitespace-pre-wrap break-words", className)}>{text}</p>;
  }
  return (
    <div className={cn("flex flex-col gap-3.5", className)}>
      {lines.map((line, i) => (
        <p key={i} className="break-words">
          <span
            className={cn(
              "mr-2 inline-block translate-y-[-1px] rounded-full px-2.5 py-0.5 align-middle text-[12.5px] font-semibold leading-5 print:bg-transparent print:px-0 print:text-black",
              CHIP[line.role],
            )}
          >
            {line.label}
            {/* Invisible but read aloud and copied: "Lékař: …" */}
            <span className="text-[0px] print:text-[12pt]">:</span>
          </span>
          {line.text}
        </p>
      ))}
    </div>
  );
}

/** Quiet text button that swaps the doctor and patient labels. */
export function SwapRolesButton({
  onClick,
  label,
  disabled,
  className,
}: {
  onClick: () => void;
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-3 text-[14px] font-semibold text-primary-dark transition-colors hover:bg-primary/[0.08] disabled:cursor-wait disabled:opacity-60",
        className,
      )}
    >
      <ArrowLeftRight className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}
