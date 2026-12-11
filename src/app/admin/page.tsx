import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Boxes, CircleAlert, ClipboardList, Layers3, Plus, ShoppingBag, UsersRound } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  if (!(await isAdmin())) redirect("/admin/login");
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const [products, categories, orders, pending, paidSales, monthSales, recentOrders, lowStock, activeBanners] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { total: true } }),
    prisma.order.aggregate({ where: { paymentStatus: "PAID", createdAt: { gte: monthStart } }, _sum: { total: true } }),
    prisma.order.findMany({ take: 6, orderBy: { createdAt: "desc" }, include: { customer: true } }),
    prisma.product.findMany({ where: { status: "PUBLISHED", stockQuantity: { lte: 5 } }, take: 6, orderBy: { stockQuantity: "asc" }, select: { id: true, name: true, sku: true, stockQuantity: true } }),
    prisma.storeBanner.count({ where: { isActive: true } }),
  ]);
  const metrics = [
    { label: "Total orders", value: orders, icon: ClipboardList, detail: `${pending} awaiting confirmation`, href: "/admin/orders" },
    { label: "Paid sales", value: money(paidSales._sum.total), icon: ShoppingBag, detail: `${money(monthSales._sum.total)} this month`, href: "/admin/orders" },
    { label: "Products", value: products, icon: Boxes, detail: "Manage your catalog", href: "/admin/products" },
    { label: "Categories", value: categories, icon: Layers3, detail: "Organize your catalog", href: "/admin/categories" },
  ];

  return (
    <>
      <div className="topbar dashboard-header">
        <div>
          <span className="admin-eyebrow">STORE OVERVIEW</span>
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="muted">A clear view of your store activity and what needs attention.</p>
        </div>
        <div className="actions">
          <Link className="btn secondary compact-button" href="/admin/banners">{activeBanners} active banners</Link>
          <Link className="btn compact-button" href="/admin/products"> <Plus size={14} /> Add product</Link>
        </div>
      </div>

      <section className="dashboard-metrics">
        {metrics.map(({ label, value, icon: Icon, detail, href }) => (
          <Link className="metric-card" href={href} key={label}>
            <div className="metric-topline"><span>{label}</span><Icon size={17} /></div>
            <strong>{value}</strong>
            <small>{detail}</small>
          </Link>
        ))}
      </section>

      <div className="dashboard-grid">
        <section className="card dashboard-panel">
          <div className="section-title-row">
            <div><h2>Recent orders</h2><p className="muted">Latest customer activity</p></div>
            <Link className="text-link" href="/admin/orders">All orders <ArrowRight size={14} /></Link>
          </div>
          {recentOrders.length ? (
            <div className="admin-table-wrap">
              <table className="table dashboard-orders">
                <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>{recentOrders.map(order => (
                  <tr key={order.id}>
                    <td><b>{order.orderNumber}</b><div className="muted">{order.createdAt.toLocaleDateString()}</div></td>
                    <td>{order.customer.name}</td>
                    <td>{money(order.total)}</td>
                    <td><span className={`status-chip ${order.status === "DELIVERED" ? "status-good" : order.status === "CANCELLED" ? "status-danger" : "status-neutral"}`}>{order.status}</span></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <p className="empty-state">No orders yet. Orders will appear here after checkout.</p>}
        </section>

        <section className="card dashboard-panel">
          <div className="section-title-row">
            <div><h2>Stock attention</h2><p className="muted">Published products with five or fewer units</p></div>
            <CircleAlert className="attention-icon" size={18} />
          </div>
          {lowStock.length ? (
            <ul className="stock-alert-list">
              {lowStock.map(product => (
                <li key={product.id}>
                  <span><b>{product.name}</b><small>{product.sku}</small></span>
                  <strong className={product.stockQuantity === 0 ? "stock-empty" : "stock-warning"}>{product.stockQuantity === 0 ? "Out of stock" : `${product.stockQuantity} left`}</strong>
                </li>
              ))}
            </ul>
          ) : <p className="empty-state">No low-stock products to review.</p>}
          <Link className="text-link stock-action-link" href="/admin/products">Manage inventory <ArrowRight size={14} /></Link>
        </section>
      </div>

      <section className="card dashboard-quick-actions">
        <div><h2>Quick actions</h2><p className="muted">Common tasks for your store.</p></div>
        <div className="quick-action-links">
          <Link href="/admin/products"><Boxes size={16} /> Add or edit products</Link>
          <Link href="/admin/categories"><Layers3 size={16} /> Manage categories</Link>
          <Link href="/admin/orders"><ClipboardList size={16} /> Review orders</Link>
          <Link href="/admin/customers"><UsersRound size={16} /> View customers</Link>
          <Link href="/admin/banners"><ShoppingBag size={16} /> Update homepage banners</Link>
        </div>
      </section>
    </>
  );
}
