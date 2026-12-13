"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Lightbox } from "@/components/ui/Lightbox";
import { cn } from "@/lib/utils";

type Item = { id: string; src: string; alt: string; caption: string; category: string; credit?: string };

export function GalleryGrid({ items, categories }: { items: Item[]; categories: readonly string[] }) {
  const [cat, setCat] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = useMemo(() => (cat === "All" ? items : items.filter((i) => i.category === cat)), [cat, items]);
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery">
        {["All", ...categories].map((c) => (
          <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c}
            <span className="text-xs opacity-60">{c === "All" ? items.length : items.filter((i) => i.category === c).length}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{shown.length} images shown</p>
      <div className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3 lg:gap-6">
        {shown.map((it, i) => (
          <button key={it.id} type="button" onClick={() => setOpen(i)} className={cn("img-zoom group relative mb-4 block w-full overflow-hidden bg-sand text-left lg:mb-6", i % 5 === 1 || i % 5 === 3 ? "aspect-[3/4]" : "aspect-[4/3]")} aria-label={`Open image: ${it.caption}`}>
            <Image src={it.src} alt={it.alt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-evergreen/80 to-transparent p-5 pt-14 text-ivory opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
              <span className="font-display text-xl">{it.caption}</span>
              <span className="text-[0.65rem] uppercase tracking-[0.16em] text-champagne">{it.category}</span>
            </span>
          </button>
        ))}
      </div>
      <Lightbox items={shown} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </>
  );
}
