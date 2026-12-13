import Link from "next/link";
import type { Service } from "@/content/services";
import { images } from "@/content/images";
import { Photo } from "@/components/ui/Photo";
import { Headline, Label } from "@/components/ui/Headline";
import { Arrow } from "@/components/ui/Arrow";
import { Button } from "@/components/ui/ArrowLink";
import { AddToPlan } from "@/components/plan/AddToPlan";
import { ServiceEnquiryForm } from "./ServiceEnquiryForm";
import { CatalogueIndex } from "./CatalogueIndex";
import { FaqList } from "./FaqList";
import { GalleryStrip } from "./GalleryStrip";
import { cn } from "@/lib/utils";

type Tone = "ivory" | "sand" | "forest" | "emerald" | "evergreen";
const toneCls: Record<Tone, string> = {
  ivory: "bg-ivory text-charcoal",
  sand: "bg-sand text-charcoal",
  forest: "bg-forest text-ivory",
  emerald: "bg-emerald text-ivory",
  evergreen: "bg-evergreen text-ivory",
};
const isDark = (t: Tone) => t === "forest" || t === "emerald" || t === "evergreen";

/* ───────── Introduction ───────── */
export function Intro({ s, tone = "ivory", mode = "split" }: { s: Service; tone?: Tone; mode?: "split" | "centered" | "image" }) {
  const dark = isDark(tone);
  if (mode === "centered")
    return (
      <section className={cn("section-y", toneCls[tone])}>
        <div className="container-x mx-auto max-w-[1100px] text-center">
          <Label className={cn("justify-center", dark ? "text-champagne" : "text-olive")}>{s.intro.label}</Label>
          <Headline text={s.intro.heading} className={cn("t-section mt-6", !dark && "text-forest")} />
          <div className="mx-auto mt-10 max-w-2xl space-y-5 text-[1.0625rem]" data-reveal>
            {s.intro.body.map((p) => (
              <p key={p} className={dark ? "text-ivory/80" : "text-charcoal/80"}>{p}</p>
            ))}
          </div>
        </div>
      </section>
    );
  if (mode === "image")
    return (
      <section className={cn("section-y", toneCls[tone])}>
        <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-center">
          <Photo k={s.gallery[1] ?? s.hero} mask parallax={0.1} sizes="(min-width:1024px) 45vw, 100vw" className="aspect-[4/5] lg:col-span-5" />
          <div className="lg:col-span-6 lg:col-start-7">
            <Label className={dark ? "text-champagne" : "text-olive"}>{s.intro.label}</Label>
            <Headline text={s.intro.heading} className={cn("t-section mt-6", !dark && "text-forest")} />
            <div className="mt-8 space-y-5" data-reveal>
              {s.intro.body.map((p) => (
                <p key={p} className={dark ? "text-ivory/80" : "text-charcoal/80"}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  return (
    <section className={cn("section-y", toneCls[tone])}>
      <div className="container-x grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Label className={dark ? "text-champagne" : "text-olive"}>{s.intro.label}</Label>
          <Headline text={s.intro.heading} className={cn("t-section mt-6", !dark && "text-forest")} />
        </div>
        <div className="space-y-5 lg:col-span-5 lg:col-start-8 lg:pt-14" data-reveal>
          {s.intro.body.map((p, i) => (
            <p key={p} className={cn(i === 0 && "t-lead", dark ? "text-ivory/80" : "text-charcoal/80")}>{p}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Sub-service catalogue ───────── */
export function Catalogue({ s, mode, tone = "ivory" }: { s: Service; mode: "index" | "mosaic" | "rows" | "typographic" | "columns"; tone?: Tone }) {
  const dark = isDark(tone);
  const head = (
    <div className="mb-12 grid gap-6 md:mb-16 md:grid-cols-12 md:items-end">
      <div className="md:col-span-7">
        <Label className={dark ? "text-champagne" : "text-olive"}>{s.subLabel}</Label>
        <Headline text={s.subHeading} className={cn("t-section mt-6", !dark && "text-forest")} />
      </div>
      <p className={cn("md:col-span-4 md:col-start-9", dark ? "text-ivory/70" : "text-olive")} data-reveal>
        Add any of these to My S7 Plan to combine them with other services in one enquiry.
      </p>
    </div>
  );

  if (mode === "index")
    return (
      <section className={cn("section-y", toneCls[tone])}>
        <div className="container-x">
          {head}
          <CatalogueIndex slug={s.slug} items={s.subServices.map((x) => ({ name: x.name, desc: x.desc, image: x.image ? { src: images[x.image].src, alt: images[x.image].alt } : null }))} dark={dark} />
        </div>
      </section>
    );

  if (mode === "mosaic")
    return (
      <section className={cn("section-y", toneCls[tone])}>
        <div className="container-x">
          {head}
          <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {s.subServices.map((x, i) => (
              <li key={x.name} className={cn(i % 3 === 1 && "lg:mt-16", i % 3 === 2 && "lg:mt-8")} data-reveal>
                {x.image && <Photo k={x.image} sizes="(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw" className={cn("img-zoom", i % 2 ? "aspect-[4/5]" : "aspect-[4/3]")} />}
                <div className="mt-5 flex items-baseline gap-4">
                  <span className="text-[0.7rem] tracking-[0.16em] text-champagne tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex-1">
                    <h3 className="font-display text-[1.75rem] leading-tight">{x.name}</h3>
                    <p className={cn("mt-2 text-[0.98rem]", dark ? "text-ivory/70" : "text-olive")}>{x.desc}</p>
                    <AddToPlan slug={s.slug} sub={x.name} className="mt-4" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );

  if (mode === "rows")
    return (
      <section className={cn("section-y", toneCls[tone])}>
        <div className="container-x">
          {head}
          <ul className="border-t border-current/15">
            {s.subServices.map((x, i) => (
              <li key={x.name} className="grid items-center gap-6 border-b border-current/15 py-8 md:grid-cols-12" data-reveal>
                <span className="font-display text-3xl italic text-champagne md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-display text-[clamp(1.6rem,1.2rem+1vw,2.4rem)] leading-tight md:col-span-4">{x.name}</h3>
                <p className={cn("md:col-span-4", dark ? "text-ivory/70" : "text-olive")}>{x.desc}</p>
                <div className="flex items-center justify-between gap-4 md:col-span-3 md:justify-end">
                  {x.image && <Photo k={x.image} sizes="160px" className="hidden aspect-[4/3] w-36 md:block" />}
                  <AddToPlan slug={s.slug} sub={x.name} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );

  if (mode === "columns")
    return (
      <section className={cn("section-y", toneCls[tone])}>
        <div className="container-x">
          {head}
          <ul className="grid gap-px bg-current/15 sm:grid-cols-2 lg:grid-cols-3" data-stagger>
            {s.subServices.map((x, i) => (
              <li key={x.name} className={cn("flex flex-col justify-between gap-10 p-8 md:p-10", toneCls[tone])}>
                <div>
                  <span className="text-[0.72rem] tracking-[0.16em] text-champagne">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-6 font-display text-[1.85rem] leading-tight">{x.name}</h3>
                  <p className={cn("mt-3 text-[0.98rem]", dark ? "text-ivory/70" : "text-olive")}>{x.desc}</p>
                </div>
                <AddToPlan slug={s.slug} sub={x.name} className="self-start" />
              </li>
            ))}
            {/* Blank cells complete the last row so the divider colour never shows as a block. */}
            {Array.from({ length: (2 - (s.subServices.length % 2)) % 2 }, (_, i) => (
              <li key={`f2-${i}`} aria-hidden className={cn("hidden sm:block lg:hidden", toneCls[tone])} />
            ))}
            {Array.from({ length: (3 - (s.subServices.length % 3)) % 3 }, (_, i) => (
              <li key={`f3-${i}`} aria-hidden className={cn("hidden lg:block", toneCls[tone])} />
            ))}
          </ul>
        </div>
      </section>
    );

  // typographic — large serif list on dark, two columns
  return (
    <section className={cn("section-y", toneCls[tone])}>
      <div className="container-x">
        {head}
        <ol className="grid gap-x-16 md:grid-cols-2">
          {s.subServices.map((x, i) => (
            <li key={x.name} className="group border-t border-current/15 py-7" data-reveal>
              <div className="flex items-baseline gap-5">
                <span className="text-[0.72rem] tracking-[0.16em] text-champagne">{String(i + 1).padStart(2, "0")}</span>
                <div className="flex-1">
                  <h3 className="font-display text-[clamp(1.6rem,1.2rem+1vw,2.3rem)] leading-tight">{x.name}</h3>
                  <p className={cn("mt-2", dark ? "text-ivory/70" : "text-olive")}>{x.desc}</p>
                  <AddToPlan slug={s.slug} sub={x.name} className="mt-4" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────── Gallery ───────── */
export function Gallery({ s, mode, tone = "ivory" }: { s: Service; mode: "mosaic" | "strip" | "triptych"; tone?: Tone }) {
  const dark = isDark(tone);
  const items = s.gallery.map((k) => ({ src: images[k].src, alt: images[k].alt, caption: images[k].alt, credit: images[k].credit }));
  return (
    <section className={cn("section-y overflow-hidden", toneCls[tone])}>
      <div className="container-x mb-12 md:mb-16">
        <Label className={dark ? "text-champagne" : "text-olive"}>Gallery</Label>
        <Headline text={s.galleryHeading} className={cn("t-section mt-6 max-w-3xl", !dark && "text-forest")} />
      </div>
      {mode === "strip" ? (
        <GalleryStrip items={items} />
      ) : mode === "triptych" ? (
        <div className="container-x grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6">
          {s.gallery.slice(0, 6).map((k, i) => (
            <Photo key={k} k={k} sizes="(min-width:768px) 33vw, 50vw" mask className={cn("aspect-[3/4]", i % 3 === 1 && "md:mt-16")} />
          ))}
        </div>
      ) : (
        <div className="container-x grid grid-cols-6 gap-3 md:gap-5">
          <Photo k={s.gallery[0]} sizes="(min-width:768px) 66vw, 100vw" mask className="col-span-6 aspect-[16/10] md:col-span-4 md:row-span-2 md:aspect-auto" />
          <Photo k={s.gallery[1]} sizes="(min-width:768px) 33vw, 50vw" mask className="col-span-3 aspect-square md:col-span-2" />
          <Photo k={s.gallery[2]} sizes="(min-width:768px) 33vw, 50vw" mask className="col-span-3 aspect-square md:col-span-2" />
          <Photo k={s.gallery[3]} sizes="(min-width:768px) 33vw, 50vw" mask className="col-span-3 aspect-[4/3] md:col-span-2" />
          <Photo k={s.gallery[4]} sizes="(min-width:768px) 33vw, 50vw" mask className="col-span-3 aspect-[4/3] md:col-span-2" />
          <Photo k={s.gallery[5]} sizes="(min-width:768px) 33vw, 100vw" mask className="col-span-6 aspect-[16/9] md:col-span-2 md:aspect-[4/3]" />
        </div>
      )}
    </section>
  );
}

/* ───────── Process ───────── */
export function Process({ s, mode, tone = "ivory" }: { s: Service; mode: "line" | "vertical" | "cards"; tone?: Tone }) {
  const dark = isDark(tone);
  return (
    <section className={cn("section-y", toneCls[tone])}>
      <div className="container-x">
        <div className={cn(mode === "vertical" ? "grid gap-14 lg:grid-cols-12" : "")}>
          <div className={cn(mode === "vertical" ? "lg:col-span-4" : "mb-14 md:mb-20")}>
            <Label className={dark ? "text-champagne" : "text-olive"}>Process</Label>
            <Headline text={s.processHeading} className={cn("t-section mt-6", !dark && "text-forest")} />
          </div>
          {mode === "vertical" ? (
            <ol className="relative lg:col-span-7 lg:col-start-6">
              <span aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-champagne/50" />
              {s.process.map((p) => (
                <li key={p.title} className="relative pb-12 pl-12 last:pb-0" data-reveal>
                  <span aria-hidden className="absolute left-0 top-2 h-[15px] w-[15px] rotate-45 border border-champagne bg-inherit" style={{ background: dark ? "var(--color-forest)" : "var(--color-ivory)" }} />
                  <h3 className="font-display text-[1.9rem] leading-tight">{p.title}</h3>
                  <p className={cn("mt-2 max-w-lg", dark ? "text-ivory/70" : "text-olive")}>{p.desc}</p>
                </li>
              ))}
            </ol>
          ) : mode === "cards" ? (
            <ol className="grid gap-px bg-current/15 md:grid-cols-2 lg:grid-cols-4" data-stagger>
              {s.process.map((p, i) => (
                <li key={p.title} className={cn("p-8 md:p-10", toneCls[tone])}>
                  <span className="font-display text-6xl italic leading-none text-champagne">{i + 1}</span>
                  <h3 className="mt-8 font-display text-[1.8rem]">{p.title}</h3>
                  <p className={cn("mt-2", dark ? "text-ivory/70" : "text-olive")}>{p.desc}</p>
                </li>
              ))}
            </ol>
          ) : (
            <ol className={cn("grid gap-10 border-t border-current/20 pt-10 md:gap-8", s.process.length === 5 ? "md:grid-cols-5" : "md:grid-cols-4")} data-stagger>
              {s.process.map((p, i) => (
                <li key={p.title} className="relative">
                  <span aria-hidden className="absolute -top-[45px] left-0 h-[9px] w-[9px] rounded-full bg-champagne" />
                  <span className="text-[0.72rem] tracking-[0.16em] text-champagne">Step {String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 font-display text-[1.9rem]">{p.title}</h3>
                  <p className={cn("mt-2", dark ? "text-ivory/70" : "text-olive")}>{p.desc}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────── FAQ ───────── */
export function Faq({ s, tone = "ivory" }: { s: Service; tone?: Tone }) {
  const dark = isDark(tone);
  return (
    <section className={cn("section-y", toneCls[tone])}>
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Label className={dark ? "text-champagne" : "text-olive"}>Questions</Label>
          <Headline text={"Good to\n*know.*"} className={cn("t-section mt-6", !dark && "text-forest")} />
          <Link href="/faq" className="mt-8 inline-flex min-h-11 items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-champagne">
            All questions <Arrow size={16} />
          </Link>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <FaqList faqs={s.faqs} dark={dark} />
        </div>
      </div>
    </section>
  );
}

/* ───────── Contextual enquiry ───────── */
export function Enquiry({ s, tone = "sand" }: { s: Service; tone?: Tone }) {
  const dark = isDark(tone);
  return (
    <section id="enquire" className={cn("section-y scroll-mt-20", toneCls[tone])}>
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Label className={dark ? "text-champagne" : "text-olive"}>Enquire</Label>
          <Headline text={s.cta.replace(/\.$/, "") + "."} className={cn("t-section mt-6", !dark && "text-forest")} />
          <p className={cn("mt-6", dark ? "text-ivory/75" : "text-charcoal/75")} data-reveal>{s.ctaBody}</p>
          <div className={cn("mt-10 hidden border-t pt-6 text-sm lg:block", dark ? "border-line-light text-ivory/60" : "border-line text-olive")}>
            <p>Planning more than one thing?</p>
            <p className="mt-1">Add this service to My S7 Plan and combine it with stays, transfers, dining and more in a single enquiry.</p>
          </div>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          <ServiceEnquiryForm slug={s.slug} serviceName={s.name} fields={s.fields} subServices={s.subServices.map((x) => x.name)} tone={dark ? "dark" : "light"} />
        </div>
      </div>
    </section>
  );
}

/* ───────── Related & next ───────── */
export function Related({ s, all }: { s: Service; all: Service[] }) {
  const related = s.related.map((slug) => all.find((x) => x.slug === slug)).filter(Boolean) as Service[];
  const i = all.findIndex((x) => x.slug === s.slug);
  const next = all[(i + 1) % all.length];
  return (
    <>
      {related.length > 0 && (
        <section className="section-y bg-ivory">
          <div className="container-x">
            <Label className="text-olive">Pairs well with</Label>
            <h2 className="t-feature mt-5 text-forest">Related services</h2>
            <ul className="mt-12 grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/services/${r.slug}`} className="img-zoom group block">
                    <Photo k={r.hero} sizes="(min-width:768px) 33vw, 100vw" className="aspect-[4/3]" />
                    <div className="mt-5 flex items-start justify-between gap-6">
                      <div>
                        <p className="text-[0.7rem] tracking-[0.16em] text-champagne">{r.index}</p>
                        <h3 className="mt-1 font-display text-[1.7rem] leading-tight">{r.name}</h3>
                        <p className="mt-2 text-[0.95rem] text-olive">{r.tagline}</p>
                      </div>
                      <Arrow size={20} className="mt-6 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {next && next.slug !== s.slug && (
        <Link href={`/services/${next.slug}`} className="group relative isolate block overflow-hidden bg-evergreen text-ivory">
          <Photo k={next.hero} sizes="100vw" className="absolute inset-0 -z-10 opacity-40 transition-opacity duration-700 group-hover:opacity-60" />
          <div className="container-x flex min-h-[46vh] flex-col justify-center py-20">
            <p className="t-label text-champagne">Next service — {next.index}</p>
            <div className="mt-5 flex items-end justify-between gap-8">
              <p className="t-page">{next.name}</p>
              <span className="hidden h-16 w-16 shrink-0 place-items-center border border-ivory/40 transition-colors duration-300 group-hover:border-champagne group-hover:bg-champagne group-hover:text-evergreen md:grid">
                <Arrow size={22} />
              </span>
            </div>
          </div>
        </Link>
      )}
    </>
  );
}

/* ───────── Final CTA ───────── */
export function FinalCta({ s, mode = "image" }: { s: Service; mode?: "image" | "split" | "quiet" }) {
  if (mode === "quiet")
    return (
      <section className="section-y bg-sand text-center">
        <div className="container-x">
          <Headline text={s.cta} className="t-page mx-auto max-w-4xl text-forest" />
          <p className="t-lead mx-auto mt-6 max-w-lg text-charcoal/75" data-reveal>{s.ctaBody}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3" data-reveal>
            <Button href="#enquire">Enquire Now</Button>
            <Button href="/enquire" variant="ghost-dark" arrow={false}>Build a Complete Plan</Button>
          </div>
        </div>
      </section>
    );
  if (mode === "split")
    return (
      <section className="grid bg-forest text-ivory md:grid-cols-2">
        <Photo k={s.ctaImage} sizes="(min-width:768px) 50vw, 100vw" className="aspect-[4/3] md:aspect-auto md:min-h-[70vh]" />
        <div className="flex flex-col justify-center px-[var(--pad-x)] py-20 md:pl-16">
          <Headline text={s.cta} className="t-section" />
          <p className="t-lead mt-6 max-w-md text-ivory/80" data-reveal>{s.ctaBody}</p>
          <div className="mt-10 flex flex-wrap gap-3" data-reveal>
            <Button href="#enquire" variant="champagne">Enquire Now</Button>
            <Button href="/enquire" variant="ghost-light" arrow={false}>Build a Complete Plan</Button>
          </div>
        </div>
      </section>
    );
  return (
    <section className="relative isolate overflow-hidden text-ivory">
      <Photo k={s.ctaImage} sizes="100vw" parallax={0.14} className="absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-evergreen/85 via-evergreen/50 to-evergreen/10" />
      <div className="container-x flex min-h-[72vh] flex-col justify-center py-24">
        <Headline text={s.cta} className="t-page max-w-3xl" />
        <p className="t-lead mt-6 max-w-md text-ivory/85" data-reveal>{s.ctaBody}</p>
        <div className="mt-10 flex flex-wrap gap-3" data-reveal>
          <Button href="#enquire" variant="ivory">Enquire Now</Button>
          <Button href="/enquire" variant="ghost-light" arrow={false}>Build a Complete Plan</Button>
        </div>
      </div>
    </section>
  );
}
