import Link from "next/link";
import type { Metadata } from "next";
import { getServices, getSettings } from "@/lib/cms";
import { whatsappLink } from "@/content/site";
import { PageHero } from "@/components/page/PageHero";
import { ContactForm } from "@/components/page/ContactForm";
import { Photo } from "@/components/ui/Photo";

export const revalidate = 300;
export const metadata: Metadata = { title: "Contact", description: "Speak with S7 Hospitality Services — tell us what you have in mind and we will help bring the details together.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const c = settings.contact;
  const wa = whatsappLink(c.whatsapp);
  const rows = [
    c.phone && { k: "Telephone", v: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}` },
    c.email && { k: "Email", v: c.email, href: `mailto:${c.email}` },
    wa && { k: "WhatsApp", v: "Message us", href: wa },
    c.address && { k: "Address", v: c.address },
    c.hours && { k: "Hours", v: c.hours },
  ].filter(Boolean) as { k: string; v: string; href?: string }[];

  return (
    <>
      <PageHero label="Contact" title={"Begin with\n*a conversation.*"} intro="Tell us what you have in mind. We'll help bring the details together." crumbs={[{ name: "Home", href: "/" }, { name: "Contact" }]} />
      <section className="container-x grid gap-16 pb-[var(--section-y)] lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Photo k="cc-desk" sizes="(min-width:1024px) 30vw, 100vw" className="aspect-[4/5]" mask />
          {rows.length > 0 ? (
            <dl className="mt-10 border-t border-line">
              {rows.map((r) => (
                <div key={r.k} className="border-b border-line py-5">
                  <dt className="t-label text-olive">{r.k}</dt>
                  <dd className="mt-2 whitespace-pre-line font-display text-xl">{r.href ? <a href={r.href} className="link-underline" target={r.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{r.v}</a> : r.v}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-8 text-olive">Send us a message using the form and a member of our team will reply personally.</p>
          )}
          <p className="mt-8 text-sm text-olive">
            Planning several things at once? <Link href="/enquire" className="underline underline-offset-4">Build a complete plan</Link>.
          </p>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <h2 className="t-feature text-forest">Send us a message</h2>
          <p className="mb-10 mt-3 text-olive">A member of our team will reply personally.</p>
          <ContactForm services={services.map((s) => ({ slug: s.slug, name: s.name }))} />
        </div>
      </section>
    </>
  );
}
