import { cn } from "@/lib/utils";

/** Original S7 wordmark: high-contrast serif "S7", fine champagne rule, tracked sub-line. */
export function Logo({ className, tone = "dark", compact = false }: { className?: string; tone?: "dark" | "light"; compact?: boolean }) {
  const color = tone === "dark" ? "text-forest" : "text-ivory";
  return (
    <span className={cn("inline-flex items-center gap-3 leading-none", color, className)}>
      <span className="font-display text-[2.1rem] tracking-[-0.04em] leading-none" style={{ fontWeight: 500 }}>
        S<span className="italic text-champagne">7</span>
      </span>
      {!compact && (
        <span className="flex items-center gap-3">
          <span aria-hidden className="h-7 w-px bg-champagne/70" />
          <span className="text-[0.6rem] font-semibold leading-[1.5] tracking-[0.28em] uppercase">
            Hospitality
            <br />
            Services
          </span>
        </span>
      )}
    </span>
  );
}

export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <rect x="1" y="1" width="118" height="118" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
      <rect x="7" y="7" width="106" height="106" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.35" />
      <text x="60" y="80" textAnchor="middle" fill="currentColor" style={{ font: "500 58px var(--font-display)", letterSpacing: "-3px" }}>
        S<tspan fontStyle="italic">7</tspan>
      </text>
    </svg>
  );
}
