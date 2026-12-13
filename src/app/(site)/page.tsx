import Link from "next/link";
import type { Metadata } from "next";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";
import { ServiceExplorer } from "@/components/home/ServiceExplorer";
import { ExperienceCarousel } from "@/components/home/ExperienceCarousel";
import { ScrollExpand } from "@/components/home/ScrollExpand";
import { Journal } from "@/components/home/Journal";
import { Photo } from "@/components/ui/Photo";
import { Headline, Label } from "@/components/ui/Headline";
import { Button, TextLink } from "@/components/ui/ArrowLink";
import { Arrow } from "@/components/ui/Arrow";
import { images, type ImageKey } from "@/content/images";
import { whatsappLink } from "@/content/site";
import { getExperiences, getGallery, getServices, getSettings } from "@/lib/cms";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return { title: { absolute: s.seo.defaultTitle }, description: s.seo.defaultDescription, alternates: { canonical: "/" }, openGraph: { images: [images["hero-heritage-pool"].src] } };
}

const slides: { k: ImageKey; label: string; position?: string }[] = [
  { k: "hero-heritage-pool", label: "Luxury accommodation", position: "60% center" },
  { k: "hero-palace-lake", label: "Curated travel" },
  { k: "hero-wedding", label: "Royal weddings", position: "center 40%" },
  { k: "hero-dining", label: "Fine dining" },
  { k: "ex-balloon-dunes", label: "Exclusive experiences" },
];

const occasions: { title: string; line: string; href: string; k: ImageKey }[] = [
  { title: "Travel & Leisure", line: "Plan a personal escape.", href: "/services/travel-tourism", k: "lake-boat" },
  { title: "Weddings & Celebrations", line: "Bring people together beautifully.", href: "/services/weddings-events", k: "wd-arch" },
  { title: "Corporate Hospitality", line: "Make business travel effortless.", href: "/services/corporate-hospitality", k: "co-skyline" },
  { title: "Hotel Owners & Partners", line: "Build a stronger hospitality business.", href: "/partner-with-us", k: "hm-lobby" },
];

const qualities = [
  { t: "One Dedicated Point of Contact", d: "A single person who knows your plans, from first call to final farewell." },
  { t: "Tailored Experiences", d: "Nothing taken off a shelf. Every plan begins with you." },
  { t: "Thoughtful Planning", d: "Realistic timings, honest advice and room to breathe." },
  { t: "Seamless Coordination", d: "Stays, transfers, tables and celebrations working as one." },
  { t: "Personal Attention", d: "Preferences remembered. Small courtesies never forgotten." },
  { t: "End-to-End Hospitality", d: "Ten services under one roof, so nothing falls between the gaps." },
];

