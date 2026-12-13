import Link from "next/link";
import { brand, legalLinks, quickLinks, whatsappLink } from "@/content/site";
import type { SiteSettings } from "@/lib/cms";
import { BackToTop } from "./BackToTop";

export function Footer({ services, settings }: { services: { slug: string; index: string; name: string }[]; settings: SiteSettings }) {
  const c = settings.contact;
  const wa = whatsappLink(c.whatsapp);
  const socials = [
    { label: "Instagram", href: c.instagram },
    { label: "Facebook", href: c.facebook },
    { label: "LinkedIn", href: c.linkedin },
    { label: "WhatsApp", href: wa },
  ].filter((s) => s.href);

  return (
    <footer className="relative overflow-hidden bg-evergreen text-ivory">
      <div className="container-x pt-20 md:pt-28">
        <div className="grid gap-12 border-b border-line-light pb-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="t-label text-champagne">Begin with a conversation</p>
            <p className="mt-5 max-w-md font-display text-[clamp(1.9rem,1.4rem+1.6vw,2.8rem)] leading-[1.1]">
              The art of a <em>well-hosted</em> life.
            </p>
            <Link href="/enquire" className="btn btn-champagne mt-8">
              Make an Enquiry
            </Link>
          </div>
          <nav aria-label="Services" className="md:col-span-4">
            <p className="t-label text-ivory/60">Services</p>
            <ul className="mt-5 grid gap-x-6 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="link-underline inline-block py-1.5 text-[0.95rem] text-ivory/85 hover:text-ivory">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid gap-10 sm:grid-cols-2 md:col-span-3 md:grid-cols-1">
            <nav aria-label="Quick links">
              <p className="t-label text-ivory/60">Explore</p>
              <ul className="mt-5">
                {quickLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link-underline inline-block py-1.5 text-[0.95rem] text-ivory/85 hover:text-ivory">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <p className="t-label text-ivory/60">Contact</p>
              <address className="mt-5 space-y-2 text-[0.95rem] not-italic text-ivory/85">
                {c.phone && (
                  <p>
                    <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="link-underline">{c.phone}</a>
                  </p>
                )}
                {c.email && (
                  <p>
                    <a href={`mailto:${c.email}`} className="link-underline">{c.email}</a>
                  </p>
                )}
                {c.address && <p className="whitespace-pre-line">{c.address}</p>}
                {!c.phone && !c.email && (
                  <p>
                    <Link href="/contact" className="link-underline">Send us a message</Link>
                  </p>
                )}
              </address>
              {socials.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div aria-hidden className="pointer-events-none select-none py-6 text-center font-display leading-[0.8] text-ivory/[0.07]" style={{ fontSize: "clamp(9rem, 30vw, 34rem)", fontWeight: 500, letterSpacing: "-0.05em" }}>
          S<span className="italic">7</span>
        </div>

        <div className="flex flex-col gap-5 border-t border-line-light py-8 text-[0.82rem] text-ivory/65 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {brand.name}. {brand.tagline}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-underline">{l.label}</Link>
              </li>
            ))}
          </ul>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
