"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type CartItem = { productId: string; name: string; price: number; quantity: number };

function readCart(): CartItem[] {
  const value: unknown = JSON.parse(localStorage.getItem("commerce_cart") || "[]");
  if (!Array.isArray(value)) throw new Error("Cart data is invalid.");
  return value.map((entry: unknown) => {
    if (typeof entry !== "object" || entry === null) throw new Error("Cart item is invalid.");
    const item = entry as Record<string, unknown>;
    const price = Number(item.price);
    const quantity = Number(item.quantity);
    if (
      typeof item.productId !== "string" ||
      typeof item.name !== "string" ||
      !Number.isFinite(price) ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      throw new Error("Cart item is invalid.");
    }
    return { productId: item.productId, name: item.name, price, quantity };
  });
}

export function CartContents() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function syncCart() {
      try {
        setItems(readCart());
        setError("");
      } catch {
        setError("Your saved cart could not be read. Clear your browser's store data and try again.");
      } finally {
        setReady(true);
      }
    }

    syncCart();
    window.addEventListener("storage", syncCart);
    return () => window.removeEventListener("storage", syncCart);
  }, []);

  function removeItem(index: number) {
    const nextItems = items.filter((_, itemIndex) => itemIndex !== index);
    try {
      localStorage.setItem("commerce_cart", JSON.stringify(nextItems));
      setItems(nextItems);
      setError("");
    } catch {
      setError("The cart could not be updated in browser storage.");
    }
  }

  if (!ready) return <div className="card cart-content" aria-live="polite">Loading cart…</div>;
  if (error) return <div className="card cart-content" role="alert">{error}</div>;
  if (!items.length) {
    return (
      <div className="card cart-content">
        <p>Your cart is empty.</p>
        <Link className="button-primary" href="/#products">Discover products</Link>
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  return (
    <div className="card cart-content">
      {items.map((item, index) => (
        <div className="cart-line" key={`${item.productId}-${index}`}>
          <div><b>{item.name}</b><small>{item.quantity} × LKR {Number(item.price).toFixed(2)}</small></div>
          <strong>LKR {(Number(item.price) * item.quantity).toFixed(2)}</strong>
          <button className="cart-remove" type="button" onClick={() => removeItem(index)}>Remove</button>
        </div>
      ))}
      <div className="cart-total"><b>Subtotal</b><strong>LKR {subtotal.toFixed(2)}</strong></div>
      <Link className="button-primary" href="/checkout">Proceed to checkout <span aria-hidden="true">→</span></Link>
    </div>
  );
}
