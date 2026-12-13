import type { Metadata } from "next";
import { getGallery } from "@/lib/cms";
import { galleryCategories } from "@/content/gallery";
import { PageHero } from "@/components/page/PageHero";
import { GalleryGrid } from "@/components/page/GalleryGrid";

export const revalidate = 300;
export const metadata: Metadata = { title: "Gallery", description: "A glimpse into the world of S7 — stays, journeys, celebrations, dining, experiences and wellness across India.", alternates: { canonical: "/gallery" } };

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <>
      <PageHero label="Gallery" title={"A glimpse\n*into our world.*"} intro="Stays, journeys, celebrations and quiet moments — a visual journal of the experiences we help create." crumbs={[{ name: "Home", href: "/" }, { name: "Gallery" }]} />
      <section className="container-x pb-[var(--section-y)]">
        <GalleryGrid items={items} categories={galleryCategories} />
        <p className="mt-10 text-xs text-olive">Imagery shown is representative demo photography and will be replaced with S7&apos;s own photographs.</p>
      </section>
    </>
  );
}
