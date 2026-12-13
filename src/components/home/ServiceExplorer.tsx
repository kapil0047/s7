"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { cn } from "@/lib/utils";

export type ExplorerItem = { slug: string; index: string; name: string; short: string; image: { src: string; alt: string } };

/**
 * Signature service explorer: 45/55 split — numbered editorial rows on forest green,
 * edge-to-edge photography that crossfades with gentle depth. Mobile: editorial accordion.
 */
export function ServiceExplorer({ items }: { items: ExplorerItem[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(0);
  const current = items[active];

  return (
    <section className="bg-forest text-ivory" aria-labelledby="explorer-title">
      {/* Desktop */}
      <div className="hidden min-h-[100svh] lg:grid lg:grid-cols-[45fr_55fr]">
        <div className="flex flex-col justify-center py-24 pl-[var(--pad-x)] pr-12 xl:pr-20">
          <p className="t-label flex items-center gap-4 text-champagne" data-reveal="fade">
            <span>02 / Our services</span>
          </p>
          <h2 id="explorer-title" className="t-section mt-6" data-lines>
            <span className="reveal-line"><span>Ten services.</span></span>
            <span className="reveal-line"><span><em className="text-champagne-soft">One thoughtful approach.</em></span></span>
          </h2>
          <ul className="mt-12 border-t border-line-light" onMouseLeave={() => undefined}>
            {items.map((s, i) => (
              <li key={s.slug}>
                <Link
                  href={`/services/${s.slug}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group relative flex items-center gap-6 border-b border-line-light py-[0.9rem] xl:py-[1.05rem]"
                  aria-describedby={active === i ? "explorer-desc" : undefined}
                >
                  <span className={cn("w-7 text-[0.72rem] tabular-nums tracking-[0.14em] transition-colors duration-300", active === i ? "text-champagne" : "text-ivory/45")}>{s.index}</span>
                  <span className={cn("font-display text-[clamp(1.4rem,1rem+0.9vw,2.05rem)] leading-tight transition-all duration-500 ease-[var(--ease-luxe)]", active === i ? "translate-x-2 text-ivory" : "text-ivory/70")}>
                    {s.name}
                  </span>
                  <Arrow size={22} className={cn("ml-auto transition-all duration-500 ease-[var(--ease-luxe)]", active === i ? "translate-x-0 text-champagne opacity-100" : "-translate-x-3 opacity-0")} />
                  <span className={cn("absolute bottom-[-1px] left-0 h-px bg-champagne transition-all duration-700 ease-[var(--ease-luxe)]", active === i ? "w-full" : "w-0")} />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative overflow-hidden">
          {items.map((s, i) => (
            <div key={s.slug} className={cn("absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-[var(--ease-luxe)]", active === i ? "scale-100 opacity-100" : "scale-[1.06] opacity-0")} aria-hidden={active !== i}>
              <Image src={s.image.src} alt={s.image.alt} fill sizes="55vw" className="object-cover" loading="lazy" />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-evergreen/90 via-evergreen/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-12 xl:p-16">
            <div key={current.slug} className="max-w-[520px] animate-[fadeUp_700ms_var(--ease-luxe)_both]">
              <p className="t-label text-champagne">{current.index} — {current.name}</p>
              <p id="explorer-desc" className="mt-4 font-display text-[clamp(1.6rem,1.1rem+1vw,2.3rem)] leading-[1.2]">
                {current.short}
              </p>
              <Link href={`/services/${current.slug}`} className="btn btn-ivory mt-8">
                <span>Explore Service</span>
                <Arrow size={18} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & tablet */}
      <div className="container-x section-y lg:hidden">
        <p className="t-label text-champagne">02 / Our services</p>
        <h2 className="t-section mt-5">
          Ten services. <em className="text-champagne-soft">One thoughtful approach.</em>
        </h2>
        <ul className="mt-10 border-t border-line-light">
          {items.map((s, i) => {
            const isOpen = open === i;
            return (
              <li key={s.slug} className="border-b border-line-light">
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} aria-controls={`svc-${s.slug}`} className="flex min-h-[60px] w-full items-center gap-4 py-3 text-left">
                  <span className="w-6 text-[0.7rem] tracking-[0.14em] text-champagne">{s.index}</span>
                  <span className="font-display text-[1.55rem] leading-tight">{s.name}</span>
                  <span aria-hidden className={cn("ml-auto text-xl text-champagne transition-transform duration-300", isOpen && "rotate-45")}>+</span>
                </button>
                <div id={`svc-${s.slug}`} hidden={!isOpen} className="pb-6">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={s.image.src} alt={s.image.alt} fill sizes="100vw" className="object-cover" />
                  </div>
                  <p className="mt-4 text-ivory/80">{s.short}</p>
                  <Link href={`/services/${s.slug}`} className="mt-4 inline-flex min-h-11 items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
                    Explore Service <Arrow size={18} />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
