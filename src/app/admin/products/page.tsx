import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { deleteProduct, updateProductCampaignFlags } from "@/lib/actions";
import { money } from "@/lib/utils";
import { ProductForm } from "./product-form";
import { ConfirmDeleteButton } from "../confirm-delete-button";

export const dynamic = "force-dynamic";

export default async function Products() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [products, categories, attributes] = await Promise.all([
    prisma.product.findMany({
      include: { category: true, images: { orderBy: { priority: "asc" } }, _count: { select: { orderItems: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.attribute.findMany({ where: { isVisible: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <>
      <div className="topbar">
        <div>
          <span className="admin-eyebrow">CATALOG MANAGEMENT</span>
          <h1 className="admin-page-title">Products</h1>
          <p className="muted">Manage product details, inventory, visibility and campaigns.</p>
        </div>
        <span className="pill">{products.length} products</span>
      </div>
      <section className="admin-section">
        <div className="section-title-row">
          <div><h2>Add a product</h2><p className="muted">Required fields are marked in the form.</p></div>
        </div>
        <ProductForm categories={categories} attributes={attributes} />
      </section>
      <section className="admin-section">
        <div className="section-title-row">
          <div><h2>Product catalogue</h2><p className="muted">Edit products or change campaign placement.</p></div>
        </div>
        <div className="admin-table-wrap">
          <table className="table">
            <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Promotions</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{products.map(product => (
              <tr key={product.id}>
                <td><b>{product.name}</b><div className="muted">{product.sku}</div></td>
                <td>{product.category.name}</td>
                <td>{money(product.salePrice ?? product.basePrice)}</td>
                <td><span className={product.stockQuantity <= 5 ? "stock-warning" : ""}>{product.stockQuantity}</span></td>
                <td>
                  <form action={updateProductCampaignFlags} className="product-campaign-form">
                    <input type="hidden" name="id" value={product.id} />
                    <label><input type="checkbox" name="isDeal" defaultChecked={product.isDeal} /> Deal</label>
                    <label><input type="checkbox" name="isNewArrival" defaultChecked={product.isNewArrival} /> New Arrival</label>
                    <button className="secondary" type="submit">Save</button>
                  </form>
                </td>
                <td><span className={`status-chip ${product.status === "PUBLISHED" ? "status-good" : "status-neutral"}`}>{product.status}</span></td>
                <td>
                  <div className="actions">
                    <Link className="btn secondary compact-button" href={`/admin/products/${product.id}`}>Edit</Link>
                    <form action={deleteProduct}>
                      <input type="hidden" name="id" value={product.id} />
                      <ConfirmDeleteButton disabled={product._count.orderItems > 0} title={product._count.orderItems ? "Products in orders cannot be deleted; set to Draft instead." : "Delete this product permanently?"} />
                    </form>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
          {products.length === 0 && <p className="empty-state">No products yet. Add your first product above.</p>}
        </div>
      </section>
    </>
  );
}
