import "server-only";

/**
 * In-memory cost and abuse limits for the AI Concierge. They apply per server
 * instance; on a multi-instance host the effective ceiling is limit × instances,
 * so keep a spend limit on the Anthropic account as the final backstop.
 */
const hits = new Map<string, number[]>();
let day = "";
let used = 0;

export function ipLimited(ip: string, perTenMinutes: number) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= perTenMinutes) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 10 * 60_000)) hits.delete(k);
  return false;
}

const today = () => new Date().toISOString().slice(0, 10);

/** Reserves one AI reply from today's allowance. Returns false when it is used up. */
export function takeDailyAllowance(limit: number) {
  if (day !== today()) {
    day = today();
    used = 0;
  }
  if (used >= limit) return false;
  used += 1;
  return true;
}

export const dailyUsage = () => (day === today() ? used : 0);
