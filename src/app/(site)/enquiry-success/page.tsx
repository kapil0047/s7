import Link from "next/link";
import type { Metadata } from "next";
import { tryGetStore } from "@/lib/store";
import { getService } from "@/content/services";
import { ClearPlan } from "@/components/plan/ClearPlan";
import { Photo } from "@/components/ui/Photo";
import { Button } from "@/components/ui/ArrowLink";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Enquiry Received", robots: { index: false, follow: false } };

const ID_RE = /^S7-\d{6}-[A-Z2-9]{5}$/;

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ id?: string; plan?: string }> }) {
  const { id = "", plan } = await searchParams;
  let found: { id: string; firstName: string; services: string[]; contactMethod: string } | null = null;
  if (ID_RE.test(id)) {
    try {
      const e = await tryGetStore()?.getEnquiry(id);
      if (e) found = { id: e.id, firstName: e.name.split(" ")[0], services: e.services.map((s) => getService(s.slug)?.name ?? s.slug), contactMethod: e.contactMethod };
    } catch (err) {
      console.error("[success] lookup failed", err);
    }
  }

  if (!found)
    return (
      <section className="container-x min-h-[70vh] pb-24 pt-[180px]">
        <p className="t-label text-champagne">Enquiry</p>
        <h1 className="t-page mt-5 text-forest">We couldn&apos;t find that enquiry.</h1>
        <p className="mt-6 max-w-lg text-olive">The reference may be incorrect or incomplete. If you have just submitted an enquiry and see this message, please contact us so we can check for you.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/enquire">Make an Enquiry</Button>
          <Button href="/contact" variant="ghost-dark" arrow={false}>Contact Us</Button>
        </div>
      </section>
    );

  return (
    <>
      {plan === "1" && <ClearPlan />}
      <section className="grid min-h-[100svh] bg-forest pt-[84px] text-ivory lg:grid-cols-2">
        <div className="flex flex-col justify-center px-[var(--pad-x)] py-20 lg:pr-16">
          <ol className="mb-14 grid grid-cols-5 gap-2" aria-label="Enquiry progress">
            {[1, 2, 3, 4, 5].map((n) => (
              <li key={n}>
                <span className="block h-px bg-champagne" />
                <span className="mt-3 block text-[0.7rem] text-champagne">{String(n).padStart(2, "0")}</span>
              </li>
            ))}
          </ol>
          <p className="t-label text-champagne">05 — Enquiry received</p>
          <h1 className="t-page mt-5">
            Thank you, <em className="text-champagne-soft">{found.firstName}.</em>
          </h1>
          <p className="t-lead mt-7 max-w-lg text-ivory/80">Your enquiry has been received and saved. A member of the S7 team will review it and contact you by {found.contactMethod.toLowerCase()}.</p>
          <dl className="mt-10 max-w-lg border-t border-line-light">
            <div className="flex justify-between gap-6 border-b border-line-light py-4">
              <dt className="text-ivory/60">Enquiry reference</dt>
              <dd className="font-display text-xl tracking-wide text-champagne-soft">{found.id}</dd>
            </div>
            {found.services.length > 0 && (
              <div className="flex justify-between gap-6 border-b border-line-light py-4">
                <dt className="text-ivory/60">Services</dt>
                <dd className="text-right">{found.services.join(", ")}</dd>
              </div>
            )}
            <div className="flex justify-between gap-6 border-b border-line-light py-4">
              <dt className="text-ivory/60">Status</dt>
              <dd>Received — not yet confirmed</dd>
            </div>
          </dl>
          <p className="mt-6 max-w-lg text-sm text-ivory/60">This is not a booking confirmation. Availability and arrangements are confirmed only after we have spoken with you and you have approved a proposal. No payment has been taken.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/" variant="ivory">Return Home</Button>
            <Button href="/experiences" variant="ghost-light" arrow={false}>Explore Experiences</Button>
          </div>
        </div>
        <div className="relative hidden lg:block">
          <Photo k="lake-night" sizes="50vw" className="absolute inset-0" />
        </div>
      </section>
    </>
  );
}
