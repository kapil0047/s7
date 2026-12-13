import "server-only";
import { cache } from "react";
import { defaultContact, type ContactSettings } from "@/content/site";
import { services as baseServices, type Service } from "@/content/services";
import { experiences as baseExperiences, type Experience } from "@/content/experiences";
import { defaultGallery, type GalleryCategory } from "@/content/gallery";
import { images, type ImageKey } from "@/content/images";
import { tryGetStore } from "./store";

export type Testimonial = { id: string; quote: string; author: string; context: string; published: boolean };
export type SiteSettings = {
  contact: ContactSettings;
  homepage: { heroLabel: string; heroText: string; introBody: string };
  seo: { defaultTitle: string; defaultDescription: string };
  testimonials: Testimonial[];
};
export type ServiceOverride = { published?: boolean; tagline?: string; short?: string; hiddenSubServices?: string[] };
export type ExperienceOverride = { published?: boolean; summary?: string; title?: string };
export type GalleryEntry = { id: string; src: string; alt: string; caption: string; category: GalleryCategory; credit?: string; published: boolean };
export type Availability = { blockedDates: string[]; timeSlots: string[]; note: string };

export const defaultSettings: SiteSettings = {
  contact: defaultContact,
  homepage: {
    heroLabel: "S7 Hospitality Services — India",
    heroText: "All hospitality services under one roof. From private stays and curated journeys to celebrations and professional hotel management.",
    introBody:
      "From a private villa overlooking the lake to a celebration planned down to the last detail, S7 brings the many parts of hospitality together through one dedicated team.",
  },
  seo: {
    defaultTitle: "S7 Hospitality Services — The art of a well-hosted life",
    defaultDescription:
      "Luxury accommodation, curated travel, transport, dining, weddings, experiences, wellness, concierge, corporate hospitality and hotel management — all under one roof.",
  },
  testimonials: [],
};

async function read<T>(key: string): Promise<T | null> {
  const store = tryGetStore();
  if (!store) return null;
  try {
    return await store.getContent<T>(key);
  } catch (err) {
    console.error(`[cms] could not read "${key}":`, err);
    return null;
  }
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const s = await read<Partial<SiteSettings>>("settings");
  // Empty strings in saved contact settings fall back to environment defaults.
  const contact = { ...defaultSettings.contact };
  for (const [k, v] of Object.entries(s?.contact ?? {})) if (v) (contact as Record<string, string>)[k] = String(v);
  return {
    contact,
    homepage: { ...defaultSettings.homepage, ...(s?.homepage ?? {}) },
    seo: { ...defaultSettings.seo, ...(s?.seo ?? {}) },
    testimonials: s?.testimonials ?? [],
  };
});

export const getServiceOverrides = cache(async () => (await read<Record<string, ServiceOverride>>("services")) ?? {});

export const getServices = cache(async (opts: { includeHidden?: boolean } = {}): Promise<(Service & { published: boolean })[]> => {
  const ov = await getServiceOverrides();
  return baseServices
    .map((s) => {
      const o = ov[s.slug] ?? {};
      return {
        ...s,
        tagline: o.tagline || s.tagline,
        short: o.short || s.short,
        subServices: s.subServices.filter((x) => !(o.hiddenSubServices ?? []).includes(x.name)),
        published: o.published !== false,
      };
    })
    .filter((s) => opts.includeHidden || s.published);
});

export const getPublishedService = async (slug: string) => (await getServices()).find((s) => s.slug === slug) ?? null;

export const getExperiences = cache(async (opts: { includeHidden?: boolean } = {}): Promise<(Experience & { published: boolean })[]> => {
  const ov = (await read<Record<string, ExperienceOverride>>("experiences")) ?? {};
  return baseExperiences
    .map((e) => {
      const o = ov[e.slug] ?? {};
      return { ...e, title: o.title || e.title, summary: o.summary || e.summary, published: o.published !== false };
    })
    .filter((e) => opts.includeHidden || e.published);
});

export const defaultGalleryEntries = (): GalleryEntry[] =>
  defaultGallery.map((g) => ({
    id: g.image,
    src: images[g.image as ImageKey].src,
    alt: images[g.image as ImageKey].alt,
    caption: g.caption,
    category: g.category,
    credit: images[g.image as ImageKey].credit,
    published: true,
  }));

export const getGallery = cache(async (opts: { includeHidden?: boolean } = {}) => {
  const saved = await read<GalleryEntry[]>("gallery");
  const list = saved && saved.length ? saved : defaultGalleryEntries();
  return list.filter((g) => opts.includeHidden || g.published);
});

export const getAvailability = cache(
  async (): Promise<Availability> =>
    (await read<Availability>("availability")) ?? {
      blockedDates: [],
      timeSlots: ["Morning (8–12)", "Afternoon (12–4)", "Evening (4–8)", "Night (after 8)", "Flexible"],
      note: "",
    },
);
