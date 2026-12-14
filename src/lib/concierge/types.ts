/**
 * Types shared by the S7 Concierge server routes and the browser widget.
 * Nothing in this file may import server-only code.
 */

export const QUICK_ACTIONS = ["services", "message", "plan", "handover", "whatsapp"] as const;
export type QuickAction = (typeof QUICK_ACTIONS)[number];
export type QuickReply = { label: string; action: QuickAction; message?: string };

export type Faq = { q: string; a: string };

/** Requirements a guest has shared in the chat. Held in memory only — never written to browser storage. */
export type LeadDetails = {
  name?: string;
  phone?: string;
  email?: string;
  destination?: string;
  dateFrom?: string; // YYYY-MM-DD — check-in, travel or event date
  dateTo?: string; // YYYY-MM-DD — check-out or end date
  guests?: number;
  rooms?: number;
  budget?: string;
  eventType?: string;
  requirements?: string;
  contactMethod?: "Phone call" | "WhatsApp" | "Email";
  services?: string[]; // service slugs
};

export type PlanSuggestion = { slug: string; items: string[] };

/** Cards the assistant can place in the conversation. */
export type UiBlock =
  | { kind: "services"; slugs?: string[] }
  | { kind: "plan"; items: PlanSuggestion[] }
  | { kind: "summary" }
  | { kind: "handover" }
  | { kind: "callback" }
  | { kind: "whatsapp" }
  | { kind: "submitted"; id: string };

/** One line of the chat route's NDJSON response stream. */
export type StreamEvent =
  | { t: "text"; v: string }
  | { t: "ui"; v: UiBlock }
  | { t: "details"; v: LeadDetails }
  | { t: "fallback"; reason: "unavailable" | "limit" | "error" }
  | { t: "done" };

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type ConciergeService = { slug: string; index: string; name: string; short: string; href: string; subServices: string[]; faqs: Faq[] };

/** Public configuration the widget fetches when it is first opened. Contains no secrets. */
export type ConciergePublicConfig = {
  enabled: boolean;
  ai: boolean; // true when an AI provider is configured and switched on
  welcome: string;
  quickReplies: QuickReply[];
  faqs: Faq[];
  services: ConciergeService[];
  contact: { whatsapp: string; phone: string; email: string };
  destinations: string[];
  timeSlots: string[];
  limits: { perConversation: number };
};

export const CONCIERGE_EVENT_TYPES = [
  "chat_open",
  "whatsapp_click",
  "plan_added",
  "handover",
  "quotation_requested",
  "callback_requested",
  "service_interest",
  "ai_reply",
  "ai_fallback",
] as const;
export type ConciergeEventType = (typeof CONCIERGE_EVENT_TYPES)[number];

export const MAX_MESSAGE_CHARS = 1000;
export const MAX_HISTORY = 20;
