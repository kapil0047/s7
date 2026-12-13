import Link from "next/link";
import { getStore } from "@/lib/store";
import { ENQUIRY_STATUSES } from "@/lib/enquiry-schema";
import { getService } from "@/content/services";
import { Card, PageTitle, StatusBadge, fmtDate } from "@/components/admin/ui";

const isoDaysAgo = (n: number) => new Date(new Date().getTime() - n * 864e5).toISOString();

export default async function Overview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { denied } = await searchParams;
  const all = await getStore().listEnquiries();
  const weekAgo = isoDaysAgo(7);
  const counts = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s, all.filter((e) => e.status === s).length]));
  const svc = new Map<string, number>();
  all.forEach((e) => e.services.forEach((s) => svc.set(s.slug, (svc.get(s.slug) ?? 0) + 1)));
  const top = [...svc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  return (
    <>
      {denied && <p className="mb-6 border-l-2 border-[#9a3b2c] pl-3 text-sm">Your role does not allow that action.</p>}
      <PageTitle title="Overview" sub="Enquiries and requests at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[["New enquiries", counts.New], ["Last 7 days", all.filter((e) => e.createdAt >= weekAgo).length], ["Quotations sent", counts["Quotation Sent"]], ["Confirmed", counts.Confirmed]].map(([k, v]) => (
          <Card key={k as string}>
            <p className="text-xs uppercase tracking-[0.12em] text-olive">{k}</p>
            <p className="mt-2 font-display text-5xl text-forest">{v}</p>
          </Card>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl">Latest enquiries</h2>
            <Link href="/admin/enquiries" className="text-sm underline underline-offset-4">View all</Link>
          </div>
          <ul className="mt-4 divide-y divide-line">
            {all.slice(0, 8).map((e) => (
              <li key={e.id}>
                <Link href={`/admin/enquiries/${e.id}`} className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-sand/60">
                  <span>
                    <span className="font-medium">{e.name}</span>
                    <span className="ml-3 text-sm text-olive">{e.services.map((s) => getService(s.slug)?.shortName ?? s.slug).join(", ") || "General"}</span>
                  </span>
                  <span className="flex items-center gap-3 text-sm text-olive">{fmtDate(e.createdAt)} <StatusBadge s={e.status} /></span>
                </Link>
              </li>
            ))}
            {all.length === 0 && <li className="py-6 text-olive">No enquiries yet.</li>}
          </ul>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">By status</h2>
          <ul className="mt-4 space-y-2">
            {ENQUIRY_STATUSES.map((s) => (
              <li key={s} className="flex items-center justify-between">
                <Link href={`/admin/enquiries?status=${encodeURIComponent(s)}`}><StatusBadge s={s} /></Link>
                <span className="tabular-nums">{counts[s]}</span>
              </li>
            ))}
          </ul>
          <h2 className="mt-8 font-display text-2xl">Most requested</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {top.map(([slug, n]) => <li key={slug} className="flex justify-between"><span>{getService(slug)?.name ?? slug}</span><span className="tabular-nums">{n}</span></li>)}
            {top.length === 0 && <li className="text-olive">—</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
