"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { usePlan } from "@/components/plan/PlanProvider";
import { budgetRanges } from "@/content/site";
import { cn } from "@/lib/utils";
import { buildWhatsAppMessage, formatDate, whatsappUrl } from "@/lib/concierge/whatsapp";
import type { ConciergePublicConfig, LeadDetails, PlanSuggestion } from "@/lib/concierge/types";
import { WhatsAppIcon } from "./icons";
import { track } from "./track";

export type CardCtx = {
  cfg: ConciergePublicConfig;
  details: LeadDetails;
  setDetails: (patch: LeadDetails) => void;
  plan: PlanSuggestion[];
  setPlan: (p: PlanSuggestion[]) => void;
  push: (kind: "summary" | "whatsapp" | "callback" | "handover" | "services", text?: string) => void;
  say: (text: string) => void;
  closeOnMobile: () => void;
  minimise: () => void;
};

const label = "text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-olive";
const btnPrimary = "inline-flex min-h-10 items-center justify-center gap-2 bg-forest px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-evergreen disabled:opacity-50";
const btnGhost = "inline-flex min-h-10 items-center justify-center gap-2 border border-forest/25 px-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-forest transition-colors hover:border-forest hover:bg-sand disabled:opacity-50";
const field = "w-full border border-line bg-white px-3 py-2 text-[0.9rem] text-charcoal placeholder:text-olive/70 focus:border-forest focus:outline-none";
export const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("mt-2 border border-line bg-white p-4 text-[0.9rem] text-charcoal", className)}>{children}</div>
);

const newToken = () => {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  }
};

