import Link from "next/link";
import { getStore } from "@/lib/store";
import type { EnquiryStatus } from "@/lib/enquiry-schema";
import { getService } from "@/content/services";
import { PageTitle, StatusBadge, fmtDate } from "@/components/admin/ui";
import { EnquiryFilters } from "@/components/admin/EnquiryFilters";

export const metadata = { title: "Enquiries" };
type SP = { q?: string; status?: string; service?: string; from?: string; to?: string };

export default async function Enquiries({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const list = await getStore().listEnquiries({ q: sp.q, status: (sp.status as EnquiryStatus) || "", service: sp.service, from: sp.from, to: sp.to });
  return (
    <>
      <PageTitle title="Enquiries" sub={`${list.length} result${list.length === 1 ? "" : "s"}`} />
      <EnquiryFilters params={sp} action="/admin/enquiries" />
      <div className="overflow-x-auto border border-line bg-ivory">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-[0.1em] text-olive">
            <tr><th className="p-3">Reference</th><th className="p-3">Guest</th><th className="p-3">Services</th><th className="p-3">Destination / dates</th><th className="p-3">Received</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((e) => (
              <tr key={e.id} className="hover:bg-sand/60">
                <td className="p-3 font-mono text-xs"><Link href={`/admin/enquiries/${e.id}`} className="underline underline-offset-4">{e.id}</Link></td>
                <td className="p-3"><span className="font-medium">{e.name}</span><br /><span className="text-olive">{e.phone}</span></td>
                <td className="p-3">{e.services.map((s) => getService(s.slug)?.shortName ?? s.slug).join(", ") || "General"}</td>
                <td className="p-3">{e.destination || "—"}<br /><span className="text-olive">{e.dateFrom ? `${e.dateFrom}${e.dateTo ? ` → ${e.dateTo}` : ""}` : ""}</span></td>
                <td className="p-3 text-olive">{fmtDate(e.createdAt)}</td>
                <td className="p-3"><StatusBadge s={e.status} /></td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-olive">No enquiries match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
