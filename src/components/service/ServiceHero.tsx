import Link from "next/link";
import type { Service } from "@/content/services";
import { Photo } from "@/components/ui/Photo";
import { Headline } from "@/components/ui/Headline";
import { Arrow } from "@/components/ui/Arrow";
import { Monogram } from "@/components/ui/Logo";
import { AddToPlan } from "@/components/plan/AddToPlan";
import { cn } from "@/lib/utils";

function Crumbs({ s, light }: { s: Service; light?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-[0.72rem] tracking-[0.14em] uppercase", light ? "text-ivory/70" : "text-olive")}>
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link href="/" className="link-underline">Home</Link></li>
        <li aria-hidden>/</li>
        <li><Link href="/services" className="link-underline">Services</Link></li>
        <li aria-hidden>/</li>
        <li aria-current="page" className={light ? "text-ivory" : "text-charcoal"}>{s.shortName}</li>
      </ol>
    </nav>
  );
}

function Ctas({ s, light, center }: { s: Service; light?: boolean; center?: boolean }) {
  return (
    <div className={cn("mt-10 flex flex-wrap gap-3", center && "justify-center")} data-reveal data-delay="0.3">
      <a href="#enquire" className={cn("btn", light ? "btn-ivory" : "btn-primary")}>
        <span>Enquire</span>
        <Arrow size={18} dir="down" />
      </a>
      <AddToPlan slug={s.slug} tone={light ? "light" : "dark"} />
    </div>
  );
}

const Index = ({ s, className }: { s: Service; className?: string }) => (
  <p className={cn("t-label flex items-center gap-4", className)} data-reveal="fade">
    <span className="text-champagne">{s.index}</span>
    <span aria-hidden className="h-px w-8 bg-current opacity-40" />
    <span>{s.name}</span>
  </p>
);

