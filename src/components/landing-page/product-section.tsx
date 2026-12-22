import Link from "next/link";
import { ArrowRight, Crown, Tag } from "lucide-react";
import { ProductCard } from "@/components/storefront/product-card";
import type { StoreProduct } from "@/components/storefront/types";
import { ProductRow } from "./ProductRow";
import s from "./ProductSection.module.css";

type ProductSectionProps = {
  products: StoreProduct[];
  title: string;
  kicker: string;
  className?: string;
  emptyText: string;
  linkHref?: string;
  linkText?: string;
  id?: string;
  variant?: "top" | "deals" | "plain";
};

export function ProductSection({ products, title, kicker, className = "", emptyText, linkHref = "/?deals=1#products", linkText = "View all deals", id, variant }: ProductSectionProps) {
  const type = variant ?? (/top|best/i.test(title) ? "top" : /deal|discount/i.test(title) ? "deals" : "plain");

  return (
    <section className={`${s.section} ${className}`.trim()} id={id}>
      <div className={s.heading}>
        <div className={s.title}>
          {type === "top" && <Crown className={s.crown} size={28} fill="currentColor" />}
          {type === "deals" && <Tag className={s.tag} size={28} fill="currentColor" stroke="#fff" />}
          <div><h2>{title}</h2><p>{kicker}</p></div>
        </div>
        <Link href={linkHref}>{linkText} <ArrowRight size={15} /></Link>
      </div>
      {products.length ? (
        products.length > 5 ? (
          <ProductRow label={title}>
            {products.map((product) => <ProductCard product={product} bestseller={type === "top"} key={product.id} />)}
          </ProductRow>
        ) : (
          <div className={s.staticProducts}>
            {products.map((product) => <ProductCard product={product} bestseller={type === "top"} key={product.id} />)}
          </div>
        )
      ) : (
        <p className={s.empty}>{emptyText}</p>
      )}
    </section>
  );
}