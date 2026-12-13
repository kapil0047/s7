import type { ImageKey } from "./images";

export const galleryCategories = ["Stays", "Journeys", "Celebrations", "Dining", "Experiences", "Wellness", "Heritage"] as const;
export type GalleryCategory = (typeof galleryCategories)[number];

export type GalleryItem = { image: ImageKey; category: GalleryCategory; caption: string; orientation?: "portrait" | "landscape" };

export const defaultGallery: GalleryItem[] = [
  { image: "lake-palace-day", category: "Heritage", caption: "Morning on Lake Pichola, Udaipur" },
  { image: "arches-portrait", category: "Heritage", caption: "Quiet arches, late afternoon", orientation: "portrait" },
  { image: "acc-heritage-pool", category: "Stays", caption: "A heritage pool at dusk" },
  { image: "wd-bride", category: "Celebrations", caption: "Bridal portrait", orientation: "portrait" },
  { image: "dn-chai", category: "Dining", caption: "Chai by candlelight" },
  { image: "ex-balloon-dunes", category: "Experiences", caption: "Dawn flight over the dunes" },
  { image: "palace-door", category: "Heritage", caption: "A carved palace door", orientation: "portrait" },
  { image: "travel-kerala", category: "Journeys", caption: "Kerala's backwaters" },
  { image: "wl-steam", category: "Wellness", caption: "Stillness in the steam room" },
  { image: "acc-room", category: "Stays", caption: "A suite opening onto the terrace" },
  { image: "wd-arch", category: "Celebrations", caption: "A floral aisle, ready for guests" },
  { image: "ex-musician", category: "Experiences", caption: "Folk music at sunset", orientation: "portrait" },
  { image: "travel-tiger", category: "Journeys", caption: "Ranthambore at first light" },
  { image: "dn-thali", category: "Dining", caption: "A traditional meal" },
  { image: "palace-pillars", category: "Heritage", caption: "Painted pillars of a royal hall" },
  { image: "wl-yoga-water", category: "Wellness", caption: "Morning practice by the water" },
  { image: "lake-night", category: "Heritage", caption: "The palace after dark" },
  { image: "acc-glamping", category: "Stays", caption: "Canvas under open skies" },
  { image: "wd-sangeet", category: "Celebrations", caption: "An evening of sangeet" },
  { image: "hawa-mahal", category: "Journeys", caption: "Hawa Mahal, Jaipur" },
  { image: "dn-candles", category: "Dining", caption: "Candles and white blooms", orientation: "portrait" },
  { image: "ex-oarsman", category: "Experiences", caption: "An oarsman at dusk" },
  { image: "acc-breakfast", category: "Stays", caption: "Breakfast, unhurried" },
  { image: "jodhpur-fort", category: "Journeys", caption: "Mehrangarh above the blue city" },
];
