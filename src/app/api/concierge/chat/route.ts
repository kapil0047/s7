import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { aiAvailable, aiConfig, getConciergeSettings } from "@/lib/concierge/settings";
import { availabilityFor, buildSystemPrompt, getPublicConfig } from "@/lib/concierge/knowledge";
import { ipLimited, takeDailyAllowance } from "@/lib/concierge/limits";
import { recordEvent } from "@/lib/concierge/events";
import { MAX_HISTORY, MAX_MESSAGE_CHARS, type LeadDetails, type StreamEvent } from "@/lib/concierge/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_BODY_BYTES = 40_000;
const MAX_TOOL_ROUNDS = 4;

/* ── input validation ── */
const clean = (s: string) =>
  s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    // never forward anything that looks like a payment card number
    .replace(/\b(?:\d[ -]?){13,19}\b/g, (m) => (luhn(m.replace(/\D/g, "")) ? "[card number removed]" : m))
    .trim();

function luhn(d: string) {
  if (d.length < 13 || d.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return sum % 10 === 0;
}

const shortStr = (n: number) => z.string().trim().max(n).optional();
const detailsSchema = z
  .object({
    name: shortStr(120),
    phone: shortStr(32),
    email: shortStr(200),
    destination: shortStr(120),
    dateFrom: shortStr(20),
    dateTo: shortStr(20),
    guests: z.number().int().min(0).max(5000).optional(),
    rooms: z.number().int().min(0).max(1000).optional(),
    budget: shortStr(60),
    eventType: shortStr(80),
    requirements: shortStr(1000),
    contactMethod: z.enum(["Phone call", "WhatsApp", "Email"]).optional(),
    services: z.array(z.string().max(60)).max(10).optional(),
  })
  .strip();

const bodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(MAX_MESSAGE_CHARS * 4) }))
    .min(1)
    .max(200),
  details: detailsSchema.optional(),
  userTurns: z.number().int().min(0).max(10_000).optional(),
});

/* ── tools (client-side UI actions only; none reads private data) ── */
const tools: Anthropic.Tool[] = [
  {
    name: "update_enquiry_details",
    description:
      "Record enquiry details the guest has explicitly stated in this conversation. Include only fields the guest gave; never guess. Dates as YYYY-MM-DD. services are S7 service slugs.",
    eager_input_streaming: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        name: { type: "string" },
        phone: { type: "string" },
        email: { type: "string" },
        destination: { type: "string" },
        dateFrom: { type: "string", description: "Check-in, travel or event date, YYYY-MM-DD" },
        dateTo: { type: "string", description: "Check-out or end date, YYYY-MM-DD" },
        guests: { type: "integer" },
        rooms: { type: "integer" },
        budget: { type: "string" },
        eventType: { type: "string" },
        requirements: { type: "string", description: "Special requirements in the guest's words" },
        contactMethod: { type: "string", enum: ["Phone call", "WhatsApp", "Email"] },
        services: { type: "array", items: { type: "string" } },
      },
    },
  },
  {
    name: "recommend_plan",
    description:
      "Show a 'My S7 Plan' card combining two or more S7 services that match the guest's request. Use service slugs from the knowledge section and, where relevant, offering names exactly as listed.",
    eager_input_streaming: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        items: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: { slug: { type: "string" }, offerings: { type: "array", items: { type: "string" } } },
            required: ["slug"],
          },
        },
      },
      required: ["items"],
    },
  },
  {
    name: "present_enquiry_summary",
    description: "Show the guest a summary card of their enquiry so they can review, edit, add contact details and submit it, or continue on WhatsApp.",
    input_schema: { type: "object", additionalProperties: false, properties: {} },
  },
  {
    name: "connect_to_team",
    description: "Show the options to reach the S7 team directly: WhatsApp, request a callback, call, or submit an enquiry.",
    input_schema: { type: "object", additionalProperties: false, properties: {} },
  },
  {
    name: "show_services",
    description: "Show service cards. Pass slugs to highlight particular services, or omit for all ten.",
    input_schema: { type: "object", additionalProperties: false, properties: { slugs: { type: "array", items: { type: "string" } } } },
  },
  {
    name: "check_availability",
    description: "Look up what S7 has recorded for a specific date. This never confirms availability; it only tells you whether the date is in the past or marked unavailable by the team.",
    input_schema: { type: "object", additionalProperties: false, properties: { date: { type: "string", description: "YYYY-MM-DD" } }, required: ["date"] },
  },
];

