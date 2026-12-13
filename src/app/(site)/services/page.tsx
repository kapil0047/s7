import Link from "next/link";
import type { Metadata } from "next";
import { getServices } from "@/lib/cms";
import { PageHero } from "@/components/page/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Arrow } from "@/components/ui/Arrow";
import { AddToPlan } from "@/components/plan/AddToPlan";
import { Button } from "@/components/ui/ArrowLink";
import { cn } from "@/lib/utils";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "All Services",
  description: "Ten hospitality services under one roof — accommodation, travel, transport, dining, weddings, experiences, wellness, concierge, corporate hospitality and hotel management.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <PageHero
        label="All services"
        title={"Ten services.\n*One roof.*"}
        intro="Choose one, or combine several into a single plan. However many parts your trip or celebration has, you will always have one dedicated point of contact."
        crumbs={[{ name: "Home", href: "/" }, { name: "Services" }]}
      />
      <section className="pb-[var(--section-y)]">
        <ul className="container-x">
          {services.map((s, i) => (
            <li key={s.slug} className="border-t border-line py-10 md:py-14" data-reveal>
              <div className={cn("grid items-center gap-8 md:grid-cols-12 md:gap-12")}>
                <Link href={`/services/${s.slug}`} className={cn("img-zoom md:col-span-5", i % 2 && "md:order-2 md:col-start-8")} tabIndex={-1} aria-hidden>
                  <Photo k={s.hero} sizes="(min-width:768px) 40vw, 100vw" className="aspect-[4/3]" />
                </Link>
                <div className={cn("md:col-span-6", i % 2 ? "md:order-1 md:col-start-1" : "md:col-start-7")}>
                  <p className="t-label text-champagne">{s.index}</p>
                  <h2 className="mt-3 font-display text-[clamp(2.1rem,1.5rem+1.8vw,3.4rem)] leading-[1.05] text-forest">
                    <Link href={`/services/${s.slug}`} className="link-underline">{s.name}</Link>
                  </h2>
                  <p className="mt-2 font-display text-xl italic text-olive">{s.tagline}</p>
                  <p className="mt-5 max-w-lg text-charcoal/80">{s.short}</p>
                  <p className="mt-5 text-sm text-olive">{s.subServices.slice(0, 5).map((x) => x.name).join(" · ")}{s.subServices.length > 5 ? " · and more" : ""}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href={`/services/${s.slug}`} className="btn btn-primary">
                      <span>Explore Service</span>
                      <Arrow size={18} />
                    </Link>
                    <AddToPlan slug={s.slug} />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="bg-forest text-ivory">
        <div className="container-x section-y grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="t-label text-champagne">My S7 Plan</p>
            <h2 className="t-section mt-5">Combine everything <em className="text-champagne-soft">into one enquiry.</em></h2>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <p className="text-ivory/75">A stay, an airport transfer, a private dinner and a sunset on the lake — select what you need and send it to us together.</p>
            <Button href="/enquire" variant="champagne" className="mt-8">Build Your Plan</Button>
          </div>
        </div>
      </section>
    </>
  );
}
