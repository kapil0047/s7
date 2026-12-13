import type { Metadata } from "next";
import { LegalPage } from "@/components/page/LegalPage";

export const metadata: Metadata = { title: "Cancellation Policy", description: "How cancellations and changes are handled for arrangements made through S7 Hospitality Services.", alternates: { canonical: "/cancellation-policy" } };

export default function Page() {
  return (
    <LegalPage
      title="Cancellation Policy"
      updated="To be confirmed at launch"
      sections={[
        { h: "Enquiries", p: ["You may withdraw an enquiry at any time before confirming a proposal, at no cost."] },
        { h: "Confirmed arrangements", p: ["Cancellation terms for confirmed arrangements depend on the services and providers involved (for example hotels, venues, airlines and transport operators). The applicable terms will be shared clearly in your proposal before you confirm."] },
        { h: "Changes", p: ["We will always try to accommodate changes. Changes are subject to availability and any charges applied by providers."] },
        { h: "Circumstances beyond control", p: ["Where weather, safety or official restrictions affect an experience, we will offer alternatives or rescheduling wherever possible."] },
        { h: "Refunds", p: ["Where a refund is due, it will be processed according to the terms set out in your confirmation and the relevant provider's policy."] },
      ]}
    />
  );
}
