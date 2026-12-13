import Link from "next/link";
import type { Metadata } from "next";
import { getExperiences } from "@/lib/cms";
import { PageHero } from "@/components/page/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Arrow } from "@/components/ui/Arrow";
import { cn } from "@/lib/utils";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Curated Experiences",
  description: "Signature journeys and moments from S7 — royal Rajasthan, sunset on Lake Pichola, palace dining, wildlife, weddings in Udaipur and wellness in nature.",
  alternates: { canonical: "/experiences" },
};

export default async function ExperiencesPage() {
  const experiences = await getExperiences();
  const [first, ...rest] = experiences;
  return (
    <>
      <PageHero
        label="Curated experiences"
        title={"Some moments\n*stay with you.*"}
        intro="Starting points for journeys and celebrations — each one is shaped around you, your dates and the people you travel with."
        tone="forest"
        crumbs={[{ name: "Home", href: "/" }, { name: "Experiences" }]}
      />
      {first && (
        <Link href={`/experiences/${first.slug}`} className="group relative isolate block overflow-hidden text-ivory">
          <Photo k={first.hero} preload sizes="100vw" className="aspect-[4/5] md:aspect-[21/9]" />
          <div className="absolute inset-0 bg-gradient-to-t from-evergreen/85 via-evergreen/20 to-transparent" />
          <div className="container-x absolute inset-x-0 bottom-0 pb-10 md:pb-16">
            <p className="t-label text-champagne">{first.place}</p>
            <h2 className="t-page mt-4 max-w-4xl">{first.title}</h2>
            <p className="mt-4 max-w-lg text-ivory/85">{first.summary}</p>
            <span className="mt-8 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em]">Discover <Arrow size={18} /></span>
          </div>
        </Link>
      )}
      <section className="section-y container-x">
        <ul className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          {rest.map((e, i) => (
            <li key={e.slug} className={cn(i % 2 === 1 && "md:mt-28")} data-reveal>
              <Link href={`/experiences/${e.slug}`} className="img-zoom group block">
                <Photo k={e.hero} sizes="(min-width:768px) 50vw, 100vw" className={i % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]"} />
                <p className="t-label mt-6 text-champagne">{e.place}</p>
                <h2 className="mt-3 font-display text-[clamp(2rem,1.5rem+1.4vw,3rem)] leading-tight text-forest">{e.title}</h2>
                <p className="mt-3 max-w-md text-olive">{e.summary}</p>
                <span className="mt-6 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-forest">
                  <span className="link-underline pb-1">Discover</span> <Arrow size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
