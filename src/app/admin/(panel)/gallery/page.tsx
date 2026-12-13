import Image from "next/image";
import { can, requireAdmin } from "@/lib/auth";
import { getGallery } from "@/lib/cms";
import { storageMode } from "@/lib/env";
import { galleryCategories } from "@/content/gallery";
import { addGalleryItemAction, saveGalleryItemAction } from "../../actions";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, PageTitle, inputCls, labelCls } from "@/components/admin/ui";

export const metadata = { title: "Gallery" };

export default async function GalleryAdmin() {
  const user = await requireAdmin();
  const editable = can.editContent(user);
  const list = await getGallery({ includeHidden: true });
  const supa = storageMode() === "supabase";
  return (
    <>
      <PageTitle title="Gallery" sub={`${list.length} images · categories: ${galleryCategories.join(", ")}`} />
      <Card className="mb-8">
        <h2 className="font-display text-2xl">Add an image</h2>
        <ActionForm action={addGalleryItemAction} submit="Add image" disabled={!editable} className="mt-4 grid gap-4 md:grid-cols-2">
          {supa ? (
            <div><label className={labelCls} htmlFor="file">Upload (JPEG, PNG, WebP, AVIF · max 12 MB)</label><input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className={inputCls} /></div>
          ) : (
            <div><label className={labelCls} htmlFor="src">Image path (place file in /public/images)</label><input id="src" name="src" placeholder="/images/my-photo.jpg" className={inputCls} /></div>
          )}
          <div><label className={labelCls} htmlFor="cat">Category</label><select id="cat" name="category" className={inputCls}>{galleryCategories.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className={labelCls} htmlFor="alt">Alt text (describe the image)</label><input id="alt" name="alt" required className={inputCls} maxLength={200} /></div>
          <div><label className={labelCls} htmlFor="cap">Caption</label><input id="cap" name="caption" className={inputCls} maxLength={160} /></div>
        </ActionForm>
      </Card>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((g) => (
          <li key={g.id} className="border border-line bg-ivory">
            <div className="relative aspect-[4/3] bg-sand">
              <Image src={g.src} alt={g.alt} fill sizes="(min-width:1280px) 30vw, 50vw" className="object-cover" unoptimized={g.src.startsWith("https://")} />
            </div>
            <ActionForm action={saveGalleryItemAction} className="p-4" disabled={!editable}>
              <input type="hidden" name="id" value={g.id} />
              <label className={labelCls} htmlFor={`c-${g.id}`}>Caption</label>
              <input id={`c-${g.id}`} name="caption" defaultValue={g.caption} className={inputCls} />
              <label className={`${labelCls} mt-3`} htmlFor={`a-${g.id}`}>Alt text</label>
              <input id={`a-${g.id}`} name="alt" defaultValue={g.alt} className={inputCls} />
              <div className="mt-3 flex items-center justify-between gap-3">
                <select name="category" defaultValue={g.category} className={inputCls} aria-label="Category">{galleryCategories.map((c) => <option key={c}>{c}</option>)}</select>
                <label className="flex shrink-0 items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={g.published} /> Shown</label>
              </div>
              <label className="mt-3 flex items-center gap-2 text-xs text-[#9a3b2c]"><input type="checkbox" name="delete" value="1" /> Remove from gallery on save</label>
            </ActionForm>
          </li>
        ))}
      </ul>
    </>
  );
}
