import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { services as baseServices } from "@/content/services";
import { images } from "@/content/images";
import { getPublishedService, getServices } from "@/lib/cms";
import { ServicePage } from "@/components/service/ServicePage";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { brand, siteUrl } from "@/content/site";

export const revalidate = 300;
export const generateStaticParams = () => baseServices.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = await getPublishedService(slug);
  if (!s) return {};
  return {
    title: s.name,
    description: s.metaDescription,
    alternates: { canonical: `/services/${s.slug}` },
    openGraph: { title: `${s.name} · ${brand.name}`, description: s.metaDescription, images: [images[s.hero].src] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [s, all] = await Promise.all([getPublishedService(slug), getServices()]);
  if (!s) notFound();
  return (
    <>
      <ServicePage s={s} all={all} />
      <BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: s.name, path: `/services/${s.slug}` }]} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.name,
          description: s.metaDescription,
          provider: { "@type": "Organization", name: brand.name, url: siteUrl },
          areaServed: "IN",
          url: `${siteUrl}/services/${s.slug}`,
          hasOfferCatalog: { "@type": "OfferCatalog", name: s.name, itemListElement: s.subServices.map((x) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: x.name, description: x.desc } })) },
        }}
      />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: s.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
    </>
  );
}
