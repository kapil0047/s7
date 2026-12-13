import { redirect } from "next/navigation";
import { getAdmin, localAuthConfigured } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/env";
import { LoginForm } from "./LoginForm";
import { Logo } from "@/components/ui/Logo";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  const configured = supabaseConfigured() || localAuthConfigured();
  return (
    <main className="grid min-h-screen place-items-center bg-forest px-5 text-ivory">
      <div className="w-full max-w-md">
        <Logo tone="light" />
        <h1 className="mt-12 font-display text-[2.6rem] leading-tight">Dashboard sign in</h1>
        <p className="mt-2 text-ivory/70">For S7 team members only.</p>
        {configured ? (
          <LoginForm />
        ) : (
          <p className="mt-10 border-l-2 border-champagne pl-4 text-ivory/80">Admin login is not configured yet. Set the Supabase variables, or ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET for local use — see the README.</p>
        )}
        <p className="mt-10 text-xs text-ivory/50">{supabaseConfigured() ? "Authentication: Supabase" : "Authentication: local single-admin mode"}</p>
      </div>
    </main>
  );
}
