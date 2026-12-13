import { can, requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/cms";
import { saveSettingsAction, saveTestimonialAction } from "../../actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageTitle, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Settings" };

const F = ({ name, label, def, area, ph }: { name: string; label: string; def?: string; area?: boolean; ph?: string }) => (
  <div>
    <label className={labelCls} htmlFor={name}>{label}</label>
    {area ? <textarea id={name} name={name} defaultValue={def} rows={3} className={inputCls} placeholder={ph} /> : <input id={name} name={name} defaultValue={def} className={inputCls} placeholder={ph} />}
  </div>
);

export default async function SettingsAdmin() {
  const user = await requireAdmin();
  const s = await getSettings();
  const editable = can.editContent(user);
  const c = s.contact;
  return (
    <>
      <PageTitle title="Settings" sub="Contact details, homepage copy, SEO and testimonials. Empty contact fields are hidden on the website." />
      <ActionForm action={saveSettingsAction} submit="Save settings" disabled={!editable} className="space-y-6">
        <Card>
          <h2 className="font-display text-2xl">Contact details</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <F name="phone" label="Telephone" def={c.phone} ph="+91 …" />
            <F name="email" label="Email" def={c.email} />
            <F name="whatsapp" label="WhatsApp number (with country code, digits only)" def={c.whatsapp} ph="9198…" />
            <F name="hours" label="Hours" def={c.hours} />
            <F name="address" label="Address" def={c.address} area />
            <div className="grid gap-4">
              <F name="instagram" label="Instagram URL" def={c.instagram} ph="https://instagram.com/…" />
              <F name="facebook" label="Facebook URL" def={c.facebook} ph="https://facebook.com/…" />
              <F name="linkedin" label="LinkedIn URL" def={c.linkedin} ph="https://linkedin.com/company/…" />
            </div>
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">Homepage</h2>
          <div className="mt-4 grid gap-4">
            <F name="heroLabel" label="Hero label" def={s.homepage.heroLabel} />
            <F name="heroText" label="Hero supporting text" def={s.homepage.heroText} area />
            <F name="introBody" label="Philosophy section text" def={s.homepage.introBody} area />
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-2xl">SEO defaults</h2>
          <div className="mt-4 grid gap-4">
            <F name="seoTitle" label="Homepage title (≤ 60 characters)" def={s.seo.defaultTitle} />
            <F name="seoDescription" label="Homepage meta description (≤ 160 characters)" def={s.seo.defaultDescription} area />
          </div>
        </Card>
      </ActionForm>

      <Card className="mt-10">
        <h2 className="font-display text-2xl">Testimonials</h2>
        <p className="mt-1 text-sm text-olive">Only add genuine testimonials with the guest&apos;s permission. Published testimonials appear on the homepage.</p>
        <ActionForm action={saveTestimonialAction} submit="Add testimonial" disabled={!editable} className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2"><label className={labelCls} htmlFor="quote">Quote</label><textarea id="quote" name="quote" rows={3} className={inputCls} required /></div>
          <div><label className={labelCls} htmlFor="author">Guest name (as permitted)</label><input id="author" name="author" className={inputCls} required /></div>
          <div><label className={labelCls} htmlFor="context">Context</label><input id="context" name="context" placeholder="Wedding in Udaipur, 2026" className={inputCls} /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" /> Publish</label>
        </ActionForm>
        <ul className="mt-8 space-y-4">
          {s.testimonials.map((t) => (
            <li key={t.id} className="border border-line bg-white p-4">
              <ActionForm action={saveTestimonialAction} submit="Update" disabled={!editable} className="grid gap-3 md:grid-cols-2">
                <input type="hidden" name="id" value={t.id} />
                <textarea name="quote" defaultValue={t.quote} rows={2} className={`${inputCls} md:col-span-2`} aria-label="Quote" />
                <input name="author" defaultValue={t.author} className={inputCls} aria-label="Author" />
                <input name="context" defaultValue={t.context} className={inputCls} aria-label="Context" />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={t.published} /> Published</label>
                <label className="flex items-center gap-2 text-xs text-[#9a3b2c]"><input type="checkbox" name="delete" value="1" /> Delete on save</label>
              </ActionForm>
            </li>
          ))}
          {s.testimonials.length === 0 && <li className="text-olive">No testimonials yet.</li>}
        </ul>
      </Card>
    </>
  );
}
