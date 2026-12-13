import { can, requireAdmin } from "@/lib/auth";
import { getServiceOverrides } from "@/lib/cms";
import { services } from "@/content/services";
import { saveServiceAction } from "../../actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { PageTitle, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Services" };

export default async function ServicesAdmin() {
  const user = await requireAdmin();
  const ov = await getServiceOverrides();
  const editable = can.editContent(user);
  return (
    <>
      <PageTitle title="Services" sub="Publish or hide each service, edit its short copy and choose which sub-services are shown." />
      <div className="space-y-4">
        {services.map((s) => {
          const o = ov[s.slug] ?? {};
          return (
            <details key={s.slug} className="border border-line bg-ivory">
              <summary className="flex cursor-pointer items-center justify-between gap-4 p-5">
                <span><span className="mr-3 text-xs text-champagne">{s.index}</span><span className="font-display text-xl">{s.name}</span></span>
                <span className="text-xs uppercase tracking-[0.12em] text-olive">{o.published === false ? "Hidden" : "Published"}</span>
              </summary>
              <ActionForm action={saveServiceAction} className="border-t border-line p-5" disabled={!editable}>
                <input type="hidden" name="slug" value={s.slug} />
                <label className="flex items-center gap-3"><input type="checkbox" name="published" defaultChecked={o.published !== false} /> Published on website</label>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div><label className={labelCls} htmlFor={`t-${s.slug}`}>Tagline (mega menu)</label><input id={`t-${s.slug}`} name="tagline" defaultValue={o.tagline ?? s.tagline} className={inputCls} maxLength={160} /></div>
                  <div><label className={labelCls} htmlFor={`s-${s.slug}`}>Short description</label><textarea id={`s-${s.slug}`} name="short" defaultValue={o.short ?? s.short} rows={2} className={inputCls} maxLength={400} /></div>
                </div>
                <fieldset className="mt-4">
                  <legend className={labelCls}>Visible sub-services</legend>
                  <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                    {s.subServices.map((x) => (
                      <label key={x.name} className="flex items-center gap-2 text-sm"><input type="checkbox" name="sub" value={x.name} defaultChecked={!(o.hiddenSubServices ?? []).includes(x.name)} /> {x.name}</label>
                    ))}
                  </div>
                </fieldset>
                {!editable && <p className="mt-3 text-xs text-olive">Only owners can edit content.</p>}
              </ActionForm>
            </details>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-olive">Long-form page copy, images and FAQs live in <code>src/content/services.ts</code> — see the content guide in the README.</p>
    </>
  );
}
