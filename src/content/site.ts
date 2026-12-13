/**
 * Global site configuration.
 *
 * Contact details are intentionally NOT hard-coded. They come from environment
 * variables (see .env.example) and can be overridden from /admin/settings.
 * Anything left empty is simply hidden on the public website — S7 never shows
 * placeholder phone numbers or addresses.
 */
export const brand = {
  name: "S7 Hospitality Services",
  short: "S7",
  tagline: "All Hospitality Services Under One Roof.",
  headline: "The art of a well-hosted life.",
  description:
    "S7 Hospitality Services brings luxury stays, curated journeys, transport, dining, celebrations, wellness, concierge and hotel management together under one roof — with one dedicated team.",
  country: "India",
};

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export type ContactSettings = {
  phone: string;
  email: string;
  whatsapp: string; // international format digits only, e.g. 9198xxxxxxx
  address: string;
  hours: string;
  instagram: string;
  facebook: string;
  linkedin: string;
};

export const defaultContact: ContactSettings = {
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, ""),
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || "",
  hours: process.env.NEXT_PUBLIC_CONTACT_HOURS || "",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL || "",
};

export const whatsappLink = (number: string, text = "Hello S7, I would like to plan something with you.") =>
  number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : "";

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services", mega: true },
  { label: "Experiences", href: "/experiences" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
] as const;

export const quickLinks = [
  { label: "About S7", href: "/about" },
  { label: "Curated Experiences", href: "/experiences" },
  { label: "Gallery", href: "/gallery" },
  { label: "Partner With Us", href: "/partner-with-us" },
  { label: "Frequently Asked Questions", href: "/faq" },
  { label: "Make an Enquiry", href: "/enquire" },
  { label: "Contact", href: "/contact" },
];

export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Cancellation Policy", href: "/cancellation-policy" },
];

export const destinations = [
  "Udaipur",
  "Jaipur",
  "Jodhpur",
  "Jaisalmer",
  "Ranthambore",
  "Delhi & Agra",
  "Goa",
  "Kerala",
  "Rishikesh",
  "The Himalayas",
  "Elsewhere in India",
  "International",
] as const;

export const timeSlots = ["Morning (8–12)", "Afternoon (12–4)", "Evening (4–8)", "Night (after 8)", "Flexible"];

export const budgetRanges = [
  "Prefer to discuss",
  "Under ₹1 lakh",
  "₹1 – 5 lakh",
  "₹5 – 15 lakh",
  "₹15 – 50 lakh",
  "Above ₹50 lakh",
];

export const contactMethods = ["Phone call", "WhatsApp", "Email"] as const;
