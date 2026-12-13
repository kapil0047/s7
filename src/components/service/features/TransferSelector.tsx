"use client";

import Image from "next/image";
import { useState } from "react";
import { prefill } from "../ServiceEnquiryForm";
import { Arrow } from "@/components/ui/Arrow";
import { scrollToEnquire, type Img } from "./shared";
import { cn } from "@/lib/utils";

export type TransferType = { key: string; label: string; formValue: string; desc: string; suited: string[]; image: Img };

export function TransferSelector({ types }: { types: TransferType[] }) {
  const [i, setI] = useState(0);
  const t = types[i];
  return (
    <section className="section-y bg-evergreen text-ivory" aria-labelledby="ts-title">
      <div className="container-x">
        <p className="t-label text-champagne">Transfer selector</p>
        <h2 id="ts-title" className="t-section mt-5">How would you <em className="text-champagne-soft">like to travel?</em></h2>
        <div role="tablist" aria-label="Transfer type" className="mt-12 grid grid-cols-2 gap-px bg-line-light sm:grid-cols-3 lg:grid-cols-6">
          {types.map((x, j) => (
            <button key={x.key} role="tab" type="button" aria-selected={i === j} onClick={() => setI(j)} className={cn("min-h-[64px] px-4 py-4 text-left text-[0.92rem] transition-colors", i === j ? "bg-champagne text-evergreen" : "bg-evergreen hover:bg-emerald")}>
              <span className="block text-[0.65rem] tracking-[0.16em] opacity-70">{String(j + 1).padStart(2, "0")}</span>
              {x.label}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="relative aspect-[16/10] overflow-hidden lg:col-span-7">
            {types.map((x, j) => (
              <Image key={x.key} src={x.image.src} alt={x.image.alt} fill sizes="(min-width:1024px) 58vw, 100vw" className={cn("object-cover transition-[opacity,transform] duration-[900ms] ease-[var(--ease-luxe)]", i === j ? "scale-100 opacity-100" : "scale-105 opacity-0")} />
            ))}
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <h3 key={t.key} className="font-display text-[2.4rem] leading-tight animate-[fadeUp_600ms_var(--ease-luxe)_both]">{t.label}</h3>
            <p className="mt-4 text-ivory/75">{t.desc}</p>
            <p className="t-label mt-8 text-champagne">Well suited to</p>
            <ul className="mt-3 border-t border-line-light">
              {t.suited.map((s) => <li key={s} className="border-b border-line-light py-3 text-[0.95rem]">{s}</li>)}
            </ul>
            <button type="button" className="btn btn-champagne mt-8" onClick={() => { prefill("transferType", t.formValue); scrollToEnquire(); }}>
              <span>Arrange this journey</span>
              <Arrow size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
