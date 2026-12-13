import { ENQUIRY_STATUSES } from "@/lib/enquiry-schema";
import { services } from "@/content/services";
import { inputCls, labelCls } from "./ui";

export function EnquiryFilters({ params, action }: { params: Record<string, string | undefined>; action: string }) {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <form method="get" action={action} className="mb-6 grid gap-3 border border-line bg-ivory p-4 md:grid-cols-6 md:items-end">
      <div className="md:col-span-2">
        <label className={labelCls} htmlFor="q">Search</label>
        <input id="q" name="q" defaultValue={params.q} placeholder="Name, email, phone, ID…" className={inputCls} />
      </div>
      <div>
        <label className={labelCls} htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={params.status ?? ""} className={inputCls}>
          <option value="">All</option>
          {ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className={labelCls} htmlFor="service">Service</label>
        <select id="service" name="service" defaultValue={params.service ?? ""} className={inputCls}>
          <option value="">All</option>
          {services.map((s) => <option key={s.slug} value={s.slug}>{s.shortName}</option>)}
        </select>
      </div>
      <div>
        <label className={labelCls} htmlFor="from">Received from</label>
        <input id="from" name="from" type="date" defaultValue={params.from} className={inputCls} />
      </div>
      <div>
        <label className={labelCls} htmlFor="to">to</label>
        <input id="to" name="to" type="date" defaultValue={params.to} className={inputCls} />
      </div>
      <div className="flex flex-wrap gap-3 md:col-span-6">
        <button className="bg-forest px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-ivory">Apply filters</button>
        <a href={action} className="px-3 py-2 text-sm underline underline-offset-4">Reset</a>
        <a href={`/admin/enquiries-export${qs ? `?${qs}` : ""}`} className="ml-auto border border-forest px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-forest">Export CSV</a>
      </div>
    </form>
  );
}