export function ServiceHero({ s }: { s: Service }) {
  switch (s.heroVariant) {
    /* 01 — immersive full-bleed photograph, copy bottom-left (Figma accommodation) */
    case "immersive":
      return (
        <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden text-ivory">
          <Photo k={s.hero} preload sizes="100vw" parallax={0.12} className="absolute inset-0 -z-10" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(11,33,28,0.88)_0%,rgba(11,33,28,0.35)_45%,rgba(11,33,28,0.15)_100%)]" />
          <div className="container-x w-full pb-16 pt-40 md:pb-24">
            <Crumbs s={s} light />
            <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <Index s={s} className="text-champagne-soft" />
                <Headline as="h1" text={s.headline} className="t-hero mt-6" />
              </div>
              <div className="lg:col-span-4">
                <p className="t-lead text-ivory/85" data-reveal>{s.short}</p>
                <Ctas s={s} light />
              </div>
            </div>
          </div>
        </section>
      );

    /* 02 — 45/55 forest-green split (Figma tourism) */
    case "split-green":
      return (
        <section className="grid min-h-[100svh] bg-forest pt-[84px] text-ivory lg:grid-cols-[45fr_55fr]">
          <div className="flex flex-col justify-between px-[var(--pad-x)] py-14 lg:py-20 lg:pr-16">
            <Crumbs s={s} light />
            <div className="py-12">
              <Index s={s} className="text-champagne" />
              <Headline as="h1" text={s.headline} className="t-hero mt-6" />
              <p className="t-lead mt-8 max-w-md text-ivory/80" data-reveal>{s.short}</p>
              <Ctas s={s} light />
            </div>
            <dl className="grid grid-cols-3 border-t border-line-light pt-6 text-sm">
              {[["Journeys", "Private"], ["Pace", "Yours"], ["Contact", "One"]].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-ivory/55">{k}</dt>
                  <dd className="mt-1 font-display text-2xl italic text-champagne-soft">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative min-h-[60vh]">
            <Photo k={s.hero} preload sizes="(min-width:1024px) 55vw, 100vw" className="absolute inset-0" mask />
          </div>
        </section>
      );

    /* 03 — typographic masthead over a cinematic letterbox band */
    case "letterbox":
      return (
        <section className="bg-ivory pt-[84px]">
          <div className="container-x pb-10 pt-14 md:pt-20">
            <Crumbs s={s} />
            <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <Index s={s} />
                <Headline as="h1" text={s.headline} className="t-hero mt-6 text-forest" />
              </div>
              <div className="lg:col-span-4">
                <p className="t-lead text-charcoal/80" data-reveal>{s.short}</p>
                <Ctas s={s} />
              </div>
            </div>
          </div>
          <div className="relative">
            <Photo k={s.hero} preload sizes="100vw" className="aspect-[4/3] md:aspect-[21/9]" mask parallax={0.1} position="center 60%" />
            <div className="container-x absolute inset-x-0 bottom-0 flex justify-between py-5 text-[0.72rem] uppercase tracking-[0.18em] text-ivory/90">
              <span>Door to door</span>
              <span>Airport · Road · Air · Water</span>
            </div>
          </div>
        </section>
      );

    /* 04 — dark candlelit: copy left on evergreen, tall inset photograph + detail */
    case "candlelit":
      return (
        <section className="relative overflow-hidden bg-evergreen pt-[84px] text-ivory">
          <div className="container-x grid min-h-[calc(100svh-84px)] gap-12 py-14 lg:grid-cols-12 lg:items-center lg:py-0">
            <div className="lg:col-span-5">
              <Crumbs s={s} light />
              <div className="mt-12">
                <Index s={s} className="text-champagne" />
                <Headline as="h1" text={s.headline} className="t-hero mt-6" />
                <p className="t-lead mt-8 max-w-md text-ivory/75" data-reveal>{s.short}</p>
                <Ctas s={s} light />
              </div>
            </div>
            <div className="relative lg:col-span-7 lg:h-[calc(100svh-84px)]">
              <Photo k={s.hero} preload sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/5] lg:absolute lg:inset-y-10 lg:left-[8%] lg:right-0 lg:aspect-auto" mask />
              {s.heroAlt && <Photo k={s.heroAlt} sizes="20vw" className="absolute -bottom-6 left-0 hidden aspect-square w-[34%] border-[10px] border-evergreen lg:block lg:bottom-4" />}
            </div>
          </div>
        </section>
      );

    /* 05 — romantic ivory: centred serif masthead with an offset triptych */
    case "romantic":
      return (
        <section className="bg-ivory pt-[84px]">
          <div className="container-x pt-14 text-center md:pt-20">
            <div className="flex justify-center"><Crumbs s={s} /></div>
            <p className="t-label mt-12 text-champagne" data-reveal="fade">{s.index} — {s.name}</p>
            <Headline as="h1" text={s.headline} className="t-hero mx-auto mt-6 max-w-5xl text-forest" />
            <p className="t-lead mx-auto mt-8 max-w-xl text-charcoal/75" data-reveal>{s.short}</p>
            <Ctas s={s} center />
          </div>
          <div className="container-x mt-16 grid grid-cols-12 items-start gap-3 pb-6 md:mt-24 md:gap-6">
            <Photo k="wd-flowers" sizes="25vw" className="col-span-3 mt-24 hidden aspect-[3/4] md:block" mask />
            <Photo k={s.hero} preload sizes="(min-width:768px) 50vw, 100vw" className="col-span-12 aspect-[4/3] md:col-span-6 md:aspect-[4/5]" mask />
            <Photo k={s.heroAlt ?? "wd-hands"} sizes="25vw" className="col-span-3 mt-40 hidden aspect-[3/4] md:block" mask />
          </div>
        </section>
      );

    /* 06 — full-screen cinematic with letterbox bars and centred title */
    case "cinematic":
      return (
        <section className="relative isolate flex h-[100svh] min-h-[640px] items-center justify-center overflow-hidden bg-evergreen text-center text-ivory">
          <Photo k={s.hero} preload sizes="100vw" parallax={0.18} className="absolute inset-0 -z-10" />
          <div className="absolute inset-0 -z-10 bg-evergreen/45" />
          <div className="absolute inset-x-0 top-0 h-[12vh] bg-evergreen" aria-hidden />
          <div className="absolute inset-x-0 bottom-0 h-[12vh] bg-evergreen" aria-hidden />
          <div className="container-x">
            <p className="t-label text-champagne-soft" data-reveal="fade">{s.index} — {s.name}</p>
            <Headline as="h1" text={s.headline.replace("\n", " ")} className="mt-6 font-display text-[clamp(3.5rem,2rem+8vw,10rem)] leading-[0.92]" />
            <p className="t-lead mx-auto mt-8 max-w-lg text-ivory/85" data-reveal>{s.short}</p>
            <Ctas s={s} light center />
          </div>
          <div className="container-x absolute inset-x-0 bottom-[12vh] flex justify-between pb-5 text-[0.7rem] uppercase tracking-[0.2em] text-ivory/70">
            <Crumbs s={s} light />
            <span className="hidden md:inline">Scroll to begin</span>
          </div>
        </section>
      );

    /* 07 — serene sand: generous whitespace, small inset image, slow reveal */
    case "serene":
      return (
        <section className="bg-sand pt-[84px]">
          <div className="container-x grid min-h-[calc(100svh-84px)] gap-14 py-16 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6 lg:col-start-1">
              <Crumbs s={s} />
              <div className="mt-16">
                <Index s={s} />
                <Headline as="h1" text={s.headline} className="t-hero mt-8 text-forest" />
                <p className="t-lead mt-10 max-w-md text-charcoal/75" data-reveal>{s.short}</p>
                <Ctas s={s} />
              </div>
            </div>
            <div className="relative lg:col-span-5 lg:col-start-8">
              <Photo k={s.hero} preload sizes="(min-width:1024px) 40vw, 100vw" className="aspect-[4/5]" mask />
              <p className="mt-5 max-w-xs font-display text-xl italic text-olive">Breathe in. Slow down. Stay a little longer.</p>
            </div>
          </div>
        </section>
      );

    /* 08 — membership: dark green, monogram, framed portrait */
    case "membership":
      return (
        <section className="relative overflow-hidden bg-emerald pt-[84px] text-ivory">
          <div className="container-x grid min-h-[calc(100svh-84px)] items-center gap-14 py-16 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <div className="relative border border-champagne/40 p-3">
                <Photo k={s.hero} preload sizes="(min-width:1024px) 38vw, 100vw" className="aspect-[4/5]" />
              </div>
            </div>
            <div className="order-1 lg:order-2 lg:col-span-6 lg:col-start-7">
              <Crumbs s={s} light />
              <Monogram className="mt-12 h-16 w-16 text-champagne" />
              <Index s={s} className="mt-10 text-champagne" />
              <Headline as="h1" text={s.headline} className="t-hero mt-6" />
              <p className="t-lead mt-8 max-w-md text-ivory/75" data-reveal>{s.short}</p>
              <Ctas s={s} light />
            </div>
          </div>
        </section>
      );

    /* 09 — executive: image-led left, crisp ivory panel right with key facts */
    case "executive":
      return (
        <section className="grid min-h-[100svh] bg-ivory pt-[84px] lg:grid-cols-[55fr_45fr]">
          <div className="relative min-h-[55vh]">
            <Photo k={s.hero} preload sizes="(min-width:1024px) 55vw, 100vw" className="absolute inset-0" mask />
          </div>
          <div className="flex flex-col justify-center px-[var(--pad-x)] py-16 lg:pl-16">
            <Crumbs s={s} />
            <Index s={s} className="mt-12" />
            <Headline as="h1" text={s.headline} className="t-page mt-6 text-forest" />
            <p className="t-lead mt-8 max-w-md text-charcoal/80" data-reveal>{s.short}</p>
            <dl className="mt-10 grid grid-cols-2 border-t border-line" data-stagger>
              {[["Stays", "Corporate rates & consistency"], ["Events", "Offsites to conferences"], ["Travel", "Flights, cars & transfers"], ["Support", "One accountable team"]].map(([k, v]) => (
                <div key={k} className="border-b border-line py-4 pr-4">
                  <dt className="t-label text-champagne">{k}</dt>
                  <dd className="mt-1 text-[0.95rem]">{v}</dd>
                </div>
              ))}
            </dl>
            <Ctas s={s} />
          </div>
        </section>
      );

    /* 10 — corporate editorial: oversized statement, mosaic of three images */
    case "editorial":
    default:
      return (
        <section className="bg-ivory pt-[84px]">
          <div className="container-x pb-12 pt-14 md:pt-20">
            <Crumbs s={s} />
            <Index s={s} className="mt-12" />
            <Headline as="h1" text={s.headline} className="t-page mt-6 max-w-6xl text-forest" />
            <div className="mt-10 grid gap-8 md:grid-cols-12">
              <p className="t-lead text-charcoal/80 md:col-span-5" data-reveal>{s.short}</p>
              <div className="md:col-span-5 md:col-start-8"><Ctas s={s} /></div>
            </div>
          </div>
          <div className="container-x grid grid-cols-12 gap-3 md:gap-5">
            <Photo k={s.hero} preload sizes="(min-width:768px) 58vw, 100vw" className="col-span-12 aspect-[16/10] md:col-span-7" mask />
            <div className="col-span-12 grid grid-cols-2 gap-3 md:col-span-5 md:grid-cols-1 md:gap-5">
              <Photo k={s.heroAlt ?? "hm-reception"} sizes="40vw" className="aspect-[4/3] md:aspect-auto md:h-full" mask />
              <Photo k="hm-laptops" sizes="40vw" className="aspect-[4/3] md:aspect-auto md:h-full" mask />
            </div>
          </div>
        </section>
      );
  }
}
