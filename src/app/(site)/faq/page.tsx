import type { Metadata } from "next";
import { getServices } from "@/lib/cms";
import { PageHero } from "@/components/page/PageHero";
import { FaqList } from "@/components/service/FaqList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Button } from "@/components/ui/ArrowLink";

export const revalidate = 300;
export const metadata: Metadata = { title: "Frequently Asked Questions", description: "Answers to common questions about enquiries, planning, payments and each of S7's hospitality services.", alternates: { canonical: "/faq" } };

const general = [
  { q: "What does S7 Hospitality Services do?", a: "We bring ten hospitality services together under one roof — accommodation, travel, transport, dining, weddings and events, experiences, wellness, concierge, corporate hospitality and hotel management & marketing — with one dedicated point of contact." },
  { q: "Is there a charge to make an enquiry?", a: "No. Enquiries are free and without obligation. We reply with options and a proposal; nothing is booked until you approve it." },
  { q: "What is My S7 Plan?", a: "My S7 Plan lets you combine several services — for example a stay, an airport transfer, a private dinner and an experience — into a single enquiry. Your selections are saved only on your device while you browse." },
  { q: "Does submitting an enquiry confirm a booking?", a: "No. An enquiry is a request. Availability and pricing are confirmed only after we have spoken with you and you have accepted a proposal." },
  { q: "How will you contact me?", a: "By your preferred method — phone, WhatsApp or email — using the details you provide in your enquiry." },
  { q: "How is my personal information used?", a: "Only to respond to your enquiry and deliver the services you request. Please see our Privacy Policy for details." },
];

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
