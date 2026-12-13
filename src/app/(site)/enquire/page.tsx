import type { Metadata } from "next";
import { getAvailability, getServices } from "@/lib/cms";
import { images } from "@/content/images";
import { EnquiryWizard } from "@/components/plan/EnquiryWizard";
import { Headline } from "@/components/ui/Headline";

export const revalidate = 300;
export const metadata: Metadata = { title: "Booking & Enquiry — My S7 Plan", description: "Combine accommodation, transfers, dining, experiences and more into one personalised enquiry with My S7 Plan. No payment required.", alternates: { canonical: "/enquire" } };

export default async function EnquirePage() {
  const [services, availability] = await Promise.all([getServices(), getAvailability()]);
  return (
    <section className="bg-ivory pt-[84px]">
      <div className="container-x pb-[var(--section-y)] pt-14 md:pt-20">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="t-label text-champagne">My S7 Plan</p>
            <Headline as="h1" text={"Everything you need,\n*in one enquiry.*"} className="t-page mt-5 text-forest" />
          </div>
          <p className="text-charcoal/75 md:col-span-4 md:col-start-9">Choose services, add your preferences and send them to us together. Our team will review your plan and reply with a personalised proposal. No payment is required.</p>
        </div>
        <div className="mt-16">
          <EnquiryWizard services={services.map((s) => ({ slug: s.slug, index: s.index, name: s.name, short: s.short, image: { src: images[s.hero].src, alt: images[s.hero].alt }, subServices: s.subServices.map((x) => x.name), fields: s.fields }))} availability={availability} />
        </div>
      </div>
    </section>
  );
}
