"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/ui/Arrow";
import { cn } from "@/lib/utils";

export type CarouselItem = { href: string; title: string; place: string; image: { src: string; alt: string } };

const shapes = ["aspect-[3/4] md:mt-0", "aspect-[4/5] md:mt-24", "aspect-[3/4] md:mt-10", "aspect-[4/5] md:mt-32", "aspect-[3/4] md:mt-4", "aspect-[4/5] md:mt-20"];

export function ExperienceCarousel({ items }: { items: CarouselItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const on = () => setProgress(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth));
    on();
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 400) + 32), behavior: "smooth" });
  };

  return (
    <div>
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory items-start gap-5 overflow-x-auto pl-[var(--pad-x)] pr-[var(--pad-x)] md:gap-8 md:cursor-grab md:active:cursor-grabbing"
        data-lenis-prevent-wheel
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !track.current) return;
          drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          if (!drag.current || !track.current) return;
          const dx = e.clientX - drag.current.x;
          if (Math.abs(dx) > 4) drag.current.moved = true;
          track.current.scrollLeft = drag.current.left - dx;
        }}
        onPointerUp={() => setTimeout(() => (drag.current = null), 0)}
        onPointerLeave={() => (drag.current = null)}
        onClickCapture={(e) => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        role="list"
        aria-label="Signature experiences"
      >
        {items.map((it, i) => (
          <Link key={it.href} href={it.href} data-card role="listitem" draggable={false} className={cn("group w-[78vw] shrink-0 snap-start sm:w-[46vw] md:w-[32vw] lg:w-[26vw] xl:w-[22vw]", shapes[i % shapes.length].split(" ").filter((c) => c.startsWith("md:")).join(" "))}>
            <div className={cn("img-zoom relative overflow-hidden", shapes[i % shapes.length].split(" ")[0])}>
              <Image src={it.image.src} alt={it.image.alt} fill sizes="(min-width:1280px) 22vw, (min-width:768px) 32vw, 78vw" className="object-cover" draggable={false} />
              <div className="absolute inset-0 bg-gradient-to-t from-evergreen/50 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
              <span className="absolute bottom-5 right-5 grid h-11 w-11 translate-y-2 place-items-center bg-ivory text-forest opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                <Arrow size={16} />
              </span>
            </div>
            <div className="mt-5 flex items-baseline gap-4">
              <span className="text-[0.7rem] tracking-[0.16em] text-champagne tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-display text-[1.7rem] leading-tight">{it.title}</h3>
                <p className="mt-1 text-sm text-olive">{it.place}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <div className="container-x mt-12 flex items-center gap-8">
        <div className="relative h-px flex-1 bg-line">
          <span className="absolute inset-y-0 left-0 bg-forest transition-[width] duration-200" style={{ width: `${Math.max(8, progress * 100)}%` }} />
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={() => step(-1)} className="grid h-11 w-11 place-items-center border border-line hover:border-forest" aria-label="Previous experiences">
            <Arrow dir="left" size={16} />
          </button>
          <button type="button" onClick={() => step(1)} className="grid h-11 w-11 place-items-center border border-line hover:border-forest" aria-label="Next experiences">
            <Arrow size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
