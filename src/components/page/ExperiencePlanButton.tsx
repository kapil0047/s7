"use client";

import { useRouter } from "next/navigation";
import { usePlan } from "@/components/plan/PlanProvider";
import { Arrow } from "@/components/ui/Arrow";

export function ExperiencePlanButton({ services, title }: { services: string[]; title: string }) {
  const { add } = usePlan();
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn-primary mt-8 w-full"
      onClick={() => {
        services.forEach((s, i) => add(s, i === 0 ? { notes: `Inspired by: ${title}` } : undefined));
        router.push("/enquire");
      }}
    >
      <span>Plan this experience</span>
      <Arrow size={18} />
    </button>
  );
}
