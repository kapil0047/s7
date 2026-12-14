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
        { h: "S7 Concierge (website chat)", p: ["The S7 Concierge is an automated assistant, not a person. When AI replies are switched on, the messages you type are sent to our AI provider, Anthropic, to generate a reply. S7 does not keep a chat history: the conversation stays only in your open browser tab and disappears when you clear it or close the page.", "If you choose to submit an enquiry or request a callback from the chat, the details you confirm are saved as an enquiry in the same way as our enquiry form. We also record anonymous usage counts (for example, that the chat was opened or WhatsApp was selected, and which service was involved) without your name, contact details, IP address or message text.", "Choosing Continue on WhatsApp opens WhatsApp with a message you can edit; nothing is sent until you press Send, and WhatsApp's own privacy policy then applies. Please never share card numbers, passwords or one-time codes in the chat."] },
        { h: "How we use it", p: ["We use your information to respond to your enquiry, prepare proposals and, if you proceed, arrange the services you request. We do not sell your personal information.", "Where a service is delivered by a partner (for example a hotel or transport operator), we share only the details needed to fulfil your request."] },
        { h: "Legal basis and consent", p: ["We process enquiry information with your consent, which you give when submitting a form, and as needed to take steps at your request before entering into an agreement. You may withdraw consent at any time."] },
        { h: "Retention and security", p: ["Enquiries are stored in a secured database with restricted access. We keep information only as long as necessary for the purposes described here or as required by law."] },
        { h: "Your rights", p: ["You may ask to access, correct or delete your personal information, subject to applicable law (including India's Digital Personal Data Protection Act, 2023). Please contact us using the details on our Contact page."] },
        { h: "Cookies", p: ["This website uses only essential storage needed for it to work (for example, remembering your plan selections and admin sign-in). If analytics or marketing tools are added, this policy will be updated."] },
      ]}
    />
  );
}
