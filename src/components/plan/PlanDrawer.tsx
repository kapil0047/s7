"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { usePlan } from "./PlanProvider";
import { Arrow } from "@/components/ui/Arrow";
import { lockScroll } from "@/components/motion/lenis-store";

export type DrawerService = { slug: string; index: string; name: string; short: string };

export function PlanDrawer({ services }: { services: DrawerService[] }) {
  const { plan, drawerOpen, setDrawerOpen, remove, add } = usePlan();
  const closeRef = useRef<HTMLButtonElement>(null);
  const bySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
  const suggestions = services.filter((s) => !plan.items.some((i) => i.slug === s.slug)).slice(0, 4);

  useEffect(() => {
    lockScroll(drawerOpen);
    if (drawerOpen) setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, setDrawerOpen]);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-[60]">
          <motion.button
            type="button"
            aria-label="Close plan"
            className="absolute inset-0 bg-evergreen/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="plan-title"
            data-lenis-prevent
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-0 flex h-full w-full max-w-[520px] flex-col bg-ivory"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5 sm:px-10">
              <div>
                <p className="t-label text-champagne">Your selection</p>
                <h2 id="plan-title" className="mt-1 font-display text-[2rem]">
                  My S7 Plan
                </h2>
              </div>
              <button ref={closeRef} type="button" onClick={() => setDrawerOpen(false)} className="grid h-11 w-11 place-items-center border border-line" aria-label="Close">
                <span aria-hidden className="text-xl leading-none">×</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-8 sm:px-10">
              {plan.items.length === 0 ? (
                <div>
                  <p className="font-display text-[1.6rem] leading-snug">Combine everything you need into one conversation.</p>
                  <p className="mt-4 text-olive">Add services as you browse — a stay, a transfer, a private dinner — and send them to us as a single enquiry.</p>
                </div>
              ) : (
                <ul className="border-t border-line">
                  {plan.items.map((i) => (
                    <li key={i.slug} className="flex items-start justify-between gap-6 border-b border-line py-5">
                      <div>
                        <p className="text-[0.7rem] tracking-[0.18em] text-champagne">{bySlug[i.slug]?.index}</p>
                        <p className="font-display text-[1.5rem] leading-tight">{bySlug[i.slug]?.name ?? i.slug}</p>
                        {i.subServices.length > 0 && <p className="mt-1 text-sm text-olive">{i.subServices.join(" · ")}</p>}
                      </div>
                      <button type="button" onClick={() => remove(i.slug)} className="min-h-11 shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-olive underline-offset-4 hover:text-charcoal hover:underline">
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {suggestions.length > 0 && (
                <div className="mt-12">
                  <p className="t-label text-olive">Often added</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <li key={s.slug}>
                        <button type="button" className="chip" onClick={() => add(s.slug)}>
                          + {s.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="border-t border-line px-6 py-6 sm:px-10">
              <Link href="/enquire" onClick={() => setDrawerOpen(false)} className="btn btn-primary w-full">
                <span>{plan.items.length ? "Review & Send Enquiry" : "Start an Enquiry"}</span>
                <Arrow size={18} />
              </Link>
              <p className="mt-3 text-center text-xs text-olive">Selections are saved on this device only. No payment is required.</p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
