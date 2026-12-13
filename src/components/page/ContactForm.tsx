"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ContactFields, contactSchema, submitEnquiry, type ContactValues } from "@/components/forms/ContactFields";
import { Arrow } from "@/components/ui/Arrow";

export function ContactForm({ services }: { services: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [msgError, setMsgError] = useState("");
  const [state, setState] = useState<{ status: "idle" | "sending" | "error"; error?: string }>({ status: "idle" });
  const { register, handleSubmit, formState } = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: { consent: false, company_website: "" } });

  const onSubmit = handleSubmit(async (c) => {
    if (message.trim().length < 10) {
      setMsgError("Please tell us a little more (at least 10 characters).");
      return;
    }
    setMsgError("");
    setState({ status: "sending" });
    const r = await submitEnquiry({ ...c, services: topic ? [{ slug: topic, subServices: [], details: {}, notes: "" }] : [], requirements: message, sourcePage: "/contact" });
    if (r.ok) router.push(`/enquiry-success?id=${encodeURIComponent(r.id)}`);
    else setState({ status: "error", error: r.error });
  });

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Contact S7">
      <div className="grid gap-8">
        <div>
          <label htmlFor="ct-topic" className="field-label">What is it about?</label>
          <select id="ct-topic" className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="">A general question</option>
            {services.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="ct-msg" className="field-label">Your message</label>
          <textarea id="ct-msg" rows={5} className="field resize-y" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={3000} aria-invalid={!!msgError} />
          {msgError && <p className="field-error" role="alert">{msgError}</p>}
        </div>
      </div>
      <div className="my-10 h-px bg-line" />
      <ContactFields register={register} errors={formState.errors} idPrefix="ct" />
      {state.status === "error" && <p className="mt-8 border-l-2 border-[#9a3b2c] pl-4" role="alert">{state.error}</p>}
      <button type="submit" className="btn btn-primary mt-10" disabled={state.status === "sending"}>
        <span>{state.status === "sending" ? "Sending…" : "Send Message"}</span>
        <Arrow size={18} />
      </button>
    </form>
  );
}
