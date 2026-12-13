import type { Metadata } from "next";
import { LegalPage } from "@/components/page/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy", description: "How S7 Hospitality Services collects, uses and protects your personal information.", alternates: { canonical: "/privacy-policy" } };

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="To be confirmed at launch"
      sections={[
        { h: "Who we are", p: ["This website is operated by S7 Hospitality Services (\"S7\", \"we\", \"us\"). Registered business details will be published here once confirmed."] },
        { h: "Information we collect", p: ["When you make an enquiry we collect the details you provide: your name, mobile number, email address, preferred contact method and the requirements you describe (such as destinations, dates, guest numbers and preferences).", "Selections you add to My S7 Plan are stored only in your own browser (local storage) so you can continue browsing. They do not include your name or contact details."] },
        { h: "How we use it", p: ["We use your information to respond to your enquiry, prepare proposals and, if you proceed, arrange the services you request. We do not sell your personal information.", "Where a service is delivered by a partner (for example a hotel or transport operator), we share only the details needed to fulfil your request."] },
        { h: "Legal basis and consent", p: ["We process enquiry information with your consent, which you give when submitting a form, and as needed to take steps at your request before entering into an agreement. You may withdraw consent at any time."] },
        { h: "Retention and security", p: ["Enquiries are stored in a secured database with restricted access. We keep information only as long as necessary for the purposes described here or as required by law."] },
        { h: "Your rights", p: ["You may ask to access, correct or delete your personal information, subject to applicable law (including India's Digital Personal Data Protection Act, 2023). Please contact us using the details on our Contact page."] },
        { h: "Cookies", p: ["This website uses only essential storage needed for it to work (for example, remembering your plan selections and admin sign-in). If analytics or marketing tools are added, this policy will be updated."] },
      ]}
    />
  );
}
