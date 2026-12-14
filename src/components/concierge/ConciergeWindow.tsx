"use client";

import Link from "next/link";
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Monogram } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";
import { fallbackRespond, UNAVAILABLE_NOTE } from "@/lib/concierge/fallback";
import type { ConciergePublicConfig, LeadDetails, PlanSuggestion, QuickReply, StreamEvent, UiBlock } from "@/lib/concierge/types";
import { MAX_MESSAGE_CHARS } from "@/lib/concierge/types";
import { CallbackCard, HandoverCard, PlanCard, ServicesCard, SummaryCard, WhatsAppCard, type CardCtx } from "./cards";
import { SendIcon, WhatsAppIcon } from "./icons";
import { track } from "./track";

type Msg = { id: string; role: "user" | "assistant"; text: string; ui: UiBlock[]; at: number };

const DEFAULT_WELCOME =
  "Welcome to S7 Hospitality Services.\n\nI'm your AI concierge, here to help you plan your stay, journey, celebration or special experience.\n\nHow may I assist you today?";

const OFFLINE_CFG: ConciergePublicConfig = {
  enabled: true,
  ai: false,
  welcome: DEFAULT_WELCOME,
  quickReplies: [
    { label: "Explore Our Services", action: "services" },
    { label: "Talk to Our Team", action: "handover" },
  ],
  faqs: [],
  services: [],
  contact: { whatsapp: "", phone: "", email: "" },
  destinations: [],
  timeSlots: [],
  limits: { perConversation: 30 },
};

let seq = 0;
const uid = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;
const welcomeMsg = (text: string): Msg => ({ id: uid(), role: "assistant", text, ui: [], at: Date.now() });
const fmtTime = (t: number) => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = () => typeof window !== "undefined" && !window.matchMedia("(min-width: 768px)").matches;