const planInput = z.object({ items: z.array(z.object({ slug: z.string().max(60), offerings: z.array(z.string().max(120)).max(20).optional() })).min(1).max(10) });
const slugsInput = z.object({ slugs: z.array(z.string().max(60)).max(10).optional() });
const dateInput = z.object({ date: z.string().max(20) });

const ipOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";

const ndjson = (events: StreamEvent[]) => new Response(events.map((e) => JSON.stringify(e)).join("\n") + "\n", { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });

export async function POST(req: Request) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BODY_BYTES) return Response.json({ error: "Message too long." }, { status: 413 });

  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (raw.length > MAX_BODY_BYTES) return Response.json({ error: "Message too long." }, { status: 413 });
  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(JSON.parse(raw));
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const settings = await getConciergeSettings();
  if (!settings.enabled) return Response.json({ error: "The concierge is not available." }, { status: 404 });
  if (!aiAvailable(settings)) return ndjson([{ t: "fallback", reason: "unavailable" }, { t: "done" }]);

  // Normalise the conversation: last N turns, starting with a guest turn, alternating roles, cleaned.
  const turns = parsed.messages
    .map((m) => ({ role: m.role, content: clean(m.content).slice(0, MAX_MESSAGE_CHARS) }))
    .filter((m) => m.content)
    .slice(-MAX_HISTORY);
  while (turns.length && turns[0].role !== "user") turns.shift();
  const messages: Anthropic.MessageParam[] = [];
  for (const t of turns) {
    const last = messages[messages.length - 1];
    if (last && last.role === t.role) last.content = `${last.content as string}\n\n${t.content}`;
    else messages.push({ role: t.role, content: t.content });
  }
  if (!messages.length || messages[messages.length - 1].role !== "user") return Response.json({ error: "Invalid request." }, { status: 400 });

  const userTurns = Math.max(parsed.userTurns ?? 0, turns.filter((t) => t.role === "user").length);
  if (userTurns > settings.limits.perConversation) return ndjson([{ t: "fallback", reason: "limit" }, { t: "done" }]);
  if (ipLimited(ipOf(req), settings.limits.perIpPer10Min)) return ndjson([{ t: "fallback", reason: "limit" }, { t: "done" }]);
  if (!takeDailyAllowance(settings.limits.dailyAiMessages)) {
    void recordEvent("ai_fallback");
    return ndjson([{ t: "fallback", reason: "limit" }, { t: "done" }]);
  }

  const [system, cfg] = await Promise.all([buildSystemPrompt(), getPublicConfig()]);
  const known = parsed.details ? JSON.stringify(Object.fromEntries(Object.entries(parsed.details).filter(([, v]) => v !== undefined && v !== ""))) : "{}";
  const today = new Date().toISOString().slice(0, 10);
  const slugSet = new Set(cfg.services.map((s) => s.slug));

  const { apiKey, model, baseURL } = aiConfig();
  const client = new Anthropic({ apiKey, baseURL, timeout: 30_000, maxRetries: 1 });

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const send = (e: StreamEvent) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
        } catch {
          closed = true;
        }
      };
      let wroteText = false;

      try {
        for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
          const stream = client.messages.stream(
            {
              model,
              max_tokens: 2048,
              output_config: { effort: "low" },
              system: [
                { type: "text", text: system, cache_control: { type: "ephemeral" } },
                { type: "text", text: `Today's date: ${today}.\nEnquiry details already recorded for this guest (from this conversation): ${known}` },
              ],
              tools,
              messages,
            },
            { signal: req.signal },
          );
          stream.on("text", (delta) => {
            wroteText = true;
            send({ t: "text", v: delta });
          });
          const message = await stream.finalMessage();

          if (message.stop_reason === "refusal") {
            if (!wroteText) send({ t: "text", v: "I'm sorry, I can't help with that here. I can help you explore our services or connect you with our team." });
            break;
          }
          if (message.stop_reason !== "tool_use") break; // end_turn, max_tokens, stop_sequence

          const toolUses = message.content.filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use");
          messages.push({ role: "assistant", content: message.content });
          const results: Anthropic.ToolResultBlockParam[] = [];
          for (const tu of toolUses) results.push(runTool(tu, send, slugSet, cfg.services));
          // check_availability needs an async lookup
          for (let i = 0; i < toolUses.length; i++) {
            if (toolUses[i].name !== "check_availability") continue;
            const p = dateInput.safeParse(toolUses[i].input);
            results[i] = p.success
              ? { type: "tool_result", tool_use_id: toolUses[i].id, content: JSON.stringify(await availabilityFor(p.data.date)) }
              : { type: "tool_result", tool_use_id: toolUses[i].id, content: "Invalid date input.", is_error: true };
          }
          messages.push({ role: "user", content: results });
          if (wroteText) send({ t: "text", v: "\n\n" });
        }
        void recordEvent("ai_reply");
      } catch (err) {
        if (req.signal.aborted) {
          // guest closed the chat — nothing to send
        } else {
          console.error("[concierge] AI error:", err instanceof Anthropic.APIError ? `${err.status} ${err.name}` : err);
          void recordEvent("ai_fallback");
          send(wroteText ? { t: "text", v: "\n\nI can still help you explore our services or connect you directly with our team." } : { t: "fallback", reason: "error" });
        }
      }
      send({ t: "done" });
      if (!closed) controller.close();
    },
  });

  return new Response(body, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
}

