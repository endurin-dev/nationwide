import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductCard, StoreFooter, StoreHeader } from "@/components/storefront";

export const dynamic = "force-dynamic";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug }, include: { children: true } });
  if (!category || !category.isActive) notFound();

  const categoryIds = [category.id, ...category.children.filter(child => child.isActive).map(child => child.id)];
  const products = await prisma.product.findMany({
    where: { categoryId: { in: categoryIds }, status: "PUBLISHED" },
    include: { category: true },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });

  return (
    <>
      <StoreHeader />
      <main className="store-wrap">
        <Link className="back-link" href="/"><ArrowLeft size={15} /> Store home</Link>
        <section className="category-page-hero">
          {category.imageUrl && <img src={category.imageUrl} alt="" />}
          <div>
            <span className="section-kicker">Explore our collection</span>
            <h1>{category.name}</h1>
            <p>{category.description || "Browse the latest picks in this collection."}</p>
          </div>
        </section>
        <div className="section-heading category-results-heading">
          <div><span className="section-kicker">{products.length} items</span><h2>{category.name} products</h2></div>
        </div>
        {products.length
          ? <div className="store-product-grid">{products.map(product => <ProductCard product={product} key={product.id} />)}</div>
          : <div className="empty-store-card">No products in this collection yet. Check back soon.</div>}
      </main>
      <StoreFooter />
    </>
  );
}
