"use client";

import { useId } from "react";
import type { EnquiryField } from "@/content/services";
import { budgetRanges, destinations, timeSlots } from "@/content/site";
import { cn } from "@/lib/utils";

export type FieldValue = string | string[] | { adults: number; children: number } | { from: string; to: string } | number;
export type Values = Record<string, FieldValue>;

export const today = () => new Date().toISOString().slice(0, 10);

export function defaultValue(f: EnquiryField): FieldValue {
  switch (f.type) {
    case "multi":
      return [];
    case "guests":
      return { adults: 2, children: 0 };
    case "rooms":
      return 1;
    case "dateRange":
      return { from: "", to: "" };
    default:
      return "";
  }
}

export function Stepper({ label, value, onChange, min = 0, max = 999, hint }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 border-b border-current/25 py-2">
      <div>
        <span id={id} className="block text-[1rem]">{label}</span>
        {hint && <span className="text-xs opacity-60">{hint}</span>}
      </div>
      <div className="flex items-center" role="group" aria-labelledby={id}>
        <button type="button" className="grid h-11 w-11 place-items-center border border-current/25 disabled:opacity-30" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Decrease ${label}`}>
          −
        </button>
        <span className="w-10 text-center tabular-nums" aria-live="polite">{value}</span>
        <button type="button" className="grid h-11 w-11 place-items-center border border-current/25 disabled:opacity-30" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`Increase ${label}`}>
          +
        </button>
      </div>
    </div>
  );
}

export function Field({ field, value, onChange, error }: { field: EnquiryField; value: FieldValue; onChange: (v: FieldValue) => void; error?: string }) {
  const id = useId();
  const label = (
    <label htmlFor={id} className="field-label">
      {field.label}
    </label>
  );
  const err = error ? <p className="field-error" role="alert">{error}</p> : null;

  switch (field.type) {
    case "destination":
    case "select":
    case "budget":
    case "time": {
      const opts = field.type === "destination" ? [...destinations] : field.type === "budget" ? budgetRanges : field.type === "time" ? timeSlots : field.options ?? [];
      return (
        <div>
          {label}
          <select id={id} className="field" value={value as string} onChange={(e) => onChange(e.target.value)}>
            <option value="">Select…</option>
            {opts.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
          {err}
        </div>
      );
    }
    case "date":
      return (
        <div>
          {label}
          <input id={id} type="date" min={today()} className="field" value={value as string} onChange={(e) => onChange(e.target.value)} />
          {err}
        </div>
      );
    case "dateRange": {
      const v = value as { from: string; to: string };
      return (
        <fieldset>
          <legend className="field-label">{field.label}</legend>
          <div className="grid grid-cols-2 gap-4">
            <label className="block">
              <span className="sr-only">From</span>
              <input type="date" min={today()} className="field" value={v.from} onChange={(e) => onChange({ ...v, from: e.target.value, to: v.to && v.to < e.target.value ? "" : v.to })} aria-label={`${field.label} — from`} />
            </label>
            <label className="block">
              <span className="sr-only">To</span>
              <input type="date" min={v.from || today()} className="field" value={v.to} onChange={(e) => onChange({ ...v, to: e.target.value })} aria-label={`${field.label} — to`} />
            </label>
          </div>
          {err}
        </fieldset>
      );
    }
    case "guests": {
      const v = value as { adults: number; children: number };
      return (
        <fieldset>
          <legend className="field-label">{field.label}</legend>
          <Stepper label="Adults" value={v.adults} min={1} onChange={(n) => onChange({ ...v, adults: n })} />
          <Stepper label="Children" hint="Under 12" value={v.children} onChange={(n) => onChange({ ...v, children: n })} />
        </fieldset>
      );
    }
    case "rooms":
      return (
        <fieldset>
          <legend className="field-label">{field.label}</legend>
          <Stepper label="Rooms" value={value as number} min={1} max={200} onChange={onChange} />
        </fieldset>
      );
    case "multi": {
      const v = value as string[];
      return (
        <fieldset>
          <legend className="field-label">{field.label}</legend>
          <div className="flex flex-wrap gap-2">
            {(field.options ?? []).map((o) => {
              const on = v.includes(o);
              return (
                <button key={o} type="button" className="chip" aria-pressed={on} onClick={() => onChange(on ? v.filter((x) => x !== o) : [...v, o])}>
                  {o}
                </button>
              );
            })}
          </div>
          {err}
        </fieldset>
      );
    }
    case "textarea":
      return (
        <div>
          {label}
          <textarea id={id} rows={4} className={cn("field resize-y")} placeholder={field.placeholder} value={value as string} onChange={(e) => onChange(e.target.value)} maxLength={1000} />
          {err}
        </div>
      );
    default:
      return (
        <div>
          {label}
          <input id={id} type="text" className="field" placeholder={field.placeholder} value={value as string} onChange={(e) => onChange(e.target.value)} maxLength={300} />
          {err}
        </div>
      );
  }
}

/** Flattens structured field values into the enquiry payload's details + shared plan fields. */
export function toPayloadParts(fields: EnquiryField[], values: Values) {
  const details: Record<string, string | string[]> = {};
  const shared = { destination: "", dateFrom: "", dateTo: "", timeSlot: "", adults: 0, children: 0, budget: "" };
  for (const f of fields) {
    const v = values[f.name];
    if (v === undefined) continue;
    if (f.type === "destination") shared.destination = v as string;
    else if (f.type === "dateRange") {
      shared.dateFrom = (v as { from: string }).from;
      shared.dateTo = (v as { to: string }).to;
    } else if (f.type === "date") shared.dateFrom = v as string;
    else if (f.type === "time") shared.timeSlot = v as string;
    else if (f.type === "budget") shared.budget = v as string;
    else if (f.type === "guests") {
      shared.adults = (v as { adults: number }).adults;
      shared.children = (v as { children: number }).children;
    } else if (f.type === "rooms") details[f.label] = String(v);
    else if (Array.isArray(v)) {
      if (v.length) details[f.label] = v;
    } else if (typeof v === "string" && v.trim()) details[f.label] = v.trim();
    else if (typeof v === "number") details[f.label] = String(v);
  }
  // A guest-count "select" (e.g. weddings) is kept as a detail
  return { details, shared };
}