function runTool(
  tu: Anthropic.ToolUseBlock,
  send: (e: StreamEvent) => void,
  slugs: Set<string>,
  services: { slug: string; subServices: string[] }[],
): Anthropic.ToolResultBlockParam {
  const ok = (content: string): Anthropic.ToolResultBlockParam => ({ type: "tool_result", tool_use_id: tu.id, content });
  const fail = (content: string): Anthropic.ToolResultBlockParam => ({ type: "tool_result", tool_use_id: tu.id, content, is_error: true });

  switch (tu.name) {
    case "update_enquiry_details": {
      const p = detailsSchema.safeParse(tu.input);
      if (!p.success) return fail("Invalid details; re-check field types.");
      const d: LeadDetails = Object.fromEntries(Object.entries(p.data).filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length)));
      if (d.services) d.services = d.services.filter((s) => slugs.has(s));
      if (d.dateFrom && !/^\d{4}-\d{2}-\d{2}$/.test(d.dateFrom)) delete d.dateFrom;
      if (d.dateTo && !/^\d{4}-\d{2}-\d{2}$/.test(d.dateTo)) delete d.dateTo;
      send({ t: "details", v: d });
      return ok("Recorded.");
    }
    case "recommend_plan": {
      const p = planInput.safeParse(tu.input);
      if (!p.success) return fail("Invalid plan input.");
      const items = p.data.items
        .filter((i) => slugs.has(i.slug))
        .map((i) => {
          const known = services.find((s) => s.slug === i.slug)?.subServices ?? [];
          const offerings = (i.offerings ?? []).map((o) => known.find((k) => k.toLowerCase() === o.trim().toLowerCase())).filter(Boolean) as string[];
          return { slug: i.slug, items: Array.from(new Set(offerings)) };
        });
      const unique = items.filter((x, idx) => items.findIndex((y) => y.slug === x.slug) === idx);
      if (!unique.length) return fail("None of those slugs exist. Use slugs from the knowledge section.");
      send({ t: "ui", v: { kind: "plan", items: unique } });
      void recordEvent("service_interest", unique.map((u) => u.slug));
      return ok("Plan card shown to the guest. They can add it to My S7 Plan, customise it, request a quotation or continue on WhatsApp.");
    }
    case "present_enquiry_summary":
      send({ t: "ui", v: { kind: "summary" } });
      return ok("Summary card shown. The guest reviews and submits it themselves; nothing has been submitted yet.");
    case "connect_to_team":
      send({ t: "ui", v: { kind: "handover" } });
      void recordEvent("handover");
      return ok("Team contact options shown.");
    case "show_services": {
      const p = slugsInput.safeParse(tu.input ?? {});
      const chosen = p.success ? (p.data.slugs ?? []).filter((s) => slugs.has(s)) : [];
      send({ t: "ui", v: { kind: "services", slugs: chosen.length ? chosen : undefined } });
      return ok("Service cards shown.");
    }
    case "check_availability":
      return ok("pending"); // replaced by the async lookup in the loop
    default:
      return fail(`Unknown tool ${tu.name}.`);
  }
}
