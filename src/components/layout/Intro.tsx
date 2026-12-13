"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Monogram } from "@/components/ui/Logo";

/**
 * Branded opening — once per session, ~1.8s, never blocks the page underneath (the hero renders and
 * loads behind it). Visibility is decided by an inline script before paint (html[data-intro]).
 */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "1" || !root.current) {
      setDone(true);
      return;
    }
    sessionStorage.setItem("s7-intro", "1");
    const el = root.current;
    const tl = gsap.timeline({
      defaults: { ease: "expo.out" },
      onComplete: () => {
        html.dataset.intro = "0";
        setDone(true);
      },
    });
    tl.fromTo(el.querySelector("[data-mono]"), { clipPath: "inset(100% 0 0 0)", y: 12 }, { clipPath: "inset(0% 0 0 0)", y: 0, duration: 0.6 }, 0.45)
      .fromTo(el.querySelector("[data-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 0.5 }, 0.85)
      .fromTo(el.querySelector("[data-word]"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.45 }, 1.0)
      .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.65, ease: "expo.inOut" }, 1.4);
    return () => {
      tl.kill();
    };
  }, []);

  if (done) return null;
  return (
    <div ref={root} className="s7-intro fixed inset-0 z-[100] place-items-center bg-forest text-champagne" aria-hidden="true">
      <div className="flex flex-col items-center">
        <div data-mono>
          <Monogram className="h-24 w-24 md:h-28 md:w-28" />
        </div>
        <span data-rule className="mt-6 block h-px w-24 origin-center bg-champagne/60" />
        <p data-word className="mt-5 text-[0.68rem] font-semibold tracking-[0.42em] text-ivory/85">
          HOSPITALITY SERVICES
        </p>
      </div>
    </div>
  );
}
