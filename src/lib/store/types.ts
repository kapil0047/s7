import type { Enquiry, EnquiryStatus } from "../enquiry-schema";

export type EnquiryFilter = {
  q?: string;
  status?: EnquiryStatus | "";
  from?: string; // ISO date (created_at >=)
  to?: string; // ISO date (created_at <=)
  service?: string;
  hasDates?: boolean;
};

export interface DataStore {
  mode: "supabase" | "local";
  createEnquiry(e: Enquiry): Promise<void>;
  listEnquiries(f?: EnquiryFilter): Promise<Enquiry[]>;
  getEnquiry(id: string): Promise<Enquiry | null>;
  findByClientToken(token: string): Promise<Enquiry | null>;
  updateEnquiry(id: string, patch: { status?: EnquiryStatus; note?: { by: string; text: string } }): Promise<Enquiry | null>;
  getContent<T>(key: string): Promise<T | null>;
  setContent<T>(key: string, value: T, by?: string): Promise<void>;
  uploadMedia?(file: File): Promise<string>;
}

export class StoreUnavailableError extends Error {
  constructor() {
    super("Enquiry storage is not configured. Set the Supabase environment variables (see .env.example).");
  }
}

export function applyFilter(list: Enquiry[], f: EnquiryFilter = {}) {
  const q = f.q?.toLowerCase().trim();
  return list.filter((e) => {
    if (f.status && e.status !== f.status) return false;
    if (f.from && e.createdAt < f.from) return false;
    if (f.to && e.createdAt.slice(0, 10) > f.to) return false;
    if (f.service && !e.services.some((s) => s.slug === f.service)) return false;
    if (f.hasDates && !e.dateFrom) return false;
    if (q) {
      const hay = [e.id, e.name, e.email, e.phone, e.destination, e.requirements].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
