import type { Metadata } from "next";
import { getServices } from "@/lib/cms";
import { PageHero } from "@/components/page/PageHero";
import { FaqList } from "@/components/service/FaqList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/ArrowLink";
import { generalFaqs } from "@/content/faqs";

export const revalidate = 300;
export const metadata: Metadata = { title: "Frequently Asked Questions", description: "Answers to common questions about enquiries, planning, payments and each of S7's hospitality services.", alternates: { canonical: "/faq" } };

const general = generalFaqs;

export default async function FaqPage() {
  const services = await getServices();
  const all = [...general, ...services.flatMap((s) => s.faqs)];
  return (
    <>
      <PageHero label="Questions" title={"Frequently asked\n*questions.*"} intro="If you can't find what you're looking for, we would be glad to help personally." crumbs={[{ name: "Home", href: "/" }, { name: "FAQ" }]} />
      <section className="container-x pb-[var(--section-y)]">
        <div className="grid gap-10 border-t border-line pt-14 lg:grid-cols-12">
          <h2 className="font-display text-[2rem] text-forest lg:col-span-4">General</h2>
          <div className="lg:col-span-8"><FaqList faqs={general} /></div>
        </div>
        {services.map((s) => (
          <div key={s.slug} id={s.slug} className="mt-20 grid scroll-mt-28 gap-10 border-t border-line pt-14 lg:grid-cols-12">
            <h2 className="font-display text-[2rem] leading-tight text-forest lg:col-span-4">
              <span className="mr-3 align-middle text-[0.75rem] text-champagne">{s.index}</span>
              {s.name}
            </h2>
            <div className="lg:col-span-8"><FaqList faqs={s.faqs} /></div>
          </div>
        ))}
        <div className="mt-24 flex flex-wrap gap-3">
          <Button href="/contact">Ask a Question</Button>
          <Button href="/enquire" variant="ghost-dark" arrow={false}>Make an Enquiry</Button>
        </div>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: all.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
    </>
  );
}
