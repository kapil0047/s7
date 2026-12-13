import { PageHero } from "./PageHero";

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string[] }[] }) {
  return (
    <>
      <PageHero label="Legal" title={title} crumbs={[{ name: "Home", href: "/" }, { name: title }]} />
      <section className="container-x pb-[var(--section-y)]">
        <div className="grid gap-12 border-t border-line pt-12 lg:grid-cols-12">
          <aside className="text-sm text-olive lg:col-span-3">
            <p>Last updated: {updated}</p>
            <p className="mt-4 border-l-2 border-champagne pl-3">Template text pending review by S7&apos;s legal adviser before launch.</p>
          </aside>
          <div className="max-w-3xl space-y-12 lg:col-span-8 lg:col-start-5">
            {sections.map((s, i) => (
              <div key={s.h}>
                <h2 className="font-display text-[1.9rem] text-forest"><span className="mr-3 text-[0.8rem] text-champagne">{String(i + 1).padStart(2, "0")}</span>{s.h}</h2>
                <div className="mt-4 space-y-4 text-charcoal/80">
                  {s.p.map((x) => <p key={x}>{x}</p>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
