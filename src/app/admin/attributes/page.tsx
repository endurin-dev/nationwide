import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { deleteAttribute, saveAttribute } from "@/lib/actions";
import type { Prisma } from "@prisma/client";
import { ConfirmDeleteButton } from "../confirm-delete-button";

export const dynamic = "force-dynamic";

const fieldTypes = ["text", "textarea", "number", "select", "checkbox", "date"];
type AttributeRow = Prisma.AttributeGetPayload<{
  include: { categories: { include: { category: true } } };
}>;

export default async function Attributes() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [attributes, categories] = await Promise.all([
    prisma.attribute.findMany({
      include: { categories: { include: { category: true } } },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  const attributeForm = (attribute?: AttributeRow) => {
    const suffix = attribute?.id || "new";
    const configValue = attribute?.config;
    const config = configValue && typeof configValue === "object" && !Array.isArray(configValue) ? configValue : {};
    const options = Array.isArray(config.options) ? config.options.filter((value): value is string => typeof value === "string") : [];
    const placeholder = typeof config.placeholder === "string" ? config.placeholder : "";
    return (
      <form action={saveAttribute} className="form-grid attribute-edit-form">
        {attribute && <input type="hidden" name="id" value={attribute.id} />}
        <div className="field"><label htmlFor={`attribute-name-${suffix}`}>Attribute name</label><input id={`attribute-name-${suffix}`} name="name" required defaultValue={attribute?.name} placeholder="Brand" /></div>
        <div className="field"><label htmlFor={`attribute-slug-${suffix}`}>Slug</label><input id={`attribute-slug-${suffix}`} name="slug" defaultValue={attribute?.slug} placeholder="brand" /></div>
        <div className="field">
          <label htmlFor={`attribute-type-${suffix}`}>Field type</label>
          <select id={`attribute-type-${suffix}`} name="fieldType" defaultValue={attribute?.fieldType || "text"}>{fieldTypes.map(type => <option key={type}>{type}</option>)}</select>
        </div>
        <div className="field">
          <label htmlFor={`attribute-scope-${suffix}`}>Scope</label>
          <select id={`attribute-scope-${suffix}`} name="scope" defaultValue={attribute?.scope || "GLOBAL"}><option value="GLOBAL">Global</option><option value="CATEGORY">Category-specific</option></select>
        </div>
        <div className="field"><label htmlFor={`attribute-options-${suffix}`}>Options (comma-separated)</label><input id={`attribute-options-${suffix}`} name="options" defaultValue={options.join(", ")} placeholder="Samsung, Apple, Xiaomi" /></div>
        <div className="field"><label htmlFor={`attribute-placeholder-${suffix}`}>Placeholder</label><input id={`attribute-placeholder-${suffix}`} name="placeholder" defaultValue={placeholder} /></div>
        <div className="field">
          <label htmlFor={`attribute-categories-${suffix}`}>Assign to categories (optional)</label>
          <select id={`attribute-categories-${suffix}`} name="categoryIds" multiple defaultValue={attribute?.categories.map(item => item.categoryId) || []} size={Math.min(Math.max(categories.length, 2), 5)}>
            {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          <small className="muted">Hold Ctrl (Windows) or Command (Mac) to select multiple categories.</small>
        </div>
        <div className="field"><label htmlFor={`attribute-order-${suffix}`}>Sort order</label><input id={`attribute-order-${suffix}`} name="sortOrder" type="number" min="0" step="1" defaultValue={attribute?.sortOrder ?? 0} /></div>
        <div className="attribute-options">
          {[
            ["isRequired", "Required", attribute?.isRequired ?? false],
            ["isFilterable", "Filterable", attribute?.isFilterable ?? false],
            ["isSearchable", "Searchable", attribute?.isSearchable ?? false],
            ["isComparable", "Comparable", attribute?.isComparable ?? false],
            ["isVisible", "Visible in product forms", attribute?.isVisible ?? true],
          ].map(([name, label, checked]) => (
            <label className="admin-checkbox" key={String(name)}>
              <input type="checkbox" name={String(name)} defaultChecked={Boolean(checked)} /> {String(label)}
            </label>
          ))}
        </div>
        <div><button type="submit">{attribute ? "Save attribute" : "Create attribute"}</button></div>
      </form>
    );
  };

  return (
    <>
      <div className="topbar">
        <div>
          <span className="admin-eyebrow">CATALOG MANAGEMENT</span>
          <h1 className="admin-page-title">Product attributes</h1>
          <p className="muted">Define reusable product specifications, filters and search fields.</p>
        </div>
        <span className="pill">{attributes.length} attributes</span>
      </div>
      <section className="admin-section">
        <div className="section-title-row"><div><h2>Create an attribute</h2><p className="muted">Use attributes to keep product information consistent.</p></div></div>
        <div className="card">{attributeForm()}</div>
      </section>
      <section className="admin-section">
        <div className="section-title-row"><div><h2>Attribute library</h2><p className="muted">Edit, reorder, hide or remove product attributes.</p></div></div>
        <div className="admin-table-wrap">
          <table className="table">
            <thead><tr><th>Attribute</th><th>Type</th><th>Scope</th><th>Categories</th><th>Required</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{attributes.map(attribute => (
              <tr key={attribute.id}>
                <td><b>{attribute.name}</b><div className="muted">{attribute.slug} · Order {attribute.sortOrder}</div></td>
                <td>{attribute.fieldType}</td>
                <td>{attribute.scope}</td>
                <td>{attribute.categories.map(item => item.category.name).join(", ") || "All categories"}</td>
                <td>{attribute.isRequired ? "Yes" : "No"}</td>
                <td><span className={`status-chip ${attribute.isVisible ? "status-good" : "status-neutral"}`}>{attribute.isVisible ? "Visible" : "Hidden"}</span></td>
                <td>
                  <div className="actions">
                    <details className="admin-inline-edit">
                      <summary className="btn secondary compact-button">Edit</summary>
                      <div className="inline-edit-panel card">{attributeForm(attribute)}</div>
                    </details>
                    <form action={deleteAttribute}>
                      <input type="hidden" name="id" value={attribute.id} />
                      <ConfirmDeleteButton title="Delete this attribute permanently?" />
                    </form>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
          {attributes.length === 0 && <p className="empty-state">No attributes yet. Add an attribute to enrich product details.</p>}
        </div>
      </section>
    </>
  );
}
