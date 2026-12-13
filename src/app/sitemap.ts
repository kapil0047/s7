import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";
import { getExperiences, getServices } from "@/lib/cms";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, experiences] = await Promise.all([getServices(), getExperiences()]);
  const now = new Date();
  const fixed = ["", "/about", "/services", "/experiences", "/gallery", "/contact", "/enquire", "/faq", "/partner-with-us", "/privacy-policy", "/terms", "/cancellation-policy"];
  return [
    ...fixed.map((p) => ({ url: `${siteUrl}${p}`, lastModified: now, changeFrequency: "monthly" as const, priority: p === "" ? 1 : p.startsWith("/privacy") || p.startsWith("/terms") || p.startsWith("/cancel") ? 0.3 : 0.8 })),
    ...services.map((s) => ({ url: `${siteUrl}/services/${s.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...experiences.map((e) => ({ url: `${siteUrl}/experiences/${e.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