/* ── Services ── */
export function ServicesCard({ ctx, slugs }: { ctx: CardCtx; slugs?: string[] }) {
  const plan = usePlan();
  const list = slugs?.length ? ctx.cfg.services.filter((s) => slugs.includes(s.slug)) : ctx.cfg.services;
  return (
    <Card className="p-0">
      <ul className="divide-y divide-line">
        {list.map((s) => {
          const inPlan = plan.has(s.slug);
          return (
            <li key={s.slug} className="flex items-center gap-3 px-4 py-3">
              <span className="w-6 shrink-0 font-display text-[1.05rem] text-champagne">{s.index}</span>
              <Link href={s.href} onClick={ctx.closeOnMobile} className="min-w-0 flex-1 text-[0.9rem] font-medium text-forest underline-offset-4 hover:underline">
                {s.name}
              </Link>
              <button
                type="button"
                onClick={() => {
                  plan.toggle(s.slug);
                  if (!inPlan) track("plan_added", [s.slug]);
                }}
                aria-pressed={inPlan}
                aria-label={inPlan ? `Remove ${s.name} from My S7 Plan` : `Add ${s.name} to My S7 Plan`}
                className={cn("shrink-0 border px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] transition-colors", inPlan ? "border-forest bg-forest text-ivory" : "border-line text-olive hover:border-forest hover:text-forest")}
              >
                {inPlan ? "In plan" : "+ Plan"}
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ── My S7 Plan suggestion ── */
const matchDestination = (v: string | undefined, options: string[]) => {
  if (!v) return "";
  const l = v.toLowerCase();
  return options.find((o) => o.toLowerCase() === l) ?? options.find((o) => o.toLowerCase().includes(l) || l.includes(o.toLowerCase())) ?? "";
};

export function PlanCard({ ctx, items }: { ctx: CardCtx; items: PlanSuggestion[] }) {
  const plan = usePlan();
  const [chosen, setChosen] = useState<PlanSuggestion[]>(items);
  const [customise, setCustomise] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [added, setAdded] = useState(false);
  const nameOf = (slug: string) => ctx.cfg.services.find((s) => s.slug === slug)?.name ?? slug;
  const subsOf = (slug: string) => ctx.cfg.services.find((s) => s.slug === slug)?.subServices ?? [];
  const existing = plan.plan.items.filter((i) => !chosen.some((c) => c.slug === i.slug)).length;

  const commit = () => {
    for (const c of chosen) plan.add(c.slug, { subServices: c.items });
    const d = ctx.details;
    const patch: Parameters<typeof plan.update>[0] = {};
    const dest = matchDestination(d.destination, ctx.cfg.destinations);
    if (dest) patch.destination = dest;
    if (d.dateFrom) patch.dateFrom = d.dateFrom;
    if (d.dateTo) patch.dateTo = d.dateTo;
    if (d.guests) patch.adults = d.guests;
    if (d.budget && (budgetRanges as readonly string[]).includes(d.budget)) patch.budget = d.budget;
    plan.update(patch);
    ctx.setPlan(chosen);
    setAdded(true);
    setConfirming(false);
    track("plan_added", chosen.map((c) => c.slug));
  };

  const toggleService = (slug: string) =>
    setChosen((cur) => (cur.some((c) => c.slug === slug) ? cur.filter((c) => c.slug !== slug) : [...cur, { slug, items: items.find((i) => i.slug === slug)?.items ?? [] }]));
  const toggleItem = (slug: string, name: string) =>
    setChosen((cur) => cur.map((c) => (c.slug !== slug ? c : { ...c, items: c.items.includes(name) ? c.items.filter((x) => x !== name) : [...c.items, name] })));

  const shown = customise ? Array.from(new Set([...items.map((i) => i.slug), ...chosen.map((c) => c.slug)])) : chosen.map((c) => c.slug);

  return (
    <Card className="border-champagne/50 bg-ivory">
      <p className={cn(label, "text-champagne")}>My S7 Plan</p>
      <ul className="mt-3 space-y-3">
        {shown.map((slug) => {
          const c = chosen.find((x) => x.slug === slug);
          return (
            <li key={slug}>
              <div className="flex items-start gap-2">
                {customise && <input type="checkbox" checked={!!c} onChange={() => toggleService(slug)} aria-label={`Include ${nameOf(slug)}`} className="mt-1 accent-[var(--color-forest)]" />}
                <div className="min-w-0">
                  <p className="font-display text-[1.15rem] leading-tight text-forest">{nameOf(slug)}</p>
                  {!customise && c && c.items.length > 0 && <p className="mt-0.5 text-[0.8rem] text-olive">{c.items.join(" · ")}</p>}
                </div>
              </div>
              {customise && c && (
                <div className="mt-2 flex flex-wrap gap-1.5 pl-6">
                  {subsOf(slug).map((n) => (
                    <button key={n} type="button" onClick={() => toggleItem(slug, n)} aria-pressed={c.items.includes(n)} className={cn("border px-2 py-0.5 text-[0.72rem] transition-colors", c.items.includes(n) ? "border-forest bg-forest text-ivory" : "border-line text-olive hover:border-forest")}>
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {added ? (
        <div className="mt-4 border-t border-line pt-3">
          <p className="text-[0.85rem] text-forest" role="status">Added to your My S7 Plan. Nothing is booked until you send an enquiry and approve a proposal.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={btnGhost} onClick={() => { ctx.minimise(); plan.setDrawerOpen(true); }}>View my plan</button>
            <button type="button" className={btnPrimary} onClick={() => { track("quotation_requested", chosen.map((c) => c.slug)); ctx.push("summary"); }}>Request quotation</button>
          </div>
        </div>
      ) : confirming ? (
        <div className="mt-4 border-t border-line pt-3" role="group" aria-label="Confirm plan update">
          <p className="text-[0.85rem]">
            Add {chosen.length} {chosen.length === 1 ? "service" : "services"} to your My S7 Plan?{existing > 0 && ` Your plan already has ${existing} other ${existing === 1 ? "service" : "services"}; they will be kept.`}
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" className={btnPrimary} onClick={commit}>Confirm</button>
            <button type="button" className={btnGhost} onClick={() => setConfirming(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" className={cn(btnPrimary, "col-span-2")} disabled={!chosen.length} onClick={() => (plan.plan.items.length ? setConfirming(true) : commit())}>
            Add to My S7 Plan
          </button>
          <button type="button" className={btnGhost} onClick={() => setCustomise((v) => !v)} aria-expanded={customise}>{customise ? "Done" : "Customize plan"}</button>
          <button type="button" className={btnGhost} disabled={!chosen.length} onClick={() => { ctx.setPlan(chosen); track("quotation_requested", chosen.map((c) => c.slug)); ctx.push("summary"); }}>Request quotation</button>
          <button type="button" className={cn(btnGhost, "col-span-2")} onClick={() => { ctx.setPlan(chosen); ctx.push("whatsapp"); }}>
            <WhatsAppIcon className="h-4 w-4" /> Continue on WhatsApp
          </button>
        </div>
      )}
    </Card>
  );
}

/* ── Enquiry summary → existing enquiry system ── */
type SubmitResult = { ok: true; id: string } | { ok: false; error: string; fields?: Record<string, string[]> };

async function submitEnquiry(payload: Record<string, unknown>): Promise<SubmitResult> {
  try {
    const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const json = await res.json().catch(() => ({}));
    if ((res.status === 201 || res.status === 200) && json.ok && json.id) return { ok: true, id: json.id };
    if (res.status === 422) return { ok: false, error: "Please check the highlighted details.", fields: json.issues };
    if (res.status === 429) return { ok: false, error: "Too many enquiries were sent from this connection. Please try again shortly, or continue on WhatsApp." };
    return { ok: false, error: "We couldn't save your enquiry just now. Please try again in a moment or continue on WhatsApp." };
  } catch {
    return { ok: false, error: "You appear to be offline. Please check your connection and try again." };
  }
}

const consentText = "By submitting an enquiry, you agree that S7 may contact you regarding your requirements.";

function Consent({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="mt-3 flex items-start gap-2 text-[0.78rem] leading-snug text-olive">
      <input type="checkbox" required checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 accent-[var(--color-forest)]" />
      <span>
        {consentText}{" "}
        <Link href="/privacy-policy" target="_blank" className="text-forest underline underline-offset-2">Privacy Policy</Link>
      </span>
    </label>
  );
}

export function SummaryCard({ ctx, onSubmitted }: { ctx: CardCtx; onSubmitted: (id: string, d: LeadDetails) => void }) {
  const pathname = usePathname();
  const d = ctx.details;
  const [edit, setEdit] = useState(false);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [doneId, setDoneId] = useState("");
  const [token] = useState(newToken);
  const nameOf = (slug: string) => ctx.cfg.services.find((s) => s.slug === slug)?.name ?? slug;
  const slugs = useMemo(() => Array.from(new Set([...(d.services ?? []), ...ctx.plan.map((p) => p.slug)])), [d.services, ctx.plan]);

  const rows: [string, string | number | undefined][] = [
    ["Name", d.name],
    ["Mobile", d.phone],
    ["Email", d.email],
    ["Services", slugs.map(nameOf).join(", ")],
    ["Destination", d.destination],
    ["From", formatDate(d.dateFrom)],
    ["Until", formatDate(d.dateTo)],
    ["Guests", d.guests],
    ["Rooms", d.rooms],
    ["Budget", d.budget],
    ["Occasion", d.eventType],
    ["Requirements", d.requirements],
    ["Contact by", d.contactMethod],
  ];
  const filled = rows.filter(([, v]) => v !== undefined && String(v).trim() !== "");

  const submit = async () => {
    setError("");
    setFieldErrors({});
    if (!d.name || !d.phone) {
      setEdit(true);
      setError("Please add your name and mobile number so our team can reach you.");
      return;
    }
    if (!consent) {
      setError("Please confirm that S7 may contact you about your enquiry.");
      return;
    }
    setBusy(true);
    const requirements = [d.eventType && `Occasion: ${d.eventType}`, d.rooms && `Rooms: ${d.rooms}`, d.requirements, !slugs.length && !d.requirements ? "Enquiry from S7 Concierge chat." : ""].filter(Boolean).join("\n");
    const r = await submitEnquiry({
      name: d.name,
      phone: d.phone,
      email: d.email ?? "",
      contactMethod: d.contactMethod ?? (d.email && !d.phone ? "Email" : "WhatsApp"),
      consent: true,
      services: slugs.map((slug) => ({ slug, subServices: ctx.plan.find((p) => p.slug === slug)?.items ?? [], details: {}, notes: "" })),
      destination: d.destination ?? "",
      dateFrom: d.dateFrom ?? "",
      dateTo: d.dateTo ?? "",
      adults: d.guests ?? 0,
      children: 0,
      budget: d.budget ?? "",
      requirements,
      sourcePage: pathname,
      source: "AI Concierge",
      clientToken: token,
      company_website: "",
    });
    setBusy(false);
    if (r.ok) {
      setDoneId(r.id);
      onSubmitted(r.id, d);
    } else {
      setError(r.error);
      if (r.fields) {
        setFieldErrors(r.fields);
        setEdit(true);
      }
    }
  };

  if (doneId)
    return (
      <Card className="border-forest/30 bg-ivory">
        <p className={label}>Enquiry received</p>
        <p className="mt-1 font-display text-[1.5rem] text-forest">{doneId}</p>
        <p className="mt-1 text-[0.82rem] text-olive">Please keep this reference. This is an enquiry, not a confirmed booking.</p>
      </Card>
    );

  const set = (patch: LeadDetails) => ctx.setDetails(patch);
  const err = (k: string) => fieldErrors[k]?.[0];
  const num = (v: string) => (v === "" ? undefined : Math.max(0, Math.min(5000, Math.round(Number(v)) || 0)));

  return (
    <Card>
      <p className={label}>Your enquiry</p>
      {!edit ? (
        filled.length ? (
          <dl className="mt-3 grid grid-cols-[88px_1fr] gap-x-3 gap-y-1.5 text-[0.85rem]">
            {filled.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-olive">{k}</dt>
                <dd className="whitespace-pre-line break-words">{String(v)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2 text-[0.85rem] text-olive">Add a few details and our team will prepare a personalised proposal.</p>
        )
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <F label="Full name" error={err("name")} wide><input className={field} value={d.name ?? ""} onChange={(e) => set({ name: e.target.value })} autoComplete="name" maxLength={120} /></F>
          <F label="Mobile (with country code)" error={err("phone")} wide><input className={field} value={d.phone ?? ""} onChange={(e) => set({ phone: e.target.value })} type="tel" inputMode="tel" autoComplete="tel" maxLength={32} placeholder="+91 …" /></F>
          <F label="Email (optional)" error={err("email")} wide><input className={field} value={d.email ?? ""} onChange={(e) => set({ email: e.target.value })} type="email" autoComplete="email" maxLength={200} /></F>
          <F label="Preferred contact" wide>
            <select className={field} value={d.contactMethod ?? "WhatsApp"} onChange={(e) => set({ contactMethod: e.target.value as LeadDetails["contactMethod"] })}>
              <option>WhatsApp</option>
              <option>Phone call</option>
              <option>Email</option>
            </select>
          </F>
          <F label="Destination" wide><input className={field} value={d.destination ?? ""} onChange={(e) => set({ destination: e.target.value })} maxLength={120} list="s7c-destinations" /></F>
          <datalist id="s7c-destinations">{ctx.cfg.destinations.map((x) => <option key={x} value={x} />)}</datalist>
          <F label="From" error={err("dateFrom")}><input className={field} type="date" value={d.dateFrom ?? ""} min={new Date().toISOString().slice(0, 10)} onChange={(e) => set({ dateFrom: e.target.value })} /></F>
          <F label="Until" error={err("dateTo")}><input className={field} type="date" value={d.dateTo ?? ""} min={d.dateFrom || new Date().toISOString().slice(0, 10)} onChange={(e) => set({ dateTo: e.target.value })} /></F>
          <F label="Guests"><input className={field} type="number" min={0} max={5000} value={d.guests ?? ""} onChange={(e) => set({ guests: num(e.target.value) })} /></F>
          <F label="Rooms"><input className={field} type="number" min={0} max={1000} value={d.rooms ?? ""} onChange={(e) => set({ rooms: num(e.target.value) })} /></F>
          <F label="Budget" wide>
            <select className={field} value={d.budget ?? ""} onChange={(e) => set({ budget: e.target.value })}>
              <option value="">Prefer to discuss</option>
              {budgetRanges.map((b) => <option key={b}>{b}</option>)}
            </select>
          </F>
          <F label="Special requirements" error={err("requirements") ?? err("services")} wide>
            <textarea className={field} rows={3} value={d.requirements ?? ""} onChange={(e) => set({ requirements: e.target.value })} maxLength={1000} />
          </F>
        </div>
      )}
      <Consent checked={consent} onChange={setConsent} />
      {error && <p role="alert" className="mt-2 text-[0.8rem] text-[#9a3b2c]">{error}</p>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" className={cn(btnPrimary, "col-span-2")} onClick={submit} disabled={busy}>{busy ? "Submitting…" : "Submit enquiry"}</button>
        <button type="button" className={btnGhost} onClick={() => setEdit((v) => !v)} aria-expanded={edit}>{edit ? "Review" : "Edit details"}</button>
        <button type="button" className={btnGhost} onClick={() => ctx.push("whatsapp")}><WhatsAppIcon className="h-4 w-4" /> WhatsApp</button>
      </div>
    </Card>
  );
}

function F({ label: l, children, error, wide }: { label: string; children: React.ReactNode; error?: string; wide?: boolean }) {
  return (
    <label className={cn("block", wide && "col-span-2")}>
      <span className="mb-1 block text-[0.66rem] font-semibold uppercase tracking-[0.12em] text-olive">{l}</span>
      {children}
      {error && <span className="mt-1 block text-[0.75rem] text-[#9a3b2c]">{error}</span>}
    </label>
  );
}

/* ── Talk to our team ── */
export function HandoverCard({ ctx }: { ctx: CardCtx }) {
  const { whatsapp, phone, email } = ctx.cfg.contact;
  return (
    <Card>
      <div className="grid gap-2">
        {whatsapp && (
          <button type="button" className={btnPrimary} onClick={() => ctx.push("whatsapp")}>
            <WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp
          </button>
        )}
        <button type="button" className={btnGhost} onClick={() => { track("callback_requested"); ctx.push("callback"); }}>Request a callback</button>
        {phone && (
          <a className={btnGhost} href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
            Call our team · {phone}
          </a>
        )}
        {email && !phone && (
          <a className={btnGhost} href={`mailto:${email}`}>Email our team</a>
        )}
        <button type="button" className={btnGhost} onClick={() => ctx.push("summary")}>Submit an enquiry</button>
      </div>
    </Card>
  );
}

export function CallbackCard({ ctx, onSubmitted }: { ctx: CardCtx; onSubmitted: (id: string, d: LeadDetails) => void }) {
  const pathname = usePathname();
  const d = ctx.details;
  const [slot, setSlot] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [doneId, setDoneId] = useState("");
  const [token] = useState(newToken);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!d.name || (d.name ?? "").trim().length < 2) return setError("Please enter your name.");
    if (!d.phone || !/^[+()\d\s-]{7,32}$/.test(d.phone)) return setError("Please enter a valid mobile number, including the country code.");
    if (!consent) return setError("Please confirm that S7 may contact you.");
    setBusy(true);
    const slugs = Array.from(new Set([...(d.services ?? []), ...ctx.plan.map((p) => p.slug)]));
    const r = await submitEnquiry({
      name: d.name,
      phone: d.phone,
      email: d.email ?? "",
      contactMethod: "Phone call",
      consent: true,
      services: slugs.map((slug) => ({ slug, subServices: ctx.plan.find((p) => p.slug === slug)?.items ?? [], details: {}, notes: "" })),
      destination: d.destination ?? "",
      dateFrom: d.dateFrom ?? "",
      dateTo: d.dateTo ?? "",
      timeSlot: slot,
      adults: d.guests ?? 0,
      requirements: [`Callback requested via S7 Concierge.${slot ? ` Preferred time: ${slot}.` : ""}`, d.requirements].filter(Boolean).join("\n"),
      sourcePage: pathname,
      source: "AI Concierge",
      clientToken: token,
      company_website: "",
    });
    setBusy(false);
    if (r.ok) {
      setDoneId(r.id);
      onSubmitted(r.id, d);
    } else setError(r.error);
  };

  if (doneId)
    return (
      <Card className="border-forest/30 bg-ivory">
        <p className={label}>Callback request received</p>
        <p className="mt-1 font-display text-[1.5rem] text-forest">{doneId}</p>
      </Card>
    );

  return (
    <Card>
      <form onSubmit={submit} className="grid gap-2.5">
        <p className={label}>Request a callback</p>
        <F label="Full name"><input className={field} value={d.name ?? ""} onChange={(e) => ctx.setDetails({ name: e.target.value })} autoComplete="name" maxLength={120} required /></F>
        <F label="Mobile (with country code)"><input className={field} value={d.phone ?? ""} onChange={(e) => ctx.setDetails({ phone: e.target.value })} type="tel" inputMode="tel" autoComplete="tel" maxLength={32} placeholder="+91 …" required /></F>
        <F label="Preferred time">
          <select className={field} value={slot} onChange={(e) => setSlot(e.target.value)}>
            <option value="">Any time</option>
            {ctx.cfg.timeSlots.map((t) => <option key={t}>{t}</option>)}
          </select>
        </F>
        <Consent checked={consent} onChange={setConsent} />
        {error && <p role="alert" className="text-[0.8rem] text-[#9a3b2c]">{error}</p>}
        <button type="submit" className={btnPrimary} disabled={busy}>{busy ? "Sending…" : "Request callback"}</button>
      </form>
    </Card>
  );
}

/* ── WhatsApp preview: the guest reviews and edits, then presses Send inside WhatsApp ── */
export function WhatsAppCard({ ctx }: { ctx: CardCtx }) {
  const nameOf = (slug: string) => ctx.cfg.services.find((s) => s.slug === slug)?.name;
  const [text, setText] = useState(() => buildWhatsAppMessage(ctx.details, ctx.plan, nameOf));
  const [opened, setOpened] = useState(false);
  const number = ctx.cfg.contact.whatsapp;

  if (!number)
    return (
      <Card>
        <p className="text-[0.85rem]">Our WhatsApp line is not available at the moment. You can send an enquiry instead and our team will reply by your preferred method.</p>
        <button type="button" className={cn(btnPrimary, "mt-3 w-full")} onClick={() => ctx.push("summary")}>Submit an enquiry</button>
      </Card>
    );

  const open = () => {
    const url = whatsappUrl(number, text.trim() || buildWhatsAppMessage({}, []));
    window.open(url, "_blank", "noopener,noreferrer");
    track("whatsapp_click", Array.from(new Set([...(ctx.details.services ?? []), ...ctx.plan.map((p) => p.slug)])));
    setOpened(true);
  };

  return (
    <Card>
      <p className={label}>Your WhatsApp message</p>
      <label className="sr-only" htmlFor="s7c-wa-text">Message to send on WhatsApp</label>
      <textarea id="s7c-wa-text" className={cn(field, "mt-2 min-h-[150px] font-sans text-[0.85rem] leading-relaxed")} value={text} onChange={(e) => setText(e.target.value.slice(0, 1500))} />
      <p className="mt-2 text-[0.75rem] text-olive">WhatsApp opens with this message ready. Nothing is sent until you press Send in WhatsApp.</p>
      <button type="button" className={cn(btnPrimary, "mt-3 w-full")} onClick={open}>
        <WhatsAppIcon className="h-4 w-4" /> {opened ? "Open WhatsApp again" : "Open WhatsApp"}
      </button>
      {opened && <p className="mt-2 text-[0.78rem] text-forest" role="status">WhatsApp opened in a new tab. Press Send there when you are ready.</p>}
    </Card>
  );
}
