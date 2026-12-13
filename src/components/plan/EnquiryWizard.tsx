"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { EnquiryField } from "@/content/services";
import { usePlan } from "./PlanProvider";
import { Field, Stepper, defaultValue, today, type FieldValue } from "@/components/forms/Fields";
import { ContactFields, contactSchema, submitEnquiry, type ContactValues } from "@/components/forms/ContactFields";
import { budgetRanges, destinations } from "@/content/site";
import { Arrow } from "@/components/ui/Arrow";
import { getLenis } from "@/components/motion/lenis-store";
import { cn } from "@/lib/utils";

export type WizardService = { slug: string; index: string; name: string; short: string; image: { src: string; alt: string }; subServices: string[]; fields: EnquiryField[] };

const STEPS = ["Choose Services", "Personalise Your Plan", "Contact Details", "Review Requirements", "Confirmation"];
const SHARED: EnquiryField["type"][] = ["destination", "dateRange", "date", "time", "guests", "budget"];

export function EnquiryWizard({ services, availability }: { services: WizardService[]; availability: { timeSlots: string[]; blockedDates: string[]; note: string } }) {
  const router = useRouter();
  const { plan, ready, toggle, has, updateItem, update } = usePlan();
  const [step, setStep] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [stepError, setStepError] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const { register, formState, trigger, getValues } = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: { consent: false, company_website: "" }, mode: "onTouched" });
  const bySlug = Object.fromEntries(services.map((s) => [s.slug, s]));
  const selected = plan.items.filter((i) => bySlug[i.slug]);
  const limited = Boolean(plan.dateFrom) && availability.blockedDates.some((d) => d >= plan.dateFrom && d <= (plan.dateTo || plan.dateFrom));

  useEffect(() => {
    const el = top.current;
    if (!el || step === 0) return;
    const l = getLenis();
    if (l) l.scrollTo(el, { offset: -100, duration: 0.9 });
    else el.scrollIntoView({ behavior: "smooth" });
  }, [step]);

  const next = async () => {
    setStepError("");
    if (step === 0 && selected.length === 0) return setStepError("Please choose at least one service to continue.");
    if (step === 1 && plan.dateFrom && plan.dateTo && plan.dateTo < plan.dateFrom) return setStepError("Please check your dates — the end date is before the start date.");
    if (step === 2) {
      const ok = await trigger();
      if (!ok) return setStepError("Please complete the highlighted details.");
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const submit = async () => {
    const ok = await trigger();
    if (!ok) {
      setStep(2);
      return setStepError("Please complete your contact details.");
    }
    setSending(true);
    setError("");
    const c = getValues();
    const r = await submitEnquiry({
      ...c,
      services: selected.map((i) => ({ slug: i.slug, subServices: i.subServices, details: i.details, notes: i.notes })),
      destination: plan.destination,
      dateFrom: plan.dateFrom,
      dateTo: plan.dateTo,
      timeSlot: plan.timeSlot,
      adults: plan.adults,
      children: plan.children,
      budget: plan.budget,
      sourcePage: "/enquire",
    });
    setSending(false);
    if (r.ok) {
      router.push(`/enquiry-success?id=${encodeURIComponent(r.id)}&plan=1`);
    } else setError(r.error);
  };

  const setDetail = (slug: string, f: EnquiryField, v: FieldValue) => {
    const item = plan.items.find((i) => i.slug === slug);
    if (!item) return;
    const val = Array.isArray(v) ? v : typeof v === "number" ? String(v) : (v as string);
    updateItem(slug, { details: { ...item.details, [f.label]: val } });
  };

  return (
    <div ref={top} className="scroll-mt-28">
      {/* stepper */}
      <ol className="grid grid-cols-5 gap-2 border-b border-line pb-6" aria-label="Enquiry progress">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={i === step ? "step" : undefined} className="min-w-0">
            <span className={cn("block h-px w-full transition-colors duration-500", i <= step ? "bg-forest" : "bg-line")} />
            <span className={cn("mt-3 block text-[0.7rem] tracking-[0.12em] uppercase", i === step ? "text-forest" : "text-olive")}>
              <span className="text-champagne">{String(i + 1).padStart(2, "0")}</span>
              <span className="ml-2 hidden md:inline">{label}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-olive md:hidden">Step {step + 1} of 5 — {STEPS[step]}</p>

      <div className="pt-12" aria-live="polite">
        {/* STEP 1 */}
        {step === 0 && (
          <section aria-labelledby="st1">
            <h2 id="st1" className="t-feature text-forest">Which services would you like to combine?</h2>
            <p className="mt-3 text-olive">Select as many as you need. You can refine each one in the next step.</p>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {services.map((s) => {
                const on = ready && has(s.slug);
                return (
                  <li key={s.slug}>
                    <button type="button" aria-pressed={on} onClick={() => toggle(s.slug)} className={cn("group flex h-full w-full flex-col border text-left transition-colors duration-300", on ? "border-forest bg-forest text-ivory" : "border-line hover:border-forest")}>
                      <span className="relative block aspect-[16/10] overflow-hidden">
                        <Image src={s.image.src} alt="" fill sizes="(min-width:1280px) 22vw, (min-width:640px) 45vw, 100vw" className={cn("object-cover transition-transform duration-700", on && "scale-105")} />
                        <span className={cn("absolute right-3 top-3 grid h-8 w-8 place-items-center border text-sm", on ? "border-champagne bg-champagne text-evergreen" : "border-ivory/80 bg-ivory/80 text-forest")}>{on ? "✓" : "+"}</span>
                      </span>
                      <span className="flex flex-1 flex-col p-5">
                        <span className="text-[0.7rem] tracking-[0.14em] text-champagne">{s.index}</span>
                        <span className="mt-1 font-display text-[1.45rem] leading-tight">{s.name}</span>
                        <span className={cn("mt-2 text-sm", on ? "text-ivory/75" : "text-olive")}>{s.short}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* STEP 2 */}
        {step === 1 && (
          <section aria-labelledby="st2">
            <h2 id="st2" className="t-feature text-forest">Tell us about your plans</h2>
            <p className="mt-3 text-olive">Shared details first, then anything specific to each service. Everything is optional.</p>
            <div className="mt-10 grid gap-x-10 gap-y-8 border-t border-line pt-10 md:grid-cols-2">
              <div>
                <label htmlFor="w-dest" className="field-label">Preferred destination</label>
                <select id="w-dest" className="field" value={plan.destination} onChange={(e) => update({ destination: e.target.value })}>
                  <option value="">Not decided yet</option>
                  {destinations.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <fieldset>
                <legend className="field-label">Dates</legend>
                <div className="grid grid-cols-2 gap-4">
                  <input type="date" aria-label="Start date" min={today()} className="field" value={plan.dateFrom} onChange={(e) => update({ dateFrom: e.target.value, dateTo: plan.dateTo && plan.dateTo < e.target.value ? "" : plan.dateTo })} />
                  <input type="date" aria-label="End date" min={plan.dateFrom || today()} className="field" value={plan.dateTo} onChange={(e) => update({ dateTo: e.target.value })} />
                </div>
              </fieldset>
              <div>
                <label htmlFor="w-time" className="field-label">Preferred time slot</label>
                <select id="w-time" className="field" value={plan.timeSlot} onChange={(e) => update({ timeSlot: e.target.value })}>
                  <option value="">Select…</option>
                  {availability.timeSlots.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="w-budget" className="field-label">Budget (optional)</label>
                <select id="w-budget" className="field" value={plan.budget} onChange={(e) => update({ budget: e.target.value })}>
                  <option value="">Select…</option>
                  {budgetRanges.map((b) => <option key={b}>{b}</option>)}
                </select>
              </div>
              {limited && (
                <p className="border-l-2 border-champagne bg-sand px-4 py-3 text-[0.95rem] md:col-span-2" role="status">
                  Some of your chosen dates have limited availability. {availability.note || "You can still send your enquiry — we will suggest the best alternatives."}
                </p>
              )}
              <fieldset className="md:col-span-2 md:max-w-lg">
                <legend className="field-label">Guests</legend>
                <Stepper label="Adults" value={plan.adults} min={1} max={5000} onChange={(n) => update({ adults: n })} />
                <Stepper label="Children" hint="Under 12" value={plan.children} max={5000} onChange={(n) => update({ children: n })} />
              </fieldset>
            </div>

            <div className="mt-16 space-y-6">
              {selected.map((item) => {
                const s = bySlug[item.slug];
                const specific = s.fields.filter((f) => !SHARED.includes(f.type));
                return (
                  <details key={item.slug} open className="group border border-line">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 p-6 md:p-8">
                      <span>
                        <span className="text-[0.7rem] tracking-[0.14em] text-champagne">{s.index}</span>
                        <span className="ml-4 font-display text-[1.6rem]">{s.name}</span>
                      </span>
                      <span aria-hidden className="text-champagne transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <div className="grid gap-8 border-t border-line p-6 md:grid-cols-2 md:p-8">
                      <fieldset className="md:col-span-2">
                        <legend className="field-label">Relevant services</legend>
                        <div className="flex flex-wrap gap-2">
                          {s.subServices.map((x) => {
                            const on = item.subServices.includes(x);
                            return (
                              <button key={x} type="button" className="chip" aria-pressed={on} onClick={() => updateItem(item.slug, { subServices: on ? item.subServices.filter((y) => y !== x) : [...item.subServices, x] })}>
                                {x}
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                      {specific.map((f) => {
                        const stored = item.details[f.label];
                        const value: FieldValue = stored !== undefined ? (f.type === "rooms" ? Number(stored) : stored) : defaultValue(f);
                        return (
                          <div key={f.name} className={cn((f.type === "multi" || f.type === "textarea") && "md:col-span-2")}>
                            <Field field={f} value={value} onChange={(v) => setDetail(item.slug, f, v)} />
                          </div>
                        );
                      })}
                      <div className="md:col-span-2">
                        <label htmlFor={`n-${item.slug}`} className="field-label">Special requirements for {s.name.toLowerCase()}</label>
                        <textarea id={`n-${item.slug}`} rows={2} className="field resize-y" value={item.notes} maxLength={1000} onChange={(e) => updateItem(item.slug, { notes: e.target.value })} />
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          </section>
        )}

        {/* STEP 3 */}
        <section aria-labelledby="st3" hidden={step !== 2}>
          <h2 id="st3" className="t-feature text-forest">How can we reach you?</h2>
          <p className="mb-10 mt-3 text-olive">Your contact details are used only to respond to this enquiry and are never stored on this device.</p>
          <ContactFields register={register} errors={formState.errors} idPrefix="wz" />
        </section>

        {/* STEP 4 */}
        {step === 3 && (
          <section aria-labelledby="st4">
            <h2 id="st4" className="t-feature text-forest">Review your plan</h2>
            <p className="mt-3 text-olive">Please check everything below. This is an enquiry, not a booking — nothing is reserved or charged.</p>
            <div className="mt-10 grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ul className="border-t border-line">
                  {selected.map((i) => (
                    <li key={i.slug} className="border-b border-line py-6">
                      <div className="flex items-baseline justify-between gap-4">
                        <p className="font-display text-[1.5rem]"><span className="mr-3 text-[0.7rem] text-champagne">{bySlug[i.slug].index}</span>{bySlug[i.slug].name}</p>
                        <button type="button" className="text-xs uppercase tracking-[0.14em] text-olive underline underline-offset-4" onClick={() => setStep(1)}>Edit</button>
                      </div>
                      {i.subServices.length > 0 && <p className="mt-2 text-sm">{i.subServices.join(" · ")}</p>}
                      {Object.entries(i.details).filter(([, v]) => (Array.isArray(v) ? v.length : v)).map(([k, v]) => (
                        <p key={k} className="mt-1 text-sm text-olive">{k}: {Array.isArray(v) ? v.join(", ") : v}</p>
                      ))}
                      {i.notes && <p className="mt-1 text-sm text-olive">Notes: {i.notes}</p>}
                    </li>
                  ))}
                </ul>
              </div>
              <dl className="self-start bg-sand p-8 lg:col-span-5">
                {[
                  ["Destination", plan.destination || "Not decided"],
                  ["Dates", plan.dateFrom ? `${plan.dateFrom}${plan.dateTo ? ` → ${plan.dateTo}` : ""}` : "Flexible"],
                  ["Time", plan.timeSlot || "—"],
                  ["Guests", `${plan.adults} adult${plan.adults === 1 ? "" : "s"}${plan.children ? `, ${plan.children} child${plan.children === 1 ? "" : "ren"}` : ""}`],
                  ["Budget", plan.budget || "—"],
                  ["Name", getValues("name")],
                  ["Mobile", getValues("phone")],
                  ["Email", getValues("email")],
                  ["Contact by", getValues("contactMethod")],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 border-b border-line py-3 text-[0.95rem] last:border-0">
                    <dt className="text-olive">{k}</dt>
                    <dd className="text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            {error && <p className="mt-8 border-l-2 border-[#9a3b2c] pl-4" role="alert">{error}</p>}
          </section>
        )}
      </div>

      {stepError && <p className="mt-8 border-l-2 border-[#9a3b2c] pl-4 text-[0.95rem]" role="alert">{stepError}</p>}

      <div className="mt-14 flex flex-col-reverse gap-3 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={() => { setStepError(""); setStep((s) => Math.max(0, s - 1)); }} className={cn("btn btn-ghost-dark", step === 0 && "invisible")}>
          <Arrow size={18} dir="left" />
          <span>Back</span>
        </button>
        <div className="flex items-center gap-5">
          <span className="hidden text-sm text-olive sm:inline">{selected.length} {selected.length === 1 ? "service" : "services"} selected</span>
          {step < 3 ? (
            <button type="button" onClick={next} className="btn btn-primary">
              <span>Continue</span>
              <Arrow size={18} />
            </button>
          ) : (
            <button type="button" onClick={submit} disabled={sending} className="btn btn-primary">
              <span>{sending ? "Sending…" : "Submit Enquiry"}</span>
              <Arrow size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
