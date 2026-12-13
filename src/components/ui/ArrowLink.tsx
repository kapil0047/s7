import Link from "next/link";
import { Arrow } from "./Arrow";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ivory" | "ghost-light" | "ghost-dark" | "champagne";
export function Button({ href, children, variant = "primary", className, arrow = true, external }: { href: string; children: React.ReactNode; variant?: Variant; className?: string; arrow?: boolean; external?: boolean }) {
  const cls = cn("btn", `btn-${variant}`, className);
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <Arrow size={20} />}
    </>
  );
  return external ? (
    <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

export function TextLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-3 py-2 text-[0.8rem] font-semibold uppercase tracking-[0.16em]", className)}>
      <span className="link-underline pb-1">{children}</span>
      <Arrow size={20} className="transition-transform duration-300 ease-[var(--ease-luxe)] group-hover:translate-x-1" />
    </Link>
  );
}
