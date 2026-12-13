"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { setLenis, prefersReducedMotion } from "./lenis-store";

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide motion: Lenis smooth scrolling (no hijacking — native scroll position, eased),
 * and declarative scroll reveals driven by data attributes so server components stay simple:
 *   [data-reveal]        fade + rise      [data-reveal="fade"] opacity only
 *   [data-stagger]       children rise in sequence
 *   [data-lines]         heading lines slide up from a mask
 *   [data-mask]          image frame unveils (clip-path)
 *   [data-parallax=0.1]  subtle vertical drift
 */
export function MotionRoot() {
  const pathname = usePathname();

  useEffect(() => {
    (window as unknown as { __s7motion: boolean }).__s7motion = true;
    if (prefersReducedMotion()) {
      document.documentElement.classList.remove("js-motion");
      return;
    }
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 3.2), smoothWheel: true });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    window.scrollTo(0, 0);
    const ctx = gsap.context(() => {
      const ease = "expo.out";
      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
        const spans = el.querySelectorAll(".reveal-line > span");
        gsap.fromTo(spans, { yPercent: 110 }, { yPercent: 0, duration: 1.25, ease, stagger: 0.09, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const fade = el.dataset.reveal === "fade";
        gsap.to(el, { opacity: 1, y: 0, duration: fade ? 1.2 : 1.1, ease, delay: Number(el.dataset.delay || 0), scrollTrigger: { trigger: el, start: "top 90%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
        gsap.fromTo(el.children, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1, ease, stagger: 0.08, scrollTrigger: { trigger: el, start: "top 86%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-mask]").forEach((el) => {
        gsap.fromTo(el, { clipPath: "inset(14% 0% 14% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
        const img = el.querySelector("img");
        if (img) gsap.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 1.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amt = Number(el.dataset.parallax) || 0.1;
        gsap.fromTo(el, { yPercent: -amt * 50 }, { yPercent: amt * 50, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      clearTimeout(refresh);
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
