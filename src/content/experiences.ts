import type { ImageKey } from "./images";

export type Experience = {
  slug: string;
  title: string;
  place: string;
  kicker: string;
  summary: string;
  hero: ImageKey;
  gallery: ImageKey[];
  duration: string;
  bestTime: string;
  idealFor: string;
  story: string[];
  moments: { time: string; title: string; desc: string }[];
  includes: string[];
  services: string[]; // service slugs typically combined
};

export const experiences: Experience[] = [
  {
    slug: "royal-rajasthan-escape",
    title: "Royal Rajasthan Escape",
    place: "Udaipur · Jodhpur · Jaipur",
    kicker: "A journey through palace cities",
    summary: "Three palace cities, unhurried days and evenings that feel like a private invitation into Rajasthan's royal past.",
    hero: "jodhpur-fort",
    gallery: ["amber-fort", "hawa-mahal", "palace-balconies", "lake-palace-day"],
    duration: "8 – 10 nights (suggested)",
    bestTime: "October to March",
    idealFor: "Couples, families, first visits to India",
    story: [
      "Begin among the lakes of Udaipur, continue to the blue lanes beneath Mehrangarh in Jodhpur, and end in the pink city of Jaipur — each stay chosen for its sense of history.",
      "Days are paced with care: a private guide at each fort, time with craftspeople, and long lunches in courtyards before evenings of music and lantern light.",
    ],
    moments: [
      { time: "Days 1–3", title: "Udaipur", desc: "Lakeside stay, City Palace with a private guide and a sunset boat on Pichola." },
      { time: "Days 4–6", title: "Jodhpur", desc: "Mehrangarh at golden hour, the old city on foot and a stepwell dinner." },
      { time: "Days 7–9", title: "Jaipur", desc: "Amber Fort in the quiet morning, block-printing and a royal dinner." },
    ],
    includes: ["Heritage and palace stays", "Chauffeured travel between cities", "Private guides at each site", "Curated dining evenings"],
    services: ["luxury-accommodation", "travel-tourism", "transportation", "food-dining"],
  },
  {
    slug: "sunset-on-lake-pichola",
    title: "Sunset on Lake Pichola",
    place: "Udaipur",
    kicker: "An evening on the water",
    summary: "A private boat, the palace walls turning gold and the city lights arriving one by one across the lake.",
    hero: "lake-sunset",
    gallery: ["lake-boat", "ex-oarsman", "lake-palace-white", "lake-night"],
    duration: "Around 2 hours",
    bestTime: "Year-round; most beautiful September to March",
    idealFor: "Couples, proposals, small families",
    story: [
      "As the afternoon softens, step aboard a private boat at the ghats. The City Palace glows behind you as you drift past island palaces and bathing steps.",
      "Refreshments are served on board, and there is always time to pause in the middle of the lake as the sun slips behind the Aravalli hills.",
    ],
    moments: [
      { time: "Late afternoon", title: "Boarding", desc: "Meet your host at the ghat and settle in aboard." },
      { time: "Golden hour", title: "The palaces", desc: "Drift past the City Palace and the island palaces." },
      { time: "Dusk", title: "Lights on the water", desc: "Watch the city light up before returning ashore." },
    ],
    includes: ["Private boat", "Host on board", "Refreshments", "Optional dinner arrangement"],
    services: ["exclusive-experiences", "food-dining"],
  },
  {
    slug: "private-palace-dining",
    title: "Private Palace Dining",
    place: "Udaipur · Jaipur",
    kicker: "A royal table, set for you",
    summary: "A candlelit dinner in a heritage courtyard or terrace, with a menu drawn from royal kitchens.",
    hero: "dn-table",
    gallery: ["dn-candles", "palace-pillars", "dn-chai", "dn-waiter"],
    duration: "An evening",
    bestTime: "October to March",
    idealFor: "Anniversaries, proposals, intimate celebrations",
    story: [
      "Arrive to a courtyard lit by lanterns and a table set just for your party. Musicians play softly as the first course arrives.",
      "Menus are designed with you in advance, drawing on regional royal recipes and your preferences — each course introduced by those who prepared it.",
    ],
    moments: [
      { time: "Arrival", title: "Welcome", desc: "Traditional welcome and a drink at sunset." },
      { time: "Dinner", title: "The courses", desc: "A multi-course menu, served at a relaxed pace." },
      { time: "Late", title: "Music", desc: "Folk musicians close the evening." },
    ],
    includes: ["Heritage venue arrangement", "Custom menu", "Décor and lighting", "Live music (optional)"],
    services: ["food-dining", "exclusive-experiences", "transportation"],
  },
  {
    slug: "into-the-wild",
    title: "Into the Wild",
    place: "Ranthambore",
    kicker: "Tiger country, thoughtfully explored",
    summary: "Early-morning safaris, naturalist-led days and a lodge at the edge of one of India's great reserves.",
    hero: "travel-tiger",
    gallery: ["travel-safari", "acc-jungle", "acc-resort-dusk", "ex-fort-bird"],
    duration: "3 – 4 nights (suggested)",
    bestTime: "October to June (park zones vary)",
    idealFor: "Wildlife lovers, families, photographers",
    story: [
      "Ranthambore's forests, ruins and lakes are home to tigers, leopards and hundreds of bird species. Each day begins before dawn in an open vehicle with an experienced naturalist.",
      "Between safaris, there is time to rest at the lodge, walk the grounds and gather around the fire to share what the forest revealed. Sightings are never guaranteed — which is part of the magic.",
    ],
    moments: [
      { time: "Dawn", title: "Morning safari", desc: "Into the park with your naturalist as the forest wakes." },
      { time: "Midday", title: "Rest", desc: "Long lunch, the pool and quiet hours." },
      { time: "Evening", title: "Fireside", desc: "Stories, stars and dinner under the trees." },
    ],
    includes: ["Lodge stay", "Safari permits (subject to availability)", "Naturalist guide", "Transfers"],
    services: ["luxury-accommodation", "travel-tourism", "transportation"],
  },
  {
    slug: "a-wedding-in-udaipur",
    title: "A Wedding in Udaipur",
    place: "Udaipur",
    kicker: "The city of lakes, for your celebration",
    summary: "Palaces, lakes and gardens as the backdrop for a celebration planned around your families and traditions.",
    hero: "wd-couple",
    gallery: ["wd-arch", "wd-sangeet", "wd-mehndi", "lake-palace-day"],
    duration: "Typically 2 – 4 days of celebration",
    bestTime: "October to March",
    idealFor: "Destination weddings of every size",
    story: [
      "Udaipur offers venues of rare beauty — lakeside palaces, garden estates and heritage havelis. We help you choose the right one for your guest list and ceremonies.",
      "From the mehndi to the pheras and the farewell brunch, every event is planned around a single, clear timeline, with guest stays and transfers coordinated from arrival.",
    ],
    moments: [
      { time: "Day 1", title: "Welcome & mehndi", desc: "Guests arrive to a warm welcome and an afternoon of colour." },
      { time: "Day 2", title: "Sangeet", desc: "An evening of music and dance by the water." },
      { time: "Day 3", title: "The wedding", desc: "Ceremony, celebration and a dinner to remember." },
    ],
    includes: ["Venue discovery", "Design and décor", "Guest stays and transfers", "Entertainment and dining"],
    services: ["weddings-events", "luxury-accommodation", "transportation", "food-dining"],
  },
  {
    slug: "wellness-in-nature",
    title: "Wellness in Nature",
    place: "Rishikesh · Kerala",
    kicker: "Stillness, by the river or the sea",
    summary: "Yoga at sunrise, Ayurvedic care and nourishing food in places where nature does half the work.",
    hero: "wl-yoga-water",
    gallery: ["wl-yoga-forest", "wl-oil", "travel-kerala", "wl-stones"],
    duration: "5 – 14 nights (suggested)",
    bestTime: "Year-round, varies by region",
    idealFor: "Solo travellers, couples, anyone in need of rest",
    story: [
      "In the foothills of the Himalayas or among Kerala's backwaters, mornings begin with gentle practice and end with the sound of water.",
      "Programmes can be as structured or as free as you like — guided by qualified practitioners and centred on rest, nourishment and movement.",
    ],
    moments: [
      { time: "Sunrise", title: "Practice", desc: "Yoga and meditation as the day begins." },
      { time: "Day", title: "Treatments", desc: "Consultations and therapies with practitioners." },
      { time: "Evening", title: "Stillness", desc: "Walks, reading and early nights." },
    ],
    includes: ["Wellness resort stay", "Practitioner consultations", "Daily practice", "Transfers"],
    services: ["wellness-spa", "luxury-accommodation", "travel-tourism"],
  },
];

export const getExperience = (slug: string) => experiences.find((e) => e.slug === slug);
