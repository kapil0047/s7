export function Arrow({ className = "", size = 18, dir = "right" }: { className?: string; size?: number; dir?: "right" | "left" | "up" | "down" | "upRight" }) {
  const rot = { right: 0, left: 180, up: -90, down: 90, upRight: -45 }[dir];
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 30 18" fill="none" aria-hidden="true" className={className} style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M0 9h28M20 1l8 8-8 8" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
