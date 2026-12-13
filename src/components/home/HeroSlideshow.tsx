"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Arrow } from "@/components/ui/Arrow";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/components/motion/lenis-store";

export type HeroSlide = { src: string; alt: string; label: string; position?: string };

const DURATION = 7000;

export function HeroSlideshow({ slides, label, text }: { slides: HeroSlide[]; label: string; text: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const r = prefersReducedMotion();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read media query after mount
    setReduced(r);
    if (r) setPaused(true);
  }, []);

  const go = useCallback((i: number) => setIndex((i + slides.length) % slides.length), [slides.length]);

  // autoplay with a visible progress line
  useEffect(() => {
    const bar = progressRef.current;
    if (paused || !bar) {
      if (bar) gsap.killTweensOf(bar);
      return;
    }
    const tw = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: DURATION / 1000, ease: "none", onComplete: () => go(index + 1) });
    return () => {
      tw.kill();
    };
  }, [index, paused, go]);

  // gentle text reveal on first load (intro-aware)
  useEffect(() => {
    if (reduced || !textRef.current) return;
    const introDelay = document.documentElement.dataset.intro === "1" ? 1.6 : 0.15;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-hero-line] > span", { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: introDelay });
      gsap.fromTo("[data-hero-fade]", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, delay: introDelay + 0.35 });
    }, textRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-evergreen text-ivory" aria-roledescription="carousel" aria-label="S7 highlights">
      {slides.map((s, i) => (
        <div
          key={s.src}
          className={cn("absolute inset-0 transition-opacity duration-[1600ms] ease-[var(--ease-silk)]", i === index ? "z-[1] opacity-100" : "z-0 opacity-0")}
          aria-hidden={i !== index}
          role="group"
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}: ${s.label}`}
        >
          <Image
            src={s.src}
            alt={s.alt}
            fill
            sizes="100vw"
            preload={i === 0}
            fetchPriority={i === 0 ? "high" : "low"}
            loading={i === 0 ? "eager" : "lazy"}
            quality={75}
            className={cn("object-cover", !reduced && "transition-transform duration-[9000ms] ease-out", i === index && !reduced ? "scale-[1.08]" : "scale-100")}
            style={{ objectPosition: s.position ?? "center" }}
          />
        </div>
      ))}
      {/* directional overlay — weighted behind the copy, preserving the photograph */}
      <div className="absolute inset-0 z-[2] bg-[linear-gradient(90deg,rgba(11,33,28,0.82)_0%,rgba(11,33,28,0.55)_38%,rgba(11,33,28,0.08)_72%,rgba(11,33,28,0)_100%)] max-md:bg-[linear-gradient(0deg,rgba(11,33,28,0.9)_0%,rgba(11,33,28,0.45)_55%,rgba(11,33,28,0.15)_100%)]" />
      <div className="absolute inset-x-0 top-0 z-[2] h-40 bg-gradient-to-b from-evergreen/40 to-transparent" />

      <div ref={textRef} className="container-x relative z-[3] flex h-full flex-col justify-end pb-32 pt-[110px] md:justify-center md:pb-0">
        <div className="max-w-[820px]">
          <p data-hero-fade className="t-label flex items-center gap-4 text-champagne-soft">
            <span className="h-px w-10 bg-champagne" aria-hidden />
            {label}
          </p>
          <h1 className="t-hero mt-7">
            <span data-hero-line className="reveal-line">
              <span>The art of a</span>
            </span>
            <span data-hero-line className="reveal-line">
              <span>
                <em className="text-champagne-soft">well-hosted life.</em>
              </span>
            </span>
          </h1>
          <p data-hero-fade className="t-lead mt-7 max-w-[540px] text-ivory/85">
            {text}
          </p>
          <div data-hero-fade className="mt-10 flex flex-wrap gap-3 sm:gap-4">
            <Link href="/services" className="btn btn-ivory">
              <span>Explore Our Services</span>
              <Arrow size={20} />
            </Link>
            <Link href="/enquire" className="btn btn-ghost-light">
              Make an Enquiry
            </Link>
          </div>
        </div>
      </div>

      {/* controls */}
      <div className="container-x absolute inset-x-0 bottom-0 z-[3] pb-7 md:pb-10">
        <div className="flex items-end justify-between gap-6">
          <ol className="hidden flex-1 gap-6 md:flex">
            {slides.map((s, i) => (
              <li key={s.label} className="max-w-[170px] flex-1">
                <button type="button" onClick={() => go(i)} className="group block w-full py-2 text-left" aria-label={`Show slide ${i + 1}: ${s.label}`} aria-current={i === index}>
                  <span className="relative block h-px w-full bg-ivory/25">
                    {i === index && <span ref={progressRef} className="absolute inset-0 origin-left bg-champagne" style={{ transform: paused ? "scaleX(1)" : undefined }} />}
                  </span>
                  <span className={cn("mt-3 block text-[0.7rem] tracking-[0.16em] uppercase transition-colors", i === index ? "text-ivory" : "text-ivory/50 group-hover:text-ivory/80")}>
                    <span className="mr-2 text-champagne">{String(i + 1).padStart(2, "0")}</span>
                    {s.label}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <p className="text-[0.72rem] tracking-[0.16em] text-ivory/70 md:hidden" aria-live="polite">
            <span className="text-champagne">{String(index + 1).padStart(2, "0")}</span> / {String(slides.length).padStart(2, "0")} — {slides[index].label}
          </p>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => go(index - 1)} className="grid h-11 w-11 place-items-center border border-ivory/30 transition-colors hover:border-ivory" aria-label="Previous slide">
              <Arrow dir="left" size={16} />
            </button>
            <button type="button" onClick={() => setPaused((p) => !p)} className="grid h-11 w-11 place-items-center border border-ivory/30 transition-colors hover:border-ivory" aria-label={paused ? "Play slideshow" : "Pause slideshow"}>
              {paused ? (
                <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden><path d="M0 0l10 6-10 6z" fill="currentColor" /></svg>
              ) : (
                <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden><path d="M1 0h2v12H1zM7 0h2v12H7z" fill="currentColor" /></svg>
              )}
            </button>
            <button type="button" onClick={() => go(index + 1)} className="grid h-11 w-11 place-items-center border border-ivory/30 transition-colors hover:border-ivory" aria-label="Next slide">
              <Arrow size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
