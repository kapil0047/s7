import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { experiences as base } from "@/content/experiences";
import { getExperiences, getServices } from "@/lib/cms";
import { images } from "@/content/images";
import { Photo } from "@/components/ui/Photo";
import { Headline, Label } from "@/components/ui/Headline";
import { Arrow } from "@/components/ui/Arrow";
import { ExperiencePlanButton } from "@/components/page/ExperiencePlanButton";
import { BreadcrumbJsonLd, JsonLd } from "@/components/seo/JsonLd";
import { siteUrl } from "@/content/site";

export const revalidate = 300;
export const generateStaticParams = () => base.map((e) => ({ slug: e.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = (await getExperiences()).find((x) => x.slug === slug);
  if (!e) return {};
  return { title: e.title, description: e.summary, alternates: { canonical: `/experiences/${e.slug}` }, openGraph: { images: [images[e.hero].src] } };
}

export default async function ExperiencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [list, services] = await Promise.all([getExperiences(), getServices()]);
  const i = list.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const e = list[i];
  const next = list[(i + 1) % list.length];
  const combined = e.services.map((s) => services.find((x) => x.slug === s)).filter(Boolean) as typeof services;

  return (
    <>
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden text-ivory">
        <Photo k={e.hero} preload sizes="100vw" parallax={0.14} className="absolute inset-0 -z-10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-evergreen/90 via-evergreen/30 to-evergreen/10" />
        <div className="container-x w-full pb-16 pt-40">
          <nav aria-label="Breadcrumb" className="text-[0.72rem] uppercase tracking-[0.14em] text-ivory/70">
            <Link href="/" className="link-underline">Home</Link> / <Link href="/experiences" className="link-underline">Experiences</Link> / <span className="text-ivory">{e.title}</span>
          </nav>
          <p className="t-label mt-10 text-champagne-soft" data-reveal="fade">{e.kicker}</p>
          <Headline as="h1" text={e.title} className="t-hero mt-5 max-w-5xl" />
          <p className="mt-6 font-display text-2xl italic text-ivory/85">{e.place}</p>
        </div>
      </section>

      <section className="section-y container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Label>The experience</Label>
          <p className="mt-8 font-display text-[clamp(1.7rem,1.3rem+1.2vw,2.6rem)] leading-[1.25] text-forest" data-reveal>{e.summary}</p>
          <div className="mt-10 space-y-5 text-charcoal/80" data-reveal>
            {e.story.map((p) => <p key={p}>{p}</p>)}
          </div>
        </div>
        <aside className="self-start border-t border-forest lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9">
          <dl>
            {[["Duration", e.duration], ["Best time", e.bestTime], ["Ideal for", e.idealFor]].map(([k, v]) => (
              <div key={k} className="border-b border-line py-5">
                <dt className="t-label text-olive">{k}</dt>
                <dd className="mt-2 font-display text-xl">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="t-label mt-8 text-olive">Can include</p>
          <ul className="mt-3 space-y-2 text-[0.95rem]">
            {e.includes.map((x) => <li key={x}>— {x}</li>)}
          </ul>
          <ExperiencePlanButton services={e.services} title={e.title} />
          <p className="mt-4 text-xs text-olive">Suggested durations and inclusions are indicative. Every plan is confirmed individually.</p>
        </aside>
      </section>

      <section className="bg-sand">
        <div className="container-x section-y">
          <Label>Moments</Label>
          <ol className="mt-10 grid gap-px bg-line md:grid-cols-3">
            {e.moments.map((m) => (
              <li key={m.title} className="bg-sand p-8 md:p-10" data-reveal>
                <p className="t-label text-champagne">{m.time}</p>
                <h3 className="mt-4 font-display text-[1.9rem]">{m.title}</h3>
                <p className="mt-2 text-olive">{m.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y container-x grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {e.gallery.map((k, j) => (
          <Photo key={k} k={k} sizes="(min-width:768px) 25vw, 50vw" mask className={j % 2 ? "aspect-[3/4] md:mt-16" : "aspect-[3/4]"} />
        ))}
      </section>

      {combined.length > 0 && (
        <section className="bg-forest text-ivory">
          <div className="container-x section-y">
            <Label className="text-champagne">Brought together by</Label>
            <ul className="mt-8 grid gap-x-10 border-t border-line-light sm:grid-cols-2">
              {combined.map((s) => (
                <li key={s.slug} className="border-b border-line-light">
                  <Link href={`/services/${s.slug}`} className="flex items-center justify-between gap-6 py-6">
                    <span><span className="mr-4 text-[0.7rem] text-champagne">{s.index}</span><span className="font-display text-[1.6rem]">{s.name}</span></span>
                    <Arrow size={20} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Link href={`/experiences/${next.slug}`} className="group relative isolate block overflow-hidden text-ivory">
        <Photo k={next.hero} sizes="100vw" className="absolute inset-0 -z-10" />
        <div className="absolute inset-0 -z-10 bg-evergreen/60 transition-colors duration-700 group-hover:bg-evergreen/45" />
        <div className="container-x flex min-h-[50vh] flex-col justify-center py-20">
          <p className="t-label text-champagne">Next experience</p>
          <p className="t-page mt-4">{next.title}</p>
        </div>
      </Link>

      <BreadcrumbJsonLd items={[{ name: "Home", path: "/" }, { name: "Experiences", path: "/experiences" }, { name: e.title, path: `/experiences/${e.slug}` }]} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TouristTrip", name: e.title, description: e.summary, url: `${siteUrl}/experiences/${e.slug}`, image: `${siteUrl}${images[e.hero].src}` }} />
    </>
  );
}
