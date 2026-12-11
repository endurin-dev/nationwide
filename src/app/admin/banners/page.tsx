import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { deleteBanner, saveBanner, updateBannerSettings } from "@/lib/actions";
import { ConfirmDeleteButton } from "../confirm-delete-button";

export const dynamic = "force-dynamic";

export default async function Banners() {
  if (!(await isAdmin())) redirect("/admin/login");
  const banners = await prisma.storeBanner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <>
      <div className="topbar">
        <div>
          <span className="admin-eyebrow">STOREFRONT CONTENT</span>
          <h1 className="admin-page-title">Homepage banners</h1>
          <p className="muted">Upload and order the promotional slides on your storefront.</p>
        </div>
        <span className="pill">{banners.length} banners</span>
      </div>

      <section className="admin-section">
        <div className="section-title-row"><div><h2>Add a banner</h2><p className="muted">Upload an image, describe it and choose its carousel position.</p></div></div>
        <div className="card">
        <form action={saveBanner} className="form-grid">
          <div className="field" style={{ gridColumn: "1/-1" }}>
            <label htmlFor="banner-image">Banner image</label>
            <input id="banner-image" name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" required />
            <small className="muted">JPEG, PNG, WebP, or GIF; up to 5 MB. Cropped and optimized to 1600 × 520 WebP.</small>
          </div>
          <div className="field">
            <label htmlFor="banner-alt">Image description (accessible alt text)</label>
            <input id="banner-alt" name="altText" required maxLength={180} placeholder="Describe this promotion" />
          </div>
          <div className="field">
            <label htmlFor="banner-link">Optional click-through link</label>
            <input id="banner-link" name="linkUrl" placeholder="/category/electronics or https://..." />
          </div>
          <div className="field">
            <label htmlFor="banner-order">Display order</label>
            <input id="banner-order" name="sortOrder" type="number" min="0" step="1" defaultValue="0" />
          </div>
          <label className="admin-checkbox"><input type="checkbox" name="isActive" defaultChecked /> Show on homepage</label>
          <div><button type="submit">Upload banner</button></div>
        </form>
        </div>
      </section>

      <section className="admin-section card">
        <div className="banner-list-heading">
          <div><h2>Carousel banners</h2><p className="muted">Edit content, replace images, reorder or remove a slide.</p></div>
          <span className="muted">{banners.filter(banner => banner.isActive).length} active</span>
        </div>
        {banners.length ? (
          <div className="banner-admin-list">
            {banners.map(banner => (
              <article className="banner-admin-row" key={banner.id}>
                <img src={banner.imageUrl} alt={banner.altText} />
                <div className="banner-admin-details">
                  <b>{banner.altText}</b>
                  <span className="muted">{banner.linkUrl || "No click-through link"}</span>
                </div>
                <form action={updateBannerSettings} className="banner-settings-form">
                  <input type="hidden" name="id" value={banner.id} />
                  <label><span>Image description</span><input name="altText" maxLength={180} required defaultValue={banner.altText} /></label>
                  <label><span>Click-through link</span><input name="linkUrl" defaultValue={banner.linkUrl || ""} placeholder="/category/electronics" /></label>
                  <label><span>Order</span><input type="number" name="sortOrder" min="0" step="1" defaultValue={banner.sortOrder} /></label>
                  <label className="banner-replace-image"><span>Replace image (optional)</span><input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/gif" /></label>
                  <label className="admin-checkbox"><input type="checkbox" name="isActive" defaultChecked={banner.isActive} /> Active</label>
                  <button className="secondary" type="submit">Save</button>
                </form>
                <form action={deleteBanner}>
                  <input type="hidden" name="id" value={banner.id} />
                  <ConfirmDeleteButton title="Delete this banner permanently?" />
                </form>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted">No banners uploaded yet. The homepage will show its default hero until you add an active banner.</p>
        )}
      </section>
    </>
  );
}
