import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Intro } from "@/components/layout/Intro";
import { FloatingActions } from "@/components/layout/FloatingActions";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { PlanProvider } from "@/components/plan/PlanProvider";
import { PlanDrawer } from "@/components/plan/PlanDrawer";
import { getServices, getSettings } from "@/lib/cms";
import { images } from "@/content/images";
import { whatsappLink } from "@/content/site";
import { OrganizationJsonLd } from "@/components/seo/JsonLd";
import { Concierge } from "@/components/concierge/Concierge";
import { getConciergeSettings } from "@/lib/concierge/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [services, settings, concierge] = await Promise.all([getServices(), getSettings(), getConciergeSettings()]);
  const nav = services.map((s) => ({ slug: s.slug, index: s.index, name: s.name, tagline: s.tagline, image: { src: images[s.hero].src, alt: images[s.hero].alt } }));
  return (
    <PlanProvider>
      <a href="#main" className="sr-only z-[200] bg-forest px-4 py-3 text-ivory focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <Intro />
      <MotionRoot />
      <Header services={nav} />
      <main id="main">{children}</main>
      <Footer services={services} settings={settings} />
      <PlanDrawer services={services.map((s) => ({ slug: s.slug, index: s.index, name: s.name, short: s.short }))} />
      <FloatingActions whatsapp={concierge.enabled ? "" : whatsappLink(settings.contact.whatsapp)} />
      {concierge.enabled && <Concierge whatsapp={settings.contact.whatsapp} teaser={concierge.teaser} />}
      <OrganizationJsonLd settings={settings} />
    </PlanProvider>
  );
}
