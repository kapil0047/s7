"use client";

import Image from "next/image";
import { useState } from "react";
import { prefill } from "../ServiceEnquiryForm";
import { Arrow } from "@/components/ui/Arrow";
import { scrollToEnquire, type Img } from "./shared";
import { cn } from "@/lib/utils";

export type Occasion = { label: string; formValue: string; idea: string; image: Img };

export function OccasionSelector({ occasions }: { occasions: Occasion[] }) {
  const [i, setI] = useState(0);
  return (
    <section className="grid bg-emerald text-ivory lg:grid-cols-2" aria-labelledby="occ-title">
      <div className="relative min-h-[56vh] overflow-hidden lg:min-h-[90vh]">
        {occasions.map((o, j) => (
          <Image key={o.label} src={o.image.src} alt={o.image.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className={cn("object-cover transition-[opacity,transform] duration-[1100ms] ease-[var(--ease-luxe)]", i === j ? "scale-100 opacity-100" : "scale-105 opacity-0")} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-evergreen/70 to-transparent" />
        <p key={i} className="absolute bottom-8 left-8 right-8 max-w-md font-display text-[1.7rem] italic leading-snug animate-[fadeUp_700ms_var(--ease-luxe)_both]">{occasions[i].idea}</p>
      </div>
      <div className="flex flex-col justify-center px-[var(--pad-x)] py-20 lg:pl-16">
        <p className="t-label text-champagne">Dining occasion</p>
        <h2 id="occ-title" className="t-section mt-5">What are we <em className="text-champagne-soft">celebrating?</em></h2>
        <ul className="mt-10 border-t border-line-light">
          {occasions.map((o, j) => (
            <li key={o.label}>
              <button type="button" onMouseEnter={() => setI(j)} onFocus={() => setI(j)} onClick={() => setI(j)} aria-pressed={i === j} className="flex w-full items-center gap-5 border-b border-line-light py-4 text-left">
                <span className={cn("w-6 text-[0.7rem] tracking-[0.14em]", i === j ? "text-champagne" : "text-ivory/40")}>{String(j + 1).padStart(2, "0")}</span>
                <span className={cn("font-display text-[1.6rem] transition-all duration-500", i === j ? "translate-x-1 text-ivory" : "text-ivory/65")}>{o.label}</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-champagne mt-10 self-start" onClick={() => { prefill("occasion", occasions[i].formValue); scrollToEnquire(); }}>
          <span>Plan this occasion</span>
          <Arrow size={18} />
        </button>
      </div>
    </section>
  );
}
