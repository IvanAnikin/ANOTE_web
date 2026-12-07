"use client";

import { cn } from "@/lib/utils";
import { useId, useState, type ReactNode } from "react";

interface AccordionItemData {
  id: string;
  title: string;
  content: ReactNode;
}

interface AccordionProps {
  items: AccordionItemData[];
  className?: string;
  onItemOpen?: (title: string) => void;
}

export function Accordion({ items, className, onItemOpen }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const baseId = useId();

  return (
    <div className={cn("space-y-3", className)}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `${baseId}-${item.id}`;
        return (
          <div
            key={item.id}
            className={cn(
              "rounded-[24px] border transition-colors duration-300",
              isOpen ? "border-border bg-white shadow-[var(--shadow-md)]" : "border-transparent bg-mist hover:bg-[#ebf1f1]",
            )}
          >
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => {
                  const willOpen = !isOpen;
                  setOpenId(willOpen ? item.id : null);
                  if (willOpen) onItemOpen?.(item.title);
                }}
                className="flex w-full items-center justify-between gap-6 rounded-[24px] px-6 py-5 text-left cursor-pointer sm:px-7 sm:py-6"
              >
                <span className="text-[17px] font-semibold text-ink sm:text-lg">{item.title}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300",
                    isOpen ? "bg-spectrum text-ink" : "bg-ink text-white",
                  )}
                >
                  <span className="absolute h-[2px] w-3.5 rounded-full bg-current" />
                  <span
                    className={cn(
                      "absolute h-3.5 w-[2px] rounded-full bg-current transition-transform duration-300",
                      isOpen && "scale-y-0",
                    )}
                  />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              className={cn(
                "grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-expo)]",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <div className="max-w-[68ch] px-6 pb-6 text-[16px] leading-relaxed text-text-secondary sm:px-7 sm:pb-7">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
