export const serviceSlugs = [
  "luxury-accommodation", "travel-tourism", "transportation", "food-dining", "weddings-events",
  "exclusive-experiences", "wellness-spa", "concierge", "corporate-hospitality", "hotel-management-marketing",
];
export const experienceSlugs = [
  "royal-rajasthan-escape", "sunset-on-lake-pichola", "private-palace-dining",
  "into-the-wild", "a-wedding-in-udaipur", "wellness-in-nature",
];
export const publicRoutes = [
  "/", "/about", "/services", ...serviceSlugs.map((s) => `/services/${s}`),
  "/experiences", ...experienceSlugs.map((s) => `/experiences/${s}`),
  "/gallery", "/contact", "/enquire", "/faq", "/privacy-policy", "/terms",
  "/cancellation-policy", "/partner-with-us",
];
