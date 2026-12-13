"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox, type LightboxItem } from "@/components/ui/Lightbox";
import { cn } from "@/lib/utils";

export function GalleryStrip({ items }: { items: LightboxItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="no-scrollbar flex snap-x gap-4 overflow-x-auto px-[var(--pad-x)] md:gap-6" data-lenis-prevent-wheel>
        {items.map((it, i) => (
          <button key={it.src} type="button" onClick={() => setOpen(i)} className={cn("img-zoom relative shrink-0 snap-start overflow-hidden", i % 2 ? "aspect-[3/4] w-[70vw] md:w-[26vw]" : "aspect-[4/3] w-[85vw] md:w-[40vw]")} aria-label={`Open image: ${it.alt}`}>
            <Image src={it.src} alt={it.alt} fill sizes="(min-width:768px) 40vw, 85vw" className="object-cover" />
          </button>
        ))}
      </div>
      <Lightbox items={items} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </>
  );
}
