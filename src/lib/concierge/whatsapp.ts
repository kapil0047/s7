import type { LeadDetails, PlanSuggestion } from "./types";

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello S7 Hospitality Services, I would like to know more about your hospitality services. Please assist me.";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-12-20" → "20 December 2026". Anything that is not an ISO date is returned unchanged. */
export function formatDate(iso?: string) {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso ?? "";
  const month = MONTHS[Number(m[2]) - 1];
  return month ? `${Number(m[3])} ${month} ${m[1]}` : iso!;
}

type NameOf = (slug: string) => string | undefined;

/**
 * Builds the prefilled WhatsApp text from details the guest actually gave.
 * Empty fields are left out; with nothing to summarise, the default greeting is used.
 */
export function buildWhatsAppMessage(lead: LeadDetails, plan: PlanSuggestion[] = [], nameOf: NameOf = () => undefined) {
  const slugs = Array.from(new Set([...(lead.services ?? []), ...plan.map((p) => p.slug)]));
  const serviceNames = slugs.map((s) => nameOf(s)).filter(Boolean) as string[];
  const extras = Array.from(new Set(plan.flatMap((p) => p.items))).filter((x) => !serviceNames.includes(x));

  const lines: [string, string | number | undefined][] = [
    ["Name", lead.name],
    ["Destination", lead.destination],
    [serviceNames.length > 1 ? "Services" : "Service", serviceNames.join(", ")],
    [isStay(slugs) ? "Check-in" : "Date", formatDate(lead.dateFrom)],
    [isStay(slugs) ? "Check-out" : "Until", formatDate(lead.dateTo)],
    ["Guests", lead.guests],
    ["Rooms", lead.rooms],
    ["Budget", lead.budget],
    ["Event type", lead.eventType],
    ["Additional services", joinAnd(extras)],
    ["Special requirements", lead.requirements],
  ];
  const filled = lines.filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "");
  if (filled.length === 0) return DEFAULT_WHATSAPP_MESSAGE;

  return [
    "Hello S7 Hospitality Services,",
    "",
    "I would like to enquire about your services.",
    "",
    ...filled.map(([k, v]) => `${k}: ${String(v).trim()}`),
    "",
    "Please share availability and a personalized quotation.",
    "",
    "Thank you.",
  ].join("\n");
}

/** Click-to-chat link. The guest still has to press Send inside WhatsApp. */
export function whatsappUrl(number: string, text: string) {
  const digits = number.replace(/\D/g, "");
  if (!digits) return "";
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

const isStay = (slugs: string[]) => slugs.includes("luxury-accommodation");

function joinAnd(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
