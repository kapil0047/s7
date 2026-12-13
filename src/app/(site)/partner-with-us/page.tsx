import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedService } from "@/lib/cms";
import { PageHero } from "@/components/page/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Headline, Label } from "@/components/ui/Headline";
import { ServiceEnquiryForm } from "@/components/service/ServiceEnquiryForm";
import { TextLink } from "@/components/ui/ArrowLink";

export const revalidate = 300;
export const metadata: Metadata = { title: "Business Partnerships", description: "Partner with S7 Hospitality Services — hotel management, sales and marketing, revenue, branding, digital and corporate solutions for hotel owners.", alternates: { canonical: "/partner-with-us" } };

const partners = [
  { t: "Hotel & resort owners", d: "Management, marketing and revenue support to strengthen performance and guest experience." },
  { t: "Heritage properties", d: "Positioning, storytelling and distribution that honour the character of historic homes and palaces." },
  { t: "Boutique stays & homestays", d: "Branding, OTA management and photography to help smaller properties be discovered." },
  { t: "Corporate partners", d: "Structured hospitality and travel arrangements for organisations." },
  { t: "Experience providers", d: "Guides, artists, chefs and operators who share our standards of care." },
];

export default async function PartnerPage() {
  const s = await getPublishedService("hotel-management-marketing");
  if (!s) notFound();
  return (
    <>
      <PageHero label="Business partnerships" title={"Exceptional hospitality\n*begins behind the scenes.*"} intro="We work alongside hotel owners, heritage properties and hospitality businesses to build stronger, more distinctive guest experiences." image="hm-lobby" crumbs={[{ name: "Home", href: "/" }, { name: "Partner With Us" }]} />
      <section className="section-y container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Label index="01">Who we partner with</Label>
          <Headline text={"Built around\n*your property.*"} className="t-section mt-6 text-forest" />
          <TextLink href="/services/hotel-management-marketing" className="mt-8 text-forest">Explore our capabilities</TextLink>
        </div>
        <ul className="border-t border-line lg:col-span-6 lg:col-start-7" data-stagger>
          {partners.map((p, i) => (
            <li key={p.t} className="grid grid-cols-[3rem_1fr] border-b border-line py-6">
              <span className="font-display text-2xl italic text-champagne">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-display text-[1.6rem]">{p.t}</h3>
                <p className="mt-1 text-olive">{p.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid bg-forest text-ivory lg:grid-cols-2">
        <Photo k="hm-host" sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] lg:aspect-auto lg:min-h-[80vh]" />
        <div className="flex flex-col justify-center px-[var(--pad-x)] py-20 lg:pl-16">
          <Label className="text-champagne">The partnership process</Label>
          <ol className="mt-8 border-t border-line-light">
            {s.process.map((p, i) => (
              <li key={p.title} className="grid grid-cols-[3rem_1fr] border-b border-line-light py-5">
                <span className="text-[0.75rem] text-champagne">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-[1.5rem]">{p.title}</h3>
                  <p className="mt-1 text-ivory/70">{p.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section id="enquire" className="section-y bg-sand">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Label>Property consultation</Label>
            <Headline text={"Tell us about\n*your property.*"} className="t-section mt-6 text-forest" />
            <p className="mt-6 text-charcoal/75">Share a few details and we will arrange a consultation to understand your goals.</p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ServiceEnquiryForm slug={s.slug} serviceName="Business partnership" fields={s.fields} subServices={s.subServices.map((x) => x.name)} />
          </div>
        </div>
      </section>
    </>
  );
}
