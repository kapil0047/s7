"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const items = [
  ["Overview", "/admin"],
  ["Enquiries", "/admin/enquiries"],
  ["Bookings", "/admin/bookings"],
  ["Availability", "/admin/availability"],
  ["Services", "/admin/services"],
  ["Experiences", "/admin/experiences"],
  ["Gallery", "/admin/gallery"],
  ["AI Concierge", "/admin/concierge"],
  ["Settings", "/admin/settings"],
] as const;

export function AdminNav() {
  const p = usePathname();
  return (
    <nav aria-label="Dashboard" className="no-scrollbar flex gap-1 overflow-x-auto px-4 pb-4 lg:block lg:px-3">
      {items.map(([label, href]) => {
        const active = href === "/admin" ? p === href : p.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("block shrink-0 whitespace-nowrap px-3 py-2.5 text-sm transition-colors", active ? "bg-ivory/10 text-champagne" : "text-ivory/80 hover:bg-ivory/5")}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
