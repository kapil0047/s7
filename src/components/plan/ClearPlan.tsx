"use client";

import { useEffect } from "react";
import { usePlan } from "./PlanProvider";

/** Clears the submitted plan once the server has confirmed the enquiry was stored. */
export function ClearPlan() {
  const { clear, ready } = usePlan();
  useEffect(() => {
    if (ready) clear();
  }, [ready, clear]);
  return null;
}
