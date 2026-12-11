import { prisma } from "@/lib/prisma";
import { money } from "@/lib/utils";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGallery } from "./product-gallery";
import { StoreFooter, StoreHeader } from "@/components/storefront";
import { ShoppingCart, Truck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true, images: { orderBy: { priority: "asc" } } },
  });
  if (!product || product.status !== "PUBLISHED") notFound();

  const attrs = (product.attributes || {}) as Record<string, unknown>;
  const galleryImages = product.images.length
    ? product.images.map(image => image.url)
    : product.imageUrl ? [product.imageUrl] : [];

  return (
    <>
      <StoreHeader />
      <main className="store-wrap">
        <Link className="back-link" href="/">← Continue shopping</Link>
        <div className="card store-detail-card">
          <ProductGallery images={galleryImages} productName={product.name} />
          <div className="store-detail-copy">
            <Link className="store-product-category" href={`/category/${product.category.slug}`}>{product.category.name}</Link>
            <h1>{product.name}</h1>
            <div className="detail-price">{money(product.salePrice ?? product.basePrice)}</div>
            {product.salePrice && <del className="detail-old-price">{money(product.basePrice)}</del>}
            {product.shortDescription && <p className="detail-short-description">{product.shortDescription}</p>}
            {product.description && <p className="detail-description">{product.description}</p>}
            <p className={product.stockQuantity > 0 ? "stock-note" : "stock-note stock-empty"}>
              {product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : "Currently out of stock"}
            </p>
            <form action="/api/cart" method="post" className="detail-add-form">
              <input type="hidden" name="productId" value={product.id} />
              <label htmlFor="product-quantity">Quantity</label>
              <input id="product-quantity" name="quantity" type="number" min="1" max={Math.max(1, product.stockQuantity)} defaultValue="1" />
              <button disabled={product.stockQuantity < 1}><ShoppingCart size={17} /> Add to cart</button>
            </form>
            <div className="detail-delivery-note"><Truck size={17} /> Islandwide delivery available</div>
          </div>
        </div>
        <section className="card product-specifications">
          <h2>Product details</h2>
          <p>{product.description || product.shortDescription || "More details about this product will be added soon."}</p>
          {Object.entries(attrs).length > 0 && (
            <div className="specification-list">
              {Object.entries(attrs).map(([key, value]) => <div key={key}><b>{key}</b><span>{String(value)}</span></div>)}
            </div>
          )}
        </section>
      </main>
      <StoreFooter />
    </>
  );
}
