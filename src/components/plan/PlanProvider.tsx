"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * My S7 Plan — non-sensitive selections persisted in localStorage so visitors can keep browsing.
 * Personal details (name, phone, email) are never stored here.
 */
export type PlanItem = { slug: string; subServices: string[]; details: Record<string, string | string[]>; notes: string };
export type PlanState = {
  items: PlanItem[];
  destination: string;
  dateFrom: string;
  dateTo: string;
  timeSlot: string;
  adults: number;
  children: number;
  budget: string;
};

const KEY = "s7-plan-v1";
const empty: PlanState = { items: [], destination: "", dateFrom: "", dateTo: "", timeSlot: "", adults: 2, children: 0, budget: "" };

type Ctx = {
  plan: PlanState;
  ready: boolean;
  has: (slug: string) => boolean;
  add: (slug: string, init?: Partial<PlanItem>) => void;
  remove: (slug: string) => void;
  toggle: (slug: string) => void;
  updateItem: (slug: string, patch: Partial<PlanItem>) => void;
  update: (patch: Partial<Omit<PlanState, "items">>) => void;
  clear: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
};

const PlanCtx = createContext<Ctx | null>(null);

export function PlanProvider({ children }: { children: React.ReactNode }) {
  const [plan, setPlan] = useState<PlanState>(empty);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted plan once on mount
      if (raw) setPlan({ ...empty, ...JSON.parse(raw) });
    } catch {
      /* ignore corrupted storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(plan));
  }, [plan, ready]);

  const has = useCallback((slug: string) => plan.items.some((i) => i.slug === slug), [plan.items]);
  const add = useCallback(
    (slug: string, init?: Partial<PlanItem>) =>
      setPlan((p) =>
        p.items.some((i) => i.slug === slug)
          ? { ...p, items: p.items.map((i) => (i.slug === slug ? { ...i, ...init, subServices: Array.from(new Set([...i.subServices, ...(init?.subServices ?? [])])) } : i)) }
          : { ...p, items: [...p.items, { slug, subServices: [], details: {}, notes: "", ...init }] },
      ),
    [],
  );
  const remove = useCallback((slug: string) => setPlan((p) => ({ ...p, items: p.items.filter((i) => i.slug !== slug) })), []);
  const toggle = useCallback((slug: string) => (plan.items.some((i) => i.slug === slug) ? remove(slug) : add(slug)), [plan.items, add, remove]);
  const updateItem = useCallback((slug: string, patch: Partial<PlanItem>) => setPlan((p) => ({ ...p, items: p.items.map((i) => (i.slug === slug ? { ...i, ...patch } : i)) })), []);
  const update = useCallback((patch: Partial<Omit<PlanState, "items">>) => setPlan((p) => ({ ...p, ...patch })), []);
  const clear = useCallback(() => setPlan(empty), []);

  const value = useMemo(() => ({ plan, ready, has, add, remove, toggle, updateItem, update, clear, drawerOpen, setDrawerOpen }), [plan, ready, has, add, remove, toggle, updateItem, update, clear, drawerOpen]);
  return <PlanCtx.Provider value={value}>{children}</PlanCtx.Provider>;
}

export function usePlan() {
  const ctx = useContext(PlanCtx);
  if (!ctx) throw new Error("usePlan must be used within PlanProvider");
  return ctx;
}
