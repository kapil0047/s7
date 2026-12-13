import type { ImageKey } from "./images";

export type FieldType = "destination" | "dateRange" | "date" | "time" | "guests" | "rooms" | "select" | "multi" | "text" | "textarea" | "budget";

export type EnquiryField = {
  name: string;
  label: string;
  type: FieldType;
  options?: string[];
  placeholder?: string;
};

export type SubService = { name: string; desc: string; image?: ImageKey };
export type FAQ = { q: string; a: string };
export type Step = { title: string; desc: string };

export type HeroVariant =
  | "immersive"
  | "split-green"
  | "letterbox"
  | "candlelit"
  | "romantic"
  | "cinematic"
  | "serene"
  | "membership"
  | "executive"
  | "editorial";

export type Service = {
  slug: string;
  index: string;
  name: string;
  shortName: string;
  tagline: string;
  short: string;
  headline: string; // use \n for intentional line breaks; *text* for italic accent
  heroVariant: HeroVariant;
  hero: ImageKey;
  heroAlt?: ImageKey;
  metaDescription: string;
  intro: { label: string; heading: string; body: string[] };
  subLabel: string;
  subHeading: string;
  subServices: SubService[];
  gallery: ImageKey[];
  galleryHeading: string;
  processHeading: string;
  process: Step[];
  faqs: FAQ[];
  cta: string;
  ctaBody: string;
  ctaImage: ImageKey;
  fields: EnquiryField[];
  related: string[];
  quote?: string;
};

const guests: EnquiryField = { name: "guests", label: "Guests", type: "guests" };

