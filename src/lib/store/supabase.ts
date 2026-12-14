import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "../env";
import type { Enquiry, EnquiryNote, EnquiryStatus } from "../enquiry-schema";
import type { DataStore } from "./types";

let client: SupabaseClient | null = null;
/** Service-role client. Server only — bypasses RLS, so every caller must check authorisation first. */
export function serviceClient() {
  if (!client) client = createClient(env.supabaseUrl, env.supabaseServiceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

type Row = {
  id: string; created_at: string; updated_at: string; status: EnquiryStatus;
  name: string; phone: string; email: string; contact_method: Enquiry["contactMethod"]; consent: boolean;
  services: Enquiry["services"]; destination: string; date_from: string | null; date_to: string | null;
  time_slot: string; adults: number; children: number; budget: string; requirements: string; source_page: string;
  source?: Enquiry["source"] | null; client_token?: string | null;
  enquiry_notes?: { created_at: string; author: string; body: string }[];
};

const toEnquiry = (r: Row): Enquiry => ({
  id: r.id, createdAt: r.created_at, updatedAt: r.updated_at, status: r.status,
  name: r.name, phone: r.phone, email: r.email, contactMethod: r.contact_method, consent: r.consent,
  services: r.services || [], destination: r.destination || "", dateFrom: r.date_from || "", dateTo: r.date_to || "",
  timeSlot: r.time_slot || "", adults: r.adults || 0, children: r.children || 0, budget: r.budget || "",
  requirements: r.requirements || "", sourcePage: r.source_page || "", source: r.source || "Website", clientToken: r.client_token || undefined,
  notes: (r.enquiry_notes || []).map<EnquiryNote>((n) => ({ at: n.created_at, by: n.author, text: n.body })).sort((a, b) => a.at.localeCompare(b.at)),
});

/** True when the concierge migration (source / client_token columns) has not been applied yet. */
const missingConciergeColumns = (error: { code?: string; message?: string }) =>
  error.code === "PGRST204" || error.code === "42703" || /client_token|'source'|\.source|column .*source/i.test(error.message ?? "");

export const supabaseStore: DataStore = {
  mode: "supabase",
  async createEnquiry(e) {
    const base = {
      id: e.id, status: e.status, name: e.name, phone: e.phone, email: e.email, contact_method: e.contactMethod,
      consent: e.consent, services: e.services, destination: e.destination, date_from: e.dateFrom || null, date_to: e.dateTo || null,
      time_slot: e.timeSlot, adults: e.adults, children: e.children, budget: e.budget, requirements: e.requirements, source_page: e.sourcePage,
    };
    let { error } = await serviceClient().from("enquiries").insert({ ...base, source: e.source ?? "Website", client_token: e.clientToken ?? null });
    if (error && missingConciergeColumns(error)) {
      // Database not yet migrated (20261214000000_concierge.sql): keep enquiries working, note the source in source_page.
      console.warn("[store] concierge columns missing — run supabase/migrations/20261214000000_concierge.sql");
      const note = e.source && e.source !== "Website" ? ` [${e.source}]` : "";
      ({ error } = await serviceClient().from("enquiries").insert({ ...base, source_page: `${e.sourcePage}${note}`.slice(0, 200) }));
    }
    if (error) throw new Error(`Supabase insert failed: ${error.message}`);
  },
  async listEnquiries(f = {}) {
    let q = serviceClient().from("enquiries").select("*, enquiry_notes(created_at, author, body)").order("created_at", { ascending: false }).limit(2000);
    if (f.status) q = q.eq("status", f.status);
    if (f.from) q = q.gte("created_at", f.from);
    if (f.to) q = q.lte("created_at", `${f.to}T23:59:59.999Z`);
    if (f.hasDates) q = q.not("date_from", "is", null);
    if (f.service) q = q.contains("services", [{ slug: f.service }]);
    if (f.q) {
      const s = f.q.replace(/[%,()]/g, " ").trim();
      q = q.or(`id.ilike.%${s}%,name.ilike.%${s}%,email.ilike.%${s}%,phone.ilike.%${s}%,destination.ilike.%${s}%`);
    }
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data as Row[]).map(toEnquiry);
  },
  async getEnquiry(id) {
    const { data, error } = await serviceClient().from("enquiries").select("*, enquiry_notes(created_at, author, body)").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? toEnquiry(data as Row) : null;
  },
  async findByClientToken(token) {
    const { data, error } = await serviceClient().from("enquiries").select("*, enquiry_notes(created_at, author, body)").eq("client_token", token).maybeSingle();
    if (error && missingConciergeColumns(error)) return null;
    if (error) throw new Error(error.message);
    return data ? toEnquiry(data as Row) : null;
  },
  async updateEnquiry(id, patch) {
    const sb = serviceClient();
    if (patch.status) {
      const { error } = await sb.from("enquiries").update({ status: patch.status, updated_at: new Date().toISOString() }).eq("id", id);
      if (error) throw new Error(error.message);
    }
    if (patch.note?.text) {
      const { error } = await sb.from("enquiry_notes").insert({ enquiry_id: id, author: patch.note.by, body: patch.note.text });
      if (error) throw new Error(error.message);
    }
    return this.getEnquiry(id);
  },
  async getContent<T>(key: string) {
    const { data, error } = await serviceClient().from("site_content").select("value").eq("key", key).maybeSingle();
    if (error) throw new Error(error.message);
    return (data?.value as T) ?? null;
  },
  async setContent(key, value, by) {
    const { error } = await serviceClient().from("site_content").upsert({ key, value, updated_at: new Date().toISOString(), updated_by: by ?? null });
    if (error) throw new Error(error.message);
  },
  async uploadMedia(file) {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `gallery/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
    const sb = serviceClient();
    const { error } = await sb.storage.from(env.mediaBucket).upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw new Error(error.message);
    return sb.storage.from(env.mediaBucket).getPublicUrl(path).data.publicUrl;
  },
};
