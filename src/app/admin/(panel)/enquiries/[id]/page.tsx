import Link from "next/link";
import { notFound } from "next/navigation";
import { getStore } from "@/lib/store";
import { can, requireAdmin } from "@/lib/auth";
import { ENQUIRY_STATUSES } from "@/lib/enquiry-schema";
import { getService } from "@/content/services";
import { updateEnquiryAction } from "../../../actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageTitle, StatusBadge, fmtDate, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Enquiry" };

export default async function EnquiryDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireAdmin();
  const e = await getStore().getEnquiry(id);
  if (!e) notFound();
  const editable = can.editEnquiries(user);
  const rows: [string, React.ReactNode][] = [
    ["Mobile", <a key="p" href={`tel:${e.phone.replace(/\s/g, "")}`} className="underline">{e.phone}</a>],
    ["Email", e.email ? <a key="e" href={`mailto:${e.email}`} className="underline">{e.email}</a> : "—"],
    ["Preferred contact", e.contactMethod],
    ["Destination", e.destination || "—"],
    ["Dates", e.dateFrom ? `${e.dateFrom}${e.dateTo ? ` → ${e.dateTo}` : ""}` : "Flexible"],
    ["Time slot", e.timeSlot || "—"],
    ["Guests", `${e.adults} adults, ${e.children} children`],
    ["Budget", e.budget || "—"],
    ["Consent to contact", e.consent ? "Yes" : "No"],
    ["Source", e.source ?? "Website"],
    ["Source page", e.sourcePage || "—"],
  ];
  return (
    <>
      <Link href="/admin/enquiries" className="text-sm underline underline-offset-4">← All enquiries</Link>
      <PageTitle title={e.name} sub={`${e.id} · received ${fmtDate(e.createdAt)}`}><StatusBadge s={e.status} /></PageTitle>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <h2 className="font-display text-2xl">Requested services</h2>
            <ul className="mt-4 divide-y divide-line">
              {e.services.map((s) => (
                <li key={s.slug} className="py-4">
                  <p className="font-medium">{getService(s.slug)?.name ?? s.slug}</p>
                  {s.subServices.length > 0 && <p className="mt-1 text-sm">{s.subServices.join(" · ")}</p>}
                  {Object.entries(s.details).map(([k, v]) => <p key={k} className="mt-1 text-sm text-olive">{k}: {Array.isArray(v) ? v.join(", ") : v}</p>)}
                  {s.notes && <p className="mt-1 text-sm text-olive">Notes: {s.notes}</p>}
                </li>
              ))}
              {e.services.length === 0 && <li className="py-4 text-olive">General enquiry</li>}
            </ul>
            {e.requirements && (
              <>
                <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.12em] text-olive">Message / special requirements</h3>
                <p className="mt-2 whitespace-pre-line">{e.requirements}</p>
              </>
            )}
          </Card>
          <Card>
            <h2 className="font-display text-2xl">Internal notes</h2>
            <ul className="mt-4 space-y-4">
              {e.notes.map((n, i) => (
                <li key={i} className="border-l-2 border-champagne pl-4">
                  <p className="whitespace-pre-line">{n.text}</p>
                  <p className="mt-1 text-xs text-olive">{n.by} · {fmtDate(n.at)}</p>
                </li>
              ))}
              {e.notes.length === 0 && <li className="text-olive">No notes yet.</li>}
            </ul>
            {editable && (
              <ActionForm action={updateEnquiryAction} submit="Add note" className="mt-6">
                <input type="hidden" name="id" value={e.id} />
                <label htmlFor="note" className={labelCls}>New note (visible to staff only)</label>
                <textarea id="note" name="note" rows={3} className={inputCls} required />
              </ActionForm>
            )}
          </Card>
        </div>
        <div className="space-y-6">
          <Card>
            <h2 className="font-display text-2xl">Status</h2>
            {editable ? (
              <ActionForm action={updateEnquiryAction} submit="Update status">
                <input type="hidden" name="id" value={e.id} />
                <label htmlFor="status" className={labelCls}>Set status</label>
                <select id="status" name="status" defaultValue={e.status} className={inputCls}>
                  {ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <p className="mt-2 text-xs text-olive">Mark &ldquo;Confirmed&rdquo; only once arrangements are genuinely confirmed with the guest and providers.</p>
              </ActionForm>
            ) : (
              <p className="mt-3 text-olive">View-only role.</p>
            )}
          </Card>
          <Card>
            <h2 className="font-display text-2xl">Details</h2>
            <dl className="mt-4 divide-y divide-line text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-olive">{k}</dt><dd className="text-right">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-olive">Last updated {fmtDate(e.updatedAt)}</p>
          </Card>
        </div>
      </div>
    </>
  );
}
