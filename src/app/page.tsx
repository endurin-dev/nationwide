import { prisma } from "@/lib/prisma";
import { StoreFooter, StoreHeader } from "@/components/storefront";
import { BannerCarousel } from "@/components/banner-carousel";
import { StoreHero } from "@/components/landing-page/store-hero";
import { CategorySection } from "@/components/landing-page/category-section";
import { ProductSection } from "@/components/landing-page/product-section";
import { StoreServices } from "@/components/landing-page/store-services";
import { TrustedBrands } from "@/components/landing-page/trusted-brands";
import { WhyShop } from "@/components/landing-page/why-shop";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; deals?: string; new?: string }> }) {
  const { q, deals, new: newest } = await searchParams;
  const query = q?.trim() || "";
  const [categories, products, dealProducts, banners] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true, imageUrl: true },
    }),
    prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        ...(query ? { OR: [{ name: { contains: query, mode: "insensitive" as const } }, { shortDescription: { contains: query, mode: "insensitive" as const } }] } : {}),
        ...(deals === "1" ? { isDeal: true } : {}),
        ...(newest === "1" ? { isNewArrival: true } : {}),
      },
      orderBy: newest === "1" ? { createdAt: "desc" } : [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: query ? 12 : 6,
      include: { category: true },
    }),
    prisma.product.findMany({
      where: { status: "PUBLISHED", isDeal: true },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { category: true },
    }),
    prisma.storeBanner.findMany({
      where: { isActive: true },
      select: { id: true, imageUrl: true, altText: true, linkUrl: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);
  const sectionTitle = query ? `Search results for "${query}"` : deals === "1" ? "Deals & special offers" : newest === "1" ? "New arrivals" : "Featured products";
  const emptyProductsText = query
    ? "No products matched your search. Try another name."
    : deals === "1"
      ? "No current deals found. Check back soon."
      : newest === "1"
        ? "No products have been marked as new arrivals yet."
        : "Products will appear here when they are published.";

  return (
    <>
      <StoreHeader categories={categories} />
      <main className="store-main">
        {banners.length > 0 ? <BannerCarousel banners={banners} /> : <StoreHero products={products} />}
        <CategorySection categories={categories} />
        <ProductSection
          id="products"
          className="store-top-products"
          products={products}
          title={sectionTitle}
          kicker={query ? "From our collection" : newest === "1" ? "Just added to the store" : "Picked for your day"}
          emptyText={emptyProductsText}
          linkHref={deals === "1" ? "/?deals=1#products" : newest === "1" ? "/?new=1#products" : "/#categories"}
          linkText={deals === "1" ? "Browse deals" : newest === "1" ? "Browse arrivals" : "Shop by category"}
        />
        <ProductSection
          className="store-discounts"
          products={dealProducts}
          title="Discounted products"
          kicker="Grab a great deal"
          emptyText="New offers are on the way. Check back soon."
          linkText="View all deals"
        />
        <StoreServices />
        <TrustedBrands />
        <WhyShop />
      </main>
      <StoreFooter />
    </>
  );
}
