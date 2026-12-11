import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { deleteCustomer, saveCustomer } from "@/lib/actions";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/utils";
import { ConfirmDeleteButton } from "../confirm-delete-button";

export const dynamic = "force-dynamic";

type CustomerRow = Prisma.CustomerGetPayload<{
  include: {
    _count: { select: { orders: true; addresses: true } };
    orders: { select: { id: true; orderNumber: true; status: true; total: true; createdAt: true } };
  };
}>;

export default async function Customers() {
  if (!(await isAdmin())) redirect("/admin/login");
  const customers = await prisma.customer.findMany({
    include: {
      _count: { select: { orders: true, addresses: true } },
      orders: {
        select: { id: true, orderNumber: true, status: true, total: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      },
    },
    orderBy: { createdAt: "desc" },
  });
  const customerForm = (customer?: CustomerRow) => (
    <form action={saveCustomer} className="form-grid customer-form">
      {customer && <input type="hidden" name="id" value={customer.id} />}
      <div className="field"><label htmlFor={`customer-name-${customer?.id || "new"}`}>Name</label><input id={`customer-name-${customer?.id || "new"}`} name="name" required defaultValue={customer?.name} /></div>
      <div className="field"><label htmlFor={`customer-phone-${customer?.id || "new"}`}>Phone</label><input id={`customer-phone-${customer?.id || "new"}`} name="phone" type="tel" required defaultValue={customer?.phone} /></div>
      <div className="field"><label htmlFor={`customer-email-${customer?.id || "new"}`}>Email (optional)</label><input id={`customer-email-${customer?.id || "new"}`} name="email" type="email" defaultValue={customer?.email || ""} /></div>
      <div><button type="submit">{customer ? "Save customer" : "Create customer"}</button></div>
    </form>
  );

  return (
    <>
      <div className="topbar">
        <div>
          <span className="admin-eyebrow">CUSTOMER MANAGEMENT</span>
          <h1 className="admin-page-title">Customers</h1>
          <p className="muted">Manage contact records and review each customer’s order history.</p>
        </div>
        <span className="pill">{customers.length} customers</span>
      </div>
      <section className="admin-section">
        <div className="section-title-row"><div><h2>Add a customer</h2><p className="muted">Customer records can also be created automatically at checkout.</p></div></div>
        <div className="card">{customerForm()}</div>
      </section>
      <section className="admin-section">
        <div className="section-title-row"><div><h2>Customer directory</h2><p className="muted">Customer records with orders are retained for service and accounting.</p></div></div>
        <div className="admin-table-wrap">
          <table className="table">
            <thead><tr><th>Customer</th><th>Phone</th><th>Email</th><th>Addresses</th><th>Orders</th><th>Actions</th></tr></thead>
            <tbody>{customers.map(customer => (
              <tr key={customer.id}>
                <td>
                  <b>{customer.name}</b><div className="muted">Added {customer.createdAt.toLocaleDateString()}</div>
                  {customer.orders.length > 0 && (
                    <details className="customer-order-history">
                      <summary>Recent orders ({customer._count.orders})</summary>
                      <ul>{customer.orders.map(order => <li key={order.id}><span>{order.orderNumber} · {order.status}</span><b>{money(order.total)}</b></li>)}</ul>
                    </details>
                  )}
                </td>
                <td>{customer.phone}</td>
                <td>{customer.email || "—"}</td>
                <td>{customer._count.addresses}</td>
                <td>{customer._count.orders}</td>
                <td>
                  <div className="actions">
                    <details className="admin-inline-edit">
                      <summary className="btn secondary compact-button">Edit</summary>
                      <div className="inline-edit-panel card">{customerForm(customer)}</div>
                    </details>
                    <form action={deleteCustomer}>
                      <input type="hidden" name="id" value={customer.id} />
                      <ConfirmDeleteButton disabled={customer._count.orders > 0} title={customer._count.orders ? "Customer records with order history are retained." : "Delete this customer permanently?"} />
                    </form>
                  </div>
                </td>
              </tr>
            ))}</tbody>
          </table>
          {customers.length === 0 && <p className="empty-state">No customers yet. Customer records appear here after checkout.</p>}
        </div>
      </section>
    </>
  );
}
