"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { can, requireAdmin, signIn, signOut } from "@/lib/auth";
import { getStore } from "@/lib/store";
import { ENQUIRY_STATUSES } from "@/lib/enquiry-schema";
import { getAvailability, getGallery, getSettings, type ExperienceOverride, type GalleryEntry, type ServiceOverride, type SiteSettings, type Testimonial } from "@/lib/cms";
import { galleryCategories } from "@/content/gallery";
import { getService } from "@/content/services";
import { defaultConcierge, normaliseConcierge } from "@/lib/concierge/settings";

export type ActionState = { ok?: boolean; error?: string; message?: string };

const str = (v: FormDataEntryValue | null, max = 2000) => String(v ?? "").trim().slice(0, max);
const revalidateSite = () => revalidatePath("/", "layout");

/* ── auth ── */
export async function loginAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const r = await signIn(str(fd.get("email"), 200), String(fd.get("password") ?? ""));
  if (!r.ok) return { error: r.error };
  redirect("/admin");
}
export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}

/* ── enquiries ── */
export async function updateEnquiryAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireAdmin(can.editEnquiries);
  const id = str(fd.get("id"), 40);
  const status = z.enum(ENQUIRY_STATUSES).optional().safeParse(str(fd.get("status")) || undefined);
  const note = str(fd.get("note"), 3000);
  if (!status.success) return { error: "Invalid status." };
  await getStore().updateEnquiry(id, { status: status.data, note: note ? { by: u.email, text: note } : undefined });
  revalidatePath("/admin", "layout");
  return { ok: true, message: note ? "Note added." : "Status updated." };
}

/* ── services ── */
export async function saveServiceAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireAdmin(can.editContent);
  const slug = str(fd.get("slug"), 80);
  const base = getService(slug);
  if (!base) return { error: "Unknown service." };
  const store = getStore();
  const all = (await store.getContent<Record<string, ServiceOverride>>("services")) ?? {};
  const visible = fd.getAll("sub").map(String);
  all[slug] = {
    published: fd.get("published") === "on",
    tagline: str(fd.get("tagline"), 160) || undefined,
    short: str(fd.get("short"), 400) || undefined,
    hiddenSubServices: base.subServices.map((s) => s.name).filter((n) => !visible.includes(n)),
  };
  await store.setContent("services", all, u.email);
  revalidateSite();
  return { ok: true, message: `${base.name} saved.` };
}

/* ── experiences ── */
export async function saveExperienceAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireAdmin(can.editContent);
  const slug = str(fd.get("slug"), 80);
  const store = getStore();
  const all = (await store.getContent<Record<string, ExperienceOverride>>("experiences")) ?? {};
  all[slug] = { published: fd.get("published") === "on", title: str(fd.get("title"), 120) || undefined, summary: str(fd.get("summary"), 400) || undefined };
  await store.setContent("experiences", all, u.email);
  revalidateSite();
  return { ok: true, message: "Experience saved." };
}

/* ── gallery ── */
export async function saveGalleryItemAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireAdmin(can.editContent);
  const id = str(fd.get("id"), 120);
  const list = await getGallery({ includeHidden: true });
  const idx = list.findIndex((g) => g.id === id);
  if (idx < 0) return { error: "Item not found." };
  if (fd.get("delete") === "1") list.splice(idx, 1);
  else {
    const cat = str(fd.get("category"), 40);
    list[idx] = {
      ...list[idx],
      caption: str(fd.get("caption"), 160) || list[idx].caption,
      alt: str(fd.get("alt"), 200) || list[idx].alt,
      category: (galleryCategories as readonly string[]).includes(cat) ? (cat as GalleryEntry["category"]) : list[idx].category,
      published: fd.get("published") === "on",
    };
  }
  await getStore().setContent("gallery", list, u.email);
  revalidateSite();
  return { ok: true, message: "Gallery updated." };
}

export async function addGalleryItemAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireAdmin(can.editContent);
  const store = getStore();
  const file = fd.get("file");
  let src = str(fd.get("src"), 500);
  if (file instanceof File && file.size > 0) {
    if (!store.uploadMedia) return { error: "File uploads need Supabase Storage. Locally, place the image in /public/images and enter its path instead." };
    if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) return { error: "Please upload a JPEG, PNG, WebP or AVIF image." };
    if (file.size > 12 * 1024 * 1024) return { error: "Images must be under 12 MB." };
    src = await store.uploadMedia(file);
  }
  if (!src || !(src.startsWith("/images/") || src.startsWith("https://"))) return { error: "Provide an image file, or a path beginning with /images/." };
  const alt = str(fd.get("alt"), 200);
  if (!alt) return { error: "Please describe the image (alt text) for accessibility." };
  const cat = str(fd.get("category"), 40);
  const list = await getGallery({ includeHidden: true });
  list.unshift({ id: `g-${Date.now()}`, src, alt, caption: str(fd.get("caption"), 160) || alt, category: ((galleryCategories as readonly string[]).includes(cat) ? cat : "Stays") as GalleryEntry["category"], published: true });
  await store.setContent("gallery", list, u.email);
  revalidateSite();
  return { ok: true, message: "Image added." };
}