export const services: Service[] = [
  /* ─────────────────────────────── 01 ─────────────────────────────── */
  {
    slug: "luxury-accommodation",
    index: "01",
    name: "Luxury Accommodation",
    shortName: "Accommodation",
    tagline: "Palaces, villas and hideaways chosen with care.",
    short: "From heritage palaces to private villas, we find the stay that fits the way you travel.",
    headline: "A stay that\nbegins *with you.*",
    heroVariant: "immersive",
    hero: "acc-heritage-pool",
    heroAlt: "acc-room",
    metaDescription:
      "Luxury hotels, heritage palaces, private villas, jungle lodges and glamping across India — personally matched to you by S7 Hospitality Services.",
    intro: {
      label: "Luxury Accommodation",
      heading: "A sense of place,\nwithout compromise.",
      body: [
        "The right stay sets the tone for everything that follows. We begin by listening — to who is travelling, the pace you prefer and the moments you hope for — and then shortlist properties that genuinely suit you.",
        "Whether it is a palace suite above Lake Pichola, a quiet villa with its own pool or a forest lodge on the edge of a national park, we handle the details: room selection, arrival preferences, special occasions and the small courtesies that make a place feel like yours.",
      ],
    },
    subLabel: "Ways to stay",
    subHeading: "Find the place\nthat feels like yours.",
    subServices: [
      { name: "Luxury Hotels & Resorts", desc: "Celebrated hotels and resorts, booked with thoughtful room selection and arrival preferences.", image: "acc-garden-pool" },
      { name: "Heritage Hotels & Palaces", desc: "Former royal residences and havelis where history is part of the hospitality.", image: "palace-courtyard" },
      { name: "Boutique Hotels", desc: "Intimate, design-led properties with character and attentive service.", image: "acc-boutique" },
      { name: "Private Villas", desc: "Whole-home privacy with pools, gardens and optional in-villa staff.", image: "acc-villa-sea" },
      { name: "Luxury Homestays", desc: "Gracious family homes that open a window onto local life.", image: "acc-living" },
      { name: "Jungle Lodges", desc: "Lodges close to India's great wildlife reserves, with naturalist-led days.", image: "acc-jungle" },
      { name: "Luxury Camping & Glamping", desc: "Canvas suites under desert skies or mountain ridges, without giving up comfort.", image: "acc-glamping" },
      { name: "Serviced Apartments", desc: "Spacious apartments for longer stays, relocations and working visits.", image: "acc-linen" },
    ],
    gallery: ["acc-heritage-pool", "acc-room", "acc-resort-dusk", "acc-breakfast", "palace-corridor", "acc-garden-pool"],
    galleryHeading: "The rare feeling of being expected.",
    processHeading: "How we find your stay",
    process: [
      { title: "Listen", desc: "A short conversation about who is travelling, when, and what matters most." },
      { title: "Shortlist", desc: "A considered selection of properties, with honest notes on each." },
      { title: "Arrange", desc: "Reservations, room preferences, transfers and any special occasions." },
      { title: "Host", desc: "One point of contact before arrival and throughout your stay." },
    ],
    faqs: [
      { q: "Do I need to pay to make an accommodation enquiry?", a: "No. Enquiries are free and carry no obligation. We share options and a quotation; nothing is booked until you confirm and the property confirms availability." },
      { q: "Can you combine different types of stays in one trip?", a: "Yes. Many journeys pair a city hotel with a heritage palace and a wildlife lodge. Add each requirement to My S7 Plan and we will coordinate them together." },
      { q: "Can you arrange stays for large families or groups?", a: "Yes — from adjoining rooms to entire villas or hotel buyouts, subject to availability at the time of your request." },
      { q: "Is availability shown on the website live?", a: "No. Availability changes constantly, so we confirm it directly with each property once we understand your dates." },
    ],
    cta: "Find Your Perfect Stay.",
    ctaBody: "Share your dates and preferences — we will return with a considered shortlist.",
    ctaImage: "lake-night",
    fields: [
      { name: "destination", label: "Destination", type: "destination" },
      { name: "category", label: "Accommodation type", type: "select", options: ["Luxury Hotels & Resorts", "Heritage Hotels & Palaces", "Boutique Hotels", "Private Villas", "Luxury Homestays", "Jungle Lodges", "Luxury Camping & Glamping", "Serviced Apartments", "Open to suggestions"] },
      { name: "dates", label: "Check-in / Check-out", type: "dateRange" },
      guests,
      { name: "rooms", label: "Rooms", type: "rooms" },
    ],
    related: ["transportation", "food-dining", "wellness-spa"],
  },

  /* ─────────────────────────────── 02 ─────────────────────────────── */
  {
    slug: "travel-tourism",
    index: "02",
    name: "Travel & Tourism",
    shortName: "Travel",
    tagline: "Journeys shaped around your curiosity.",
    short: "Private, unhurried journeys across India and beyond — designed around what moves you.",
    headline: "Go beyond\nthe *expected.*",
    heroVariant: "split-green",
    hero: "travel-jaipur",
    metaDescription:
      "Customised luxury tours across India and abroad — heritage, wildlife, spiritual journeys, honeymoons and weekend escapes, planned by S7 Hospitality Services.",
    intro: {
      label: "Travel & Tourism",
      heading: "Every journey,\nwritten for one.",
      body: [
        "We do not sell fixed packages. Each itinerary begins as a blank page and is shaped around your interests, your pace and the season — so that a morning at a fort, an afternoon with a craftsperson and an evening on the lake feel naturally connected.",
        "Behind every journey is careful planning: realistic travel times, the right guide for the right place, comfortable transfers and room to simply pause.",
      ],
    },
    subLabel: "Journeys",
    subHeading: "Where would\nyou like to go?",
    subServices: [
      { name: "Customised Tour Packages", desc: "Itineraries designed from scratch around your interests and pace.", image: "travel-blue-city" },
      { name: "Domestic & International Tours", desc: "Across India's regions, or further afield with the same personal care.", image: "taj-mahal" },
      { name: "Heritage & Cultural Tours", desc: "Forts, palaces, craft villages and living traditions with expert guides.", image: "amber-fort" },
      { name: "Wildlife Safari Packages", desc: "Ranthambore, Kanha, Corbett and beyond, with lodges chosen for the season.", image: "travel-tiger" },
      { name: "Adventure Tourism", desc: "Treks, rafting and high-altitude journeys, planned with safety first.", image: "travel-himalaya" },
      { name: "Religious & Spiritual Tours", desc: "Pilgrimages and contemplative journeys arranged with sensitivity.", image: "travel-temple" },
      { name: "Honeymoon Packages", desc: "Unhurried, private journeys for two — from desert camps to the coast.", image: "travel-beach" },
      { name: "Luxury Weekend Getaways", desc: "Short escapes close to home, planned so you can simply arrive.", image: "acc-resort-dusk" },
      { name: "Guided City Tours", desc: "Private walks and drives through India's great cities with local experts.", image: "hawa-mahal" },
    ],
    gallery: ["travel-kerala", "jodhpur-fort", "travel-safari", "travel-himalaya", "hawa-mahal", "lake-boat"],
    galleryHeading: "Places that stay with you.",
    processHeading: "From first idea to final day",
    process: [
      { title: "Imagine", desc: "Tell us what draws you — a region, a feeling, a celebration." },
      { title: "Design", desc: "We draft a day-by-day itinerary and refine it with you." },
      { title: "Prepare", desc: "Stays, guides, transfers and permits arranged and confirmed." },
      { title: "Travel", desc: "A dedicated contact on call from arrival to departure." },
    ],
    faqs: [
      { q: "Are your tours fixed packages?", a: "No. Every itinerary is designed for the traveller. Ideas on this page are starting points only." },
      { q: "Do you arrange international journeys?", a: "Yes, we can plan international travel. Visa requirements remain the traveller's responsibility, though we will share guidance." },
      { q: "How far in advance should I plan?", a: "For peak season (October to March) and wildlife safaris, we recommend reaching out early, as permits and preferred lodges are limited." },
      { q: "Can the itinerary change once I'm travelling?", a: "Where possible, yes. Your point of contact can adjust plans on the ground, subject to availability." },
    ],
    cta: "Design Your Journey.",
    ctaBody: "Share a few ideas and we will sketch a first itinerary for you to shape.",
    ctaImage: "lake-sunset",
    fields: [
      { name: "destination", label: "Region of interest", type: "destination" },
      { name: "interests", label: "Interests", type: "multi", options: ["Heritage", "Wildlife", "Culture & craft", "Spiritual", "Adventure", "Food", "Romance", "Relaxation"] },
      { name: "duration", label: "Duration", type: "select", options: ["Weekend (2–3 nights)", "Short (4–6 nights)", "One week", "Ten days", "Two weeks or more"] },
      { name: "dates", label: "Travel window", type: "dateRange" },
      guests,
    ],
    related: ["luxury-accommodation", "exclusive-experiences", "transportation"],
  },

  /* ─────────────────────────────── 03 ─────────────────────────────── */
  {
    slug: "transportation",
    index: "03",
    name: "Transportation Services",
    shortName: "Transportation",
    tagline: "Arrivals and departures, quietly composed.",
    short: "Chauffeur-driven cars, private aviation, coaches and yachts — every transfer handled with calm precision.",
    headline: "A composed journey,\n*door to door.*",
    heroVariant: "letterbox",
    hero: "tr-car",
    metaDescription:
      "Airport transfers, chauffeur services, luxury car rentals, private jets, helicopters, coaches and yacht experiences — arranged by S7 Hospitality Services.",
    intro: {
      label: "Transportation",
      heading: "The journey between\nis part of the stay.",
      body: [
        "A well-timed pickup, a vehicle suited to the road ahead and a chauffeur who knows when to talk and when to let the view speak — these are the things that make travel feel effortless.",
        "We coordinate every movement of your trip, from the first airport meet to the last transfer home, and keep your plans in step with flight times, guest arrivals and event schedules.",
      ],
    },
    subLabel: "Ways to travel",
    subHeading: "Choose how\nyou arrive.",
    subServices: [
      { name: "Airport Transfers", desc: "Meet-and-greet arrivals and timely departures, tracked against your flight.", image: "tr-airport" },
      { name: "Luxury Car Rentals", desc: "Premium saloons and SUVs for self-paced travel or special days.", image: "tr-car-road" },
      { name: "Chauffeur Services", desc: "Professional, discreet chauffeurs by the hour, day or entire journey.", image: "tr-chauffeur" },
      { name: "Private Jet Booking", desc: "Charter enquiries handled through licensed operators.", image: "tr-jet" },
      { name: "Helicopter Services", desc: "Scenic flights and point-to-point transfers, subject to permissions.", image: "tr-helicopter" },
      { name: "Tourist Coaches", desc: "Comfortable coaches for groups, weddings and corporate movements.", image: "co-traveller" },
      { name: "Railway & Flight Reservations", desc: "Ticketing support, including heritage and luxury rail journeys.", image: "tr-train" },
      { name: "Private Boat & Yacht Experiences", desc: "Lake cruises and coastal charters for celebrations or quiet sunsets.", image: "tr-yacht" },
    ],
    gallery: ["tr-jet-cabin", "tr-car", "tr-yacht", "tr-train", "tr-helicopter", "lake-boat"],
    galleryHeading: "Every mile, considered.",
    processHeading: "How a transfer comes together",
    process: [
      { title: "Request", desc: "Share the route, timings and number of passengers." },
      { title: "Match", desc: "We propose suitable vehicles and confirm the operator." },
      { title: "Confirm", desc: "Chauffeur and vehicle details are sent ahead of the journey." },
      { title: "Monitor", desc: "We track flights and timings so you are never kept waiting." },
    ],
    faqs: [
      { q: "Who operates the vehicles and aircraft?", a: "Journeys are fulfilled through licensed transport operators. We confirm operator and vehicle details before your journey." },
      { q: "Can you coordinate transport for a wedding or event?", a: "Yes. We plan guest movement schedules, airport shuttles and VIP cars as one coordinated plan." },
      { q: "Is private aviation always available?", a: "Charter and helicopter services depend on aircraft availability, permissions and weather. We will advise what is possible for your dates." },
    ],
    cta: "Arrange Your Journey.",
    ctaBody: "Tell us where you need to be — we will take care of how.",
    ctaImage: "tr-jet",
    fields: [
      { name: "transferType", label: "Transfer type", type: "select", options: ["Airport transfer", "Chauffeur service", "Luxury car rental", "Private jet", "Helicopter", "Tourist coach", "Rail / flight reservation", "Boat or yacht"] },
      { name: "pickup", label: "Pickup location", type: "text", placeholder: "Airport, hotel or address" },
      { name: "dropoff", label: "Drop-off location", type: "text", placeholder: "Destination" },
      { name: "date", label: "Date", type: "date" },
      { name: "time", label: "Preferred time", type: "time" },
      { name: "guests", label: "Passengers", type: "guests" },
    ],
    related: ["luxury-accommodation", "travel-tourism", "corporate-hospitality"],
  },

  /* ─────────────────────────────── 04 ─────────────────────────────── */
  {
    slug: "food-dining",
    index: "04",
    name: "Food & Dining",
    shortName: "Dining",
    tagline: "Tables set for the moments that matter.",
    short: "Reservations, private chefs and royal dining — every table set with intention.",
    headline: "A table worth\n*remembering.*",
    heroVariant: "candlelit",
    hero: "dn-candlelit",
    heroAlt: "dn-chai",
    metaDescription:
      "Fine dining reservations, private chefs, royal and Rajasthani dining, candlelight dinners, catering and culinary tours, curated by S7 Hospitality Services.",
    intro: {
      label: "Food & Dining",
      heading: "Flavour, setting\nand good company.",
      body: [
        "Great dining is about more than the menu. It is the light as the sun sets over the lake, the pace of service, the story behind each dish and the people around the table.",
        "From securing the right table to bringing a private chef into your villa or staging a royal dinner in a palace courtyard, we shape each meal around the occasion — and around every guest's preferences.",
      ],
    },
    subLabel: "Dining",
    subHeading: "Choose\nthe occasion.",
    subServices: [
      { name: "Fine Dining Reservations", desc: "The right table at the right restaurant, with preferences noted in advance.", image: "dn-table" },
      { name: "Private Chef Services", desc: "Chefs who cook in your villa or home, with menus designed with you.", image: "dn-chef" },
      { name: "Outdoor Catering", desc: "Catering for gatherings in gardens, courtyards and open landscapes.", image: "dn-hilltop" },
      { name: "Royal Dining Experiences", desc: "Multi-course dinners in heritage settings, served in the old tradition.", image: "palace-pillars" },
      { name: "Candlelight Dinners", desc: "Private dinners for two, arranged for proposals and anniversaries.", image: "dn-candles" },
      { name: "Rooftop & Lakeside Dining", desc: "Tables set where the view is part of the menu.", image: "dn-sunset" },
      { name: "Traditional Rajasthani Dining", desc: "Dal baati, laal maas and regional thalis, served with warmth.", image: "dn-thali" },
      { name: "Food & Culinary Tours", desc: "Markets, kitchens and street food with knowledgeable local hosts.", image: "dn-spices" },
    ],
    gallery: ["dn-curry", "dn-chai", "dn-table", "dn-spices", "dn-waiter", "dn-hilltop"],
    galleryHeading: "The texture of a good meal.",
    processHeading: "Planning a dining experience",
    process: [
      { title: "Occasion", desc: "Tell us what you are celebrating and who is at the table." },
      { title: "Preferences", desc: "Cuisine, dietary requirements and the setting you imagine." },
      { title: "Proposal", desc: "Venue, menu direction and service style for your approval." },
      { title: "Service", desc: "We coordinate on the day so you can simply enjoy it." },
    ],
    faqs: [
      { q: "Can you accommodate dietary requirements?", a: "Yes. Share allergies and preferences — vegetarian, Jain, vegan, gluten-free and others — and we will brief every kitchen involved." },
      { q: "Can a private chef cook at our villa?", a: "Yes, subject to the property's permission and kitchen facilities. We confirm this when proposing your menu." },
      { q: "Do you guarantee reservations at specific restaurants?", a: "We will always try. Reservations are confirmed only once the restaurant confirms them." },
    ],
    cta: "Plan Your Dining Experience.",
    ctaBody: "Tell us the occasion and we will set the table.",
    ctaImage: "dn-sunset",
    fields: [
      { name: "occasion", label: "Occasion", type: "select", options: ["Romantic dinner", "Celebration", "Family gathering", "Business dinner", "Private chef at home/villa", "Culinary tour", "Other"] },
      { name: "cuisine", label: "Cuisine preferences", type: "multi", options: ["Rajasthani", "North Indian", "South Indian", "Continental", "Pan-Asian", "Chef's choice"] },
      { name: "date", label: "Date", type: "date" },
      { name: "time", label: "Preferred time", type: "time" },
      guests,
      { name: "dietary", label: "Dietary preferences", type: "text", placeholder: "Vegetarian, Jain, allergies…" },
    ],
    related: ["weddings-events", "exclusive-experiences", "luxury-accommodation"],
  },

  /* ─────────────────────────────── 05 ─────────────────────────────── */
  {
    slug: "weddings-events",
    index: "05",
    name: "Wedding & Event Management",
    shortName: "Weddings & Events",
    tagline: "Celebrations planned to the last petal.",
    short: "Destination and palace weddings, private celebrations and corporate events — planned with heart and precision.",
    headline: "A celebration\nentirely *your own.*",
    heroVariant: "romantic",
    hero: "wd-ritual",
    heroAlt: "wd-bride",
    metaDescription:
      "Destination and royal palace weddings, décor, private celebrations, conferences and entertainment management in Udaipur and across India by S7 Hospitality Services.",
    intro: {
      label: "Weddings & Events",
      heading: "Every detail,\nheld with care.",
      body: [
        "A wedding brings together families, traditions and hundreds of small decisions. We help you make them calmly — from choosing a venue and shaping the décor to managing guest travel, stays and every ceremony across the days.",
        "The same care extends to milestone birthdays, anniversaries, product launches and conferences: one team, one plan and a clear timeline everyone can trust.",
      ],
    },
    subLabel: "Celebrations",
    subHeading: "Moments we\nhelp create.",
    subServices: [
      { name: "Destination Weddings", desc: "Weddings in Udaipur, Jaipur, Goa and beyond, with guest logistics handled.", image: "wd-couple" },
      { name: "Royal Palace Weddings", desc: "Ceremonies in heritage palaces and forts, subject to venue availability.", image: "palace-courtyard" },
      { name: "Wedding Planning & Decoration", desc: "Concept, design, florals and lighting brought together as one vision.", image: "wd-arch" },
      { name: "Corporate Events", desc: "Launches, dinners and offsites delivered with polish.", image: "wd-hall" },
      { name: "Private Celebrations", desc: "Intimate gatherings planned with the same care as a grand event.", image: "dn-table" },
      { name: "Birthday & Anniversary Events", desc: "Milestones marked with thoughtful settings and surprises.", image: "wd-flowers" },
      { name: "Conferences & Exhibitions", desc: "Venues, AV, delegate management and hospitality.", image: "co-conference" },
      { name: "Pre-Wedding Photoshoots", desc: "Locations, permissions and photographers for your story.", image: "wd-hands" },
      { name: "Entertainment & Artist Management", desc: "Folk musicians, performers and artists sourced and managed.", image: "ex-folk" },
    ],
    gallery: ["wd-bride", "wd-mehndi", "wd-reception", "wd-sangeet", "wd-flowers", "wd-hands"],
    galleryHeading: "A little inspiration.",
    processHeading: "Your planning timeline",
    process: [
      { title: "12 months before", desc: "Vision, guest estimate, budget direction and venue shortlist." },
      { title: "9 months before", desc: "Venue confirmed, design concept, key vendors and save-the-dates." },
      { title: "6 months before", desc: "Guest stays and travel blocked, décor and entertainment finalised." },
      { title: "3 months before", desc: "Ceremony schedules, menus, transport plans and rehearsals mapped." },
      { title: "The final weeks", desc: "Run-of-show, guest welcome and an on-ground team in place." },
      { title: "The celebration", desc: "We manage every moment so you can be fully present." },
    ],
    faqs: [
      { q: "Can you plan a wedding if we live overseas?", a: "Yes. Much of the planning can happen remotely, with regular calls and clear decision points." },
      { q: "Do you work with our preferred vendors?", a: "Absolutely. We are happy to coordinate with vendors you already trust alongside our own recommendations." },
      { q: "How are budgets handled?", a: "Share a budget preference if you wish. We build a transparent estimate before anything is confirmed. There is no charge to enquire." },
      { q: "Do you handle guest accommodation and transfers?", a: "Yes — room blocks, airport shuttles and welcome desks can all be part of your plan." },
    ],
    cta: "Begin Planning Your Celebration.",
    ctaBody: "Share your date, guest count and vision — we will take it from there.",
    ctaImage: "wd-reception",
    fields: [
      { name: "eventType", label: "Event type", type: "select", options: ["Destination wedding", "Royal palace wedding", "Pre-wedding shoot", "Birthday / anniversary", "Private celebration", "Corporate event", "Conference / exhibition", "Other"] },
      { name: "destination", label: "Preferred destination", type: "destination" },
      { name: "dates", label: "Event dates", type: "dateRange" },
      { name: "guests", label: "Expected guests", type: "select", options: ["Under 50", "50 – 150", "150 – 300", "300 – 600", "600+"] },
      { name: "budget", label: "Budget preference", type: "budget" },
    ],
    related: ["luxury-accommodation", "food-dining", "transportation"],
  },

  /* ─────────────────────────────── 06 ─────────────────────────────── */
  {
    slug: "exclusive-experiences",
    index: "06",
    name: "Exclusive Experiences",
    shortName: "Experiences",
    tagline: "Moments you won't find on any itinerary.",
    short: "Private boat rides, balloon flights, desert evenings and living heritage — arranged just for you.",
    headline: "Beyond the\n*ordinary.*",
    heroVariant: "cinematic",
    hero: "ex-balloon-dunes",
    metaDescription:
      "Private lake boat rides, hot air balloons, desert safaris, vintage cars, folk performances, village visits and photography tours with S7 Hospitality Services.",
    intro: {
      label: "Exclusive Experiences",
      heading: "The moments\nbetween the plans.",
      body: [
        "Some of the best memories happen off the main road: a dawn balloon flight above the dunes, a private boat on a still lake, an evening of folk music under the stars.",
        "We arrange these experiences privately and thoughtfully, with trusted local partners and timing that lets each one breathe.",
      ],
    },
    subLabel: "Experiences",
    subHeading: "Choose your\nmoment.",
    subServices: [
      { name: "Private Lake Boat Rides", desc: "Sunset and dawn cruises on Udaipur's lakes, with refreshments on board.", image: "ex-oarsman" },
      { name: "Hot Air Balloon Rides", desc: "Dawn flights over the countryside, weather permitting.", image: "ex-balloon-sunset" },
      { name: "Horse Riding", desc: "Gentle rides through countryside and dunes with experienced handlers.", image: "ex-horse" },
      { name: "Vintage Car Experiences", desc: "Drives in classic cars through heritage lanes.", image: "ex-vintage" },
      { name: "Desert Safari", desc: "Dunes, camel caravans and dinner under a sky full of stars.", image: "ex-desert-walk" },
      { name: "Cultural & Folk Performances", desc: "Private performances by Rajasthani musicians and dancers.", image: "ex-musician" },
      { name: "Village Experiences", desc: "Craft, cooking and conversation with rural communities.", image: "ex-village" },
      { name: "Sunset Experiences", desc: "Rooftops, ghats and hilltops chosen for the evening light.", image: "lake-sunset" },
      { name: "Photography Tours", desc: "Guided walks with photographers who know the light and the lanes.", image: "ex-camera" },
      { name: "VR & Immersive Heritage", desc: "Immersive storytelling at heritage sites, where available.", image: "ex-museum" },
    ],
    gallery: ["ex-balloon-dunes", "ex-folk", "lake-palace-white", "ex-fort-bird", "hero-desert", "ex-oarsman"],
    galleryHeading: "Scenes from the journey.",
    processHeading: "Arranging an experience",
    process: [
      { title: "Discover", desc: "Browse ideas or tell us the feeling you are looking for." },
      { title: "Tailor", desc: "We fit timing, group size and comfort to your trip." },
      { title: "Confirm", desc: "Partners, permits and weather checks are confirmed in advance." },
      { title: "Experience", desc: "Arrive, be present — the details are already handled." },
    ],
    faqs: [
      { q: "Are experiences private?", a: "Most experiences can be arranged privately. Some, such as balloon flights, may involve shared operations depending on the operator." },
      { q: "What happens if the weather changes?", a: "Weather-dependent experiences may be rescheduled or substituted. We will keep you informed." },
      { q: "Are experiences suitable for children or older guests?", a: "Many are. Let us know about your group and we will recommend suitable options." },
    ],
    cta: "Discover Your Experience.",
    ctaBody: "Tell us what you would love to feel — wonder, calm, adventure — and we will suggest the moment.",
    ctaImage: "ex-fort-bird",
    fields: [
      { name: "experiences", label: "Experiences of interest", type: "multi", options: ["Boat ride", "Hot air balloon", "Horse riding", "Vintage car", "Desert safari", "Folk performance", "Village visit", "Sunset", "Photography tour", "Immersive heritage"] },
      { name: "destination", label: "Destination", type: "destination" },
      { name: "date", label: "Preferred date", type: "date" },
      { name: "time", label: "Time of day", type: "time" },
      guests,
    ],
    related: ["travel-tourism", "food-dining", "luxury-accommodation"],
  },

  /* ─────────────────────────────── 07 ─────────────────────────────── */
  {
    slug: "wellness-spa",
    index: "07",
    name: "Wellness & Spa",
    shortName: "Wellness",
    tagline: "Restoration, at a gentler pace.",
    short: "Spa rituals, Ayurveda, yoga and wellness retreats in places that invite stillness.",
    headline: "A slower\n*rhythm of life.*",
    heroVariant: "serene",
    hero: "wl-room",
    heroAlt: "wl-pebbles",
    metaDescription:
      "Luxury spa reservations, Ayurvedic treatments, yoga and meditation retreats and wellness resorts across India, arranged by S7 Hospitality Services.",
    intro: {
      label: "Wellness & Spa",
      heading: "Time to\nreturn to yourself.",
      body: [
        "Wellness begins with permission to slow down. We arrange restorative time — a single spa afternoon or a fortnight of Ayurveda — at centres and resorts chosen for their practitioners, setting and calm.",
        "Every programme starts with your goals and any health considerations, so that what is planned genuinely supports you.",
      ],
    },
    subLabel: "Wellness",
    subHeading: "Ways to\nrestore.",
    subServices: [
      { name: "Luxury Spa Reservations", desc: "Treatments at respected spas, booked around your day.", image: "wl-stones" },
      { name: "Ayurvedic Treatments", desc: "Traditional therapies guided by qualified practitioners.", image: "wl-oil" },
      { name: "Yoga & Meditation Retreats", desc: "Daily practice in quiet places, from the Himalayas to the coast.", image: "wl-yoga-water" },
      { name: "Wellness Tourism", desc: "Journeys built around rest, nourishment and movement.", image: "wl-yoga-forest" },
      { name: "Fitness Retreats", desc: "Active programmes with trainers, trails and recovery time.", image: "travel-himalaya" },
      { name: "Luxury Wellness Resorts", desc: "Immersive stays at destination wellness resorts.", image: "wl-pool" },
    ],
    gallery: ["wl-steam", "wl-powders", "wl-pool", "wl-yoga-forest", "wl-pebbles", "wl-room"],
    galleryHeading: "Stillness, in detail.",
    processHeading: "Shaping a wellness journey",
    process: [
      { title: "Understand", desc: "Your intentions, routine and any health considerations." },
      { title: "Recommend", desc: "Centres and programmes that suit your goals." },
      { title: "Prepare", desc: "Stays, consultations and transfers arranged gently." },
      { title: "Restore", desc: "Time protected, with support whenever you need it." },
    ],
    faqs: [
      { q: "Are treatments medical?", a: "Spa and wellness programmes are not a substitute for medical care. Please consult your doctor about any health conditions before booking." },
      { q: "Can wellness be part of a wider trip?", a: "Yes — a few days of retreat often sits beautifully at the end of a busier journey." },
      { q: "How long should an Ayurvedic programme be?", a: "Traditional programmes often run from 7 to 21 days. Practitioners will advise during consultation." },
    ],
    cta: "Begin Your Wellness Journey.",
    ctaBody: "Tell us how you would like to feel — we will find the place and the people.",
    ctaImage: "wl-yoga-forest",
    fields: [
      { name: "programme", label: "Programme", type: "select", options: ["Spa reservation", "Ayurveda", "Yoga & meditation", "Wellness journey", "Fitness retreat", "Wellness resort stay"] },
      { name: "destination", label: "Destination", type: "destination" },
      { name: "dates", label: "Dates", type: "dateRange" },
      guests,
      { name: "goals", label: "Your intentions", type: "text", placeholder: "Rest, detox, movement, healing…" },
    ],
    related: ["luxury-accommodation", "travel-tourism", "food-dining"],
  },

  /* ─────────────────────────────── 08 ─────────────────────────────── */
  {
    slug: "concierge",
    index: "08",
    name: "Concierge Services",
    shortName: "Concierge",
    tagline: "One call, and it is taken care of.",
    short: "Personal, around-the-clock assistance — reservations, VIP handling and the requests in between.",
    headline: "Consider it\n*taken care of.*",
    heroVariant: "membership",
    hero: "cc-desk",
    heroAlt: "cc-chandelier",
    metaDescription:
      "24/7 guest assistance, personal travel concierge, VIP handling, restaurant reservations, shopping assistance, multilingual guides and special occasions with S7.",
    intro: {
      label: "Concierge",
      heading: "A trusted voice,\nwhenever you need one.",
      body: [
        "Our concierge is a single, dedicated contact who knows your plans and your preferences — someone you can simply message when something needs arranging.",
        "From a last-minute table to a surprise for a loved one, from VIP airport assistance to a multilingual guide for visiting family, we look after the requests that make a trip feel personal.",
      ],
    },
    subLabel: "Assistance",
    subHeading: "How may\nwe help?",
    subServices: [
      { name: "24/7 Guest Assistance", desc: "A contact who is reachable throughout your journey." },
      { name: "Personal Travel Concierge", desc: "Changes, bookings and ideas handled on your behalf." },
      { name: "VIP Guest Handling", desc: "Discreet arrangements for high-profile guests and delegations." },
      { name: "Restaurant Reservations", desc: "Tables secured and preferences shared ahead of time." },
      { name: "Personal Shopping Assistance", desc: "Textiles, jewellery and craft with trusted guides." },
      { name: "Multilingual Tour Guides", desc: "Guides fluent in the language your guests are most at ease in." },
      { name: "Special Occasion Arrangements", desc: "Proposals, birthdays and surprises, quietly planned." },
      { name: "Travel Itinerary Planning", desc: "Day plans that balance discovery with rest." },
    ],
    gallery: ["cc-service", "cc-marble", "cc-chandelier", "cc-luggage", "arches-portrait", "palace-door"],
    galleryHeading: "Hospitality, in person.",
    processHeading: "How concierge works",
    process: [
      { title: "Reach out", desc: "Call, message or email with your request." },
      { title: "Clarify", desc: "We confirm the details and any preferences." },
      { title: "Arrange", desc: "Your concierge makes it happen and keeps you updated." },
      { title: "Follow through", desc: "We check everything went as it should." },
    ],
    faqs: [
      { q: "Is concierge available around the clock?", a: "Round-the-clock assistance can be arranged for guests travelling with S7. Coverage is confirmed as part of your plan." },
      { q: "Can I request something that isn't listed?", a: "Please do. If it is legal, safe and possible, we will try our best to arrange it." },
      { q: "How do you handle privacy for VIP guests?", a: "Discretion is central to our work. Personal details are shared only with partners who need them to deliver your request." },
    ],
    cta: "Speak With a Concierge.",
    ctaBody: "Share what you need and how you prefer to be contacted.",
    ctaImage: "palace-corridor",
    fields: [
      { name: "category", label: "Assistance category", type: "select", options: ["24/7 guest assistance", "Travel concierge", "VIP guest handling", "Restaurant reservations", "Personal shopping", "Multilingual guide", "Special occasion", "Itinerary planning", "Something else"] },
      { name: "destination", label: "Where are you?", type: "destination" },
      { name: "date", label: "When is it needed?", type: "date" },
      { name: "request", label: "Your request", type: "textarea", placeholder: "Tell us what you need — as much or as little detail as you like." },
    ],
    related: ["luxury-accommodation", "transportation", "exclusive-experiences"],
  },

  /* ─────────────────────────────── 09 ─────────────────────────────── */
  {
    slug: "corporate-hospitality",
    index: "09",
    name: "Corporate Hospitality",
    shortName: "Corporate",
    tagline: "Business travel, beautifully managed.",
    short: "Corporate stays, retreats, MICE and executive transport — managed end to end.",
    headline: "Business,\n*beautifully arranged.*",
    heroVariant: "executive",
    hero: "co-boardroom",
    heroAlt: "co-skyline",
    metaDescription:
      "Corporate hotel bookings, business travel management, retreats, team building, MICE tourism and executive transportation by S7 Hospitality Services.",
    intro: {
      label: "Corporate Hospitality",
      heading: "Your teams,\nlooked after.",
      body: [
        "Corporate travel works best when it is invisible: rooms ready, cars on time, meeting rooms set and every delegate knowing exactly where to be.",
        "We act as an extension of your team — managing bookings, retreats, conferences and incentive journeys with clear communication, reporting and a single point of accountability.",
      ],
    },
    subLabel: "Corporate solutions",
    subHeading: "Built for\nhow you work.",
    subServices: [
      { name: "Corporate Hotel Bookings", desc: "Negotiated, consistent stays for travelling teams.", image: "hm-room-view" },
      { name: "Business Travel Management", desc: "Flights, stays and transfers coordinated in one place.", image: "co-traveller" },
      { name: "Corporate Retreats", desc: "Offsites in inspiring settings, from palaces to the hills.", image: "heritage-lawn" },
      { name: "Team-Building Activities", desc: "Experiences that bring people together meaningfully.", image: "co-team" },
      { name: "MICE Tourism", desc: "Meetings, incentives, conferences and exhibitions.", image: "co-conference" },
      { name: "Executive Transportation", desc: "Chauffeured cars for leadership and VIP visitors.", image: "tr-car-road" },
      { name: "Corporate Group Packages", desc: "Group travel with structured itineraries and support.", image: "co-lounge" },
    ],
    gallery: ["co-skyline", "co-lounge", "co-conference", "wd-hall", "co-team", "co-traveller"],
    galleryHeading: "Spaces for good work.",
    processHeading: "Planning corporate hospitality",
    process: [
      { title: "Brief", desc: "Objectives, attendee numbers, dates and budget direction." },
      { title: "Propose", desc: "Venues, logistics and an itemised plan." },
      { title: "Deliver", desc: "On-ground coordination and delegate support." },
      { title: "Review", desc: "Post-event summary and reconciliation." },
    ],
    faqs: [
      { q: "Do you offer corporate accounts?", a: "We can set up structured arrangements for organisations with ongoing travel needs. Terms are agreed individually." },
      { q: "Can you manage large conferences?", a: "Yes, including venue sourcing, delegate accommodation, transport and hospitality desks." },
      { q: "Do you provide invoicing suitable for businesses?", a: "Yes. Invoicing and documentation requirements are confirmed when we agree the engagement." },
    ],
    cta: "Plan Your Corporate Experience.",
    ctaBody: "Share your brief — we will respond with a structured proposal.",
    ctaImage: "co-skyline",
    fields: [
      { name: "company", label: "Company", type: "text", placeholder: "Organisation name" },
      { name: "requirement", label: "Requirement", type: "select", options: ["Corporate hotel bookings", "Business travel management", "Corporate retreat", "Team building", "Conference / MICE", "Executive transport", "Group package"] },
      { name: "eventSize", label: "Group size", type: "select", options: ["1 – 10", "10 – 50", "50 – 150", "150 – 500", "500+"] },
      { name: "destination", label: "Destination", type: "destination" },
      { name: "dates", label: "Dates", type: "dateRange" },
    ],
    related: ["transportation", "weddings-events", "luxury-accommodation"],
  },

  /* ─────────────────────────────── 10 ─────────────────────────────── */
  {
    slug: "hotel-management-marketing",
    index: "10",
    name: "Hotel Management & Marketing",
    shortName: "Hotel Management",
    tagline: "Stronger hotels, built from within.",
    short: "Sales, revenue, branding, digital and operations support for hotel owners and partners.",
    headline: "The business behind\n*exceptional hospitality.*",
    heroVariant: "editorial",
    hero: "hm-lobby",
    heroAlt: "hm-reception",
    metaDescription:
      "Hotel sales and marketing, revenue management, branding, digital marketing, OTA management, property management and hospitality consultancy by S7.",
    intro: {
      label: "For hotel owners",
      heading: "Good hospitality\nis good business.",
      body: [
        "Behind every memorable stay is a property that is well run, well positioned and well marketed. We partner with owners of hotels, resorts, heritage properties and homestays to strengthen each of these foundations.",
        "Our work spans brand and positioning, revenue and distribution, digital presence and guest experience — always grounded in the realities of your property and market.",
      ],
    },
    subLabel: "Capabilities",
    subHeading: "What we\nbring to your property.",
    subServices: [
      { name: "Hotel Sales & Marketing", desc: "Positioning, campaigns and sales planning for steady demand." },
      { name: "Revenue Management", desc: "Pricing strategy, forecasting and channel mix." },
      { name: "Hotel Branding", desc: "Identity, story and guest-facing materials." },
      { name: "Digital Marketing", desc: "Search, content and performance marketing." },
      { name: "Social Media Management", desc: "Consistent, beautiful storytelling across platforms." },
      { name: "Online Booking Management", desc: "Direct booking engine set-up and optimisation." },
      { name: "OTA Management", desc: "Listings, content and rate parity across online agencies." },
      { name: "Property Management", desc: "Operational oversight, standards and staffing support." },
      { name: "Hospitality Consultancy", desc: "Feasibility, pre-opening and repositioning advice." },
      { name: "Guest Experience Management", desc: "Service design, reviews and feedback loops." },
      { name: "Hotel Photography & Videography", desc: "Visual content that does your property justice." },
    ],
    gallery: ["hm-reception", "hm-pool-night", "hm-host", "hm-camera", "hm-laptops", "hm-room-view"],
    galleryHeading: "Capabilities in practice.",
    processHeading: "The partnership process",
    process: [
      { title: "Discovery", desc: "A conversation about your property, goals and challenges." },
      { title: "Assessment", desc: "A review of positioning, distribution, operations and guest feedback." },
      { title: "Proposal", desc: "A clear scope, priorities and partnership model." },
      { title: "Implementation", desc: "Hands-on delivery with regular reporting." },
      { title: "Growth", desc: "Ongoing refinement as the property evolves." },
    ],
    faqs: [
      { q: "What kinds of properties do you work with?", a: "Hotels, resorts, heritage properties, boutique stays and homestays. Every engagement begins with a conversation to see if we are the right fit." },
      { q: "Can we engage you for one service only?", a: "Yes — for example, OTA management or a photography commission — or as a broader partnership." },
      { q: "Do you share performance reports?", a: "Yes. Reporting cadence and metrics are agreed at the start of each engagement." },
    ],
    cta: "Partner With S7.",
    ctaBody: "Tell us about your property — we will arrange a consultation.",
    ctaImage: "hm-pool-night",
    fields: [
      { name: "propertyName", label: "Property name", type: "text", placeholder: "Hotel or property name" },
      { name: "propertyType", label: "Property type", type: "select", options: ["Hotel", "Resort", "Heritage property", "Boutique hotel", "Homestay / villa", "Pre-opening project"] },
      { name: "rooms", label: "Number of keys", type: "select", options: ["Under 15", "15 – 40", "40 – 100", "100 – 250", "250+"] },
      { name: "destination", label: "Location", type: "destination" },
      { name: "interests", label: "Areas of interest", type: "multi", options: ["Sales & marketing", "Revenue", "Branding", "Digital & social", "OTA & booking", "Operations", "Consultancy", "Photography"] },
    ],
    related: ["corporate-hospitality", "concierge", "luxury-accommodation"],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const serviceHref = (slug: string) => `/services/${slug}`;
