import { z } from "zod";

export const ENQUIRY_STATUSES = ["New", "Contacted", "Follow-up", "Quotation Sent", "Confirmed", "Completed", "Cancelled"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

const str = (max: number) => z.string().trim().max(max);

export const planItemSchema = z.object({
  slug: str(80).min(1),
  subServices: z.array(str(120)).max(20).default([]),
  details: z.record(z.string(), z.union([str(500), z.array(str(120)).max(20)])).default({}),
  notes: str(1000).optional().default(""),
});

export const enquirySchema = z.object({
  // contact
  name: str(120).min(2, "Please enter your full name"),
  phone: str(32).regex(/^[+()\d\s-]{7,32}$/, "Please enter a valid mobile number"),
  email: z.string().trim().max(200).email("Please enter a valid email address"),
  contactMethod: z.enum(["Phone call", "WhatsApp", "Email"]),
  consent: z.literal(true, { message: "Please confirm we may contact you" }),
  // plan
  services: z.array(planItemSchema).max(10),
  destination: str(120).optional().default(""),
  dateFrom: str(20).optional().default(""),
  dateTo: str(20).optional().default(""),
  timeSlot: str(60).optional().default(""),
  adults: z.coerce.number().int().min(0).max(5000).optional().default(0),
  children: z.coerce.number().int().min(0).max(5000).optional().default(0),
  budget: str(60).optional().default(""),
  requirements: str(3000).optional().default(""),
  sourcePage: str(200).optional().default(""),
  // anti-spam honeypot — must be empty
  company_website: z.string().max(0).optional().default(""),
}).superRefine((v, ctx) => {
  if (v.services.length === 0 && v.requirements.trim().length < 10)
    ctx.addIssue({ code: "custom", path: ["services"], message: "Please choose a service or tell us a little about your enquiry" });
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type EnquiryPayload = z.output<typeof enquirySchema>;

export type EnquiryNote = { at: string; by: string; text: string };

export type Enquiry = Omit<EnquiryPayload, "consent" | "company_website"> & {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: EnquiryStatus;
  consent: boolean;
  notes: EnquiryNote[];
};

export function generateEnquiryId(date = new Date()) {
  const y = String(date.getUTCFullYear()).slice(2);
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  const rand = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `S7-${y}${m}${d}-${rand}`;
}
