import Link from "next/link";
import { ArrowRight, BadgeCheck, Package, Sparkles, Truck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CategoryTile, ProductCard, StoreFooter, StoreHeader } from "@/components/storefront";
import { BannerCarousel } from "@/components/banner-carousel";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string; deals?: string; new?: string }> }) {
  const { q, deals, new: newest } = await searchParams;
  const query = q?.trim() || "";
  const [categories, products, banners] = await Promise.all([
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
    prisma.storeBanner.findMany({
      where: { isActive: true },
      select: { id: true, imageUrl: true, altText: true, linkUrl: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
  ]);
  const sectionTitle = query ? `Search results for "${query}"` : deals === "1" ? "Deals & special offers" : newest === "1" ? "New arrivals" : "Featured products";

  return (
    <>
      <StoreHeader categories={categories} />
      <main className="store-main">
        {banners.length > 0 ? <BannerCarousel banners={banners} /> : <section className="hero-banner">
          <div className="hero-copy">
            <span className="eyebrow"><Sparkles size={15} /> Shop smart. Live better.</span>
            <p className="hero-welcome">Welcome to</p>
            <h1>Nationwide<span>Limited.lk</span></h1>
            <h2>Your one-stop online store in Sri Lanka</h2>
            <p className="hero-description">Discover trusted finds for your home, work and everyday life - all in one place.</p>
            <div className="hero-promises">
              <span><BadgeCheck size={17} /> Great value</span>
              <span><BadgeCheck size={17} /> Wide selection</span>
              <span><BadgeCheck size={17} /> Islandwide delivery</span>
            </div>
            <div className="hero-actions">
              <Link className="button-primary" href="/#products">Shop now <ArrowRight size={17} /></Link>
              <Link className="button-quiet" href="/#categories">Explore categories</Link>
            </div>
          </div>
          <div className="hero-showcase" aria-label="Shop popular products">
            <div className="showcase-orbit showcase-orbit-one" />
            <div className="showcase-orbit showcase-orbit-two" />
            {products.slice(0, 3).map((product, index) => (
              <Link className={`showcase-product showcase-product-${index + 1}`} href={`/product/${product.slug}`} key={product.id}>
                {product.imageUrl ? <img src={product.imageUrl} alt={product.name} /> : <Package size={56} strokeWidth={1.2} />}
                <span>{product.name}</span>
              </Link>
            ))}
            {products.length === 0 && <div className="showcase-empty"><Package size={74} strokeWidth={1.1} /><span>Find something you love</span></div>}
            <div className="showcase-note"><span className="showcase-note-dot" /> Curated for you</div>
          </div>
          <div className="hero-pagination" aria-hidden="true"><i className="active" /><i /><i /></div>
        </section>}

        <section className="store-section" id="categories">
          <div className="section-heading">
            <div><span className="section-kicker">Find your favourites</span><h2>Shop by category</h2></div>
            <Link className="text-link" href="/#categories">Browse collections <ArrowRight size={15} /></Link>
          </div>
          {categories.length ? (
            <div className="category-grid">{categories.map(category => <CategoryTile category={category} key={category.id} />)}</div>
          ) : (
            <div className="empty-store-card">Categories will appear here as soon as they are added to the store.</div>
          )}
        </section>

        <section className="store-section" id="products">
          <div className="section-heading">
            <div>
              <span className="section-kicker">{query ? "From our collection" : newest === "1" ? "Just added to the store" : "Picked for your day"}</span>
              <h2>{sectionTitle}</h2>
            </div>
            <Link className="text-link" href="/?deals=1#products">Shop all deals <ArrowRight size={15} /></Link>
          </div>
          {products.length ? (
            <div className="store-product-grid">{products.map(product => <ProductCard product={product} key={product.id} />)}</div>
          ) : (
            <div className="empty-store-card">{query ? "No products matched your search. Try another name." : deals === "1" ? "No current deals found. Check back soon." : newest === "1" ? "No products have been marked as new arrivals yet." : "Products will appear here when they are published."}</div>
          )}
        </section>

        <section className="promo-grid" aria-label="Store services">
          <div className="promo-panel promo-delivery"><span className="promo-icon"><Package size={30} /></span><div><b>Islandwide delivery</b><span>Fast and convenient delivery across Sri Lanka</span></div><ArrowRight size={19} /></div>
          <div className="promo-panel promo-secure"><span className="promo-icon"><BadgeCheck size={32} /></span><div><b>Shop with confidence</b><span>Secure checkout and trusted service</span></div><ArrowRight size={19} /></div>
          <a className="promo-panel promo-support" href="#contact"><span className="promo-icon"><Sparkles size={30} /></span><div><b>Need a hand?</b><span>Our team is here to help you</span></div><ArrowRight size={19} /></a>
        </section>

        <section className="why-shop" id="why-shop">
          <div className="why-shop-copy">
            <span className="section-kicker">The Nationwide difference</span>
            <h2>Good shopping, made simple.</h2>
            <p>Explore everyday essentials and exciting finds with a smooth, dependable shopping experience.</p>
          </div>
          <div className="why-shop-points">
            <div><Truck size={23} /><b>Delivery across Sri Lanka</b><span>From checkout to your doorstep</span></div>
            <div><BadgeCheck size={23} /><b>Trusted shopping</b><span>Clear product and order details</span></div>
            <div><Sparkles size={23} /><b>Great finds, fair prices</b><span>Something for every day</span></div>
          </div>
          <div className="why-shop-mark">Shop local.<br /><b>Support Sri Lanka.</b></div>
        </section>
      </main>
      <StoreFooter />
    </>
  );
}
