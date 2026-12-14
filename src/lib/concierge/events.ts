import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { storageMode } from "../env";
import { serviceClient } from "../store/supabase";
import type { ConciergeEventType } from "./types";

/**
 * Anonymous usage counters for the AI Concierge dashboard: an event type, the
 * service slugs involved and a timestamp. No names, contact details, IP
 * addresses or message text are ever recorded here.
 */
export type ConciergeEvent = { type: ConciergeEventType; services: string[]; at: string };

const file = path.join(process.cwd(), "data", "concierge-events.json");
const MAX_LOCAL = 20_000;
let queue: Promise<unknown> = Promise.resolve();

async function readLocal(): Promise<ConciergeEvent[]> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as ConciergeEvent[];
  } catch {
    return [];
  }
}

export async function recordEvent(type: ConciergeEventType, services: string[] = []) {
  const ev: ConciergeEvent = { type, services: services.slice(0, 10), at: new Date().toISOString() };
  try {
    const mode = storageMode();
    if (mode === "supabase") {
      const { error } = await serviceClient().from("concierge_events").insert({ type: ev.type, services: ev.services });
      if (error) throw new Error(error.message);
    } else if (mode === "local") {
      const run = queue.then(async () => {
        const list = await readLocal();
        list.push(ev);
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file, JSON.stringify(list.slice(-MAX_LOCAL)), "utf8");
      });
      queue = run.catch(() => undefined);
      await run;
    }
  } catch (err) {
    // Analytics must never break the guest's experience.
    console.error("[concierge] could not record event:", err);
  }
}

export async function listEvents(sinceIso: string): Promise<ConciergeEvent[]> {
  const mode = storageMode();
  if (mode === "supabase") {
    const { data, error } = await serviceClient()
      .from("concierge_events")
      .select("type, services, created_at")
      .gte("created_at", sinceIso)
      .order("created_at", { ascending: false })
      .limit(50_000);
    if (error) throw new Error(error.message);
    return (data ?? []).map((r) => ({ type: r.type as ConciergeEventType, services: r.services ?? [], at: r.created_at as string }));
  }
  if (mode === "local") return (await readLocal()).filter((e) => e.at >= sinceIso);
  return [];
}
