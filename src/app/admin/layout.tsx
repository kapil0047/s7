import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · S7 Admin" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-sand text-[0.95rem] text-charcoal">{children}</div>;
}