/* ── availability ── */
export async function saveAvailabilityAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireAdmin(can.editEnquiries);
  const current = await getAvailability();
  const op = str(fd.get("op"), 20);
  let blocked = [...current.blockedDates];
  if (op === "block") {
    const from = str(fd.get("from"), 10);
    const to = str(fd.get("to"), 10) || from;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || to < from) return { error: "Choose a valid date range." };
    for (let d = new Date(from + "T00:00:00Z"); d.toISOString().slice(0, 10) <= to; d.setUTCDate(d.getUTCDate() + 1)) blocked.push(d.toISOString().slice(0, 10));
  } else if (op === "unblock") blocked = blocked.filter((d) => d !== str(fd.get("date"), 10));
  else if (op === "slots") {
    const slots = str(fd.get("slots"), 1000).split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12);
    await getStore().setContent("availability", { ...current, timeSlots: slots.length ? slots : current.timeSlots, note: str(fd.get("note"), 300) }, u.email);
    revalidateSite();
    return { ok: true, message: "Time slots saved." };
  }
  blocked = Array.from(new Set(blocked)).sort().filter((d) => d >= new Date().toISOString().slice(0, 10));
  await getStore().setContent("availability", { ...current, blockedDates: blocked }, u.email);
  revalidateSite();
  return { ok: true, message: "Availability updated." };
}

/* ── settings ── */
export async function saveSettingsAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireAdmin(can.editContent);
  const current = await getSettings();
  const url = (v: string) => (v && !/^https:\/\//.test(v) ? null : v);
  const contact = {
    phone: str(fd.get("phone"), 40),
    email: str(fd.get("email"), 200),
    whatsapp: str(fd.get("whatsapp"), 20).replace(/\D/g, ""),
    address: str(fd.get("address"), 400),
    hours: str(fd.get("hours"), 200),
    instagram: url(str(fd.get("instagram"), 300)),
    facebook: url(str(fd.get("facebook"), 300)),
    linkedin: url(str(fd.get("linkedin"), 300)),
  };
  if (contact.instagram === null || contact.facebook === null || contact.linkedin === null) return { error: "Social links must start with https://" };
  if (contact.email && !z.string().email().safeParse(contact.email).success) return { error: "Please enter a valid email address." };
  const next: SiteSettings = {
    ...current,
    contact: contact as SiteSettings["contact"],
    homepage: { heroLabel: str(fd.get("heroLabel"), 80) || current.homepage.heroLabel, heroText: str(fd.get("heroText"), 300) || current.homepage.heroText, introBody: str(fd.get("introBody"), 600) || current.homepage.introBody },
    seo: { defaultTitle: str(fd.get("seoTitle"), 70) || current.seo.defaultTitle, defaultDescription: str(fd.get("seoDescription"), 170) || current.seo.defaultDescription },
  };
  await getStore().setContent("settings", next, u.email);
  revalidateSite();
  return { ok: true, message: "Settings saved." };
}

export async function saveTestimonialAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireAdmin(can.editContent);
  const current = await getSettings();
  const id = str(fd.get("id"), 40);
  let list: Testimonial[] = [...current.testimonials];
  if (fd.get("delete") === "1") list = list.filter((t) => t.id !== id);
  else {
    const t: Testimonial = { id: id || `t-${Date.now()}`, quote: str(fd.get("quote"), 600), author: str(fd.get("author"), 120), context: str(fd.get("context"), 120), published: fd.get("published") === "on" };
    if (!t.quote || !t.author) return { error: "Quote and author are required." };
    list = id ? list.map((x) => (x.id === id ? t : x)) : [t, ...list];
  }
  await getStore().setContent("settings", { ...current, testimonials: list }, u.email);
  revalidateSite();
  return { ok: true, message: "Testimonials updated." };
}

/* ── AI Concierge ── */
const QUICK_ACTION_NAMES = ["services", "message", "plan", "handover", "whatsapp"] as const;
export async function saveConciergeAction(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireAdmin(can.editContent);
  const lines = (v: string) => v.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const quickReplies = lines(str(fd.get("quickReplies"), 4000)).map((l) => {
    const [label = "", action = "message", message = ""] = l.split("|").map((x) => x.trim());
    const a = (QUICK_ACTION_NAMES as readonly string[]).includes(action) ? (action as (typeof QUICK_ACTION_NAMES)[number]) : "message";
    return { label, action: a, message: a === "message" ? message || label : undefined };
  });
  const faqs = lines(str(fd.get("faqs"), 20000)).map((l) => {
    const i = l.indexOf("|");
    return i < 0 ? { q: "", a: "" } : { q: l.slice(0, i).trim(), a: l.slice(i + 1).trim() };
  });
  if (faqs.some((f) => !f.q || !f.a)) return { error: "Each FAQ line needs a question and an answer separated by “|”." };

  const next = normaliseConcierge({
    enabled: fd.get("enabled") === "on",
    aiEnabled: fd.get("aiEnabled") === "on",
    welcome: str(fd.get("welcome"), 600),
    teaser: str(fd.get("teaser"), 80),
    quickReplies,
    faqs,
    businessInfo: str(fd.get("businessInfo"), 3000),
    limits: { dailyAiMessages: Number(fd.get("dailyAiMessages")), perConversation: Number(fd.get("perConversation")), perIpPer10Min: Number(fd.get("perIpPer10Min")) },
  });
  if (!quickReplies.length) next.quickReplies = defaultConcierge.quickReplies;

  // Contact details are shared with the rest of the website (Settings → Contact details).
  const whatsapp = str(fd.get("whatsapp"), 20).replace(/\D/g, "");
  if (whatsapp && (whatsapp.length < 10 || whatsapp.length > 15)) return { error: "WhatsApp number must be 10–15 digits including the country code, e.g. 9198xxxxxxxx." };
  const phone = str(fd.get("phone"), 40);
  const email = str(fd.get("email"), 200);
  if (email && !z.string().email().safeParse(email).success) return { error: "Please enter a valid email address." };
  const current = await getSettings();
  const store = getStore();
  await store.setContent("concierge", next, u.email);
  await store.setContent("settings", { ...current, contact: { ...current.contact, whatsapp, phone, email } }, u.email);
  revalidateSite();
  return { ok: true, message: "AI Concierge settings saved." };
}
