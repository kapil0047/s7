"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/ui/Logo";
import { Arrow } from "@/components/ui/Arrow";
import { mainNav } from "@/content/site";
import { cn } from "@/lib/utils";
import { usePlan } from "@/components/plan/PlanProvider";
import { lockScroll } from "@/components/motion/lenis-store";

export type NavService = { slug: string; index: string; name: string; tagline: string; image: { src: string; alt: string } };

const ease = [0.22, 1, 0.36, 1] as const;

export function Header({ services }: { services: NavService[] }) {
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState(0);
  const lastY = useRef(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const megaBtn = useRef<HTMLButtonElement>(null);
  const { plan, setDrawerOpen, ready } = usePlan();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setCompact(y > 40);
      setHidden(y > 320 && y > lastY.current + 4);
      if (y < lastY.current - 4) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close menus on navigation
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- route change resets menus
    setMega(false);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    lockScroll(mobile);
    return () => lockScroll(false);
  }, [mobile]);

  const closeMega = useCallback((focus = false) => {
    setMega(false);
    if (focus) megaBtn.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (mega) closeMega(true);
      if (mobile) setMobile(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mega, mobile, closeMega]);

  const openSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMega(false), 180);
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const count = ready ? plan.items.length : 0;
  const cols = [services.slice(0, 5), services.slice(5)];

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,box-shadow] duration-500 ease-[var(--ease-luxe)]",
          hidden && !mega && !mobile ? "-translate-y-full" : "translate-y-0",
        )}
      >
        <div className={cn("relative z-10 border-b border-line bg-ivory/95 backdrop-blur-[6px] transition-[height] duration-500 ease-[var(--ease-luxe)]")}>
          <div className={cn("container-x flex items-center justify-between transition-[height] duration-500 ease-[var(--ease-luxe)]", compact ? "h-[68px]" : "h-[84px]")}>
            <Link href="/" aria-label="S7 Hospitality Services — Home" className="shrink-0">
              <Logo compact={false} className="max-[380px]:[&>span:last-child]:hidden" />
            </Link>

            <nav aria-label="Main" className="hidden xl:block">
              <ul className="flex items-center gap-9 xl:gap-11">
                {mainNav.map((item) =>
                  "mega" in item && item.mega ? (
                    <li key={item.href} onMouseEnter={openSoon} onMouseLeave={closeSoon}>
                      <button
                        ref={megaBtn}
                        type="button"
                        aria-expanded={mega}
                        aria-controls="mega-menu"
                        onClick={() => setMega((v) => !v)}
                        className={cn("link-underline flex items-center gap-2 py-2 text-[var(--fs-nav)] tracking-[0.02em]", isActive(item.href) && "text-forest")}
                        aria-current={isActive(item.href) ? "page" : undefined}
                      >
                        {item.label}
                        <svg width="9" height="6" viewBox="0 0 9 6" aria-hidden className={cn("transition-transform duration-300", mega && "rotate-180")}>
                          <path d="M1 1l3.5 3.5L8 1" stroke="currentColor" fill="none" />
                        </svg>
                      </button>
                    </li>
                  ) : (
                    <li key={item.href}>
                      <Link href={item.href} className="link-underline py-2 text-[var(--fs-nav)] tracking-[0.02em]" aria-current={isActive(item.href) ? "page" : undefined}>
                        {item.label}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </nav>

            <div className="flex items-center gap-2 sm:gap-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="group relative flex h-11 items-center gap-2 px-2 text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-forest"
                aria-label={`My S7 Plan, ${count} ${count === 1 ? "service" : "services"}`}
              >
                <span className="hidden whitespace-nowrap sm:inline">My Plan</span>
                <span className={cn("grid h-6 min-w-6 place-items-center border px-1 text-[0.7rem] tabular-nums transition-colors", count ? "border-forest bg-forest text-ivory" : "border-forest/30")}>{count}</span>
              </button>
              <Link href="/enquire" className="btn btn-primary hidden !min-h-[46px] !px-5 md:inline-flex">
                <span>Enquire Now</span>
                <Arrow size={18} />
              </Link>
              <button
                type="button"
                className="grid h-11 w-11 place-items-center xl:hidden"
                aria-label={mobile ? "Close menu" : "Open menu"}
                aria-expanded={mobile}
                aria-controls="mobile-menu"
                onClick={() => setMobile((v) => !v)}
              >
                <span className="relative block h-3 w-7">
                  <span className={cn("absolute left-0 top-0 h-px w-full bg-charcoal transition-transform duration-300", mobile && "translate-y-1.5 rotate-45")} />
                  <span className={cn("absolute bottom-0 left-0 h-px w-full bg-charcoal transition-transform duration-300", mobile && "-translate-y-1.5 -rotate-45")} />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Services mega menu ── */}
        <AnimatePresence>
          {mega && (
            <motion.div
              id="mega-menu"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease }}
              onMouseEnter={openSoon}
              onMouseLeave={closeSoon}
              className="absolute inset-x-0 top-full hidden border-b border-line bg-ivory xl:block"
            >
              <div className="container-x grid grid-cols-12 gap-10 py-12">
                {cols.map((col, ci) => (
                  <ul key={ci} className="col-span-3">
                    {col.map((s, i) => {
                      const idx = ci * 5 + i;
                      return (
                        <li key={s.slug}>
                          <Link
                            href={`/services/${s.slug}`}
                            onMouseEnter={() => setActive(idx)}
                            onFocus={() => setActive(idx)}
                            className="group flex items-baseline gap-4 border-b border-line py-[0.95rem]"
                          >
                            <span className="w-6 text-[0.7rem] tracking-[0.12em] text-champagne tabular-nums">{s.index}</span>
                            <span className="relative font-display text-[1.45rem] leading-tight">
                              {s.name}
                              <span className={cn("absolute -bottom-1 left-0 h-px bg-champagne transition-all duration-500 ease-[var(--ease-luxe)]", active === idx ? "w-full" : "w-0")} />
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ))}
                <div className="col-span-6">
                  <div className="relative aspect-[16/11] overflow-hidden">
                    {services.map((s, i) => (
                      <div key={s.slug} className={cn("absolute inset-0 transition-opacity duration-700 ease-[var(--ease-luxe)]", active === i ? "opacity-100" : "opacity-0")} aria-hidden={active !== i}>
                        <Image src={s.image.src} alt={s.image.alt} fill sizes="(min-width:1280px) 45vw, 30vw" className={cn("object-cover transition-transform duration-[1600ms] ease-[var(--ease-luxe)]", active === i ? "scale-100" : "scale-105")} />
                      </div>
                    ))}
                    <div className="absolute inset-0 bg-gradient-to-t from-evergreen/85 via-evergreen/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-8 text-ivory">
                      <p className="t-label text-champagne">{services[active]?.index} — Service</p>
                      <p className="mt-3 font-display text-[2rem] leading-tight">{services[active]?.tagline}</p>
                      <Link href={`/services/${services[active]?.slug}`} className="mt-5 inline-flex items-center gap-3 text-[0.78rem] font-semibold uppercase tracking-[0.16em]">
                        <span className="link-underline pb-1">Explore Service</span>
                        <Arrow size={18} />
                      </Link>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between text-sm text-olive">
                    <span>Ten services, one dedicated team.</span>
                    <Link href="/services" className="link-underline text-forest">
                      View all services
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Mobile full-screen menu ── */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease }}
            className="fixed inset-0 z-40 overflow-y-auto bg-forest pt-[84px] text-ivory xl:hidden"
            data-lenis-prevent
          >
            <MobileMenu services={services} isActive={isActive} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function MobileMenu({ services, isActive }: { services: NavService[]; isActive: (h: string) => boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Mobile" className="container-x flex min-h-full flex-col pb-10 pt-6">
      <ul className="border-t border-line-light">
        {mainNav.map((item, i) => (
          <motion.li key={item.href} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.5, ease }} className="border-b border-line-light">
            {"mega" in item && item.mega ? (
              <>
                <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between py-4 font-display text-[2.1rem]">
                  {item.label}
                  <span className={cn("text-champagne transition-transform", open && "rotate-45")} aria-hidden>
                    +
                  </span>
                </button>
                {open && (
                  <ul className="pb-4">
                    <li>
                      <Link href="/services" className="block py-2.5 text-sm uppercase tracking-[0.16em] text-champagne">
                        All services
                      </Link>
                    </li>
                    {services.map((s) => (
                      <li key={s.slug}>
                        <Link href={`/services/${s.slug}`} className="flex items-baseline gap-3 py-2.5 text-[1.05rem]">
                          <span className="text-[0.7rem] text-champagne">{s.index}</span>
                          {s.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <Link href={item.href} className={cn("block py-4 font-display text-[2.1rem]", isActive(item.href) && "italic text-champagne-soft")}>
                {item.label}
              </Link>
            )}
          </motion.li>
        ))}
      </ul>
      <div className="mt-auto pt-10">
        <Link href="/enquire" className="btn btn-champagne w-full">
          <span>Make an Enquiry</span>
          <Arrow size={18} />
        </Link>
        <p className="mt-6 text-sm text-ivory/70">All Hospitality Services Under One Roof.</p>
      </div>
    </nav>
  );
}
