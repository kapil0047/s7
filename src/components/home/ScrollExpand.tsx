"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/components/motion/lenis-store";

gsap.registerPlugin(ScrollTrigger);

/**
 * Inset palace photograph that opens to full-bleed as you scroll. Uses a sticky frame inside a
 * taller section — native scrolling is never captured. Reduced motion: static full-bleed image.
 */
export function ScrollExpand({ image }: { image: { src: string; alt: string } }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !root.current) return;
    const el = root.current;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 } });
      tl.fromTo("[data-frame]", { clipPath: "inset(18% 22% 18% 22%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: 1 }, 0)
        .fromTo("[data-frame] img", { scale: 1.25 }, { scale: 1, ease: "power2.inOut", duration: 1 }, 0)
        .fromTo("[data-words] > span > span", { yPercent: 110 }, { yPercent: 0, stagger: 0.08, ease: "expo.out", duration: 0.45 }, 0.55)
        .fromTo("[data-shade]", { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.45);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className="relative h-[220vh] bg-ivory motion-reduce:h-auto" aria-label="Where every detail finds its place">
      <div className="sticky top-0 h-[100svh] overflow-hidden motion-reduce:relative">
        <div data-frame className="absolute inset-0 overflow-hidden" style={{ clipPath: "inset(18% 22% 18% 22%)" }}>
          <Image src={image.src} alt={image.alt} fill sizes="100vw" className="object-cover" />
          <div data-shade className="absolute inset-0 bg-gradient-to-t from-evergreen/75 via-evergreen/25 to-transparent opacity-0" />
        </div>
        <div className="container-x relative flex h-full items-end pb-[12vh]">
          <h2 data-words className="t-page max-w-[900px] text-ivory">
            <span className="reveal-line"><span>Where every detail</span></span>
            <span className="reveal-line"><span><em className="text-champagne-soft">finds its place.</em></span></span>
          </h2>
        </div>
      </div>
    </section>
  );
}
