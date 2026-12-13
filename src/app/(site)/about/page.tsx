import Link from "next/link";
import type { Metadata } from "next";
import { PageHero } from "@/components/page/PageHero";
import { Photo } from "@/components/ui/Photo";
import { Headline, Label } from "@/components/ui/Headline";
import { Button } from "@/components/ui/ArrowLink";
import { getServices } from "@/lib/cms";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "About S7",
  description: "S7 Hospitality Services brings every part of hospitality together under one roof, with one dedicated team and a quiet, personal approach.",
  alternates: { canonical: "/about" },
};

const values = [
  { t: "Listen first", d: "Every plan begins with a conversation about who you are and what matters to you." },
  { t: "Connect the details", d: "Stays, journeys, tables and celebrations planned as one — not as separate bookings." },
  { t: "Be honest", d: "Clear advice, realistic timings and no confirmation until something is truly confirmed." },
  { t: "Stay close", d: "One point of contact, from first enquiry to the last goodbye." },
];

export default async function AboutPage() {
  const services = await getServices();
  return (
    <>
      <PageHero
        label="About S7"
        title={"The art of a\n*well-hosted life.*"}
        intro="S7 Hospitality Services was created around a simple idea: that the many parts of hospitality are better when they are brought together by people who care."
        image="palace-balconies"
        crumbs={[{ name: "Home", href: "/" }, { name: "About" }]}
      />

      <section className="section-y container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Label index="01">Our story</Label>
          <Headline text={"All hospitality\n*under one roof.*"} className="t-section mt-6 text-forest" />
        </div>
        <div className="space-y-6 text-charcoal/80 lg:col-span-6 lg:col-start-7 lg:pt-14" data-reveal>
          <p className="t-lead">Planning a trip, a wedding or a corporate retreat usually means coordinating many different providers — hotels, drivers, caterers, decorators, guides. Each does their part; no one sees the whole.</p>
          <p>S7 exists to see the whole. We bring accommodation, travel, transport, dining, celebrations, experiences, wellness, concierge and corporate hospitality together under one roof — and we support hotel owners with the management and marketing that sits behind great guest experiences.</p>
          <p>Our approach is quiet and personal. We listen carefully, plan thoughtfully and stay close throughout, so that the people we host can simply be present.</p>
        </div>
      </section>

      <section className="grid bg-sand md:grid-cols-2">
        <Photo k="arches-portrait" sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/5] md:aspect-auto md:min-h-[90vh]" />
        <div className="flex flex-col justify-center px-[var(--pad-x)] py-20 md:pl-16">
          <Label index="02">How we work</Label>
          <Headline text={"Quietly, carefully,\n*personally.*"} className="t-section mt-6 text-forest" />
          <ol className="mt-10 border-t border-line" data-stagger>
            {values.map((v, i) => (
              <li key={v.t} className="grid grid-cols-[3rem_1fr] border-b border-line py-6">
                <span className="font-display text-2xl italic text-champagne">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-[1.6rem]">{v.t}</h3>
                  <p className="mt-1 text-olive">{v.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section-y bg-emerald text-ivory">
        <div className="container-x">
          <Label index="03" className="text-champagne">What we do</Label>
          <Headline text={"Ten services,\n*one team.*"} className="t-section mt-6" />
          <ul className="mt-14 grid gap-x-12 border-t border-line-light sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <li key={s.slug} className="border-b border-line-light py-5">
                <Link href={`/services/${s.slug}`} className="group flex items-baseline gap-4">
                  <span className="text-[0.7rem] text-champagne">{s.index}</span>
                  <span className="link-underline font-display text-[1.5rem]">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-y container-x grid items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-6">
          <Label index="04">Rooted in India</Label>
          <Headline text={"Indian hospitality,\n*for the world.*"} className="t-section mt-6 text-forest" />
          <p className="mt-8 max-w-lg text-charcoal/80" data-reveal>
            The tradition of <em>atithi devo bhava</em> — the guest is god — runs deep in India. We carry that spirit into everything we do, whether we are welcoming a family to Udaipur or a delegation to a conference.
          </p>
          <Button href="/contact" className="mt-10">Speak With Us</Button>
        </div>
        <Photo k="lake-ghats" mask sizes="(min-width:768px) 45vw, 100vw" className="aspect-[4/5] md:col-span-5 md:col-start-8" />
      </section>
    </>
  );
}
