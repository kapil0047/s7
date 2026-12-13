"use client";

import Image from "next/image";
import { useState } from "react";
import { Lightbox, type LightboxItem } from "@/components/ui/Lightbox";
import { cn } from "@/lib/utils";

const layout = [
  'aspect-[4/3] md:aspect-auto md:col-span-7 md:row-span-2',
  'aspect-[3/4] md:aspect-auto md:col-span-5',
  'aspect-[3/4] md:aspect-auto md:col-span-5',
  'aspect-[4/3] md:aspect-auto md:col-span-4',
  'aspect-[16/9] md:aspect-auto md:col-span-8',
];

export function Journal({ items }: { items: LightboxItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-12 md:gap-5 md:auto-rows-[clamp(220px,19vw,420px)]" data-stagger>
        {items.slice(0, 5).map((it, i) => (
          <button
            key={it.src}
            type="button"
            onClick={() => setOpen(i)}
            className={cn("img-zoom group relative overflow-hidden bg-sand text-left", i === 0 || i >= 3 ? "col-span-2" : "col-span-1", layout[i])}
            aria-label={`Open image: ${it.caption ?? it.alt}`}
          >
            <Image src={it.src} alt={it.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
            <span className="absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-evergreen/80 to-transparent p-4 pt-10 text-sm text-ivory opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100 md:p-6">
              {it.caption}
            </span>
          </button>
        ))}
      </div>
      <Lightbox items={items} index={open} onClose={() => setOpen(null)} onChange={setOpen} />
    </>
  );
}
