import "server-only";
import { cache } from "react";
import { tryGetStore } from "../store";
import type { Faq, QuickReply } from "./types";
import { QUICK_ACTIONS } from "./types";

export type ConciergeSettings = {
  enabled: boolean;
  aiEnabled: boolean;
  welcome: string;
  teaser: string;
  quickReplies: QuickReply[];
  faqs: Faq[];
  businessInfo: string;
  limits: {
    dailyAiMessages: number; // across the whole site, per server instance
    perConversation: number; // guest messages per conversation sent to the AI
    perIpPer10Min: number; // AI requests per visitor IP every 10 minutes
  };
};

export const defaultConcierge: ConciergeSettings = {
  enabled: true,
  aiEnabled: true,
  welcome:
    "Welcome to S7 Hospitality Services.\n\nI'm your AI concierge, here to help you plan your stay, journey, celebration or special experience.\n\nHow may I assist you today?",
  teaser: "How may we assist you?",
  quickReplies: [
    { label: "Explore Our Services", action: "services" },
    { label: "Find a Luxury Stay", action: "message", message: "I'd like to find a luxury stay." },
    { label: "Plan My Trip", action: "message", message: "I'd like help planning a trip." },
    { label: "Plan a Wedding", action: "message", message: "I'd like to plan a wedding." },
    { label: "Check Availability", action: "message", message: "I'd like to check availability for a date." },
    { label: "Create My S7 Plan", action: "plan" },
    { label: "Talk to Our Team", action: "handover" },
    { label: "Connect on WhatsApp", action: "whatsapp" },
  ],
  faqs: [],
  businessInfo: "",
  limits: { dailyAiMessages: 500, perConversation: 30, perIpPer10Min: 20 },
};

const clampInt = (v: unknown, min: number, max: number, def: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};

/** Normalises saved settings so a bad or partial record can never break the widget. */
export function normaliseConcierge(s: Partial<ConciergeSettings> | null | undefined): ConciergeSettings {
  const d = defaultConcierge;
  const quick = (s?.quickReplies ?? d.quickReplies)
    .filter((q) => q && typeof q.label === "string" && q.label.trim() && (QUICK_ACTIONS as readonly string[]).includes(q.action))
    .map((q) => ({ label: q.label.trim().slice(0, 40), action: q.action, ...(q.action === "message" ? { message: (q.message || q.label).trim().slice(0, 200) } : {}) }))
    .slice(0, 10);
  return {
    enabled: s?.enabled ?? d.enabled,
    aiEnabled: s?.aiEnabled ?? d.aiEnabled,
    welcome: (s?.welcome || d.welcome).slice(0, 600),
    teaser: (s?.teaser || d.teaser).slice(0, 80),
    quickReplies: quick.length ? quick : d.quickReplies,
    faqs: (s?.faqs ?? []).filter((f) => f?.q?.trim() && f?.a?.trim()).map((f) => ({ q: f.q.trim().slice(0, 200), a: f.a.trim().slice(0, 1000) })).slice(0, 30),
    businessInfo: (s?.businessInfo ?? "").slice(0, 3000),
    limits: {
      dailyAiMessages: clampInt(s?.limits?.dailyAiMessages, 0, 100_000, d.limits.dailyAiMessages),
      perConversation: clampInt(s?.limits?.perConversation, 1, 200, d.limits.perConversation),
      perIpPer10Min: clampInt(s?.limits?.perIpPer10Min, 1, 500, d.limits.perIpPer10Min),
    },
  };
}

export const getConciergeSettings = cache(async (): Promise<ConciergeSettings> => {
  const store = tryGetStore();
  if (!store) return defaultConcierge;
  try {
    return normaliseConcierge(await store.getContent<Partial<ConciergeSettings>>("concierge"));
  } catch (err) {
    console.error("[concierge] could not read settings:", err);
    return defaultConcierge;
  }
});

/** Server-only AI configuration. The key never leaves the server. */
export const aiConfig = () => ({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
  model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
  baseURL: process.env.ANTHROPIC_BASE_URL || undefined,
});

export const aiAvailable = (s: ConciergeSettings) => Boolean(s.enabled && s.aiEnabled && aiConfig().apiKey);
