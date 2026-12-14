import Link from "next/link";
import { can, requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/cms";
import { getStore } from "@/lib/store";
import { getService } from "@/content/services";
import { aiConfig, getConciergeSettings } from "@/lib/concierge/settings";
import { listEvents, type ConciergeEvent } from "@/lib/concierge/events";
import { dailyUsage } from "@/lib/concierge/limits";
import { saveConciergeAction } from "../../actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageTitle, StatusBadge, fmtDate, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "AI Concierge" };

const DAYS = 30;
const isoDaysAgo = (n: number) => new Date(new Date().getTime() - n * 864e5).toISOString();

export default async function ConciergeAdmin() {
  const user = await requireAdmin();
  const editable = can.editContent(user);
  const since = isoDaysAgo(DAYS);
  const [cfg, settings, all, events] = await Promise.all([
    getConciergeSettings(),
    getSettings(),
    getStore().listEnquiries(),
    listEvents(since).catch((): ConciergeEvent[] => []),
  ]);
  const ai = aiConfig();
  const chatEnquiries = all.filter((e) => e.source === "AI Concierge");
  const recent = chatEnquiries.filter((e) => e.createdAt >= since);
  const count = (t: ConciergeEvent["type"]) => events.filter((e) => e.type === t).length;
  const opens = count("chat_open");
  const conversion = opens ? Math.round((recent.length / opens) * 1000) / 10 : 0;

  const interest = new Map<string, number>();
  events.filter((e) => e.type === "service_interest" || e.type === "plan_added" || e.type === "whatsapp_click").forEach((e) => e.services.forEach((s) => interest.set(s, (interest.get(s) ?? 0) + 1)));
  recent.forEach((e) => e.services.forEach((s) => interest.set(s.slug, (interest.get(s.slug) ?? 0) + 1)));
  const popular = [...interest.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);

  const stats: [string, number | string, string?][] = [
    ["Chat opens", opens],
    ["Chatbot enquiries", recent.length, "Saved to Enquiries with source “AI Concierge”"],
    ["Conversion", `${conversion}%`, "Chatbot enquiries ÷ chat opens"],
    ["WhatsApp clicks", count("whatsapp_click"), "Times WhatsApp was opened — not messages sent or bookings"],
    ["Team handovers", count("handover")],
    ["Plan additions", count("plan_added")],
    ["AI replies", count("ai_reply")],
    ["Fallback replies", count("ai_fallback"), "AI unavailable, over a limit or errored"],
  ];

  const quickText = cfg.quickReplies.map((q) => [q.label, q.action, q.action === "message" ? q.message : ""].filter(Boolean).join(" | ")).join("\n");
  const faqText = cfg.faqs.map((f) => `${f.q} | ${f.a}`).join("\n");

  return (
    <>
      <PageTitle title="AI Concierge" sub={`Website chat assistant. Figures cover the last ${DAYS} days.`} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([k, v, hint]) => (
          <Card key={k}>
            <p className="text-xs uppercase tracking-[0.12em] text-olive">{k}</p>
            <p className="mt-2 font-display text-4xl text-forest">{v}</p>
            {hint && <p className="mt-1 text-xs text-olive">{hint}</p>}
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl">Chatbot enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm underline underline-offset-4">All enquiries</Link>
          </div>
          {chatEnquiries.length === 0 ? (
            <p className="mt-4 text-olive">No enquiries from the concierge yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {chatEnquiries.slice(0, 10).map((e) => (
                <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 text-sm">
                  <Link href={`/admin/enquiries/${e.id}`} className="font-medium underline-offset-4 hover:underline">{e.id}</Link>
                  <span>{e.name}</span>
                  <span className="text-olive">{e.services.map((s) => getService(s.slug)?.shortName ?? s.slug).join(", ") || "General"}</span>
                  <span className="ml-auto text-olive">{fmtDate(e.createdAt)}</span>
                  <StatusBadge s={e.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="font-display text-2xl">Popular requests</h2>
          {popular.length === 0 ? (
            <p className="mt-4 text-olive">No data yet.</p>
          ) : (
            <ol className="mt-4 space-y-2 text-sm">
              {popular.map(([slug, n]) => (
                <li key={slug} className="flex justify-between gap-4"><span>{getService(slug)?.name ?? slug}</span><span className="text-olive">{n}</span></li>
              ))}
            </ol>
          )}
        </Card>
      </div>

      <Card className="mt-8">
        <h2 className="font-display text-2xl">AI provider</h2>
        <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm md:grid-cols-[200px_1fr]">
          <dt className="text-olive">Anthropic API key</dt>
          <dd>{ai.apiKey ? "Configured on the server" : "Not configured — the concierge runs in rule-based mode (no AI costs)"}</dd>
          <dt className="text-olive">Model</dt>
          <dd>{ai.model}</dd>
          <dt className="text-olive">AI replies today (this server)</dt>
          <dd>{dailyUsage()} of {cfg.limits.dailyAiMessages}</dd>
          <dt className="text-olive">Conversation storage</dt>
          <dd>Off. Chats live only in the guest&apos;s browser tab. S7 stores enquiries the guest submits and anonymous counters (event type, service, time) — never message text, IP addresses or contact details.</dd>
        </dl>
        <p className="mt-3 text-xs text-olive">The key and model are set with the ANTHROPIC_API_KEY and ANTHROPIC_MODEL environment variables on the hosting platform; they are never sent to the browser.</p>
      </Card>

      <ActionForm action={saveConciergeAction} submit="Save AI Concierge settings" disabled={!editable} className="mt-8 space-y-6">
        {!editable && <p className="text-sm text-olive">Only the owner can change these settings.</p>}
        <Card>
          <h2 className="font-display text-2xl">Status</h2>
          <div className="mt-4 space-y-3 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" name="enabled" defaultChecked={cfg.enabled} /> Show the concierge on the website</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="aiEnabled" defaultChecked={cfg.aiEnabled} /> Use AI replies when an API key is configured (otherwise rule-based replies only)</label>
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">Contact details used by the concierge</h2>
          <p className="mt-1 text-sm text-olive">These are the same contact details shown across the website. Leave a field empty to hide that option — never enter a placeholder number.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div><label className={labelCls} htmlFor="whatsapp">WhatsApp number (country code, digits only)</label><input id="whatsapp" name="whatsapp" defaultValue={settings.contact.whatsapp} inputMode="numeric" placeholder="9198…" className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="phone">Telephone</label><input id="phone" name="phone" defaultValue={settings.contact.phone} placeholder="+91 …" className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="email">Email</label><input id="email" name="email" type="email" defaultValue={settings.contact.email} className={inputCls} /></div>
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">Messages</h2>
          <div className="mt-4 grid gap-4">
            <div><label className={labelCls} htmlFor="welcome">Welcome message</label><textarea id="welcome" name="welcome" rows={5} defaultValue={cfg.welcome} className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="teaser">Welcome bubble (shown once per visit after ~8 seconds)</label><input id="teaser" name="teaser" defaultValue={cfg.teaser} maxLength={80} className={inputCls} /></div>
            <div>
              <label className={labelCls} htmlFor="quickReplies">Quick replies — one per line: Label | action | message</label>
              <textarea id="quickReplies" name="quickReplies" rows={9} defaultValue={quickText} className={`${inputCls} font-mono text-sm`} />
              <p className="mt-1 text-xs text-olive">Actions: <code>message</code> (sends the message text), <code>services</code>, <code>plan</code>, <code>handover</code>, <code>whatsapp</code>.</p>
            </div>
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">Knowledge</h2>
          <p className="mt-1 text-sm text-olive">Services, offerings and their FAQs come from the Services section automatically. Add only extra, verified facts here — the concierge treats them as approved information.</p>
          <div className="mt-4 grid gap-4">
            <div>
              <label className={labelCls} htmlFor="faqs">Additional FAQs — one per line: Question | Answer</label>
              <textarea id="faqs" name="faqs" rows={6} defaultValue={faqText} className={`${inputCls} font-mono text-sm`} />
            </div>
            <div>
              <label className={labelCls} htmlFor="businessInfo">Business information</label>
              <textarea id="businessInfo" name="businessInfo" rows={5} defaultValue={cfg.businessInfo} maxLength={3000} placeholder="e.g. office hours, languages spoken, regions served. Do not add prices or offers unless they are current and approved." className={inputCls} />
            </div>
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">AI usage limits</h2>
          <p className="mt-1 text-sm text-olive">When a limit is reached the concierge continues in rule-based mode. Also set a monthly spend limit in the Anthropic Console.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div><label className={labelCls} htmlFor="dailyAiMessages">AI replies per day</label><input id="dailyAiMessages" name="dailyAiMessages" type="number" min={0} max={100000} defaultValue={cfg.limits.dailyAiMessages} className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="perConversation">Guest messages per conversation</label><input id="perConversation" name="perConversation" type="number" min={1} max={200} defaultValue={cfg.limits.perConversation} className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="perIpPer10Min">AI requests per visitor / 10 min</label><input id="perIpPer10Min" name="perIpPer10Min" type="number" min={1} max={500} defaultValue={cfg.limits.perIpPer10Min} className={inputCls} /></div>
          </div>
        </Card>
      </ActionForm>
    </>
  );
}
