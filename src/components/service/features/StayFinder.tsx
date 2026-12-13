"use client";

import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { destinations } from "@/content/site";
import { Stepper, today } from "@/components/forms/Fields";
import { prefill } from "../ServiceEnquiryForm";
import { Arrow } from "@/components/ui/Arrow";
import { scrollToEnquire, type Img } from "./shared";
import { cn } from "@/lib/utils";

type Cat = { name: string; desc: string; image: Img | null };

const amenities = ["Private pools & plunge pools", "Lake, garden & mountain views", "In-villa dining & private chefs", "Butler & housekeeping", "Spa & wellness facilities", "Family & accessible rooms", "Airport meet & greet", "Celebration set-ups"];

export function StayFinder({ categories }: { categories: Cat[] }) {
  const [dest, setDest] = useState("");
  const [cat, setCat] = useState<string>("All");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [idx, setIdx] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  const shown = useMemo(() => (cat === "All" ? categories : categories.filter((c) => c.name === cat)), [cat, categories]);

  const apply = () => {
    if (dest) prefill("destination", dest);
    if (cat !== "All") prefill("category", cat);
    prefill("dates", { from, to });
    prefill("guests", { adults, children });
    prefill("rooms", rooms);
    scrollToEnquire();
  };

  const scroll = (d: 1 | -1) => {
    const n = Math.max(0, Math.min(shown.length - 1, idx + d));
    setIdx(n);
    track.current?.children[n]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  return (
    <section className="section-y bg-forest text-ivory on-dark" aria-labelledby="finder-title">
      <div className="container-x">
        <p className="t-label text-champagne">Stay finder</p>
        <h2 id="finder-title" className="t-section mt-5 max-w-3xl">
          Tell us where, when <em className="text-champagne-soft">and who.</em>
        </h2>

        {/* search bar */}
        <div className="mt-12 grid gap-8 border-y border-line-light py-8 md:grid-cols-2 xl:grid-cols-[1.1fr_1.4fr_1.6fr_auto] xl:items-end">
          <div>
            <label htmlFor="sf-dest" className="field-label text-ivory/70">Destination</label>
            <select id="sf-dest" className="field" value={dest} onChange={(e) => setDest(e.target.value)}>
              <option value="">Anywhere</option>
              {destinations.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className="field-label text-ivory/70">Check-in — Check-out</legend>
            <div className="grid grid-cols-2 gap-4">
              <input type="date" aria-label="Check-in" min={today()} className="field" value={from} onChange={(e) => { setFrom(e.target.value); if (to && to < e.target.value) setTo(""); }} />
              <input type="date" aria-label="Check-out" min={from || today()} className="field" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
          </fieldset>
          <fieldset className="grid gap-x-6 sm:grid-cols-3 md:col-span-2 xl:col-span-1">
            <legend className="field-label text-ivory/70">Guests & rooms</legend>
            <Stepper label="Adults" value={adults} min={1} onChange={setAdults} />
            <Stepper label="Children" value={children} onChange={setChildren} />
            <Stepper label="Rooms" value={rooms} min={1} onChange={setRooms} />
          </fieldset>
          <button type="button" onClick={apply} className="btn btn-champagne md:col-span-2 xl:col-span-1">
            <span>Find my stay</span>
            <Arrow size={18} />
          </button>
        </div>

        {/* category filters */}
        <div className="mt-12 flex flex-wrap gap-2" role="group" aria-label="Accommodation type">
          {["All", ...categories.map((c) => c.name)].map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => { setCat(c); setIdx(0); track.current?.scrollTo({ left: 0 }); }}>
              {c}
            </button>
          ))}
        </div>

        {/* property type carousel */}
        <div className="mt-10 flex items-center justify-between">
          <p className="text-sm text-ivory/60" aria-live="polite">{shown.length} {shown.length === 1 ? "style" : "styles"} of stay</p>
          <div className="flex gap-1">
            <button type="button" onClick={() => scroll(-1)} className="grid h-11 w-11 place-items-center border border-ivory/30" aria-label="Previous"><Arrow dir="left" size={16} /></button>
            <button type="button" onClick={() => scroll(1)} className="grid h-11 w-11 place-items-center border border-ivory/30" aria-label="Next"><Arrow size={16} /></button>
          </div>
        </div>
        <div ref={track} className="no-scrollbar -mx-[var(--pad-x)] mt-6 flex snap-x gap-5 overflow-x-auto px-[var(--pad-x)]" data-lenis-prevent-wheel>
          {shown.map((c) => (
            <article key={c.name} className="w-[80vw] shrink-0 snap-start sm:w-[48vw] lg:w-[31vw]">
              {c.image && (
                <div className="img-zoom relative aspect-[4/3] overflow-hidden">
                  <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width:1024px) 31vw, 80vw" className="object-cover" />
                </div>
              )}
              <h3 className="mt-5 font-display text-[1.7rem]">{c.name}</h3>
              <p className="mt-2 text-ivory/70">{c.desc}</p>
            </article>
          ))}
        </div>

        {/* amenities */}
        <div className="mt-20 grid gap-10 border-t border-line-light pt-12 lg:grid-cols-12">
          <h3 className="font-display text-[2rem] leading-tight lg:col-span-4">Details we look after</h3>
          <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
            {amenities.map((a, i) => (
              <li key={a} className={cn("flex items-baseline gap-4 border-b border-line-light py-4")}>
                <span className="text-[0.7rem] text-champagne">{String(i + 1).padStart(2, "0")}</span>
                {a}
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6 text-xs text-ivory/50">Amenities vary by property and are confirmed with each proposal.</p>
      </div>
    </section>
  );
}
