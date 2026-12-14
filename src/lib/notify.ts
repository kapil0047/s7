import "server-only";
import { env } from "./env";
import type { Enquiry } from "./enquiry-schema";
import { getService } from "@/content/services";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Sends staff notifications when configured. Never throws — returns which channels succeeded. */
export async function notifyNewEnquiry(e: Enquiry) {
  const result = { email: false, webhook: false };
  const services = e.services.map((s) => getService(s.slug)?.name ?? s.slug).join(", ");
  const summary = `New S7 enquiry ${e.id} from ${e.name} — ${services}`;

  if (env.resendKey && env.notifyTo && env.notifyFrom) {
    try {
      const rows: [string, string][] = [
        ["Enquiry ID", e.id], ["Name", e.name], ["Phone", e.phone], ["Email", e.email], ["Preferred contact", e.contactMethod], ["Source", e.source ?? "Website"],
        ["Services", services], ["Destination", e.destination], ["Dates", [e.dateFrom, e.dateTo].filter(Boolean).join(" → ")],
        ["Time", e.timeSlot], ["Guests", `${e.adults} adults, ${e.children} children`], ["Budget", e.budget], ["Requirements", e.requirements],
      ];
      const html = `<h2 style="font-family:Georgia,serif;font-weight:400">${esc(summary)}</h2><table cellpadding="6">${rows
        .filter(([, v]) => v)
        .map(([k, v]) => `<tr><td style="color:#6b7167">${esc(k)}</td><td>${esc(v)}</td></tr>`)
        .join("")}</table>`;
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${env.resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: env.notifyFrom, to: env.notifyTo.split(",").map((s) => s.trim()), subject: summary, html, ...(e.email ? { reply_to: e.email } : {}) }),
      });
      result.email = r.ok;
      if (!r.ok) console.error("[notify] email failed", r.status, await r.text());
    } catch (err) {
      console.error("[notify] email error", err);
    }
  }
  if (env.notifyWebhook) {
    try {
      const r = await fetch(env.notifyWebhook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: summary, enquiry: { id: e.id, services, createdAt: e.createdAt } }) });
      result.webhook = r.ok;
    } catch (err) {
      console.error("[notify] webhook error", err);
    }
  }
  return result;
}
