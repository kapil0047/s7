import "server-only";

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  mediaBucket: process.env.SUPABASE_MEDIA_BUCKET || "media",
  adminEmail: process.env.ADMIN_EMAIL || "",
  adminPassword: process.env.ADMIN_PASSWORD || "",
  sessionSecret: process.env.ADMIN_SESSION_SECRET || "",
  resendKey: process.env.RESEND_API_KEY || "",
  notifyFrom: process.env.NOTIFY_EMAIL_FROM || "",
  notifyTo: process.env.NOTIFY_EMAIL_TO || "",
  notifyWebhook: process.env.NOTIFY_WEBHOOK_URL || "",
  localStore: process.env.ENQUIRY_LOCAL_STORE === "true" || (process.env.NODE_ENV !== "production" && process.env.ENQUIRY_LOCAL_STORE !== "false"),
};

export const supabaseConfigured = () => Boolean(env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceKey);
export const storageMode = (): "supabase" | "local" | "none" => (supabaseConfigured() ? "supabase" : env.localStore ? "local" : "none");
