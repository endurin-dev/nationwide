import Link from "next/link";
import { StoreFooter, StoreHeader } from "@/components/storefront";
import { CheckoutForm } from "./checkout-form";

export const dynamic = "force-dynamic";

export default function Checkout() {
  return (
    <>
      <StoreHeader />
      <main className="store-wrap checkout-shell">
        <Link className="back-link" href="/cart">← Back to cart</Link>
        <div className="store-page-heading"><span className="section-kicker">Almost there</span><h1>Checkout</h1></div>
        <p className="muted checkout-intro">Guest checkout. Delivery and eligible payment options are calculated from your cart and our configured rates.</p>
        <CheckoutForm />
      </main>
      <StoreFooter />
    </>
  );
}
