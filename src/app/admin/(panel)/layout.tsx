import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { storageMode } from "@/lib/env";
import { logoutAction } from "../actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { Logo } from "@/components/ui/Logo";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const mode = storageMode();
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[260px_1fr]">
      <aside className="bg-forest text-ivory lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center justify-between px-6 py-6 lg:block">
          <Link href="/admin" aria-label="Dashboard home"><Logo tone="light" /></Link>
          <p className="hidden text-xs text-ivory/50 lg:mt-3 lg:block">Hospitality dashboard</p>
        </div>
        <AdminNav />
        <div className="hidden px-6 py-6 text-xs text-ivory/60 lg:absolute lg:bottom-0 lg:block">
          <p className="truncate">{user.email}</p>
          <p className="mt-1 capitalize">Role: {user.role}</p>
          <form action={logoutAction} className="mt-3"><button className="underline underline-offset-4">Sign out</button></form>
          <Link href="/" className="mt-2 block underline underline-offset-4" target="_blank">View website ↗</Link>
        </div>
      </aside>
      <div className="min-w-0">
        {mode === "local" && (
          <p className="border-b border-champagne/40 bg-champagne/15 px-6 py-2 text-xs">Local storage mode — data is saved to <code>/data</code> on this machine. Configure Supabase for production.</p>
        )}
        <main className="px-5 py-8 md:px-10 md:py-10">{children}</main>
        <form action={logoutAction} className="px-5 pb-8 lg:hidden"><button className="text-sm underline">Sign out ({user.email})</button></form>
      </div>
    </div>
  );
}
