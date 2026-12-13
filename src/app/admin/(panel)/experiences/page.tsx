import { can, requireAdmin } from "@/lib/auth";
import { getExperiences } from "@/lib/cms";
import { saveExperienceAction } from "../../actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { PageTitle, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Experiences" };

export default async function ExperiencesAdmin() {
  const user = await requireAdmin();
  const list = await getExperiences({ includeHidden: true });
  return (
    <>
      <PageTitle title="Experience packages" sub="Publish, retitle or rewrite the summary of each curated experience." />
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((e) => (
          <ActionForm key={e.slug} action={saveExperienceAction} className="border border-line bg-ivory p-5" disabled={!can.editContent(user)}>
            <input type="hidden" name="slug" value={e.slug} />
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs uppercase tracking-[0.12em] text-olive">/experiences/{e.slug}</p>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={e.published} /> Published</label>
            </div>
            <label className={`${labelCls} mt-4`} htmlFor={`et-${e.slug}`}>Title</label>
            <input id={`et-${e.slug}`} name="title" defaultValue={e.title} className={inputCls} maxLength={120} />
            <label className={`${labelCls} mt-4`} htmlFor={`es-${e.slug}`}>Summary</label>
            <textarea id={`es-${e.slug}`} name="summary" defaultValue={e.summary} rows={3} className={inputCls} maxLength={400} />
          </ActionForm>
        ))}
      </div>
    </>
  );
}