export default async function HomePage() {
  const [services, experiences, gallery, settings] = await Promise.all([getServices(), getExperiences(), getGallery(), getSettings()]);
  const wa = whatsappLink(settings.contact.whatsapp);

  return (
    <>
      {/* 01 HERO */}
      <HeroSlideshow
        slides={slides.map((s) => ({ src: images[s.k].src, alt: images[s.k].alt, label: s.label, position: s.position }))}
        label={settings.homepage.heroLabel}
        text={settings.homepage.heroText}
      />

      {/* 02 INTRODUCTION */}
      <section className="section-y container-x" aria-labelledby="philosophy">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Label index="01">Our philosophy</Label>
            <Headline as="h2" text={"Everything you need,\n*beautifully connected.*"} className="t-section mt-6 text-forest" />
          </div>
          <div className="flex flex-col justify-end lg:col-span-5 lg:pb-3">
            <p className="t-lead text-charcoal/85" data-reveal>
              {settings.homepage.introBody}
            </p>
            <p className="mt-5 text-olive" data-reveal data-delay="0.1">
              Ten services, one dedicated point of contact and a single plan — so that every part of your stay, journey or celebration feels considered and connected.
            </p>
            <div className="mt-9" data-reveal data-delay="0.2">
              <Button href="/about">Discover S7</Button>
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-12 items-end gap-4 md:mt-24 md:gap-8">
          <Photo k="hero-palace-lake" mask parallax={0.12} sizes="(min-width:768px) 66vw, 100vw" className="col-span-12 aspect-[16/10] md:col-span-8" />
          <div className="col-span-8 col-start-5 md:col-span-4 md:col-start-auto">
            <Photo k="cc-desk" mask sizes="(min-width:768px) 30vw, 66vw" className="aspect-[4/5]" />
            <p className="mt-4 text-sm text-olive">Hospitality is personal — a warm welcome, a familiar face, a preference remembered.</p>
          </div>
        </div>
      </section>

      {/* 03 SERVICE EXPLORER */}
      <ServiceExplorer items={services.map((s) => ({ slug: s.slug, index: s.index, name: s.name, short: s.short, image: { src: images[s.hero].src, alt: images[s.hero].alt } }))} />

      {/* 04 SIGNATURE EXPERIENCES */}
      <section className="section-y overflow-hidden" aria-labelledby="exp-title">
        <div className="container-x mb-14 flex flex-col gap-8 md:mb-20 md:flex-row md:items-end md:justify-between">
          <div>
            <Label index="03">Signature experiences</Label>
            <Headline as="h2" text={"Some moments\n*stay with you.*"} className="t-section mt-6 text-forest" />
          </div>
          <div className="max-w-sm" data-reveal>
            <p className="text-olive">Ideas to begin with — each one shaped around you, your dates and the people you travel with.</p>
            <TextLink href="/experiences" className="mt-5 text-forest">View All Experiences</TextLink>
          </div>
        </div>
        <ExperienceCarousel items={experiences.map((e) => ({ href: `/experiences/${e.slug}`, title: e.title, place: e.place, image: { src: images[e.hero].src, alt: images[e.hero].alt } }))} />
      </section>

      {/* 05 CINEMATIC SCROLL */}
      <ScrollExpand image={{ src: images["lake-palace-day"].src, alt: images["lake-palace-day"].alt }} />

      {/* 06 FOR EVERY OCCASION */}
      <section className="section-y container-x" aria-labelledby="occasion">
        <div className="mb-14 grid gap-6 md:mb-20 md:grid-cols-2 md:items-end">
          <div>
            <Label index="04">For every occasion</Label>
            <Headline as="h2" text={"Wherever life\n*takes you.*"} className="t-section mt-6 text-forest" />
          </div>
          <p className="max-w-md text-olive md:justify-self-end" data-reveal>
            Whether you are planning a personal escape, a family celebration, a company retreat or the future of your property — begin here.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {occasions.map((o, i) => (
            <Link key={o.title} href={o.href} className={`img-zoom group relative block overflow-hidden ${i % 2 ? "md:mt-20" : ""}`}>
              <Photo k={o.k} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/5] md:aspect-[5/6]" />
              <div className="absolute inset-0 bg-gradient-to-t from-evergreen/85 via-evergreen/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-7 text-ivory md:p-10">
                <div>
                  <p className="t-label text-champagne">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 font-display text-[clamp(2rem,1.5rem+1.4vw,3rem)] leading-none">{o.title}</h3>
                  <p className="mt-3 text-ivory/80">{o.line}</p>
                </div>
                <span className="grid h-12 w-12 shrink-0 place-items-center border border-ivory/40 transition-colors duration-300 group-hover:border-champagne group-hover:bg-champagne group-hover:text-evergreen">
                  <Arrow size={18} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 07 THE S7 DIFFERENCE */}
      <section className="relative overflow-hidden bg-emerald text-ivory" aria-labelledby="difference">
        <div className="container-x section-y">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Label index="05" className="text-champagne">The S7 difference</Label>
              <Headline as="h2" text={"The rare feeling of\n*being expected.*"} className="t-section mt-6" />
              <p className="mt-8 max-w-md text-ivory/75" data-reveal>
                Luxury is not more. It is the absence of friction — the sense that someone has thought of everything, so you do not have to.
              </p>
              <svg viewBox="0 0 320 120" className="mt-14 hidden w-72 text-champagne/60 lg:block" aria-hidden>
                <path d="M0 119.5h320M40 119.5V60a40 40 0 0 1 80 0v59.5M140 119.5V40a40 40 0 0 1 80 0v79.5M240 119.5V60a40 40 0 0 1 80 0v59.5" fill="none" stroke="currentColor" strokeWidth="0.75" />
              </svg>
            </div>
            <ol className="grid border-t border-line-light sm:grid-cols-2 lg:col-span-7" data-stagger>
              {qualities.map((q, i) => (
                <li key={q.t} className="border-b border-line-light py-8 sm:pr-10 sm:[&:nth-child(odd)]:border-r sm:[&:nth-child(odd)]:border-line-light sm:[&:nth-child(even)]:pl-10">
                  <span className="font-display text-[2.6rem] italic leading-none text-champagne">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 font-display text-[1.6rem] leading-tight">{q.t}</h3>
                  <p className="mt-2 text-[0.98rem] text-ivory/70">{q.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {settings.testimonials.some((t) => t.published) && (
        <section className="section-y container-x" aria-label="Guest words">
          <Label>In their words</Label>
          <ul className="mt-10 grid gap-12 md:grid-cols-2">
            {settings.testimonials.filter((t) => t.published).slice(0, 4).map((t) => (
              <li key={t.id} data-reveal>
                <blockquote className="font-display text-[clamp(1.6rem,1.2rem+1vw,2.3rem)] italic leading-snug text-forest">&ldquo;{t.quote}&rdquo;</blockquote>
                <p className="mt-5 text-sm text-olive">{t.author}{t.context ? ` — ${t.context}` : ""}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 08 BUSINESS PARTNERSHIPS */}
      <section className="grid bg-sand lg:grid-cols-2" aria-labelledby="partners">
        <div className="relative min-h-[60vh] lg:min-h-[90vh]">
          <Photo k="hm-reception" sizes="(min-width:1024px) 50vw, 100vw" parallax={0.1} className="absolute inset-0" />
          <Photo k="hm-host" sizes="20vw" className="absolute bottom-8 right-8 hidden aspect-[3/4] w-[34%] border-[10px] border-sand lg:block" />
        </div>
        <div className="flex flex-col justify-center px-[var(--pad-x)] py-20 lg:py-24 lg:pl-20">
          <Label index="06">For hotel owners & partners</Label>
          <Headline as="h2" text={"Exceptional hospitality\n*begins behind the scenes.*"} className="t-section mt-6 text-forest" />
          <p className="mt-8 max-w-lg text-charcoal/80" data-reveal>
            For owners of hotels, resorts and heritage properties, S7 offers hands-on support across the business of hospitality.
          </p>
          <ul className="mt-8 grid max-w-lg grid-cols-2 border-t border-line text-[0.95rem]" data-stagger>
            {["Hotel management", "Sales & marketing", "Branding", "Revenue management", "Digital & OTA", "Corporate solutions"].map((x) => (
              <li key={x} className="border-b border-line py-3 pr-4">
                {x}
              </li>
            ))}
          </ul>
          <div className="mt-10" data-reveal>
            <Button href="/partner-with-us">Partner With S7</Button>
          </div>
        </div>
      </section>

      {/* 09 VISUAL JOURNAL */}
      <section className="section-y container-x" aria-labelledby="journal">
        <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div>
            <Label index="07">Visual journal</Label>
            <Headline as="h2" text={"A glimpse\n*into our world.*"} className="t-section mt-6 text-forest" />
          </div>
          <TextLink href="/gallery" className="text-forest">Explore Gallery</TextLink>
        </div>
        <Journal items={gallery.slice(0, 8).map((g) => ({ src: g.src, alt: g.alt, caption: g.caption, credit: g.credit }))} />
      </section>

      {/* 10 FINAL ENQUIRY */}
      <section className="relative isolate overflow-hidden text-ivory" aria-labelledby="final-cta">
        <Photo k="lake-sunset" sizes="100vw" parallax={0.14} className="absolute inset-0 -z-10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-evergreen/80 via-evergreen/45 to-evergreen/10" />
        <div className="container-x flex min-h-[85vh] flex-col justify-center py-28">
          <Label className="text-champagne-soft">Make an enquiry</Label>
          <Headline as="h2" text={"Begin with\n*a conversation.*"} className="t-page mt-6 max-w-3xl" />
          <p className="t-lead mt-7 max-w-md text-ivory/85" data-reveal>
            Tell us what you have in mind. We&apos;ll help bring the details together.
          </p>
          <div className="mt-10 flex flex-wrap gap-4" data-reveal>
            <Button href="/enquire" variant="ivory">Make an Enquiry</Button>
            {wa ? (
              <Button href={wa} variant="ghost-light" external arrow={false}>Connect on WhatsApp</Button>
            ) : (
              <Button href="/contact" variant="ghost-light" arrow={false}>Contact Us</Button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
