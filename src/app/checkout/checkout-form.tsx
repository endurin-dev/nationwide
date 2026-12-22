"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { paymentMethods, provinces } from "@/lib/checkout-config";

type CartItem = { productId: string; name: string; price: number; quantity: number };
type Quote = {
  subtotal: number;
  deliveryFee: number;
  total: number;
  totalWeightGrams: number;
  allowedPaymentMethods: (keyof typeof paymentMethods)[];
};

function readCart(): CartItem[] {
  const parsed: unknown = JSON.parse(localStorage.getItem("commerce_cart") || "[]");
  if (!Array.isArray(parsed)) throw new Error("Your saved cart could not be read.");
  return parsed.map((entry: unknown) => {
    if (typeof entry !== "object" || entry === null) throw new Error("Your saved cart contains an invalid item.");
    const item = entry as Record<string, unknown>;
    if (typeof item.productId !== "string" || typeof item.name !== "string" || !Number.isInteger(item.quantity) || Number(item.quantity) < 1) {
      throw new Error("Your saved cart contains an invalid item.");
    }
    return { productId: item.productId, name: item.name, price: Number(item.price) || 0, quantity: Number(item.quantity) };
  });
}

function formatMoney(value: number) {
  return `LKR ${value.toFixed(2)}`;
}

export function CheckoutForm() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [province, setProvince] = useState<string>("WP");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [ready, setReady] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    try {
      setItems(readCart());
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : "Your cart could not be read.");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready || !items.length) {
      setQuote(null);
      return;
    }
    const controller = new AbortController();
    setQuote(null);
    setQuoting(true);
    setError("");
    fetch("/api/checkout/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ province, items: items.map(({ productId, quantity }) => ({ productId, quantity })) }),
      signal: controller.signal,
    }).then(async response => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not calculate your order.");
      setQuote(result as Quote);
    }).catch(fetchError => {
      if (fetchError instanceof Error && fetchError.name === "AbortError") return;
      setQuote(null);
      setError(fetchError instanceof Error ? fetchError.message : "Could not calculate your order.");
    }).finally(() => {
      if (!controller.signal.aborted) setQuoting(false);
    });
    return () => controller.abort();
  }, [items, province, ready]);

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const data = Object.fromEntries(formData.entries());
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          province,
          items: items.map(({ productId, quantity }) => ({ productId, quantity })),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not place your order.");
      localStorage.removeItem("commerce_cart");
      setItems([]);
      setQuote(null);
      setSuccess(`Order placed: ${result.orderNumber}. Total: ${formatMoney(result.total)}.`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not place your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!ready) return <div className="card checkout-panel" aria-live="polite">Loading your cart…</div>;
  if (success) return <div className="card checkout-panel" role="status"><h2>Thank you for your order</h2><p>{success}</p><Link className="button-primary" href="/">Continue shopping</Link></div>;
  if (!items.length) return <div className="card checkout-panel"><p>Your cart is empty.</p><Link className="button-primary" href="/#products">Discover products</Link></div>;

  return (
    <div className="checkout-layout">
      <form className="card checkout-panel checkout-form" onSubmit={placeOrder}>
        <h2>Contact and delivery details</h2>
        <div className="form-grid">
          <div className="field"><label htmlFor="checkout-name">Full name</label><input id="checkout-name" name="name" autoComplete="name" required maxLength={120} /></div>
          <div className="field"><label htmlFor="checkout-phone">Phone</label><input id="checkout-phone" name="phone" type="tel" autoComplete="tel" required maxLength={40} /></div>
          <div className="field"><label htmlFor="checkout-email">Email (optional)</label><input id="checkout-email" name="email" type="email" autoComplete="email" maxLength={254} /></div>
          <div className="field"><label htmlFor="checkout-province">Province</label><select id="checkout-province" value={province} onChange={event => setProvince(event.target.value)}>{provinces.map(([code, label]) => <option value={code} key={code}>{label}</option>)}</select></div>
          <div className="field"><label htmlFor="checkout-city">City</label><input id="checkout-city" name="city" autoComplete="address-level2" required maxLength={120} /></div>
          <div className="field"><label htmlFor="checkout-district">District</label><input id="checkout-district" name="district" autoComplete="address-level1" maxLength={120} /></div>
          <div className="field checkout-full-width"><label htmlFor="checkout-address">Street address</label><input id="checkout-address" name="address" autoComplete="street-address" required maxLength={300} /></div>
          <div className="field checkout-full-width"><label htmlFor="checkout-notes">Order notes (optional)</label><textarea id="checkout-notes" name="notes" maxLength={1000} /></div>
        </div>
        <fieldset className="checkout-payment-options">
          <legend>Payment method</legend>
          {quote?.allowedPaymentMethods.map(method => <label key={method}><input type="radio" name="paymentMethod" value={method} required defaultChecked={quote.allowedPaymentMethods[0] === method} /><span>{paymentMethods[method]}</span></label>)}
          {!quote?.allowedPaymentMethods.length && <p className="muted">Payment choices will appear once your delivery quote is ready.</p>}
        </fieldset>
        {error && <p className="checkout-error" role="alert">{error}</p>}
        <button type="submit" disabled={submitting || quoting || !quote || !quote.allowedPaymentMethods.length}>{submitting ? "Placing order…" : "Place order"}</button>
      </form>

      <aside className="card checkout-panel checkout-summary">
        <h2>Order summary</h2>
        <ul>{items.map((item, index) => <li key={`${item.productId}-${index}`}><span>{item.name} × {item.quantity}</span></li>)}</ul>
        {quoting && <p className="muted" aria-live="polite">Calculating delivery…</p>}
        {quote && <>
          <div><span>Items subtotal</span><strong>{formatMoney(quote.subtotal)}</strong></div>
          <div><span>Delivery ({(quote.totalWeightGrams / 1000).toFixed(2)} kg)</span><strong>{formatMoney(quote.deliveryFee)}</strong></div>
          <div className="checkout-total"><span>Total</span><strong>{formatMoney(quote.total)}</strong></div>
        </>}
        {!quote && !quoting && error && <p className="muted">Order total will show after a valid delivery rate is available.</p>}
      </aside>
    </div>
  );
}