export default function ConciergeWindow({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [cfg, setCfg] = useState<ConciergePublicConfig | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [details, setDetailsState] = useState<LeadDetails>({});
  const [plan, setPlan] = useState<PlanSuggestion[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState(false);
  const [vv, setVv] = useState<{ h: number; top: number } | null>(null);
  const userTurns = useRef(0);
  const pending = useRef<string | null>(null); // a message typed before the config arrived
  const noted = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef(details);
  detailsRef.current = details;

  /* config + welcome */
  useEffect(() => {
    let live = true;
    track("chat_open");
    fetch("/api/concierge/config")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((c: ConciergePublicConfig) => live && setCfg(c))
      .catch(() => live && setCfg(OFFLINE_CFG));
    return () => {
      live = false;
      abortRef.current?.abort();
    };
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- seed the conversation once the config arrives
    if (cfg && messages.length === 0) setMessages([welcomeMsg(cfg.welcome || DEFAULT_WELCOME)]);
  }, [cfg, messages.length]);

  /* keep the latest message in view */
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion() ? "auto" : "smooth" });
  }, [messages, typing]);

  /* open / close behaviour: focus, Escape, mobile scroll lock and on-screen keyboard */
  useEffect(() => {
    if (!open) return;
    const mobile = isMobile();
    const t = window.setTimeout(() => (mobile ? dialogRef.current?.focus() : inputRef.current?.focus()), 60);
    const prev = document.documentElement.style.overflow;
    if (mobile) document.documentElement.style.overflow = "hidden";
    const vvp = window.visualViewport;
    const onVv = () => (vvp && isMobile() ? setVv({ h: vvp.height, top: vvp.offsetTop }) : setVv(null));
    onVv();
    vvp?.addEventListener("resize", onVv);
    vvp?.addEventListener("scroll", onVv);
    return () => {
      window.clearTimeout(t);
      document.documentElement.style.overflow = prev;
      vvp?.removeEventListener("resize", onVv);
      vvp?.removeEventListener("scroll", onVv);
    };
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !dialogRef.current) return;
    const f = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),textarea,input,select,[tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0];
    const last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const setDetails = useCallback((patch: LeadDetails) => {
    setDetailsState((cur) => {
      const next = { ...cur, ...patch };
      if (patch.services) next.services = Array.from(new Set([...(cur.services ?? []), ...patch.services]));
      return next;
    });
  }, []);

  const addAssistant = useCallback((text: string, ui: UiBlock[] = []) => {
    setMessages((m) => [...m, { id: uid(), role: "assistant", text, ui, at: Date.now() }]);
  }, []);

  const applyUi = useCallback((ui: UiBlock) => {
    if (ui.kind === "plan") setPlan(ui.items);
  }, []);

  /* rule-based reply (no AI configured, AI unavailable, or over its limits) */
  const localReply = useCallback(
    async (text: string, reason?: "unavailable" | "limit" | "error") => {
      const c = cfg ?? OFFLINE_CFG;
      const r = fallbackRespond(text, c, detailsRef.current);
      if (r.details && Object.keys(r.details).length) setDetails(r.details);
      r.ui?.forEach(applyUi);
      if (r.ui?.some((u) => u.kind === "plan")) {
        const p = r.ui.find((u) => u.kind === "plan");
        if (p && p.kind === "plan") track("service_interest", p.items.map((i) => i.slug));
      }
      const prefix = reason && reason !== "unavailable" && !noted.current ? `${UNAVAILABLE_NOTE}\n\n` : "";
      if (prefix) noted.current = true;
      if (!reducedMotion()) {
        setTyping(true);
        await new Promise((res) => setTimeout(res, 550));
        setTyping(false);
      }
      addAssistant(prefix + r.text, r.ui ?? []);
    },
    [cfg, setDetails, applyUi, addAssistant],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.replace(/\s+\n/g, "\n").trim().slice(0, MAX_MESSAGE_CHARS);
      if (!text || busy) return;
      if (!cfg) {
        pending.current = text;
        setInput("");
        setTyping(true);
        return;
      }
      setInput("");
      if (inputRef.current) inputRef.current.style.height = "";
      userTurns.current += 1;
      const userMsg: Msg = { id: uid(), role: "user", text, ui: [], at: Date.now() };
      const history = [...messages, userMsg];
      setMessages(history);
      setBusy(true);

      try {
        if (!cfg.ai) {
          await localReply(text, "unavailable");
          return;
        }
        setTyping(true);
        const ac = new AbortController();
        abortRef.current = ac;
        const res = await fetch("/api/concierge/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history.filter((m) => m.text.trim()).map((m) => ({ role: m.role, content: m.text })),
            details: detailsRef.current,
            userTurns: userTurns.current,
          }),
          signal: ac.signal,
        });
        if (!res.ok || !res.body) {
          setTyping(false);
          await localReply(text, res.status === 404 ? "unavailable" : "error");
          return;
        }

        const id = uid();
        let started = false;
        let fallback: StreamEvent | null = null;
        const ensure = () => {
          if (started) return;
          started = true;
          setTyping(false);
          setMessages((m) => [...m, { id, role: "assistant", text: "", ui: [], at: Date.now() }]);
        };
        const handle = (ev: StreamEvent) => {
          if (ev.t === "text") {
            ensure();
            setMessages((m) => m.map((x) => (x.id === id ? { ...x, text: x.text + ev.v } : x)));
          } else if (ev.t === "ui") {
            ensure();
            applyUi(ev.v);
            setMessages((m) => m.map((x) => (x.id === id ? { ...x, ui: [...x.ui, ev.v] } : x)));
          } else if (ev.t === "details") setDetails(ev.v);
          else if (ev.t === "fallback") fallback = ev;
        };

        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let nl: number;
          while ((nl = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, nl).trim();
            buf = buf.slice(nl + 1);
            if (!line) continue;
            try {
              handle(JSON.parse(line) as StreamEvent);
            } catch {}
          }
        }
        setTyping(false);
        const fb = fallback as StreamEvent | null;
        if (fb && fb.t === "fallback") await localReply(text, fb.reason);
        else if (!started) await localReply(text, "error");
        else setMessages((m) => m.map((x) => (x.id === id ? { ...x, text: x.text.trim() } : x)));
      } catch (err) {
        setTyping(false);
        if ((err as Error)?.name !== "AbortError") await localReply(text, "error");
      } finally {
        abortRef.current = null;
        setBusy(false);
      }
    },
    [busy, cfg, messages, localReply, applyUi, setDetails],
  );

  // send a message typed while the concierge was still loading
  useEffect(() => {
    if (!cfg || !messages.length || !pending.current) return;
    const p = pending.current;
    pending.current = null;
    void send(p);
  }, [cfg, messages.length, send]);

  const pushCard = useCallback(
    (kind: "summary" | "whatsapp" | "callback" | "handover" | "services", text?: string) => {
      const copy: Record<typeof kind, string> = {
        summary: "Of course. Please review your details below. Our team will reply with a personalised proposal — this is an enquiry, not a confirmed booking.",
        whatsapp: "Here is your message for our team. You can edit it before opening WhatsApp.",
        callback: "Certainly. Please share the best number and time to reach you.",
        handover: "Certainly. You can connect directly with our hospitality team below.",
        services: "We bring ten hospitality services together under one roof. Choose any to learn more, or add it to your My S7 Plan.",
      };
      if (kind === "handover") track("handover");
      addAssistant(text ?? copy[kind], [{ kind }]);
    },
    [addAssistant],
  );

  const quick = (q: QuickReply) => {
    if (busy) return;
    if (q.action === "message") return void send(q.message || q.label);
    setMessages((m) => [...m, { id: uid(), role: "user", text: q.label, ui: [], at: Date.now() }]);
    if (q.action === "services") pushCard("services");
    else if (q.action === "handover") pushCard("handover");
    else if (q.action === "whatsapp") pushCard("whatsapp");
    else if (q.action === "plan") {
      if (plan.length) addAssistant("Here is the plan we have drafted so far.", [{ kind: "plan", items: plan }]);
      else addAssistant("Tell me what you are planning — for example, “a stay in Udaipur with an airport pickup and a candlelight dinner” — and I will draft your My S7 Plan. You can also add services directly below.", [{ kind: "services" }]);
    }
  };

  const clear = () => {
    abortRef.current?.abort();
    setMessages(cfg ? [welcomeMsg(cfg.welcome || DEFAULT_WELCOME)] : []);
    setDetailsState({});
    setPlan([]);
    setInput("");
    setTyping(false);
    userTurns.current = 0;
    noted.current = false;
    inputRef.current?.focus();
  };

  const onSubmitted = useCallback(
    (id: string, d: LeadDetails) => {
      const by = d.contactMethod ?? "WhatsApp";
      addAssistant(`Thank you${d.name ? `, ${d.name.split(" ")[0]}` : ""}. Your request has been received — your reference is **${id}**. Our team will review it and contact you by ${by.toLowerCase() === "phone call" ? "phone" : by}. Please note this is an enquiry, not a confirmed booking.`);
    },
    [addAssistant],
  );

  const c = cfg ?? OFFLINE_CFG;
  const ctx: CardCtx = {
    cfg: c,
    details,
    setDetails,
    plan,
    setPlan,
    push: pushCard,
    say: addAssistant,
    closeOnMobile: () => isMobile() && onClose(),
    minimise: onClose,
  };
  const hasUserTurn = messages.some((m) => m.role === "user");
  const chips: QuickReply[] = hasUserTurn
    ? [
        { label: "View All Services", action: "services" },
        { label: "Request a Quotation", action: "message", message: "I'd like to request a quotation." },
        { label: "Talk to Our Team", action: "handover" },
      ]
    : [...c.quickReplies, { label: "View All Services", action: "services" } as QuickReply].filter((q, i, a) => a.findIndex((x) => x.label === q.label) === i);

  const style: React.CSSProperties | undefined = vv ? { height: vv.h, top: vv.top } : undefined;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="s7c-title"
      tabIndex={-1}
      onKeyDown={onKeyDown}
      hidden={!open}
      style={style}
      className={cn(
        "concierge-window fixed z-[65] flex flex-col overflow-hidden bg-ivory text-charcoal outline-none",
        "inset-x-0 top-0 h-[100dvh]",
        "md:inset-auto md:bottom-8 md:right-8 md:top-auto md:h-[min(660px,calc(100dvh-64px))] md:w-[410px] md:border md:border-champagne/40 md:shadow-[0_24px_60px_-20px_rgba(11,33,28,0.45)]",
      )}
    >
      {/* header */}
      <div className="flex shrink-0 items-center gap-3 bg-forest px-4 py-3 text-ivory pt-[max(12px,env(safe-area-inset-top))] md:pt-3">
        <Monogram className="h-10 w-10 shrink-0 text-champagne" />
        <div className="min-w-0 flex-1">
          <h2 id="s7c-title" className="font-display text-[1.35rem] leading-none">S7 Concierge</h2>
          <p className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-champagne">AI hospitality assistant</p>
        </div>
        <HeaderBtn label="Clear conversation" onClick={clear}>
          <path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v2.4h2.4" />
        </HeaderBtn>
        <HeaderBtn label="Minimise chat" onClick={onClose} className="max-md:hidden">
          <path d="M3.5 8h9" />
        </HeaderBtn>
        <HeaderBtn label="Close chat" onClick={onClose}>
          <path d="M4 4l8 8M12 4l-8 8" />
        </HeaderBtn>
      </div>

      {/* conversation */}
      <div ref={listRef} role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation" data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
        {!cfg && <p className="py-10 text-center text-sm text-olive">One moment…</p>}
        {messages.map((m, i) => (
          <Fragment key={m.id}>
            <Bubble msg={m}>
              {m.ui.map((u, j) => (
                <Ui key={j} ui={u} ctx={ctx} onSubmitted={onSubmitted} />
              ))}
            </Bubble>
            {i === 0 && (
              <p className="mb-5 mt-1 max-w-[88%] text-[0.7rem] leading-relaxed text-olive">
                {c.ai ? "Automated AI assistant. Your messages are processed by our AI provider to reply and are not saved in a chat history by S7." : "Automated assistant."} Please do not share card details, passwords or one-time codes.{" "}
                <Link href="/privacy-policy" className="underline underline-offset-2" onClick={() => isMobile() && onClose()}>Privacy Policy</Link>
              </p>
            )}
          </Fragment>
        ))}
        {typing && (
          <div className="mb-4 flex" aria-label="S7 Concierge is typing">
            <span className="inline-flex items-center gap-1 border border-line bg-white px-4 py-3">
              {[0, 1, 2].map((d) => (
                <span key={d} className="concierge-dot h-1.5 w-1.5 rounded-full bg-champagne" style={{ animationDelay: `${d * 160}ms` }} />
              ))}
            </span>
          </div>
        )}
      </div>

      {/* suggestions + input */}
      <div className="shrink-0 border-t border-line bg-ivory pb-[max(10px,env(safe-area-inset-bottom))]">
        <div className="flex gap-2 overflow-x-auto px-4 pb-1 pt-3 [scrollbar-width:none]" aria-label="Suggestions" role="group">
          {chips.map((q) => (
            <button key={q.label} type="button" disabled={!cfg || busy} onClick={() => quick(q)} className="shrink-0 border border-champagne/60 bg-white px-3 py-1.5 text-[0.76rem] text-forest transition-colors hover:border-forest hover:bg-sand disabled:opacity-50">
              {q.label}
            </button>
          ))}
        </div>
        <form
          className="flex items-end gap-2 px-4 pt-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <button
            type="button"
            onClick={() => pushCard("whatsapp")}
            disabled={!cfg}
            aria-label="Continue on WhatsApp"
            title="Continue on WhatsApp"
            className="grid h-11 w-11 shrink-0 place-items-center border border-line bg-white text-forest transition-colors hover:border-forest hover:bg-sand disabled:opacity-50"
          >
            <WhatsAppIcon className="h-[18px] w-[18px]" />
          </button>
          <label htmlFor="s7c-input" className="sr-only">Message S7 Concierge</label>
          <textarea
            id="s7c-input"
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={MAX_MESSAGE_CHARS}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send(input);
              }
            }}
            placeholder="Type your message…"
            enterKeyHint="send"
            className="max-h-[120px] min-h-11 flex-1 resize-none border border-line bg-white px-3 py-[10px] text-[16px] leading-snug placeholder:text-olive/70 focus:border-forest focus:outline-none md:text-[0.92rem]"
          />
          <button type="submit" disabled={!input.trim() || busy} aria-label="Send message" className="grid h-11 w-11 shrink-0 place-items-center bg-forest text-ivory transition-colors hover:bg-evergreen disabled:opacity-40">
            <SendIcon className="h-5 w-5" />
          </button>
        </form>
        {input.length > MAX_MESSAGE_CHARS - 150 && <p className="px-4 pt-1 text-right text-[0.7rem] text-olive">{input.length}/{MAX_MESSAGE_CHARS}</p>}
      </div>
    </div>
  );
}

