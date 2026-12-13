"use client";

import { useState } from "react";
import { prefill } from "../ServiceEnquiryForm";
import { Arrow } from "@/components/ui/Arrow";
import { scrollToEnquire } from "./shared";
import { cn } from "@/lib/utils";

const sizes = [
  { range: "1 – 10", name: "Leadership & VIP", plan: ["Executive transportation", "Boutique or luxury hotel stays", "Private dining for meetings", "Dedicated concierge"] },
  { range: "10 – 50", name: "Team offsite", plan: ["Retreat venue with meeting space", "Team-building experiences", "Group transfers", "Curated dinners"] },
  { range: "50 – 150", name: "Company retreat", plan: ["Resort or palace buyout options", "Conference set-up & AV", "Delegate travel desk", "Evening entertainment"] },
  { range: "150 – 500", name: "Conference", plan: ["Venue sourcing & contracting", "Room blocks across hotels", "Coach movements & shuttles", "Registration & hospitality desks"] },
  { range: "500+", name: "MICE programme", plan: ["Multi-venue planning", "Incentive itineraries", "Exhibition logistics", "On-ground operations team"] },
];
const requirements = ["Accommodation", "Flights & rail", "Ground transport", "Meeting rooms", "AV & production", "Dining", "Team building", "Visa guidance"];

export function EventSizeSelector() {
  const [i, setI] = useState(1);
  const [req, setReq] = useState<string[]>([]);
  const s = sizes[i];
  return (
    <section className="section-y bg-sand" aria-labelledby="es-title">
      <div className="container-x">
        <p className="t-label text-olive">Conference & travel planner</p>
        <h2 id="es-title" className="t-section mt-5 max-w-3xl text-forest">How many <em>are travelling?</em></h2>
        <div className="mt-12 grid grid-cols-2 border-l border-t border-line sm:grid-cols-5" role="radiogroup" aria-label="Group size">
          {sizes.map((x, j) => (
            <button key={x.range} type="button" role="radio" aria-checked={i === j} onClick={() => setI(j)} className={cn("border-b border-r border-line p-5 text-left transition-colors", i === j ? "bg-forest text-ivory" : "hover:bg-ivory")}>
              <span className="block font-display text-[1.9rem] leading-none tabular-nums">{x.range}</span>
              <span className={cn("mt-2 block text-xs uppercase tracking-[0.14em]", i === j ? "text-champagne" : "text-olive")}>{x.name}</span>
            </button>
          ))}
        </div>
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="t-label text-champagne">Typically planned for a {s.name.toLowerCase()}</p>
            <ul key={s.range} className="mt-5 border-t border-line">
              {s.plan.map((p, j) => (
                <li key={p} className="flex items-baseline gap-4 border-b border-line py-4 animate-[fadeUp_600ms_var(--ease-luxe)_both]" style={{ animationDelay: `${j * 60}ms` }}>
                  <span className="text-[0.7rem] text-champagne">{String(j + 1).padStart(2, "0")}</span>
                  <span className="text-[1.05rem]">{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <fieldset className="lg:col-span-5 lg:col-start-8">
            <legend className="t-label text-olive">Business travel requirements</legend>
            <div className="mt-5 flex flex-wrap gap-2">
              {requirements.map((r) => (
                <button key={r} type="button" className="chip" aria-pressed={req.includes(r)} onClick={() => setReq((x) => (x.includes(r) ? x.filter((y) => y !== r) : [...x, r]))}>{r}</button>
              ))}
            </div>
            <button type="button" className="btn btn-primary mt-10" onClick={() => {
              prefill("eventSize", s.range);
              window.dispatchEvent(new CustomEvent("s7:notes", { detail: req.length ? `Requirements: ${req.join(", ")}` : "" }));
              scrollToEnquire();
            }}>
              <span>Plan for {s.range} guests</span>
              <Arrow size={18} />
            </button>
          </fieldset>
        </div>
      </div>
    </section>
  );
}
