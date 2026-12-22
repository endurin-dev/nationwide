import type { Attribute, Category, Prisma } from "@prisma/client";
import { saveProduct } from "@/lib/actions";
import { ImagePicker } from "./image-picker";

type AdminProduct = Prisma.ProductGetPayload<{ include: { images: true } }>;

export function ProductForm({
  product,
  categories,
  attributes,
}: {
  product?: AdminProduct;
  categories: Category[];
  attributes: Attribute[];
}) {
  return (
    <div className="card">
      <form action={saveProduct} className="form-grid">
        {product && <input type="hidden" name="id" value={product.id} />}
        <div className="field"><label htmlFor="product-name">Product name</label><input id="product-name" name="name" required defaultValue={product?.name} /></div>
        <div className="field"><label htmlFor="product-sku">SKU (unique)</label><input id="product-sku" name="sku" required defaultValue={product?.sku} /></div>
        <div className="field">
          <label htmlFor="product-category">Category</label>
          <select id="product-category" name="categoryId" required defaultValue={product?.categoryId || ""}>
            <option value="">Choose category</option>
            {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="product-slug">Slug (optional)</label><input id="product-slug" name="slug" defaultValue={product?.slug} /></div>
        <div className="field"><label htmlFor="product-price">Base price (LKR)</label><input id="product-price" name="basePrice" type="number" min="0" step=".01" required defaultValue={product?.basePrice.toString()} /></div>
        <div className="field"><label htmlFor="product-sale-price">Sale price (optional)</label><input id="product-sale-price" name="salePrice" type="number" min="0" step=".01" defaultValue={product?.salePrice?.toString()} /></div>
        <div className="field"><label htmlFor="product-stock">Stock quantity</label><input id="product-stock" name="stockQuantity" type="number" min="0" defaultValue={product?.stockQuantity ?? 0} /></div>
        <div className="field"><label htmlFor="product-weight">Shipping weight (grams)</label><input id="product-weight" name="weightGrams" type="number" min="1" step="1" required defaultValue={product?.weightGrams ?? 1000} /></div>
        <ImagePicker existingImages={product ? [
          ...[...product.images].sort((a, b) => a.priority - b.priority).map(image => ({ id: image.id, url: image.url })),
          ...(product.imageUrl && !product.images.some(image => image.url === product.imageUrl)
            ? [{ id: "__legacy__", url: product.imageUrl }]
            : []),
        ] : []} />
        <div className="field"><label htmlFor="product-short-description">Short description</label><input id="product-short-description" name="shortDescription" defaultValue={product?.shortDescription || ""} /></div>
        <div className="field">
          <label htmlFor="product-status">Product status</label>
          <select id="product-status" name="status" defaultValue={product?.status || "PUBLISHED"}>
            <option value="PUBLISHED">Published</option><option value="DRAFT">Draft</option>
          </select>
        </div>
        <div className="field" style={{ gridColumn: "1/-1" }}><label htmlFor="product-description">Full description</label><textarea id="product-description" name="description" defaultValue={product?.description || ""} /></div>
        <div className="field" style={{ gridColumn: "1/-1" }}>
          <label htmlFor="product-attributes">Dynamic attributes (JSON). Use attribute slugs as keys.</label>
          <textarea id="product-attributes" name="attributes" defaultValue={JSON.stringify(product?.attributes ?? { brand: "Example", colour: "Black" }, null, 2)} style={{ fontFamily: "monospace" }} />
          <small className="muted">Available attributes: {attributes.map(attribute => attribute.slug).join(", ") || "create attributes first"}</small>
        </div>
        <div className="product-promotion-options">
          <label><input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured} /> Featured on homepage</label>
          <label><input type="checkbox" name="isDeal" defaultChecked={product?.isDeal} /> Show in Deals</label>
          <label><input type="checkbox" name="isNewArrival" defaultChecked={product?.isNewArrival} /> Mark as New Arrival</label>
          <small className="muted">Deal and New Arrival products also appear in their matching storefront sections.</small>
        </div>
        <fieldset className="product-payment-options">
          <legend>Payment methods allowed for this item</legend>
          <label><input type="checkbox" name="allowedPaymentMethods" value="COD" defaultChecked={product?.allowedPaymentMethods.includes("COD") ?? true} /> Cash on delivery</label>
          <label><input type="checkbox" name="allowedPaymentMethods" value="BANK_TRANSFER" defaultChecked={product?.allowedPaymentMethods.includes("BANK_TRANSFER") ?? true} /> Bank transfer (manual confirmation)</label>
          <small className="muted">Only payment methods enabled for every item in the cart will be offered at checkout.</small>
        </fieldset>
        <div><button type="submit">{product ? "Save product" : "Create product"}</button></div>
      </form>
    </div>
  );
}
