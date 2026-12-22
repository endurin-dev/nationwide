import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { provinces } from "@/lib/checkout-config";
import { deleteDeliveryRate, saveDeliveryRate } from "@/lib/actions";

export const dynamic = "force-dynamic";

export default async function ShippingRates() {
  if (!(await isAdmin())) redirect("/admin/login");
  const rates = await prisma.deliveryRate.findMany({
    orderBy: [{ province: "asc" }, { minWeightGrams: "asc" }],
  });

  return (
    <>
      <div className="topbar">
        <div>
          <span className="admin-eyebrow">FULFILMENT</span>
          <h1 className="admin-page-title">Delivery rates</h1>
          <p className="muted">Set the delivery fee for each province and order-weight band.</p>
        </div>
        <span className="pill">{rates.length} rates</span>
      </div>
      <section className="admin-section card">
        <div className="section-title-row"><div><h2>Add a rate</h2><p className="muted">Weight ranges include the minimum and exclude the maximum. Leave maximum blank for an unlimited band.</p></div></div>
        <form action={saveDeliveryRate} className="form-grid">
          <div className="field"><label htmlFor="rate-province">Province</label><select id="rate-province" name="province" required defaultValue="WP">{provinces.map(([code, label]) => <option value={code} key={code}>{label} ({code})</option>)}</select></div>
          <div className="field"><label htmlFor="rate-amount">Delivery fee (LKR)</label><input id="rate-amount" name="amount" type="number" min="0" step=".01" required /></div>
          <div className="field"><label htmlFor="rate-min">From weight (kg, inclusive)</label><input id="rate-min" name="minWeightKg" type="number" min="0" step=".001" required /></div>
          <div className="field"><label htmlFor="rate-max">Up to weight (kg, exclusive)</label><input id="rate-max" name="maxWeightKg" type="number" min="0" step=".001" /></div>
          <div><button type="submit">Add delivery rate</button></div>
        </form>
      </section>
      <section className="admin-section">
        <div className="section-title-row"><div><h2>Configured bands</h2><p className="muted">Every order must match a rate for its province and total item weight.</p></div></div>
        <div className="admin-table-wrap">
          <table className="table">
            <thead><tr><th>Province</th><th>From (kg)</th><th>To (kg)</th><th>Fee (LKR)</th><th>Actions</th></tr></thead>
            <tbody>{rates.map(rate => (
              <tr key={rate.id}>
                <td colSpan={4}>
                  <form action={saveDeliveryRate} className="shipping-rate-form">
                    <input type="hidden" name="id" value={rate.id} />
                    <select name="province" aria-label="Province" defaultValue={rate.province}>{provinces.map(([code, label]) => <option value={code} key={code}>{label} ({code})</option>)}</select>
                    <input name="minWeightKg" type="number" min="0" step=".001" required aria-label="Minimum weight in kilograms" defaultValue={(rate.minWeightGrams / 1000).toFixed(3)} />
                    <input name="maxWeightKg" type="number" min="0" step=".001" aria-label="Maximum weight in kilograms" defaultValue={rate.maxWeightGrams === null ? "" : (rate.maxWeightGrams / 1000).toFixed(3)} />
                    <input name="amount" type="number" min="0" step=".01" required aria-label="Delivery fee in LKR" defaultValue={rate.amount.toString()} />
                    <button className="secondary compact-button" type="submit">Save</button>
                  </form>
                </td>
                <td><form action={deleteDeliveryRate}><input type="hidden" name="id" value={rate.id} /><button className="danger compact-button" type="submit">Delete</button></form></td>
              </tr>
            ))}</tbody>
          </table>
          {!rates.length && <p className="empty-state">No delivery rates yet. Configure rates before accepting checkout orders.</p>}
        </div>
      </section>
    </>
  );
}
