import Link from "next/link";
import { getStore } from "@/lib/store";
import type { EnquiryStatus } from "@/lib/enquiry-schema";
import { getService } from "@/content/services";
import { PageTitle, StatusBadge } from "@/components/admin/ui";

export const metadata = { title: "Bookings" };

export default async function Bookings({ searchParams }: { searchParams: Promise<{ status?: string; upcoming?: string }> }) {
  const sp = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  let list = (await getStore().listEnquiries({ hasDates: true, status: (sp.status as EnquiryStatus) || "" })).filter((e) => e.status !== "Cancelled" || sp.status === "Cancelled");
  if (sp.upcoming !== "0") list = list.filter((e) => (e.dateTo || e.dateFrom) >= today);
  list.sort((a, b) => a.dateFrom.localeCompare(b.dateFrom));
  const byMonth = new Map<string, typeof list>();
  list.forEach((e) => {
    const m = new Date(e.dateFrom + "T00:00:00").toLocaleString("en-IN", { month: "long", year: "numeric" });
    byMonth.set(m, [...(byMonth.get(m) ?? []), e]);
  });
  return (
    <>
      <PageTitle title="Booking requests" sub="Enquiries with requested dates, in date order. Status reflects your follow-up — not an automatic confirmation.">
        <div className="flex flex-wrap gap-2 text-sm">
          {[["Upcoming", "/admin/bookings"], ["Include past", "/admin/bookings?upcoming=0"], ["Confirmed", "/admin/bookings?status=Confirmed"], ["Quotation sent", "/admin/bookings?status=Quotation%20Sent"]].map(([l, h]) => (
            <Link key={h} href={h} className="border border-line bg-ivory px-3 py-1.5 hover:border-forest">{l}</Link>
          ))}
          <a href="/admin/enquiries-export?hasDates=1" className="border border-forest px-3 py-1.5 text-forest">Export CSV</a>
        </div>
      </PageTitle>
      {[...byMonth.entries()].map(([month, items]) => (
        <section key={month} className="mb-8">
          <h2 className="mb-3 font-display text-2xl text-forest">{month}</h2>
          <ul className="divide-y divide-line border border-line bg-ivory">
            {items.map((e) => (
              <li key={e.id}>
                <Link href={`/admin/enquiries/${e.id}`} className="grid gap-2 p-4 hover:bg-sand/60 md:grid-cols-[160px_1fr_1fr_auto] md:items-center">
                  <span className="font-mono text-sm">{e.dateFrom}{e.dateTo && e.dateTo !== e.dateFrom ? ` → ${e.dateTo.slice(5)}` : ""}</span>
                  <span className="font-medium">{e.name} <span className="text-olive">· {e.adults + e.children} guests</span></span>
                  <span className="text-sm text-olive">{e.destination || "—"} · {e.services.map((s) => getService(s.slug)?.shortName ?? s.slug).join(", ")}</span>
                  <StatusBadge s={e.status} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {list.length === 0 && <p className="border border-line bg-ivory p-8 text-center text-olive">No dated requests in this view.</p>}
    </>
  );
}
