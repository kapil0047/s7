import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@supabase/ssr";
import { env, supabaseConfigured } from "./env";
import { serviceClient } from "./store/supabase";

export type Role = "owner" | "manager" | "viewer";
export type AdminUser = { email: string; role: Role; mode: "supabase" | "local" };

export const can = {
  view: (u: AdminUser) => Boolean(u),
  editEnquiries: (u: AdminUser) => u.role === "owner" || u.role === "manager",
  editContent: (u: AdminUser) => u.role === "owner",
};

const LOCAL_COOKIE = "s7_admin";
const MAX_AGE = 60 * 60 * 12;

/* ── local (single-admin) sessions, HMAC-signed ── */
async function hmac(data: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.sessionSecret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return Buffer.from(sig).toString("base64url");
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
export const localAuthConfigured = () => Boolean(env.adminEmail && env.adminPassword && env.sessionSecret.length >= 32);

export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* called from a Server Component — safe to ignore */
        }
      },
    },
  });
}

export async function signIn(email: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (supabaseConfigured()) {
    const sb = await supabaseServer();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error || !data.user) return { ok: false, error: "Those details were not recognised." };
    const { data: profile } = await serviceClient().from("admin_profiles").select("role").eq("user_id", data.user.id).maybeSingle();
    if (!profile) {
      await sb.auth.signOut();
      return { ok: false, error: "This account does not have dashboard access." };
    }
    return { ok: true };
  }
  if (!localAuthConfigured()) return { ok: false, error: "Admin login is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET." };
  const okEmail = safeEqual(email.trim().toLowerCase(), env.adminEmail.toLowerCase());
  const okPass = safeEqual(password, env.adminPassword);
  if (!okEmail || !okPass) return { ok: false, error: "Those details were not recognised." };
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = Buffer.from(JSON.stringify({ email: env.adminEmail, exp })).toString("base64url");
  (await cookies()).set(LOCAL_COOKIE, `${payload}.${await hmac(payload)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE,
  });
  return { ok: true };
}

export async function signOut() {
  if (supabaseConfigured()) await (await supabaseServer()).auth.signOut();
  (await cookies()).delete(LOCAL_COOKIE);
}

export async function getAdmin(): Promise<AdminUser | null> {
  if (supabaseConfigured()) {
    const sb = await supabaseServer();
    const { data } = await sb.auth.getUser();
    if (!data.user) return null;
    const { data: profile } = await serviceClient().from("admin_profiles").select("role").eq("user_id", data.user.id).maybeSingle();
    if (!profile) return null;
    return { email: data.user.email ?? "", role: profile.role as Role, mode: "supabase" };
  }
  if (!localAuthConfigured()) return null;
  const raw = (await cookies()).get(LOCAL_COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig || !safeEqual(sig, await hmac(payload))) return null;
  try {
    const { email, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (typeof exp !== "number" || exp < Date.now()) return null;
    return { email, role: "owner", mode: "local" };
  } catch {
    return null;
  }
}

export async function requireAdmin(check?: (u: AdminUser) => boolean) {
  const u = await getAdmin();
  if (!u) redirect("/admin/login");
  if (check && !check(u)) redirect("/admin?denied=1");
  return u;
}
