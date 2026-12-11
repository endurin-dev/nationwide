import Link from "next/link";
import { StoreFooter, StoreHeader } from "@/components/storefront";
import { CartContents } from "./cart-contents";

export const dynamic = "force-dynamic";

export default function Cart() {
  return (
    <>
      <StoreHeader />
      <main className="store-wrap cart-shell">
        <Link className="back-link" href="/">← Continue shopping</Link>
        <div className="store-page-heading"><span className="section-kicker">Your shopping</span><h1>Your cart</h1></div>
        <CartContents />
      </main>
      <StoreFooter />
    </>
  );
}
