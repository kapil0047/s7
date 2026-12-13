"use client";

import Image from "next/image";
import { useState } from "react";
import { prefill } from "../ServiceEnquiryForm";
import { scrollToEnquire, type Img } from "./shared";
import { cn } from "@/lib/utils";

export type Ritual = { name: string; formValue: string; pace: string; desc: string; image: Img };

/** Deliberately slow: long, soft crossfades and generous space. */
export function RitualTabs({ rituals }: { rituals: Ritual[] }) {
  const [i, setI] = useState(0);
  const r = rituals[i];
  return (
    <section className="bg-ivory py-[clamp(88px,13vw,200px)]" aria-labelledby="rit-title">
      <div className="container-x grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="t-label text-olive">Choose your rhythm</p>
          <h2 id="rit-title" className="t-section mt-6 text-forest">Ways to <em>slow down.</em></h2>
          <ul className="mt-12 space-y-1">
            {rituals.map((x, j) => (
              <li key={x.name}>
                <button type="button" aria-pressed={i === j} onClick={() => setI(j)} className={cn("group flex w-full items-center gap-4 py-3 text-left transition-colors duration-[1200ms]", i === j ? "text-forest" : "text-olive hover:text-charcoal")}>
                  <span className={cn("h-px bg-champagne transition-all duration-[1200ms] ease-[var(--ease-silk)]", i === j ? "w-12" : "w-4")} />
                  <span className="font-display text-[1.55rem]">{x.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <div className="relative aspect-[5/4] overflow-hidden">
            {rituals.map((x, j) => (
              <Image key={x.name} src={x.image.src} alt={x.image.alt} fill sizes="(min-width:1024px) 55vw, 100vw" className={cn("object-cover transition-opacity duration-[1800ms] ease-[var(--ease-silk)]", i === j ? "opacity-100" : "opacity-0")} />
            ))}
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
            <div key={r.name} className="animate-[fadeUp_1400ms_var(--ease-silk)_both]">
              <p className="t-label text-champagne">{r.pace}</p>
              <p className="mt-4 max-w-lg text-[1.08rem] leading-relaxed text-charcoal/80">{r.desc}</p>
            </div>
            <button type="button" className="btn btn-ghost-dark" onClick={() => { prefill("programme", r.formValue); scrollToEnquire(); }}>Enquire gently</button>
          </div>
        </div>
      </div>
    </section>
  );
}
