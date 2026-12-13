"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Arrow } from "./Arrow";
import { lockScroll } from "@/components/motion/lenis-store";

export type LightboxItem = { src: string; alt: string; caption?: string; credit?: string };

export function Lightbox({ items, index, onClose, onChange }: { items: LightboxItem[]; index: number | null; onClose: () => void; onChange: (i: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const open = index !== null;
  const go = useCallback((d: number) => index !== null && onChange((index + d + items.length) % items.length), [index, items.length, onChange]);

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement as HTMLElement;
    lockScroll(true);
    setTimeout(() => closeRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      lastFocus.current?.focus();
    };
  }, [open, onClose, go]);

  const item = index !== null ? items[index] : null;
  return (
    <AnimatePresence>
      {item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
          className="fixed inset-0 z-[90] flex flex-col bg-evergreen/97 text-ivory"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          data-lenis-prevent
        >
          <div className="flex items-center justify-between px-5 py-4 md:px-10">
            <p className="text-xs tracking-[0.16em] text-ivory/70">
              <span className="text-champagne">{String((index ?? 0) + 1).padStart(2, "0")}</span> / {String(items.length).padStart(2, "0")}
            </p>
            <button ref={closeRef} type="button" onClick={onClose} className="grid h-11 w-11 place-items-center border border-ivory/30" aria-label="Close image viewer">
              <span aria-hidden className="text-xl leading-none">×</span>
            </button>
          </div>
          <div className="relative flex-1">
            <motion.div key={item.src} className="absolute inset-4 md:inset-x-24 md:inset-y-4" initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
              <Image src={item.src} alt={item.alt} fill sizes="100vw" className="object-contain" />
            </motion.div>
            <button type="button" onClick={() => go(-1)} className="absolute left-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center border border-ivory/30 bg-evergreen/40 md:left-8" aria-label="Previous image">
              <Arrow dir="left" size={16} />
            </button>
            <button type="button" onClick={() => go(1)} className="absolute right-2 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center border border-ivory/30 bg-evergreen/40 md:right-8" aria-label="Next image">
              <Arrow size={16} />
            </button>
          </div>
          <div className="px-5 py-5 text-center md:px-10">
            {item.caption && <p className="font-display text-xl">{item.caption}</p>}
            {item.credit && <p className="mt-1 text-xs text-ivory/50">Photograph: {item.credit} / Unsplash (demo imagery)</p>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
