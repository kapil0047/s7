import { can, requireAdmin } from "@/lib/auth";
import { getAvailability } from "@/lib/cms";
import { saveAvailabilityAction } from "../../actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageTitle, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Availability" };

export default async function AvailabilityAdmin() {
  const user = await requireAdmin();
  const a = await getAvailability();
  const editable = can.editEnquiries(user);
  return (
    <>
      <PageTitle title="Availability" sub="Mark dates when S7 has limited capacity and manage the time slots offered on enquiry forms. Visitors are told when a chosen date has limited availability — nothing is ever shown as booked." />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="font-display text-2xl">Limited-availability dates</h2>
          <ActionForm action={saveAvailabilityAction} submit="Mark dates" disabled={!editable} className="mt-4 grid grid-cols-2 gap-4">
            <input type="hidden" name="op" value="block" />
            <div><label className={labelCls} htmlFor="from">From</label><input id="from" name="from" type="date" required className={inputCls} /></div>
            <div><label className={labelCls} htmlFor="to">To (optional)</label><input id="to" name="to" type="date" className={inputCls} /></div>
          </ActionForm>
          <ul className="mt-6 flex flex-wrap gap-2">
            {a.blockedDates.map((d) => (
              <li key={d}>
                <ActionForm action={saveAvailabilityAction} submit="×" inline disabled={!editable} className="flex items-center gap-2 border border-line bg-white py-1 pl-3 pr-1 text-sm">
                  <input type="hidden" name="op" value="unblock" />
                  <input type="hidden" name="date" value={d} />
                  <span className="font-mono">{d}</span>
                </ActionForm>
              </li>
            ))}
            {a.blockedDates.length === 0 && <li className="text-olive">No dates marked.</li>}
          </ul>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">Time slots</h2>
          <ActionForm action={saveAvailabilityAction} submit="Save time slots" disabled={!editable} className="mt-4">
            <input type="hidden" name="op" value="slots" />
            <label className={labelCls} htmlFor="slots">One per line</label>
            <textarea id="slots" name="slots" rows={6} defaultValue={a.timeSlots.join("\n")} className={inputCls} />
            <label className={`${labelCls} mt-4`} htmlFor="note">Note shown for limited dates</label>
            <input id="note" name="note" defaultValue={a.note} placeholder="e.g. Peak season — we'll suggest the best alternatives." className={inputCls} maxLength={300} />
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
