import type { Service } from "@/content/services";
import { images, type ImageKey } from "@/content/images";
import { ServiceHero } from "./ServiceHero";
import { Intro, Catalogue, Gallery, Process, Faq, Enquiry, Related, FinalCta } from "./Sections";
import { StayFinder } from "./features/StayFinder";
import { JourneyPlanner } from "./features/JourneyPlanner";
import { TransferSelector } from "./features/TransferSelector";
import { OccasionSelector } from "./features/OccasionSelector";
import { VenueDiscovery } from "./features/VenueDiscovery";
import { ExperienceStory } from "./features/ExperienceStory";
import { RitualTabs } from "./features/RitualTabs";
import { AssistanceGrid } from "./features/AssistanceGrid";
import { EventSizeSelector } from "./features/EventSizeSelector";
import { CapabilityExplorer } from "./features/CapabilityExplorer";
import { Photo } from "@/components/ui/Photo";

const im = (k: ImageKey) => ({ src: images[k].src, alt: images[k].alt });

function Feature({ s }: { s: Service }) {
  switch (s.slug) {
    case "luxury-accommodation":
      return <StayFinder categories={s.subServices.map((x) => ({ name: x.name, desc: x.desc, image: x.image ? im(x.image) : null }))} />;
    case "travel-tourism":
      return (
        <JourneyPlanner
          regions={[
            { name: "Rajasthan", dest: "Udaipur", line: "Lakes, forts and the colours of the desert.", image: im("jodhpur-fort"), days: [
              { title: "Udaipur's lakes and palaces", desc: "Arrive to the city of lakes; a private walk through the City Palace and a sunset boat on Pichola." },
              { title: "Kumbhalgarh and Ranakpur", desc: "Drive through the Aravallis to a hill fort and the marble temples of Ranakpur." },
              { title: "Jodhpur, the blue city", desc: "Mehrangarh Fort at golden hour, stepwells and spice markets on foot." },
              { title: "Jaisalmer and the Thar", desc: "A golden fort, havelis and an evening among the dunes." },
            ] },
            { name: "Golden Triangle", dest: "Delhi & Agra", line: "India's great monuments, at an unhurried pace.", image: im("taj-mahal"), days: [
              { title: "Delhi, old and new", desc: "Humayun's Tomb, the lanes of Old Delhi and a quiet dinner." },
              { title: "Agra at sunrise", desc: "The Taj Mahal in the morning light, followed by Agra Fort." },
              { title: "Fatehpur Sikri to Jaipur", desc: "The abandoned Mughal city en route to the pink city." },
              { title: "Jaipur", desc: "Amber Fort, the City Palace and an evening with artisans." },
            ] },
            { name: "Kerala", dest: "Kerala", line: "Backwaters, spice hills and the slow coast.", image: im("travel-kerala"), days: [
              { title: "Kochi", desc: "Colonial lanes, Chinese fishing nets and Kathakali." },
              { title: "Munnar's tea hills", desc: "Mist, plantations and gentle walks." },
              { title: "The backwaters", desc: "A private houseboat drifting through village waterways." },
              { title: "The coast", desc: "Ayurveda and quiet beaches to close." },
            ] },
            { name: "The Himalayas", dest: "The Himalayas", line: "Mountain air, monasteries and stillness.", image: im("travel-himalaya"), days: [
              { title: "Rishikesh", desc: "The Ganges, evening aarti and yoga by the river." },
              { title: "Into the hills", desc: "A scenic drive to a mountain retreat." },
              { title: "Valleys and villages", desc: "Guided walks through orchards and hamlets." },
              { title: "Rest", desc: "A final day for the views and the spa." },
            ] },
            { name: "Wildlife India", dest: "Ranthambore", line: "Tiger country and the great forests.", image: im("travel-tiger"), days: [
              { title: "Arrival at the lodge", desc: "Settle in at the edge of the reserve." },
              { title: "Morning and evening safaris", desc: "Drives with an experienced naturalist." },
              { title: "Ranthambore Fort", desc: "Ruins within the forest, with langurs for company." },
              { title: "Onward", desc: "Continue to Jaipur or another reserve." },
            ] },
          ]}
        />
      );
    case "transportation":
      return (
        <TransferSelector
          types={[
            { key: "airport", label: "Airport transfer", formValue: "Airport transfer", desc: "Personal meet-and-greet at arrivals, luggage assistance and a calm drive to your stay — timed to your flight.", suited: ["International arrivals", "Late-night flights", "Families with luggage"], image: im("tr-airport") },
            { key: "chauffeur", label: "Chauffeur", formValue: "Chauffeur service", desc: "A professional chauffeur by the hour, day or for your entire journey, with a vehicle matched to your plans.", suited: ["Multi-city journeys", "Business visits", "Wedding guests"], image: im("tr-car") },
            { key: "rental", label: "Luxury car", formValue: "Luxury car rental", desc: "Premium saloons and SUVs for special occasions and celebrations, subject to local regulations.", suited: ["Wedding arrivals", "Special occasions", "VIP guests"], image: im("tr-car-road") },
            { key: "jet", label: "Private jet", formValue: "Private jet", desc: "Charter enquiries handled with licensed operators — ideal when time matters most.", suited: ["Time-critical travel", "Remote destinations", "Small groups"], image: im("tr-jet-cabin") },
            { key: "heli", label: "Helicopter", formValue: "Helicopter", desc: "Scenic flights and short transfers where permissions and weather allow.", suited: ["Scenic flights", "Hill destinations", "Event arrivals"], image: im("tr-helicopter") },
            { key: "yacht", label: "Boat & yacht", formValue: "Boat or yacht", desc: "Private boats on Udaipur's lakes and coastal charters for celebrations.", suited: ["Sunset cruises", "Proposals", "Coastal days"], image: im("tr-yacht") },
          ]}
        />
      );
    case "food-dining":
      return (
        <OccasionSelector
          occasions={[
            { label: "A romantic dinner", formValue: "Romantic dinner", idea: "A table for two on a lantern-lit terrace above the lake.", image: im("dn-candles") },
            { label: "A celebration", formValue: "Celebration", idea: "A long table, family gathered, and a menu built around stories.", image: im("dn-table") },
            { label: "A private chef at home", formValue: "Private chef at home/villa", idea: "Your villa kitchen, a chef's menu and nothing to do but enjoy it.", image: im("dn-chef") },
            { label: "A royal evening", formValue: "Celebration", idea: "Courses from royal kitchens, served beneath painted ceilings.", image: im("palace-pillars") },
            { label: "A taste of Rajasthan", formValue: "Family gathering", idea: "Dal baati churma, laal maas and warm hospitality.", image: im("dn-thali") },
            { label: "A culinary walk", formValue: "Culinary tour", idea: "Spice markets, street-side kitchens and a cooking lesson at home.", image: im("dn-spices") },
          ]}
        />
      );
    case "weddings-events":
      return (
        <VenueDiscovery
          venues={[
            { name: "Lakeside palace", dest: "Udaipur", desc: "Ceremonies framed by water and white marble, with sunset receptions on the terraces.", capacity: "Intimate to grand", image: im("lake-palace-white") },
            { name: "Hilltop fort", dest: "Jodhpur", desc: "Dramatic ramparts and courtyards for a celebration with a sense of history.", capacity: "Medium to large", image: im("jodhpur-fort") },
            { name: "Garden estate", dest: "Jaipur", desc: "Manicured lawns and pavilions — ideal for day ceremonies and evening sangeets.", capacity: "Large gatherings", image: im("heritage-lawn") },
            { name: "Heritage haveli", dest: "Jaisalmer", desc: "Carved stone and intimate courtyards for close family celebrations.", capacity: "Intimate", image: im("palace-courtyard") },
            { name: "By the sea", dest: "Goa", desc: "Barefoot ceremonies and long dinners under the stars.", capacity: "Intimate to medium", image: im("travel-beach") },
          ]}
          inspiration={["wd-bride", "wd-mehndi", "wd-flowers", "wd-sangeet", "wd-reception", "wd-hands", "dn-candles", "wd-arch"].map((k) => im(k as ImageKey))}
        />
      );
    case "exclusive-experiences":
      return (
        <ExperienceStory
          chapters={[
            { title: "A private boat at dusk", category: "Water", formValue: "Boat ride", when: "Evening", line: "The palace walls turn gold as the oars dip into still water.", detail: "Sunset and dawn cruises on Udaipur's lakes, with refreshments and a host on board.", image: im("ex-oarsman") },
            { title: "Above the dunes", category: "Sky", formValue: "Hot air balloon", when: "Dawn", line: "Silence, then the soft roar of the burner as the desert wakes below.", detail: "Balloon flights operate seasonally and are always subject to weather.", image: im("ex-balloon-dunes") },
            { title: "The desert at sunset", category: "Land", formValue: "Desert safari", when: "Late afternoon", line: "Footprints in the sand and a sky that seems to go on forever.", detail: "Camel caravans, dune walks and dinner beneath the stars in the Thar.", image: im("ex-desert-walk") },
            { title: "Riding out", category: "Land", formValue: "Horse riding", when: "Morning", line: "Countryside tracks at an easy canter, with experienced handlers.", detail: "Rides through dunes and villages, suited to a range of experience.", image: im("ex-horse") },
            { title: "A classic drive", category: "Land", formValue: "Vintage car", when: "Afternoon", line: "Heritage lanes from the seat of a vintage car.", detail: "Drives in classic cars, subject to availability.", image: im("ex-vintage") },
            { title: "Music of the desert", category: "Culture", formValue: "Folk performance", when: "Evening", line: "Ancient songs passed down through generations of musicians.", detail: "Private performances by Rajasthani folk musicians and dancers.", image: im("ex-musician") },
            { title: "Village life", category: "Culture", formValue: "Village visit", when: "Day", line: "Looms, kitchens and conversation in rural Rajasthan.", detail: "Respectful visits with community hosts — craft, cooking and stories.", image: im("ex-village") },
            { title: "Through the lens", category: "Culture", formValue: "Photography tour", when: "Golden hour", line: "Walk the old city with a photographer who knows the light.", detail: "Guided photography walks for every level.", image: im("ex-camera") },
          ]}
        />
      );
    case "wellness-spa":
      return (
        <RitualTabs
          rituals={[
            { name: "Spa afternoons", formValue: "Spa reservation", pace: "A few unhurried hours", desc: "Massage, hammam and quiet rooms at respected spas, booked around the rest of your day.", image: im("wl-stones") },
            { name: "Ayurveda", formValue: "Ayurveda", pace: "Seven days or more", desc: "Traditional therapies guided by qualified practitioners, with food and rest designed around you.", image: im("wl-oil") },
            { name: "Yoga & meditation", formValue: "Yoga & meditation", pace: "Daily practice", desc: "Morning practice by rivers and in forests, with teachers who meet you where you are.", image: im("wl-yoga-water") },
            { name: "Restorative stays", formValue: "Wellness resort stay", pace: "As long as you need", desc: "Destination wellness resorts where everything — from the menu to the light — supports rest.", image: im("wl-pool") },
          ]}
        />
      );
    case "concierge":
      return (
        <AssistanceGrid
          items={[
            { name: "24/7 guest assistance", formValue: "24/7 guest assistance", examples: ["Late arrivals", "Changes", "Local help"] },
            { name: "Travel concierge", formValue: "Travel concierge", examples: ["Rebookings", "Upgrades", "Ideas"] },
            { name: "VIP handling", formValue: "VIP guest handling", examples: ["Airport assistance", "Privacy", "Security liaison"] },
            { name: "Reservations", formValue: "Restaurant reservations", examples: ["Tables", "Shows", "Private rooms"] },
            { name: "Personal shopping", formValue: "Personal shopping", examples: ["Textiles", "Jewellery", "Craft"] },
            { name: "Multilingual guides", formValue: "Multilingual guide", examples: ["French", "Spanish", "Japanese"] },
            { name: "Special occasions", formValue: "Special occasion", examples: ["Proposals", "Birthdays", "Surprises"] },
            { name: "Itinerary planning", formValue: "Itinerary planning", examples: ["Day plans", "Routes", "Timings"] },
          ]}
        />
      );
    case "corporate-hospitality":
      return <EventSizeSelector />;
    case "hotel-management-marketing":
      return (
        <CapabilityExplorer
          items={[
            { name: "Hotel Sales & Marketing", area: "Demand", summary: "Positioning, segment strategy and campaigns that bring the right guests to your door.", includes: ["Market positioning", "Sales planning", "Campaign management", "Trade & corporate outreach"] },
            { name: "Revenue Management", area: "Demand", summary: "Pricing and distribution decisions grounded in forecasts and your property's reality.", includes: ["Rate strategy", "Forecasting", "Channel mix", "Performance reviews"] },
            { name: "Hotel Branding", area: "Brand", summary: "An identity and story that reflects what makes your property distinct.", includes: ["Brand strategy", "Visual identity", "Tone of voice", "Guest collateral"] },
            { name: "Digital Marketing", area: "Digital", summary: "Search, content and paid media working together to grow direct demand.", includes: ["SEO & content", "Paid search & social", "Email marketing", "Analytics"] },
            { name: "Social Media Management", area: "Digital", summary: "Consistent, beautiful storytelling that builds an audience over time.", includes: ["Content calendars", "Photography direction", "Community management", "Reporting"] },
            { name: "OTA & Online Booking", area: "Distribution", summary: "Listings, content, parity and a booking engine that converts.", includes: ["OTA listing optimisation", "Rate parity", "Booking engine set-up", "Review management"] },
            { name: "Property Management", area: "Operations", summary: "Operational oversight, standards and people to keep the experience consistent.", includes: ["SOPs & standards", "Staffing support", "Vendor management", "Quality audits"] },
            { name: "Hospitality Consultancy", area: "Advisory", summary: "Independent advice for new projects, repositioning and growth.", includes: ["Feasibility input", "Pre-opening planning", "Repositioning", "Concept development"] },
            { name: "Guest Experience Management", area: "Operations", summary: "Service design and feedback loops that turn guests into advocates.", includes: ["Journey mapping", "Service training", "Feedback systems", "Recovery protocols"] },
            { name: "Hotel Photography & Videography", area: "Brand", summary: "Visual content commissioned and art-directed to do your property justice.", includes: ["Shot planning", "Photography", "Short-form video", "Asset libraries"] },
          ]}
        />
      );
    default:
      return null;
  }
}

