import type { Metadata } from "next";
import { LegalPage } from "@/components/page/LegalPage";

export const metadata: Metadata = { title: "Terms & Conditions", description: "Terms governing the use of the S7 Hospitality Services website and enquiries.", alternates: { canonical: "/terms" } };

export default function Page() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="To be confirmed at launch"
      sections={[
        { h: "Using this website", p: ["By using this website you agree to these terms. Content is provided for general information about S7's services and may change without notice."] },
        { h: "Enquiries are not bookings", p: ["Submitting an enquiry does not create a booking or contract. Arrangements are confirmed only when S7 issues a written confirmation after you accept a proposal and any applicable terms of the relevant providers."] },
        { h: "Information and imagery", p: ["Descriptions of destinations, venues and experiences are indicative. Photographs may be representative and do not necessarily depict specific properties or services you will receive."] },
        { h: "Third-party providers", p: ["Many services are delivered by independent providers such as hotels, transport operators and venues. Their own terms and conditions apply to the services they provide."] },
        { h: "Pricing and payment", p: ["No prices are published on this website. Any pricing, payment schedule and inclusions will be set out in your proposal."] },
        { h: "Liability", p: ["To the extent permitted by law, S7 is not liable for losses arising from circumstances beyond its reasonable control, including weather, travel disruption or the acts of third-party providers."] },
        { h: "Governing law", p: ["These terms are governed by the laws of India. Jurisdiction details will be confirmed with S7's registered business information."] },
      ]}
    />
  );
}
