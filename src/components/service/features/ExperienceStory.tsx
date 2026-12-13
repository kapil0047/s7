"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefill } from "../ServiceEnquiryForm";
import { Arrow } from "@/components/ui/Arrow";
import { scrollToEnquire, type Img } from "./shared";
import { cn } from "@/lib/utils";

export type Chapter = { title: string; category: "Water" | "Sky" | "Land" | "Culture"; formValue: string; line: string; detail: string; when: string; image: Img };

const cats = ["All", "Water", "Sky", "Land", "Culture"] as const;

/**
 * Cinematic scroll storytelling: a sticky full-screen image stage that crossfades as each chapter
 * scrolls into view. Native scroll only (IntersectionObserver), nothing is pinned or hijacked.
 */
export function ExperienceStory({ chapters }: { chapters: Chapter[] }) {
  const [cat, setCat] = useState<(typeof cats)[number]>("All");
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const list = cat === "All" ? chapters : chapters.filter((c) => c.category === cat);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [list.length, cat]);

  return (
    <section className="relative bg-evergreen text-ivory" aria-labelledby="story-title">
      <div className="container-x pt-24 md:pt-32">
        <p className="t-label text-champagne">Experience categories</p>
        <h2 id="story-title" className="t-section mt-5 max-w-3xl">Scenes from <em className="text-champagne-soft">a different pace.</em></h2>
        <div className="mt-10 flex flex-wrap gap-2 on-dark" role="group" aria-label="Filter experiences">
          {cats.map((c) => (
            <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => { setCat(c); setActive(0); }}>{c}</button>
          ))}
        </div>
      </div>

      <div className="relative mt-16 lg:grid lg:grid-cols-2">
        {/* sticky stage */}
        <div className="sticky top-0 hidden h-[100svh] overflow-hidden lg:block">
          {list.map((c, i) => (
            <div key={c.title} className={cn("absolute inset-0 transition-[opacity,transform] duration-[1200ms] ease-[var(--ease-luxe)]", active === i ? "scale-100 opacity-100" : "scale-[1.06] opacity-0")}>
              <Image src={c.image.src} alt={c.image.alt} fill sizes="50vw" className="object-cover" />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-evergreen/40" />
          <p className="absolute bottom-8 left-8 text-[0.72rem] tracking-[0.18em] text-ivory/80">
            <span className="text-champagne">{String(active + 1).padStart(2, "0")}</span> / {String(list.length).padStart(2, "0")}
          </p>
        </div>
        {/* chapters */}
        <div>
          {list.map((c, i) => (
            <article key={c.title} ref={(el) => { refs.current[i] = el; }} data-i={i} className="flex min-h-[80svh] flex-col justify-center px-[var(--pad-x)] py-16 lg:min-h-[100svh] lg:pl-20">
              <div className="relative mb-8 aspect-[4/3] overflow-hidden lg:hidden">
                <Image src={c.image.src} alt={c.image.alt} fill sizes="100vw" className="object-cover" />
              </div>
              <p className="t-label text-champagne">{c.category} · {c.when}</p>
              <h3 className="mt-5 font-display text-[clamp(2.4rem,1.6rem+2.6vw,4.4rem)] leading-[1]">{c.title}</h3>
              <p className="mt-6 max-w-md font-display text-[1.5rem] italic leading-snug text-ivory/85">{c.line}</p>
              <p className="mt-5 max-w-md text-ivory/70">{c.detail}</p>
              <button type="button" className="mt-8 inline-flex min-h-11 items-center gap-3 self-start text-xs font-semibold uppercase tracking-[0.16em] text-champagne" onClick={() => { prefill("experiences", [c.formValue]); scrollToEnquire(); }}>
                Enquire about this experience <Arrow size={18} />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