/** Editorial interlude: a quote-like statement on a photographic band, used by a few services. */
function Interlude({ k, text }: { k: ImageKey; text: string }) {
  return (
    <section className="relative isolate overflow-hidden text-ivory">
      <Photo k={k} sizes="100vw" parallax={0.16} className="absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10 bg-evergreen/55" />
      <div className="container-x flex min-h-[70vh] items-center justify-center py-24 text-center">
        <p className="max-w-4xl font-display text-[clamp(2rem,1.4rem+2.4vw,4rem)] italic leading-[1.15]" data-reveal>
          {text}
        </p>
      </div>
    </section>
  );
}

export function ServicePage({ s, all }: { s: Service; all: Service[] }) {
  switch (s.slug) {
    case "luxury-accommodation":
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} />
          <Feature s={s} />
          <Catalogue s={s} mode="index" />
          <Gallery s={s} mode="mosaic" tone="sand" />
          <Process s={s} mode="line" />
          <Interlude k="lake-night" text="“The rare feeling of being expected.”" />
          <Faq s={s} />
          <Enquiry s={s} />
          <FinalCta s={s} />
          <Related s={s} all={all} />
        </>
      );
    case "travel-tourism":
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} mode="image" />
          <Feature s={s} />
          <Catalogue s={s} mode="mosaic" tone="sand" />
          <Gallery s={s} mode="strip" />
          <Process s={s} mode="cards" tone="forest" />
          <Faq s={s} />
          <Enquiry s={s} />
          <FinalCta s={s} mode="split" />
          <Related s={s} all={all} />
        </>
      );
    case "transportation":
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} />
          <Feature s={s} />
          <Catalogue s={s} mode="rows" />
          <Gallery s={s} mode="strip" tone="sand" />
          <Process s={s} mode="line" />
          <Faq s={s} tone="sand" />
          <Enquiry s={s} tone="forest" />
          <FinalCta s={s} />
          <Related s={s} all={all} />
        </>
      );
    case "food-dining":
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} mode="centered" tone="ivory" />
          <Feature s={s} />
          <Catalogue s={s} mode="mosaic" />
          <Gallery s={s} mode="triptych" tone="evergreen" />
          <Process s={s} mode="line" tone="sand" />
          <Faq s={s} />
          <Enquiry s={s} tone="evergreen" />
          <FinalCta s={s} mode="quiet" />
          <Related s={s} all={all} />
        </>
      );
    case "weddings-events":
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} mode="centered" tone="sand" />
          <Feature s={s} />
          <Catalogue s={s} mode="index" />
          <Interlude k="wd-reception" text="“Every detail, held with care — so you can be fully present.”" />
          <Process s={s} mode="vertical" />
          <Gallery s={s} mode="triptych" tone="sand" />
          <Faq s={s} />
          <Enquiry s={s} />
          <FinalCta s={s} />
          <Related s={s} all={all} />
        </>
      );
    case "exclusive-experiences":
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} mode="centered" tone="evergreen" />
          <Feature s={s} />
          <Catalogue s={s} mode="typographic" tone="ivory" />
          <Gallery s={s} mode="strip" tone="sand" />
          <Process s={s} mode="line" />
          <Faq s={s} />
          <Enquiry s={s} tone="evergreen" />
          <FinalCta s={s} />
          <Related s={s} all={all} />
        </>
      );
    case "wellness-spa":
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} mode="image" />
          <Feature s={s} />
          <Catalogue s={s} mode="columns" tone="sand" />
          <Gallery s={s} mode="triptych" />
          <Process s={s} mode="vertical" tone="sand" />
          <Faq s={s} />
          <Enquiry s={s} />
          <FinalCta s={s} mode="quiet" />
          <Related s={s} all={all} />
        </>
      );
    case "concierge":
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} />
          <Catalogue s={s} mode="typographic" tone="emerald" />
          <Interlude k="palace-corridor" text="“One message. One person who knows you. Consider it taken care of.”" />
          <Feature s={s} />
          <Process s={s} mode="cards" />
          <Gallery s={s} mode="mosaic" tone="sand" />
          <Faq s={s} />
          <Enquiry s={s} tone="emerald" />
          <Related s={s} all={all} />
        </>
      );
    case "corporate-hospitality":
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} tone="forest" />
          <Feature s={s} />
          <Catalogue s={s} mode="rows" />
          <Gallery s={s} mode="mosaic" tone="sand" />
          <Process s={s} mode="line" />
          <Faq s={s} />
          <Enquiry s={s} />
          <FinalCta s={s} mode="split" />
          <Related s={s} all={all} />
        </>
      );
    default:
      return (
        <>
          <ServiceHero s={s} />
          <Intro s={s} />
          <Feature s={s} />
          <Catalogue s={s} mode="columns" />
          <Process s={s} mode="line" tone="sand" />
          <Gallery s={s} mode="mosaic" />
          <Faq s={s} tone="sand" />
          <Enquiry s={s} tone="forest" />
          <FinalCta s={s} mode="split" />
          <Related s={s} all={all} />
        </>
      );
  }
}
