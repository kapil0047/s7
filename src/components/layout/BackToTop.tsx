"use client";

import { getLenis } from "@/components/motion/lenis-store";
import { Arrow } from "@/components/ui/Arrow";

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const l = getLenis();
        if (l) l.scrollTo(0, { duration: 1.6 });
        else window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      className="inline-flex min-h-11 items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne"
    >
      Back to top <Arrow dir="up" size={16} />
    </button>
  );
}
