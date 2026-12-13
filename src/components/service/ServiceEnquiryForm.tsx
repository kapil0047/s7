"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { EnquiryField } from "@/content/services";
import { Field, defaultValue, toPayloadParts, type Values, type FieldValue } from "@/components/forms/Fields";
import { ContactFields, contactSchema, submitEnquiry, type ContactValues } from "@/components/forms/ContactFields";
import { usePlan } from "@/components/plan/PlanProvider";
import { Arrow } from "@/components/ui/Arrow";
import { cn } from "@/lib/utils";

export const PREFILL_EVENT = "s7:prefill";
export const prefill = (field: string, value: FieldValue) => window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail: { field, value } }));

type Props = { slug: string; serviceName: string; fields: EnquiryField[]; subServices: string[]; tone?: "light" | "dark" };

export function ServiceEnquiryForm({ slug, serviceName, fields, subServices, tone = "light" }: Props) {
  const router = useRouter();
  const { add, plan, update } = usePlan();
  const [values, setValues] = useState<Values>(() => Object.fromEntries(fields.map((f) => [f.name, defaultValue(f)])));
  const [subs, setSubs] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, formState } = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: { consent: false, company_website: "" } });

  // Interactive modules elsewhere on the page can prefill this form.
  useEffect(() => {
    const on = (e: Event) => {
      const { field, value } = (e as CustomEvent<{ field: string; value: FieldValue }>).detail;
      if (field === "subService") setSubs((s) => (s.includes(value as string) ? s : [...s, value as string]));
      else setValues((v) => ({ ...v, [field]: value }));
    };
    const onNotes = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      if (text) setNotes((n) => (n.includes(text) ? n : [n, text].filter(Boolean).join("\n")));
    };
    window.addEventListener(PREFILL_EVENT, on);
    window.addEventListener("s7:notes", onNotes);
    return () => {
      window.removeEventListener(PREFILL_EVENT, on);
      window.removeEventListener("s7:notes", onNotes);
    };
  }, []);

  const set = (name: string) => (v: FieldValue) => setValues((s) => ({ ...s, [name]: v }));

  const saveToPlan = () => {
    const { details, shared } = toPayloadParts(fields, values);
    add(slug, { subServices: subs, details, notes });
    // fill shared trip details only where the plan has none yet
    update({
      destination: plan.destination || shared.destination,
      dateFrom: plan.dateFrom || shared.dateFrom,
      dateTo: plan.dateTo || shared.dateTo,
      timeSlot: plan.timeSlot || shared.timeSlot,
      budget: plan.budget || shared.budget,
      ...(shared.adults ? { adults: shared.adults, children: shared.children } : {}),
    });
    setSaved(true);
  };

  const onSubmit = handleSubmit(async (contact) => {
    setStatus("sending");
    setError("");
    const { details, shared } = toPayloadParts(fields, values);
    const result = await submitEnquiry({
      ...contact,
      ...shared,
      services: [{ slug, subServices: subs, details, notes }],
      requirements: notes,
      sourcePage: `/services/${slug}`,
    });
    if (result.ok) {
      router.push(`/enquiry-success?id=${encodeURIComponent(result.id)}`);
    } else {
      setStatus("error");
      setError(result.error);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className={cn("relative", tone === "dark" && "on-dark")} aria-label={`${serviceName} enquiry`}>
      <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
        {fields.map((f) => (
          <div key={f.name} className={cn(["multi", "textarea", "guests"].includes(f.type) && "md:col-span-2")}>
            <Field field={f} value={values[f.name]} onChange={set(f.name)} />
          </div>
        ))}
        {subServices.length > 0 && (
          <fieldset className="md:col-span-2">
            <legend className="field-label">Services of interest (optional)</legend>
            <div className="flex flex-wrap gap-2">
              {subServices.map((s) => {
                const on = subs.includes(s);
                return (
                  <button key={s} type="button" className="chip" aria-pressed={on} onClick={() => setSubs(on ? subs.filter((x) => x !== s) : [...subs, s])}>
                    {s}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
        <div className="md:col-span-2">
          <label htmlFor={`${slug}-notes`} className="field-label">Special requirements</label>
          <textarea id={`${slug}-notes`} rows={3} className="field resize-y" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} placeholder="Occasions, accessibility, preferences…" />
        </div>
      </div>

      <div className="my-12 h-px bg-current opacity-15" />
      <ContactFields register={register} errors={formState.errors} idPrefix={slug} />

      {status === "error" && (
        <p className="mt-8 border-l-2 border-[#9a3b2c] pl-4 text-[0.95rem]" role="alert">
          {error}
        </p>
      )}
      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" className={cn("btn", tone === "dark" ? "btn-champagne" : "btn-primary")} disabled={status === "sending"}>
          <span>{status === "sending" ? "Sending…" : "Send Enquiry"}</span>
          <Arrow size={18} />
        </button>
        <button type="button" onClick={saveToPlan} className={cn("btn", tone === "dark" ? "btn-ghost-light" : "btn-ghost-dark")}>
          {saved ? "✓ Saved to My S7 Plan" : "Add to My S7 Plan instead"}
        </button>
      </div>
      <p className="mt-5 text-sm opacity-70">No payment is required to enquire. We will reply with options — nothing is booked until you confirm.</p>
    </form>
  );
}
