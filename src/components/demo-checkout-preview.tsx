"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/components/store-provider";
import { formatINR } from "@/lib/money";
import { variantStock } from "@/lib/product-variants";
import type { Product } from "@/lib/types";

const STORAGE_KEY = "kashmir-loom-sample-orders-v1";
type SampleOrder = {
  id: string;
  createdAt: string;
  status: "confirmed";
  total: number;
  items: { name: string; size: string; color: string; quantity: number }[];
};

export function DemoCheckout({ products }: { products: Product[] }) {
  const { cart, ready } = useStore();
  const [orders, setOrders] = useState<SampleOrder[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [review, setReview] = useState(false);
  const [confirmation, setConfirmation] = useState<SampleOrder | null>(null);
  const [notice, setNotice] = useState("");
  const submitted = useRef(false);
  const lines = cart.map((line) => ({ line, product: products.find((product) => product.id === line.productId) }));
  const valid = lines.length > 0 && lines.every(({ line, product }) =>
    product && line.quantity > 0 && line.quantity <= Math.min(10, variantStock(product, line.size, line.color)));
  const total = lines.reduce((sum, { line, product }) => sum + (product?.price ?? 0) * line.quantity, 0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
        if (Array.isArray(saved)) setOrders(saved.filter((item): item is SampleOrder =>
          item && typeof item.id === "string" && typeof item.total === "number" &&
          typeof item.createdAt === "string" && item.status === "confirmed" && Array.isArray(item.items)));
      } catch {
        setNotice("Sample order history could not be read from this browser.");
      }
      setLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function confirmOrder() {
    if (submitted.current || !loaded || !valid) return;
    submitted.current = true;
    const order: SampleOrder = {
      id: `DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: "confirmed",
      total,
      items: lines.flatMap(({ line, product }) => product ? [{
        name: product.name, size: line.size, color: line.color, quantity: line.quantity,
      }] : []),
    };
    try {
      const next = [order, ...orders].slice(0, 50);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setOrders(next);
      setConfirmation(order);
      setNotice("");
    } catch {
      submitted.current = false;
      setNotice("Your browser could not save the sample order. Check its storage settings and try again.");
    }
  }

  return <div className="checkout-layout">
    <section className="account-card checkout-form">
      {confirmation ? <>
        <p className="eyebrow">SAMPLE ORDER CONFIRMED</p><h2 className="checkout-heading">Thank you for exploring.</h2>
        <p>Reference {confirmation.id} · {formatINR(confirmation.total)}</p>
        <p>This sample is stored in this browser only. No payment or delivery will take place.</p>
        <div className="hero-actions"><Link href="/shop" className="button button-dark">Continue browsing</Link><Link href="/cart" className="text-link">View bag</Link></div>
      </> : !ready || !loaded ? <p>Loading your sample bag…</p> : !valid ? <>
        <h2 className="checkout-heading">Review your bag.</h2>
        <p>{cart.length ? "Sample checkout is available for illustrated catalogue pieces only." : "Add a sample piece to your bag to continue."}</p>
        <Link href="/cart" className="button button-dark">Return to bag</Link>
      </> : <>
        <p className="eyebrow">{review ? "02 · CONFIRMATION" : "01 · REVIEW"}</p>
        <h2 className="checkout-heading">{review ? "Confirm your sample order." : "Review your selection."}</h2>
        <p>Delivery is simulated within India. No address or payment details are collected.</p>
        <ul>{lines.map(({ line, product }) => <li key={`${line.productId}-${line.size}-${line.color}`}>
          {product?.name} · {line.color} / {line.size} × {line.quantity}
        </li>)}</ul>
        <p><strong>Sample total · {formatINR(total)}</strong></p>
        {notice && <p className="form-error" role="alert">{notice}</p>}
        <button type="button" className="button button-dark" onClick={() => review ? confirmOrder() : setReview(true)}>
          {review ? "Confirm sample order" : "Continue to confirmation"}
        </button>
        {review && <button type="button" className="text-link" onClick={() => setReview(false)}>Back to review</button>}
      </>}
    </section>
    <aside className="cart-summary"><h2>Sample order history</h2>
      <p className="fine-print">Only visible in this browser. Sample orders do not appear in your store account.</p>
      {orders.length ? orders.map((order) => <div className="summary-row" key={order.id}>
        <span>{order.id}<br />{order.status}</span><strong>{formatINR(order.total)}</strong>
      </div>) : <p>No sample orders yet.</p>}
      {notice && !valid && <p className="form-error" role="alert">{notice}</p>}
    </aside>
  </div>;
}
