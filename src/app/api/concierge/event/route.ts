import { z } from "zod";
import { recordEvent } from "@/lib/concierge/events";
import { ipLimited } from "@/lib/concierge/limits";
import { getService } from "@/content/services";

export const dynamic = "force-dynamic";

// Events a browser may report. AI usage events are recorded by the server only.
const schema = z.object({
  type: z.enum(["chat_open", "whatsapp_click", "plan_added", "handover", "quotation_requested", "callback_requested", "service_interest"]),
  services: z.array(z.string().max(60)).max(10).optional(),
});

/** Anonymous usage counter — no personal data, no message text, no IP stored. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const text = await req.text().catch(() => "");
  if (text.length > 2000) return new Response(null, { status: 413 });
  let body: z.infer<typeof schema>;
  try {
    body = schema.parse(JSON.parse(text));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (ipLimited(`event:${ip}`, 60)) return new Response(null, { status: 204 });
  await recordEvent(body.type, (body.services ?? []).filter((s) => getService(s)));
  return new Response(null, { status: 204 });
}
