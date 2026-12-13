"use client";

import Image from "next/image";
import { useState } from "react";
import { prefill } from "../ServiceEnquiryForm";
import { Arrow } from "@/components/ui/Arrow";
import { scrollToEnquire, type Img } from "./shared";
import { cn } from "@/lib/utils";

export type Region = { name: string; dest: string; line: string; image: Img; days: { title: string; desc: string }[] };

const interests = ["Heritage", "Wildlife", "Culture & craft", "Spiritual", "Adventure", "Food", "Romance", "Relaxation"];
const durationLabel = (n: number) => (n <= 3 ? "Weekend (2–3 nights)" : n <= 6 ? "Short (4–6 nights)" : n <= 8 ? "One week" : n <= 12 ? "Ten days" : "Two weeks or more");

export function JourneyPlanner({ regions }: { regions: Region[] }) {
  const [r, setR] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [nights, setNights] = useState(7);
  const [openDay, setOpenDay] = useState<number | null>(0);
  const region = regions[r];

  const design = () => {
    prefill("destination", region.dest);
    prefill("interests", picked);
    prefill("duration", durationLabel(nights));
    scrollToEnquire();
  };

  return (
    <section className="section-y bg-ivory" aria-labelledby="jp-title">
      <div className="container-x">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="t-label text-olive">Journey planner</p>
            <h2 id="jp-title" className="t-section mt-5 text-forest">Begin with <em>a region.</em></h2>
          </div>
          <p className="text-olive md:col-span-4 md:col-start-9">Sample routes to spark ideas — every itinerary is redrawn around you.</p>
        </div>

        <div role="tablist" aria-label="Regions" className="no-scrollbar mt-12 flex gap-8 overflow-x-auto border-b border-line">
          {regions.map((x, i) => (
            <button key={x.name} role="tab" type="button" aria-selected={r === i} onClick={() => { setR(i); setOpenDay(0); }} className={cn("relative shrink-0 pb-4 font-display text-[1.45rem] transition-colors", r === i ? "text-forest" : "text-olive hover:text-charcoal")}>
              {x.name}
              <span className={cn("absolute -bottom-px left-0 h-px bg-champagne transition-all duration-500", r === i ? "w-full" : "w-0")} />
            </button>
          ))}
        </div>

        <div role="tabpanel" className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden">
              {regions.map((x, i) => (
                <Image key={x.name} src={x.image.src} alt={x.image.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className={cn("object-cover transition-opacity duration-700", r === i ? "opacity-100" : "opacity-0")} />
              ))}
            </div>
            <p className="mt-5 font-display text-2xl italic text-forest">{region.line}</p>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="t-label text-champagne">Sample itinerary</p>
            <ol className="mt-5 border-t border-line">
              {region.days.map((d, i) => (
                <li key={d.title} className="border-b border-line">
                  <button type="button" aria-expanded={openDay === i} onClick={() => setOpenDay(openDay === i ? null : i)} className="flex w-full items-baseline gap-5 py-5 text-left">
                    <span className="w-14 shrink-0 text-[0.72rem] uppercase tracking-[0.14em] text-champagne">Stage {i + 1}</span>
                    <span className="flex-1 font-display text-[1.45rem] leading-tight">{d.title}</span>
                    <span aria-hidden className={cn("text-champagne transition-transform", openDay === i && "rotate-45")}>+</span>
                  </button>
                  <div className={cn("grid transition-[grid-template-rows] duration-500", openDay === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                    <p className="overflow-hidden pl-[4.75rem] text-olive"><span className="block pb-5">{d.desc}</span></p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* interests + duration */}
        <div className="mt-20 grid gap-12 border-t border-line pt-12 lg:grid-cols-12">
          <fieldset className="lg:col-span-6">
            <legend className="t-label text-olive">What draws you?</legend>
            <div className="mt-5 flex flex-wrap gap-2">
              {interests.map((x) => (
                <button key={x} type="button" className="chip" aria-pressed={picked.includes(x)} onClick={() => setPicked((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]))}>
                  {x}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="lg:col-span-5 lg:col-start-8">
            <label htmlFor="jp-nights" className="t-label block text-olive">How long?</label>
            <p className="mt-4 font-display text-[2.4rem] leading-none text-forest">
              {nights} <em className="text-[1.6rem]">nights</em>
            </p>
            <input id="jp-nights" type="range" min={2} max={21} value={nights} onChange={(e) => setNights(Number(e.target.value))} className="mt-5 w-full accent-[var(--color-forest)]" aria-valuetext={`${nights} nights`} />
            <div className="mt-1 flex justify-between text-xs text-olive"><span>Weekend</span><span>Three weeks</span></div>
          </div>
        </div>
        <button type="button" onClick={design} className="btn btn-primary mt-12">
          <span>Design this journey</span>
          <Arrow size={18} />
        </button>
      </div>
    </section>
  );
}
