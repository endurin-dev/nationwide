import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { deleteCategory, saveCategory } from "@/lib/actions";
import { ConfirmDeleteButton } from "../confirm-delete-button";

export const dynamic = "force-dynamic";

export default async function Categories() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [categories, parents] = await Promise.all([
    prisma.category.findMany({
      include: { parent: true, _count: { select: { products: true, children: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  const categoryForm = (category?: typeof categories[number]) => {
    const suffix = category?.id || "new";
    const excludedParentIds = new Set<string>();
    if (category) {
      const addDescendants = (parentId: string) => {
        parents.filter(item => item.parentId === parentId).forEach(child => {
          excludedParentIds.add(child.id);
          addDescendants(child.id);
        });
      };
      excludedParentIds.add(category.id);
      addDescendants(category.id);
    }
    return (
    <form action={saveCategory} className="form-grid category-edit-form">
      {category && <input type="hidden" name="id" value={category.id} />}
      <div className="field"><label htmlFor={`category-name-${suffix}`}>Name</label><input id={`category-name-${suffix}`} name="name" required defaultValue={category?.name} placeholder="e.g. Electronics" /></div>
      <div className="field"><label htmlFor={`category-slug-${suffix}`}>Slug (optional)</label><input id={`category-slug-${suffix}`} name="slug" defaultValue={category?.slug} placeholder="electronics" /></div>
      <div className="field">
        <label htmlFor={`category-parent-${suffix}`}>Parent category</label>
        <select id={`category-parent-${suffix}`} name="parentId" defaultValue={category?.parentId || ""}>
          <option value="">No parent (main category)</option>
          {parents.filter(parent => !excludedParentIds.has(parent.id)).map(parent => <option value={parent.id} key={parent.id}>{parent.name}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor={`category-image-${suffix}`}>Category image</label>
        <input id={`category-image-${suffix}`} name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" />
        <small className="muted">{category?.imageUrl ? "Choose a file only to replace the current image." : "JPEG, PNG, WebP or GIF; saved as square WebP."}</small>
      </div>
      <div className="field"><label htmlFor={`category-description-${suffix}`}>Description</label><textarea id={`category-description-${suffix}`} name="description" defaultValue={category?.description || ""} /></div>
      <div className="field"><label htmlFor={`category-seo-title-${suffix}`}>SEO title</label><input id={`category-seo-title-${suffix}`} name="seoTitle" defaultValue={category?.seoTitle || ""} /></div>
      <div className="field"><label htmlFor={`category-seo-description-${suffix}`}>SEO description</label><input id={`category-seo-description-${suffix}`} name="seoDescription" defaultValue={category?.seoDescription || ""} /></div>
      <label className="admin-checkbox"><input type="checkbox" name="isActive" defaultChecked={category?.isActive ?? true} /> Active on storefront</label>
      <div><button type="submit">{category ? "Save category" : "Create category"}</button></div>
    </form>
    );
  };

  return (
    <>
      <div className="topbar">
        <div>
          <span className="admin-eyebrow">CATALOG MANAGEMENT</span>
          <h1 className="admin-page-title">Categories</h1>
          <p className="muted">Organize products into clear, searchable collections.</p>
        </div>
        <span className="pill">{categories.length} categories</span>
      </div>
      <section className="admin-section">
        <div className="section-title-row"><div><h2>Add a category</h2><p className="muted">Add a collection and choose where it belongs.</p></div></div>
        <div className="card">{categoryForm()}</div>
      </section>
      <section className="admin-section">
        <div className="section-title-row"><div><h2>All categories</h2><p className="muted">Edit category details or remove unused categories.</p></div></div>
        <div className="admin-table-wrap">
          <table className="table">
            <thead><tr><th>Category</th><th>Parent</th><th>Products</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{categories.map(category => (
              <tr key={category.id}>
                <td><b>{category.name}</b><div className="muted">/{category.slug}</div></td>
                <td>{category.parent?.name || "Main category"}</td>
                <td>{category._count.products}</td>
                <td><span className={`status-chip ${category.isActive ? "status-good" : "status-neutral"}`}>{category.isActive ? "Active" : "Hidden"}</span></td>
                <td>
                  <div className="actions">
                    <details className="admin-inline-edit">
                      <summary className="btn secondary compact-button">Edit</summary>
                      <div className="inline-edit-panel card">{categoryForm(category)}</div>
                    </details>
                    <form action={deleteCategory}>
                      <input type="hidden" name="id" value={category.id} />
                      <ConfirmDeleteButton disabled={category._count.products > 0 || category._count.children > 0} title={category._count.products || category._count.children ? "Move or delete its products and subcategories first." : "Delete this category permanently?"} />
                    </form>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
          {categories.length === 0 && <p className="empty-state">No categories yet. Add your first category above.</p>}
        </div>
      </section>
    </>
  );
}
