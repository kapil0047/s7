import Link from "next/link";
import type { ImageKey } from "@/content/images";
import { Photo } from "@/components/ui/Photo";
import { Headline } from "@/components/ui/Headline";
import { cn } from "@/lib/utils";

/** Interior page masthead. `image` → photographic split; otherwise typographic on ivory/green. */
export function PageHero({ label, title, intro, image, tone = "ivory", crumbs }: { label: string; title: string; intro?: string; image?: ImageKey; tone?: "ivory" | "forest"; crumbs: { name: string; href?: string }[] }) {
  const dark = tone === "forest";
  return (
    <section className={cn("pt-[84px]", dark ? "bg-forest text-ivory" : "bg-ivory")}>
      <div className={cn("container-x grid gap-10 pb-16 pt-14 md:pt-20", image && "lg:grid-cols-12 lg:items-end")}>
        <div className={cn(image && "lg:col-span-7")}>
          <nav aria-label="Breadcrumb" className={cn("text-[0.72rem] uppercase tracking-[0.14em]", dark ? "text-ivory/65" : "text-olive")}>
            <ol className="flex flex-wrap gap-2">
              {crumbs.map((c, i) => (
                <li key={c.name} className="flex gap-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {c.href ? <Link href={c.href} className="link-underline">{c.name}</Link> : <span aria-current="page" className={dark ? "text-ivory" : "text-charcoal"}>{c.name}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <p className={cn("t-label mt-12", dark ? "text-champagne" : "text-champagne")} data-reveal="fade">{label}</p>
          <Headline as="h1" text={title} className={cn("t-page mt-5", !dark && "text-forest")} />
        </div>
        {intro && (
          <p className={cn("t-lead max-w-xl", image ? "lg:col-span-4 lg:col-start-9" : "", dark ? "text-ivory/80" : "text-charcoal/80")} data-reveal>
            {intro}
          </p>
        )}
      </div>
      {image && <Photo k={image} preload sizes="100vw" mask parallax={0.1} className="aspect-[4/3] md:aspect-[21/9]" />}
    </section>
  );
}
