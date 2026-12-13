"use client";

import { useState } from "react";
import { prefill } from "../ServiceEnquiryForm";
import { Arrow } from "@/components/ui/Arrow";
import { scrollToEnquire } from "./shared";
import { cn } from "@/lib/utils";

export type Assist = { name: string; formValue: string; examples: string[] };

export function AssistanceGrid({ items }: { items: Assist[] }) {
  const [i, setI] = useState<number | null>(null);
  return (
    <section className="section-y bg-forest text-ivory" aria-labelledby="as-title">
      <div className="container-x">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="t-label text-champagne">Assistance categories</p>
            <h2 id="as-title" className="t-section mt-5">A few things <em className="text-champagne-soft">we are asked.</em></h2>
          </div>
          <p className="text-ivory/70 md:col-span-4 md:col-start-9">Select a category to begin a request — your concierge will take it from there.</p>
        </div>
        <ul className="mt-14 grid gap-px bg-line-light sm:grid-cols-2 lg:grid-cols-4">
          {items.map((x, j) => (
            <li key={x.name} className="bg-forest">
              <button
                type="button"
                aria-pressed={i === j}
                onClick={() => { setI(j); prefill("category", x.formValue); }}
                className={cn("flex h-full min-h-[220px] w-full flex-col justify-between p-7 text-left transition-colors duration-300", i === j ? "bg-champagne text-evergreen" : "hover:bg-emerald")}
              >
                <span className="text-[0.7rem] tracking-[0.16em] opacity-70">{String(j + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-display text-[1.7rem] leading-tight">{x.name}</span>
                  <span className={cn("mt-3 block text-sm", i === j ? "text-evergreen/80" : "text-ivory/60")}>{x.examples.join(" · ")}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={scrollToEnquire} className="btn btn-champagne mt-12" disabled={i === null}>
          <span>{i === null ? "Choose a category" : `Request: ${items[i].name}`}</span>
          <Arrow size={18} />
        </button>
      </div>
    </section>
  );
}
