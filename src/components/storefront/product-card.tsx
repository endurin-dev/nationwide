import Link from "next/link";
import { Package, ShoppingCart } from "lucide-react";
import { money } from "@/lib/utils";
import type { StoreProduct } from "./types";
import s from "./ProductCard.module.css";

export function ProductCard({ product, bestseller = false }: { product: StoreProduct; bestseller?: boolean }) {
  const hasSale = product.salePrice !== null && product.salePrice !== undefined && Number(product.salePrice) < Number(product.basePrice);
  const discount = hasSale ? Math.round((1 - Number(product.salePrice) / Number(product.basePrice)) * 100) : 0;
  const label = bestseller ? "Bestseller" : hasSale ? `-${discount}%` : product.isDeal ? "Deal" : product.isNewArrival ? "New" : product.isFeatured ? "Featured" : null;

  return (
    <article className={s.card}>
      <Link href={`/product/${product.slug}`} className={s.link}>
        <div className={s.image}>
          {product.imageUrl ? <img src={product.imageUrl} alt={product.name} loading="lazy" /> : <Package size={44} strokeWidth={1.3} />}
        </div>
        {label && <span className={`${s.badge} ${!bestseller && hasSale ? s.sale : ""}`}>{label}</span>}
        <h3>{product.name}</h3>
        <div className={s.price}>
          <b>{money(hasSale ? product.salePrice : product.basePrice)}</b>
          {hasSale && <del>{money(product.basePrice)}</del>}
        </div>
      </Link>
      <form action="/api/cart" method="post">
        <input type="hidden" name="productId" value={product.id} />
        <input type="hidden" name="quantity" value="1" />
        <button className={s.button} type="submit" disabled={product.stockQuantity < 1}>
          <ShoppingCart size={15} fill="currentColor" /> {product.stockQuantity > 0 ? "Add to Cart" : "Out of Stock"}
        </button>
      </form>
    </article>
  );
}