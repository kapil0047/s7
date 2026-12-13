"use client";

import Image from "next/image";
import { useState } from "react";
import { prefill } from "../ServiceEnquiryForm";
import { Arrow } from "@/components/ui/Arrow";
import { scrollToEnquire, type Img } from "./shared";
import { cn } from "@/lib/utils";

export type Venue = { name: string; dest: string; desc: string; capacity: string; image: Img };

export function VenueDiscovery({ venues, inspiration }: { venues: Venue[]; inspiration: Img[] }) {
  const [i, setI] = useState(0);
  const v = venues[i];
  return (
    <section className="section-y bg-sand" aria-labelledby="venue-title">
      <div className="container-x">
        <div className="text-center">
          <p className="t-label text-champagne">Venue discovery</p>
          <h2 id="venue-title" className="t-section mx-auto mt-5 max-w-3xl text-forest">Where will you <em>say yes?</em></h2>
        </div>
        <div className="mt-12 flex flex-wrap justify-center gap-2" role="group" aria-label="Venue style">
          {venues.map((x, j) => (
            <button key={x.name} type="button" className="chip" aria-pressed={i === j} onClick={() => setI(j)}>{x.name}</button>
          ))}
        </div>
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden lg:col-span-7">
            {venues.map((x, j) => (
              <Image key={x.name} src={x.image.src} alt={x.image.alt} fill sizes="(min-width:1024px) 58vw, 100vw" className={cn("object-cover transition-opacity duration-[900ms]", i === j ? "opacity-100" : "opacity-0")} />
            ))}
          </div>
          <div key={v.name} className="animate-[fadeUp_700ms_var(--ease-luxe)_both] lg:col-span-4 lg:col-start-9">
            <h3 className="font-display text-[2.4rem] leading-tight text-forest">{v.name}</h3>
            <p className="mt-4 text-charcoal/75">{v.desc}</p>
            <dl className="mt-8 grid grid-cols-2 border-t border-line text-sm">
              <div className="border-b border-line py-3"><dt className="text-olive">Popular in</dt><dd className="mt-1 font-display text-lg">{v.dest}</dd></div>
              <div className="border-b border-line py-3"><dt className="text-olive">Suits</dt><dd className="mt-1 font-display text-lg">{v.capacity}</dd></div>
            </dl>
            <button type="button" className="btn btn-primary mt-8" onClick={() => { prefill("destination", v.dest); scrollToEnquire(); }}>
              <span>Enquire about venues</span>
              <Arrow size={18} />
            </button>
            <p className="mt-4 text-xs text-olive">Venue availability is confirmed directly with each property.</p>
          </div>
        </div>

        <div className="mt-24">
          <p className="t-label text-center text-olive">Wedding inspiration</p>
          <div className="mt-8 columns-2 gap-3 md:columns-4 md:gap-5">
            {inspiration.map((im, j) => (
              <div key={im.src} className={cn("img-zoom relative mb-3 overflow-hidden md:mb-5", j % 3 === 0 ? "aspect-[3/4]" : "aspect-square")}>
                <Image src={im.src} alt={im.alt} fill sizes="25vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
