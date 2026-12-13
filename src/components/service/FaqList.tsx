"use client";

import { useState } from "react";
import type { FAQ } from "@/content/services";
import { cn } from "@/lib/utils";

export function FaqList({ faqs, dark }: { faqs: FAQ[]; dark?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="border-t border-current/15">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        const id = `faq-${i}-${f.q.length}`;
        return (
          <li key={f.q} className="border-b border-current/15">
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-start justify-between gap-6 py-6 text-left font-display text-[clamp(1.3rem,1.1rem+0.6vw,1.7rem)] leading-snug">
                {f.q}
                <span aria-hidden className={cn("mt-1 shrink-0 text-champagne transition-transform duration-300", isOpen && "rotate-45")}>+</span>
              </button>
            </h3>
            <div id={id} role="region" className={cn("grid transition-[grid-template-rows] duration-500 ease-[var(--ease-luxe)]", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <p className={cn("max-w-2xl pb-7", dark ? "text-ivory/75" : "text-charcoal/75")}>{f.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
