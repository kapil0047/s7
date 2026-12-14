/** Fire-and-forget anonymous usage counter. Sends only an event name and service slugs. */
export function track(type: string, services?: string[]) {
  try {
    const body = JSON.stringify({ type, services });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/concierge/event", new Blob([body], { type: "application/json" }));
    else void fetch("/api/concierge/event", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true });
  } catch {}
}
