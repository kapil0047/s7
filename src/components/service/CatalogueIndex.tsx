"use client";

import Image from "next/image";
import { useState } from "react";
import { AddToPlan } from "@/components/plan/AddToPlan";
import { cn } from "@/lib/utils";

type Item = { name: string; desc: string; image: { src: string; alt: string } | null };

/** Hover/focus index: numbered rows with a sticky crossfading image preview. */
export function CatalogueIndex({ slug, items, dark }: { slug: string; items: Item[]; dark?: boolean }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-12 lg:grid-cols-12">
      <ul className="border-t border-current/15 lg:col-span-6">
        {items.map((it, i) => (
          <li key={it.name} className="border-b border-current/15" onMouseEnter={() => setActive(i)} onFocusCapture={() => setActive(i)}>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5">
              <span className={cn("w-7 text-[0.72rem] tabular-nums tracking-[0.14em] transition-colors", active === i ? "text-champagne" : "opacity-50")}>{String(i + 1).padStart(2, "0")}</span>
              <button type="button" onClick={() => setActive(i)} className={cn("flex-1 text-left font-display text-[clamp(1.45rem,1.1rem+0.9vw,2rem)] leading-tight transition-all duration-500 ease-[var(--ease-luxe)]", active === i ? "translate-x-1" : "opacity-70")} aria-expanded={active === i}>
                {it.name}
              </button>
              <AddToPlan slug={slug} sub={it.name} />
            </div>
            <div className={cn("grid transition-[grid-template-rows] duration-500 ease-[var(--ease-luxe)]", active === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <div className="overflow-hidden">
                <p className={cn("pb-6 pl-12 pr-4", dark ? "text-ivory/70" : "text-olive")}>{it.desc}</p>
                {it.image && (
                  <div className="relative mb-6 aspect-[16/10] lg:hidden">
                    <Image src={it.image.src} alt={it.image.alt} fill sizes="100vw" className="object-cover" />
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <div className="hidden lg:col-span-5 lg:col-start-8 lg:block">
        <div className="sticky top-28 aspect-[4/5] overflow-hidden">
          {items.map((it, i) =>
            it.image ? (
              <div key={it.name} className={cn("absolute inset-0 transition-[opacity,transform] duration-[900ms] ease-[var(--ease-luxe)]", active === i ? "scale-100 opacity-100" : "scale-[1.04] opacity-0")}>
                <Image src={it.image.src} alt={it.image.alt} fill sizes="40vw" className="object-cover" />
              </div>
            ) : null,
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-evergreen/80 to-transparent p-8 pt-20 text-ivory">
            <p className="font-display text-2xl">{items[active]?.name}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
