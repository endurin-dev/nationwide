import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  Dumbbell,
  Grid2X2,
  Headphones,
  Home,
  Package,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingCart,
  Sparkles,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/utils";

type StoreCategory = { id: string; name: string; slug: string; imageUrl?: string | null };
type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  basePrice: unknown;
  salePrice: unknown;
  stockQuantity: number;
  isFeatured: boolean;
  isDeal: boolean;
  isNewArrival: boolean;
  category: { name: string };
};

const configuredStoreName = process.env.NEXT_PUBLIC_STORE_NAME;
const storeName = configuredStoreName && configuredStoreName !== "Your Store"
  ? configuredStoreName
  : "Nationwide Limited.lk";

export async function StoreHeader({ categories }: { categories?: StoreCategory[] }) {
  const allCategories = categories ?? await prisma.category.findMany({
    where: { isActive: true },
    select: { id: true, name: true, slug: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <>
      <div className="service-bar">
        <div className="service-bar-inner">
          <span><Truck size={14} /> Islandwide delivery</span>
          <span><ShieldCheck size={14} /> Secure checkout</span>
          <a href="#contact"><Headphones size={14} /> Customer support</a>
          <div className="service-links"><a href="#contact">Help</a><Link href="/admin/login">Admin</Link></div>
        </div>
      </div>
      <header className="store-header">
        <div className="store-header-inner">
          <Link className="store-logo-link" href="/" aria-label={`${storeName} home`}>
            <img className="store-logo" src="/branding/nationwide-logo.png" alt={storeName} />
          </Link>
          <form className="store-search" action="/" role="search">
            <label className="sr-only" htmlFor="store-search-input">Search products</label>
            <input id="store-search-input" type="search" name="q" placeholder="Search for products..." />
            <button type="submit" aria-label="Search"><Search size={20} /></button>
          </form>
          <div className="store-header-actions">
            <Link href="/cart" className="header-action">
              <span className="header-action-icon"><ShoppingCart size={21} /><span className="header-cart-dot" /></span>
              <span><b>Cart</b><small>View basket</small></span>
            </Link>
          </div>
        </div>
      </header>
      <nav className="store-nav" aria-label="Main navigation">
        <div className="store-nav-inner">
          <details className="category-menu">
            <summary><Grid2X2 size={17} /> All Categories <ChevronDown size={15} /></summary>
            <div className="category-menu-panel">
              {allCategories.map(category => <Link key={category.id} href={`/category/${category.slug}`}>{category.name}</Link>)}
              {allCategories.length === 0 && <span className="muted">Categories coming soon</span>}
            </div>
          </details>
          <div className="store-nav-links">
            <Link href="/">Home</Link>
            <Link href="/#products">Shop</Link>
            <Link href="/?deals=1#products">Deals</Link>
            <Link href="/?new=1#products">New arrivals</Link>
            <Link href="/#why-shop">About us</Link>
            <Link href="/#contact">Contact us</Link>
          </div>
        </div>
      </nav>
    </>
  );
}

export function StoreFooter() {
  return (
    <>
      <section className="store-benefits">
        <div className="store-benefits-inner">
          <div><span className="benefit-icon"><Truck size={22} /></span><b>Islandwide delivery</b><small>Convenient delivery across Sri Lanka</small></div>
          <div><span className="benefit-icon"><ShieldCheck size={22} /></span><b>Secure shopping</b><small>Shop with confidence</small></div>
          <div><span className="benefit-icon"><Package size={22} /></span><b>Great value</b><small>Quality picks at fair prices</small></div>
          <div><span className="benefit-icon"><Headphones size={22} /></span><b>Dedicated support</b><small>We are here to help</small></div>
        </div>
      </section>
      <footer className="store-footer" id="contact">
        <div className="store-footer-inner">
          <div className="footer-brand">
            <Link href="/" aria-label={`${storeName} home`}><img src="/branding/nationwide-logo.png" alt={storeName} /></Link>
            <p>Your trusted e-commerce partner in Sri Lanka. Discover a wide range of products at the best prices.</p>
            <span className="footer-contact-link">Customer support for your shopping needs</span>
          </div>
          <div>
            <h3>Quick links</h3>
            <Link href="/">Home</Link>
            <Link href="/#products">Shop</Link>
            <Link href="/?deals=1#products">Deals</Link>
            <Link href="/?new=1#products">New arrivals</Link>
            <Link href="/#why-shop">About us</Link>
          </div>
          <div>
            <h3>Customer care</h3>
            <a href="#contact">Contact us</a>
            <a href="#contact">Delivery information</a>
            <a href="#contact">Returns &amp; refunds</a>
            <a href="#contact">FAQs</a>
          </div>
          <div className="footer-promise">
            <span>Shop local.</span>
            <b>Support Sri Lanka.</b>
            <small>Shop smart. Live better.</small>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {storeName}. All rights reserved.</span>
          <span>Shop smart. Live better.</span>
        </div>
      </footer>
    </>
  );
}

export function CategoryTile({ category }: { category: StoreCategory }) {
  const name = category.name.toLowerCase();
  const Icon: LucideIcon = name.includes("elect") ? Cpu
    : name.includes("fashion") || name.includes("apparel") ? Shirt
      : name.includes("home") || name.includes("living") ? Home
        : name.includes("sport") ? Dumbbell
          : name.includes("beauty") || name.includes("health") ? Sparkles
            : Package;

  return (
    <Link className="category-tile" href={`/category/${category.slug}`}>
      <span className="category-tile-image">
        {category.imageUrl ? <img src={category.imageUrl} alt="" /> : <Icon size={34} strokeWidth={1.6} />}
      </span>
      <b>{category.name}</b>
      <ArrowRight className="category-tile-arrow" size={15} />
    </Link>
  );
}

export function ProductCard({ product }: { product: StoreProduct }) {
  const hasSale = product.salePrice !== null && product.salePrice !== undefined && Number(product.salePrice) < Number(product.basePrice);
  const discount = hasSale ? Math.round((1 - Number(product.salePrice) / Number(product.basePrice)) * 100) : 0;

  return (
    <article className="store-product-card">
      <Link href={`/product/${product.slug}`} className="store-product-link">
        <div className="store-product-image">
          {product.imageUrl ? <img src={product.imageUrl} alt={product.name} loading="lazy" /> : <Package size={44} strokeWidth={1.3} />}
          {hasSale && <span className="product-badge sale-badge">-{discount}%</span>}
          {!hasSale && product.isDeal && <span className="product-badge deal-badge">Deal</span>}
          {!hasSale && !product.isDeal && product.isNewArrival && <span className="product-badge new-badge">New</span>}
          {!hasSale && !product.isDeal && !product.isNewArrival && product.isFeatured && <span className="product-badge new-badge">Featured</span>}
          <span className="product-quick-view">View details <ArrowRight size={14} /></span>
        </div>
        <span className="store-product-category">{product.category.name}</span>
        <h3>{product.name}</h3>
        <div className="store-product-price">
          <b>{money(hasSale ? product.salePrice : product.basePrice)}</b>
          {hasSale && <del>{money(product.basePrice)}</del>}
        </div>
      </Link>
      <form action="/api/cart" method="post">
        <input type="hidden" name="productId" value={product.id} />
        <input type="hidden" name="quantity" value="1" />
        <button className="product-add-button" type="submit" disabled={product.stockQuantity < 1}>
          <ShoppingCart size={16} /> {product.stockQuantity > 0 ? "Add to cart" : "Out of stock"}
        </button>
      </form>
    </article>
  );
}
