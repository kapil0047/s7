import { brand, siteUrl } from "@/content/site";
import type { SiteSettings } from "@/lib/cms";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function OrganizationJsonLd({ settings }: { settings: SiteSettings }) {
  const c = settings.contact;
  const sameAs = [c.instagram, c.facebook, c.linkedin].filter(Boolean);
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "TravelAgency",
        name: brand.name,
        slogan: brand.tagline,
        description: brand.description,
        url: siteUrl,
        logo: `${siteUrl}/icon.svg`,
        areaServed: "IN",
        ...(c.phone ? { telephone: c.phone } : {}),
        ...(c.email ? { email: c.email } : {}),
        ...(c.address ? { address: c.address } : {}),
        ...(sameAs.length ? { sameAs } : {}),
      }}
    />
  );
}

export function BreadcrumbJsonLd({ items }: { items: { name: string; path: string }[] }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${siteUrl}${it.path}` })),
      }}
    />
  );
}
