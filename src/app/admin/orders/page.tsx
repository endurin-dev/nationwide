import Link from "next/link";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { CalendarDays, CreditCard, MapPin, PackageCheck, Search, ShoppingBag, UserRound } from "lucide-react";
import { updateOrderStatus } from "@/lib/actions";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/utils";

export const dynamic = "force-dynamic";

const orderStatuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
const paymentStatuses = ["PENDING", "PAID", "FAILED", "REFUNDED"];

const dateTime = (date: Date) => new Intl.DateTimeFormat("en-LK", {
  dateStyle: "medium",
  timeStyle: "short",
}).format(date);

function statusClass(status: string) {
  if (status === "DELIVERED" || status === "PAID") return "status-good";
  if (status === "CANCELLED" || status === "FAILED" || status === "REFUNDED") return "status-danger";
  if (status === "PENDING") return "status-warning";
  return "status-neutral";
}

export default async function Orders({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; payment?: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const params = await searchParams;
  const query = (params.q || "").trim().slice(0, 100);
  const selectedStatus = orderStatuses.includes(params.status || "") ? params.status : "";
  const selectedPayment = paymentStatuses.includes(params.payment || "") ? params.payment : "";
  const where: Prisma.OrderWhereInput = {};
  if (selectedStatus) where.status = selectedStatus;
  if (selectedPayment) where.paymentStatus = selectedPayment;
  if (query) {
    where.OR = [
      { orderNumber: { contains: query, mode: "insensitive" } },
      { customer: { is: { name: { contains: query, mode: "insensitive" } } } },
      { customer: { is: { email: { contains: query, mode: "insensitive" } } } },
      { customer: { is: { phone: { contains: query, mode: "insensitive" } } } },
    ];
  }
  const [orders, totalOrders, pendingOrders, processingOrders, deliveredOrders, paidSales] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        customer: { include: { addresses: true } },
        items: { include: { product: { select: { slug: true, imageUrl: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: { in: ["CONFIRMED", "PROCESSING", "SHIPPED"] } } }),
    prisma.order.count({ where: { status: "DELIVERED" } }),
    prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { total: true } }),
  ]);
  const metrics = [
    { label: "All orders", value: totalOrders, icon: ShoppingBag },
    { label: "Awaiting confirmation", value: pendingOrders, icon: CalendarDays },
    { label: "In fulfillment", value: processingOrders, icon: PackageCheck },
    { label: "Delivered", value: deliveredOrders, icon: PackageCheck },
    { label: "Paid revenue", value: money(paidSales._sum.total), icon: CreditCard },
  ];

  return (
    <>
      <div className="topbar">
        <div>
          <span className="admin-eyebrow">SALES MANAGEMENT</span>
          <h1 className="admin-page-title">Orders</h1>
          <p className="muted">Track each purchase from payment through delivery.</p>
        </div>
      </div>

      <section className="order-metrics" aria-label="Order summary">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div className="order-metric" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <Icon size={16} aria-hidden="true" />
          </div>
        ))}
      </section>

      <section className="admin-section card order-list-panel">
        <div className="order-list-heading">
          <div>
            <h2>Order register</h2>
            <p className="muted">{orders.length} {orders.length === 1 ? "order" : "orders"} shown · complete customer, item, delivery and payment details</p>
          </div>
          <form action="/admin/orders" className="order-filter-form">
            <label className="order-search-field">
              <span className="sr-only">Search orders, customers or phone</span>
              <Search size={15} aria-hidden="true" />
              <input name="q" type="search" defaultValue={query} placeholder="Order, customer, email or phone" />
            </label>
            <label><span className="sr-only">Filter by fulfillment</span>
              <select name="status" defaultValue={selectedStatus}><option value="">All fulfillment</option>{orderStatuses.map(status => <option key={status}>{status}</option>)}</select>
            </label>
            <label><span className="sr-only">Filter by payment</span>
              <select name="payment" defaultValue={selectedPayment}><option value="">All payments</option>{paymentStatuses.map(status => <option key={status}>{status}</option>)}</select>
            </label>
            <button type="submit">Filter</button>
            {(query || selectedStatus || selectedPayment) && <Link className="order-clear-filter" href="/admin/orders">Clear</Link>}
          </form>
        </div>

        {orders.length ? (
          <div className="order-card-list">
            {orders.map(order => (
              <article className="admin-order-card" key={order.id}>
                <header className="admin-order-header">
                  <div className="admin-order-number">
                    <span>ORDER</span>
                    <h3>{order.orderNumber}</h3>
                    <small>Placed {dateTime(order.createdAt)}</small>
                  </div>
                  <div className="admin-order-header-right">
                    <div className="admin-order-statuses">
                      <span className={`status-chip ${statusClass(order.status)}`}>{order.status}</span>
                      <span className={`status-chip ${statusClass(order.paymentStatus)}`}>{order.paymentStatus}</span>
                    </div>
                    <strong className="admin-order-total">{money(order.total)}</strong>
                    <small>Order total</small>
                  </div>
                </header>

                <div className="admin-order-info-grid">
                  <section className="admin-order-info">
                    <h4><UserRound size={14} /> Customer</h4>
                    <b>{order.customer.name}</b>
                    <a href={`tel:${order.customer.phone}`}>{order.customer.phone}</a>
                    {order.customer.email
                      ? <a href={`mailto:${order.customer.email}`}>{order.customer.email}</a>
                      : <span className="muted">No email provided</span>}
                    <small>Customer record · {order.customerId}</small>
                  </section>
                  <section className="admin-order-info">
                    <h4><MapPin size={14} /> Delivery address</h4>
                    <p>{order.addressText || "No delivery address recorded"}</p>
                    {order.customer.addresses.length > 0 && (
                      <small>Saved address: {[order.customer.addresses[0].line1, order.customer.addresses[0].city, order.customer.addresses[0].district, order.customer.addresses[0].postalCode].filter(Boolean).join(", ")}</small>
                    )}
                    {order.notes && <div className="admin-order-note"><b>Customer note</b><p>{order.notes}</p></div>}
                  </section>
                  <section className="admin-order-info">
                    <h4><CreditCard size={14} /> Payment</h4>
                    <span>{order.paymentMethod.replaceAll("_", " ")}</span>
                    <span className={`status-chip ${statusClass(order.paymentStatus)}`}>Payment {order.paymentStatus.toLowerCase()}</span>
                    <small>Updated {dateTime(order.updatedAt)}</small>
                  </section>
                  <section className="admin-order-info admin-order-fulfillment">
                    <h4><PackageCheck size={14} /> Fulfillment</h4>
                    <form action={updateOrderStatus} className="order-status-form">
                      <input type="hidden" name="id" value={order.id} />
                      <label><span>Order status</span><select name="status" defaultValue={order.status}>{orderStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
                      <label><span>Payment status</span><select name="paymentStatus" defaultValue={order.paymentStatus}>{paymentStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
                      <button type="submit">Save status</button>
                    </form>
                  </section>
                </div>

                <section className="admin-order-items">
                  <h4><ShoppingBag size={14} /> Items ordered <span>{order.items.length} {order.items.length === 1 ? "item" : "items"}</span></h4>
                  <div className="admin-order-item-list">
                    {order.items.map(item => (
                      <div className="admin-order-item" key={item.id}>
                        <div className="admin-order-product">
                          {item.product.imageUrl
                            ? <img src={item.product.imageUrl} alt="" />
                            : <span className="admin-order-product-placeholder"><ShoppingBag size={15} /></span>}
                          <div>
                            <Link href={`/product/${item.product.slug}`} target="_blank" rel="noreferrer">{item.productName}</Link>
                            <small>SKU: {item.sku} · Product ID: {item.productId}</small>
                          </div>
                        </div>
                        <span className="admin-order-unit-price">{money(item.unitPrice)} <small>each</small></span>
                        <span className="admin-order-quantity">× {item.quantity}</span>
                        <b className="admin-order-line-total">{money(item.lineTotal)}</b>
                      </div>
                    ))}
                  </div>
                </section>

                <footer className="admin-order-footer">
                  <div className="admin-order-reference">
                    <span>Order ID: {order.id}</span>
                    <span>Last updated: {dateTime(order.updatedAt)}</span>
                  </div>
                  <dl className="admin-order-breakdown">
                    <div><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
                    <div><dt>Delivery fee</dt><dd>{money(order.deliveryFee)}</dd></div>
                    <div className="admin-order-grand-total"><dt>Total</dt><dd>{money(order.total)}</dd></div>
                  </dl>
                </footer>
              </article>
            ))}
          </div>
        ) : (
          <div className="order-empty-state">
            <ShoppingBag size={27} />
            <h3>{query || selectedStatus || selectedPayment ? "No matching orders" : "No orders yet"}</h3>
            <p>{query || selectedStatus || selectedPayment ? "Try a different search or clear the selected filters." : "Orders placed by your customers will appear here with full details."}</p>
            {(query || selectedStatus || selectedPayment) && <Link className="btn secondary compact-button" href="/admin/orders">Clear filters</Link>}
          </div>
        )}
      </section>
    </>
  );
}
