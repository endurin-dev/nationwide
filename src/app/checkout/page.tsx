import Link from "next/link";
import { StoreFooter, StoreHeader } from "@/components/storefront";

export const dynamic = "force-dynamic";

export default function Checkout() {
  return (
    <>
      <StoreHeader />
      <main className="store-wrap checkout-shell">
        <Link className="back-link" href="/cart">← Back to cart</Link>
        <div className="store-page-heading"><span className="section-kicker">Almost there</span><h1>Checkout</h1></div>
        <div className="card">
          <p className="muted">Add your delivery and contact details. Your order total is calculated securely from the product database.</p>
          <form id="checkout-form" className="form-grid">
            <div className="field"><label>Full name</label><input name="name" required /></div>
            <div className="field"><label>Phone</label><input name="phone" required /></div>
            <div className="field"><label>Email (optional)</label><input name="email" type="email" /></div>
            <div className="field"><label>City</label><input name="city" required /></div>
            <div className="field"><label>Address</label><input name="address" required /></div>
            <div className="field"><label>District</label><input name="district" /></div>
            <div className="field"><label>Payment method</label><select name="paymentMethod"><option value="COD">Cash on delivery</option><option value="BANK_TRANSFER">Bank transfer (manual confirmation)</option></select></div>
            <div className="field"><label>Order notes</label><input name="notes" /></div>
            <div className="checkout-submit">
              <button type="submit">Place order</button>
              <p id="result" className="muted" />
            </div>
          </form>
        </div>
        <script dangerouslySetInnerHTML={{ __html: `document.getElementById('checkout-form').addEventListener('submit',async e=>{e.preventDefault();const button=e.currentTarget.querySelector('button[type="submit"]');button.disabled=true;const f=new FormData(e.currentTarget);const cart=JSON.parse(localStorage.getItem('commerce_cart')||'[]');const items=cart.map(x=>({productId:x.productId,quantity:x.quantity}));const data=Object.fromEntries(f.entries());try{const r=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,items})});const j=await r.json();document.getElementById('result').textContent=r.ok?'Order placed: '+j.orderNumber:(j.error||'Could not place order');if(r.ok)localStorage.removeItem('commerce_cart')}catch{document.getElementById('result').textContent='Could not place your order. Please try again.'}finally{button.disabled=false}})` }} />
      </main>
      <StoreFooter />
    </>
  );
}
