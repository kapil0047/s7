"use client";

import { z } from "zod";
import type { UseFormRegister, FieldErrors } from "react-hook-form";
import { contactMethods } from "@/content/site";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  phone: z.string().trim().regex(/^[+()\d\s-]{7,32}$/, "Please enter a valid mobile number"),
  email: z.string().trim().email("Please enter a valid email address").max(200),
  contactMethod: z.enum(contactMethods, { message: "Please choose how we should contact you" }),
  consent: z.boolean().refine((v) => v, { message: "Please confirm we may contact you" }),
  company_website: z.string().max(0).optional(),
});
export type ContactValues = z.infer<typeof contactSchema>;

export function ContactFields({ register, errors, idPrefix = "c" }: { register: UseFormRegister<ContactValues>; errors: FieldErrors<ContactValues>; idPrefix?: string }) {
  return (
    <div className="grid gap-x-8 gap-y-7 md:grid-cols-2">
      <div className="md:col-span-2">
        <label htmlFor={`${idPrefix}-name`} className="field-label">Full name</label>
        <input id={`${idPrefix}-name`} className="field" autoComplete="name" {...register("name")} aria-invalid={!!errors.name} />
        {errors.name && <p className="field-error" role="alert">{errors.name.message}</p>}
      </div>
      <div>
        <label htmlFor={`${idPrefix}-phone`} className="field-label">Mobile number</label>
        <input id={`${idPrefix}-phone`} className="field" type="tel" autoComplete="tel" inputMode="tel" placeholder="+91" {...register("phone")} aria-invalid={!!errors.phone} />
        {errors.phone && <p className="field-error" role="alert">{errors.phone.message}</p>}
      </div>
      <div>
        <label htmlFor={`${idPrefix}-email`} className="field-label">Email address</label>
        <input id={`${idPrefix}-email`} className="field" type="email" autoComplete="email" {...register("email")} aria-invalid={!!errors.email} />
        {errors.email && <p className="field-error" role="alert">{errors.email.message}</p>}
      </div>
      <fieldset className="md:col-span-2">
        <legend className="field-label">Preferred contact method</legend>
        <div className="flex flex-wrap gap-2">
          {contactMethods.map((m) => (
            <label key={m} className="chip cursor-pointer has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-ivory has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-champagne">
              <input type="radio" value={m} className="sr-only" {...register("contactMethod")} />
              {m}
            </label>
          ))}
        </div>
        {errors.contactMethod && <p className="field-error" role="alert">{errors.contactMethod.message}</p>}
      </fieldset>
      {/* honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" {...register("company_website")} />
        </label>
      </div>
      <div className="md:col-span-2">
        <label className="flex cursor-pointer items-start gap-4 text-[0.95rem]">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-forest)]" {...register("consent")} />
          <span>
            I agree that S7 Hospitality Services may contact me about this enquiry using the details above, as described in the{" "}
            <a href="/privacy-policy" className="underline underline-offset-4">Privacy Policy</a>.
          </span>
        </label>
        {errors.consent && <p className="field-error" role="alert">{errors.consent.message}</p>}
      </div>
    </div>
  );
}

export async function submitEnquiry(payload: unknown): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  try {
    const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.ok && json.id) return { ok: true, id: json.id };
    return { ok: false, error: json.error || "We could not send your enquiry. Please try again." };
  } catch {
    return { ok: false, error: "We could not reach our servers. Please check your connection and try again." };
  }
}