function HeaderBtn({ label, onClick, children, className }: { label: string; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cn("grid h-9 w-9 shrink-0 place-items-center text-ivory/80 transition-colors hover:text-champagne", className)}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

function Bubble({ msg, children }: { msg: Msg; children?: React.ReactNode }) {
  const mine = msg.role === "user";
  if (!msg.text && !children) return null;
  return (
    <div className={cn("concierge-msg mb-4 flex flex-col", mine ? "items-end" : "items-start")}>
      {msg.text && (
        <div className={cn("max-w-[88%] px-4 py-3 text-[0.92rem] leading-relaxed", mine ? "bg-forest text-ivory" : "border border-line bg-white text-charcoal")}>
          <span className="sr-only">{mine ? "You said: " : "S7 Concierge: "}</span>
          <RichText text={msg.text} />
        </div>
      )}
      {children && <div className="w-full max-w-[96%]">{children}</div>}
      <span className="mt-1 px-1 text-[0.62rem] tracking-wide text-olive/80">{fmtTime(msg.at)}</span>
    </div>
  );
}

/** Minimal, safe formatting: paragraphs, "- " bullets, **bold** and links to pages on this site. */
function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        const bullets = lines.every((l) => /^\s*[-•*]\s+/.test(l));
        if (bullets)
          return (
            <ul key={i} className={cn("space-y-1", i && "mt-2.5")}>
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2">
                  <span className="mt-[0.6em] h-1 w-1 shrink-0 bg-champagne" aria-hidden />
                  <span><Inline text={l.replace(/^\s*[-•*]\s+/, "")} /></span>
                </li>
              ))}
            </ul>
          );
        return (
          <p key={i} className={cn(i && "mt-2.5")}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Inline text={l} />
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(\/[^)\s]*\))/g);
  return (
    <>
      {parts.map((p, i) => {
        if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>;
        const link = p.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/);
        if (link && !link[2].startsWith("//"))
          return (
            <Link key={i} href={link[2]} className="underline underline-offset-2">
              {link[1]}
            </Link>
          );
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

function Ui({ ui, ctx, onSubmitted }: { ui: UiBlock; ctx: CardCtx; onSubmitted: (id: string, d: LeadDetails) => void }) {
  switch (ui.kind) {
    case "services":
      return <ServicesCard ctx={ctx} slugs={ui.slugs} />;
    case "plan":
      return <PlanCard ctx={ctx} items={ui.items} />;
    case "summary":
      return <SummaryCard ctx={ctx} onSubmitted={onSubmitted} />;
    case "handover":
      return <HandoverCard ctx={ctx} />;
    case "callback":
      return <CallbackCard ctx={ctx} onSubmitted={onSubmitted} />;
    case "whatsapp":
      return <WhatsAppCard ctx={ctx} />;
    default:
      return null;
  }
}
