"use client";

import { usePlan } from "./PlanProvider";
import { cn } from "@/lib/utils";

export function AddToPlan({ slug, sub, className, tone = "dark", label }: { slug: string; sub?: string; className?: string; tone?: "dark" | "light"; label?: string }) {
  const { plan, add, updateItem, setDrawerOpen, ready } = usePlan();
  const item = plan.items.find((i) => i.slug === slug);
  const added = ready && (sub ? Boolean(item?.subServices.includes(sub)) : Boolean(item));

  const onClick = () => {
    if (sub) {
      if (added && item) updateItem(slug, { subServices: item.subServices.filter((s) => s !== sub) });
      else add(slug, { subServices: [sub] });
      return;
    }
    if (!added) add(slug);
    setDrawerOpen(true);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={added}
      className={cn(
        sub ? "chip !min-h-10 !px-3 text-xs uppercase tracking-[0.12em]" : cn("btn", tone === "dark" ? "btn-ghost-dark" : "btn-ghost-light"),
        className,
      )}
    >
      <span aria-hidden>{added ? "✓" : "+"}</span>
      <span>{label ?? (sub ? (added ? "In plan" : "Add to plan") : added ? "In My S7 Plan" : "Add to My S7 Plan")}</span>
    </button>
  );
}
