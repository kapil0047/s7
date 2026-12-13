"use client";

import { useState } from "react";
import { prefill } from "../ServiceEnquiryForm";
import { Arrow } from "@/components/ui/Arrow";
import { scrollToEnquire } from "./shared";
import { cn } from "@/lib/utils";

export type Capability = { name: string; area: string; summary: string; includes: string[] };

export function CapabilityExplorer({ items }: { items: Capability[] }) {
  const [i, setI] = useState(0);
  const c = items[i];
  return (
    <section className="section-y bg-evergreen text-ivory" aria-labelledby="cap-title">
      <div className="container-x">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="t-label text-champagne">Management service explorer</p>
            <h2 id="cap-title" className="t-section mt-5">Explore our <em className="text-champagne-soft">capabilities.</em></h2>
          </div>
        </div>
        <div className="mt-14 grid gap-12 lg:grid-cols-12">
          <ul className="lg:col-span-5" role="tablist" aria-orientation="vertical" aria-label="Capabilities">
            {items.map((x, j) => (
              <li key={x.name}>
                <button role="tab" type="button" aria-selected={i === j} onClick={() => setI(j)} className={cn("flex w-full items-baseline justify-between gap-4 border-b border-line-light py-3.5 text-left transition-colors", i === j ? "text-ivory" : "text-ivory/55 hover:text-ivory/85")}>
                  <span className="font-display text-[1.4rem]">{x.name}</span>
                  <span className={cn("text-[0.65rem] uppercase tracking-[0.16em]", i === j ? "text-champagne" : "opacity-60")}>{x.area}</span>
                </button>
              </li>
            ))}
          </ul>
          <div role="tabpanel" className="lg:col-span-6 lg:col-start-7">
            <div key={c.name} className="border border-line-light p-8 animate-[fadeUp_600ms_var(--ease-luxe)_both] md:p-12">
              <p className="t-label text-champagne">{c.area}</p>
              <h3 className="mt-4 font-display text-[2.6rem] leading-tight">{c.name}</h3>
              <p className="mt-5 text-ivory/75">{c.summary}</p>
              <p className="t-label mt-10 text-ivory/50">What it can include</p>
              <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
                {c.includes.map((x) => (
                  <li key={x} className="border-b border-line-light py-3 text-[0.95rem]">{x}</li>
                ))}
              </ul>
              <button type="button" className="btn btn-champagne mt-10" onClick={() => { prefill("subService", c.name); scrollToEnquire(); }}>
                <span>Discuss {c.name.toLowerCase()}</span>
                <Arrow size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
