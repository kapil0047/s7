import { getPublicConfig } from "@/lib/concierge/knowledge";

export const dynamic = "force-dynamic";

/** Public, non-secret configuration for the chat window, fetched only when a guest opens it. */
export async function GET() {
  const cfg = await getPublicConfig();
  if (!cfg.enabled) return Response.json({ enabled: false }, { status: 404 });
  return Response.json(cfg, { headers: { "Cache-Control": "private, max-age=60" } });
}
