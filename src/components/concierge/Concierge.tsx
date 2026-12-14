"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappUrl } from "@/lib/concierge/whatsapp";
import { BellIcon, WhatsAppIcon } from "./icons";
import { track } from "./track";

// The chat window (and everything it needs) loads only when a guest opens it.
const ConciergeWindow = dynamic(() => import("./ConciergeWindow"), { ssr: false });
const preload = () => void import("./ConciergeWindow");

const TEASER_KEY = "s7-concierge-teaser";

export function Concierge({ whatsapp, teaser }: { whatsapp: string; teaser: string }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false); // window has been opened at least once
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTeaser, setShowTeaser] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 500);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // A single, dismissible welcome bubble per browser session, ~8 seconds after arrival. Never auto-opens the chat.
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(TEASER_KEY) === "1";
    } catch {}
    if (seen) return;
    const t = window.setTimeout(() => {
      setShowTeaser(true);
      try {
        sessionStorage.setItem(TEASER_KEY, "1");
      } catch {}
    }, 8000);
    return () => window.clearTimeout(t);
  }, []);

  const openChat = useCallback(() => {
    setShowTeaser(false);
    setMounted(true);
    setOpen(true);
  }, []);
  const closeChat = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  // On phones the sticky "Make an Enquiry" bar appears after scrolling; sit above it.
  const enquireBar = scrolled && !pathname.startsWith("/enquire") && !pathname.startsWith("/enquiry-success");
  const wa = whatsappUrl(whatsapp, DEFAULT_WHATSAPP_MESSAGE);

  return (
    <>
      <div
        className={cn(
          "fixed right-4 z-40 flex flex-col items-end gap-3 transition-[bottom,opacity] duration-500 ease-[var(--ease-luxe)] md:bottom-8 md:right-8",
          enquireBar ? "bottom-[calc(84px+env(safe-area-inset-bottom))]" : "bottom-[calc(16px+env(safe-area-inset-bottom))]",
          open && "pointer-events-none opacity-0 max-md:invisible",
        )}
        data-concierge-launcher
      >
        {showTeaser && !open && (
          <div className="concierge-pop relative mr-1 flex max-w-[260px] items-start gap-3 border border-champagne/40 bg-ivory py-3 pl-4 pr-2 text-charcoal shadow-[0_12px_32px_-12px_rgba(11,33,28,0.35)]" role="status">
            <button type="button" onClick={openChat} className="text-left font-display text-[1.15rem] leading-snug text-forest">
              {teaser}
            </button>
            <button type="button" onClick={() => setShowTeaser(false)} aria-label="Dismiss message" className="grid h-7 w-7 shrink-0 place-items-center text-olive transition-colors hover:text-charcoal">
              <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.2" /></svg>
            </button>
          </div>
        )}
        {wa && scrolled && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click")}
            aria-label="Chat with S7 on WhatsApp"
            className="mr-[9px] grid h-10 w-10 place-items-center rounded-full border border-champagne/50 bg-ivory text-forest shadow-[0_6px_18px_-8px_rgba(11,33,28,0.4)] transition-colors hover:bg-sand md:mr-[10px]"
          >
            <WhatsAppIcon className="h-[18px] w-[18px]" />
          </a>
        )}
        <button
          ref={launcherRef}
          type="button"
          onClick={openChat}
          onPointerEnter={preload}
          onFocus={preload}
          aria-label="Open S7 Concierge chat"
          aria-haspopup="dialog"
          aria-expanded={open}
          className="group grid h-[54px] w-[54px] place-items-center rounded-full border border-champagne/70 bg-forest text-champagne shadow-[0_10px_28px_-10px_rgba(11,33,28,0.55)] transition-[transform,box-shadow,border-color] duration-300 ease-[var(--ease-luxe)] hover:-translate-y-0.5 hover:border-champagne hover:shadow-[0_14px_32px_-10px_rgba(11,33,28,0.6)] focus-visible:outline-offset-4 md:h-[60px] md:w-[60px] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          <BellIcon className="h-[26px] w-[26px] md:h-7 md:w-7" />
        </button>
      </div>
      {mounted && <ConciergeWindow open={open} onClose={closeChat} />}
    </>
  );
}
