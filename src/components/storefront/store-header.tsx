import Link from "next/link";
import { ChevronDown, Grid3X3, Headphones, Heart, Search, ShieldCheck, ShoppingCart, Truck, User } from "lucide-react";
import { prisma } from "@/lib/prisma";
import type { StoreCategory } from "./types";
import s from "./StoreHeader.module.css";

const configuredStoreName = process.env.NEXT_PUBLIC_STORE_NAME;
const storeName = configuredStoreName && configuredStoreName !== "Your Store" ? configuredStoreName : "Nationwide Limited.lk";

const navLinks = [
  ["Home", "/"], ["Shop", "/#products"], ["Deals", "/?deals=1#products"],
  ["New Arrivals", "/?new=1#products"], ["About Us", "/#why-shop"], ["Contact Us", "/#contact"],
];

type Props = {
  categories?: StoreCategory[];
  active?: string;
  cartCount?: number;
  cartTotal?: number;
};

export async function StoreHeader({ categories, active, cartCount = 0, cartTotal = 0 }: Props) {
  const allCategories = categories ?? await prisma.category.findMany({
    where: { isActive: true },
    select: { id: true, name: true, slug: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <>
      <div className={s.serviceBar}>
        <div className={s.inner}>
          <span><Truck size={15} /> Islandwide delivery</span>
          <span><ShieldCheck size={15} /> Secure checkout</span>
          <a href="#contact"><Headphones size={15} /> Customer support</a>
          <div className={s.serviceLinks}>
            <Link href="/track-order">Track Order</Link>
            <span aria-hidden>|</span>
            <Link href="/login">Login / Register</Link>
          </div>
        </div>
      </div>

      <header className={s.header}>
        <div className={`${s.inner} ${s.headerInner}`}>
          <Link href="/" aria-label={`${storeName} home`}>
            <img className={s.logo} src="/branding/nationwide-logo.png" alt={storeName} />
          </Link>
          <form className={s.search} action="/" role="search">
            <input type="search" name="q" placeholder="Search for products..." aria-label="Search products" />
            <button type="submit" aria-label="Search"><Search size={20} /></button>
          </form>
          <div className={s.actions}>
            <Link href="/wishlist" className={s.wishlist}><Heart size={21} /><b>Wishlist</b></Link>
            <Link href="/cart" className={s.cart}>
              <ShoppingCart size={23} fill="currentColor" />
              <span><b>Cart</b><small>Rs. {cartTotal.toFixed(2)}</small></span>
              <em>{cartCount}</em>
            </Link>
          </div>
        </div>
      </header>

      <nav className={s.nav} aria-label="Main navigation">
        <div className={`${s.inner} ${s.navInner}`}>
          <details className={s.categories}>
            <summary><Grid3X3 size={16} /> All Categories <ChevronDown size={15} /></summary>
            <div className={s.panel}>
              {allCategories.map((c) => <Link key={c.id} href={`/category/${c.slug}`}>{c.name}</Link>)}
              {allCategories.length === 0 && <span>Categories coming soon</span>}
            </div>
          </details>
          <div className={s.links}>
            {navLinks.map(([label, href]) => (
              <Link key={label} href={href} className={active === label ? s.active : undefined}>{label}</Link>
            ))}
          </div>
          <details className={s.account}>
            <summary><User size={17} /> My Account <ChevronDown size={15} /></summary>
            <div className={s.panel}>
              <Link href="/account">My profile</Link>
              <Link href="/account/orders">My orders</Link>
              <Link href="/login">Login / Register</Link>
            </div>
          </details>
        </div>
      </nav>
    </>
  );
}