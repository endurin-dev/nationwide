"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/lib/actions";
import {
  ArrowUpRight,
  Boxes,
  ClipboardList,
  FileImage,
  LayoutDashboard,
  LogOut,
  SlidersHorizontal,
  Tags,
  Truck,
  UsersRound,
} from "lucide-react";

const groups = [
  {
    label: "Workspace",
    links: [{ name: "Overview", url: "/admin", icon: LayoutDashboard }],
  },
  {
    label: "Catalog",
    links: [
      { name: "Products", url: "/admin/products", icon: Boxes },
      { name: "Categories", url: "/admin/categories", icon: Tags },
      { name: "Attributes", url: "/admin/attributes", icon: SlidersHorizontal },
      { name: "Delivery rates", url: "/admin/shipping", icon: Truck },
    ],
  },
  {
    label: "Sales & content",
    links: [
      { name: "Orders", url: "/admin/orders", icon: ClipboardList },
      { name: "Customers", url: "/admin/customers", icon: UsersRound },
      { name: "Banners", url: "/admin/banners", icon: FileImage },
    ],
  },
];

export function AdminNavigation({ isLoggedIn }: { isLoggedIn: boolean }) {
  const pathname = usePathname();

  if (!isLoggedIn) {
    return (
      <aside className="sidebar">
        <Link className="admin-brand" href="/admin/login" aria-label="Nationwide store administration">
          <span className="admin-brand-mark">N</span>
          <span><b>Nationwide</b><small>Store administration</small></span>
        </Link>
        <nav className="admin-nav">
          <Link className={pathname === "/admin/login" ? "is-active" : ""} href="/admin/login">Admin sign in</Link>
          <Link href="/">View storefront <ArrowUpRight size={14} /></Link>
        </nav>
      </aside>
    );
  }

  return (
    <aside className="sidebar">
      <Link className="admin-brand" href="/admin" aria-label="Nationwide store administration">
        <span className="admin-brand-mark">N</span>
        <span><b>Nationwide</b><small>Store administration</small></span>
      </Link>
      <nav className="admin-nav">
        {groups.map(group => (
          <div className="admin-nav-group" key={group.label}>
            <span className="admin-nav-label">{group.label}</span>
            {group.links.map(({ name, url, icon: Icon }) => {
              const isActive = url === "/admin" ? pathname === url : pathname === url || pathname.startsWith(`${url}/`);
              return (
                <Link className={isActive ? "is-active" : ""} href={url} key={url} aria-current={isActive ? "page" : undefined}>
                  <Icon size={16} strokeWidth={1.8} />
                  <span>{name}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="admin-sidebar-footer">
        <Link href="/" target="_blank" rel="noreferrer"><ArrowUpRight size={15} /> View storefront</Link>
        <form action={logoutAction}>
          <button type="submit"><LogOut size={15} /> Sign out</button>
        </form>
      </div>
    </aside>
  );
}
