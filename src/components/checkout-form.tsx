"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/store-provider";
import type { Product } from "@/lib/types";
import type { DemoAddress } from "@/lib/demo-checkout";
import { formatINR } from "@/lib/money";

export function CheckoutForm({ products, deliveryNote, initialAddress }: {
  products: Product[];
  deliveryNote: string;
  initialAddress: Partial<DemoAddress>;
}) {
  const router = useRouter();
  const { cart, ready, clearCart } = useStore();
  const [address, setAddress] = useState<DemoAddress>({
    recipient: initialAddress.recipient ?? "", line1: initialAddress.line1 ?? "",
    line2: initialAddress.line2 ?? "", city: initialAddress.city ?? "",
    region: initialAddress.region ?? "", postal_code: initialAddress.postal_code ?? "",
    country_code: "IN", phone: initialAddress.phone ?? "",
  });
  const [couponCode, setCouponCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [notice, setNotice] = useState("");
  const submission = useRef<{ signature: string; key: string } | null>(null);
  const inFlight = useRef(false);
  const lines = useMemo(() => cart.map((line) => ({
    line, product: products.find((product) => product.id === line.productId),
  })).filter((entry): entry is { line: typeof cart[number]; product: Product } => Boolean(entry.product)), [cart, products]);
  const subtotal = lines.reduce((sum, { line, product }) => sum + product.price * line.quantity, 0);

  function update(key: keyof DemoAddress, value: string) {
    setAddress((current) => ({ ...current, [key]: value }));
  }

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reviewing) {
      setNotice("");
      setReviewing(true);
      return;
    }
    if (inFlight.current || !ready || !lines.length || lines.length !== cart.length) return;
    inFlight.current = true;
    setBusy(true);
    setNotice("");
    const payload = {
      items: lines.map(({ line, product }) => ({
        slug: product.slug, size: line.size, color: line.color, quantity: line.quantity,
      })),
      address, couponCode,
    };
    const signature = JSON.stringify(payload);
    if (submission.current?.signature !== signature) {
      submission.current = { signature, key: crypto.randomUUID() };
    }
    try {
      const response = await fetch("/api/checkout/create-order", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, checkoutKey: submission.current.key }),
      });
      const result = await response.json() as { orderId?: string; message?: string };
      if (!response.ok || !result.orderId) throw new Error(result.message ?? "The demo order could not be placed.");
      clearCart();
      router.push(`/checkout/success?order=${encodeURIComponent(result.orderId)}`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The demo order could not be placed. Please try again.");
      inFlight.current = false;
      setBusy(false);
    }
  }

  if (!ready) return <div className="empty-state"><h2>Loading your bag…</h2></div>;
  if (!lines.length || lines.length !== cart.length) return <div className="empty-state">
    <p className="eyebrow">CHECKOUT</p><h2>{cart.length ? "Your bag needs review." : "Your bag is empty."}</h2>
    <p>{cart.length ? "A piece is no longer available. Review your bag before continuing." : "Add a piece before continuing."}</p>
    <button type="button" className="button button-dark" onClick={() => router.push(cart.length ? "/cart" : "/shop")}>Return to {cart.length ? "bag" : "shop"}</button>
  </div>;

  return <div className="checkout-layout">
    <form className="account-card checkout-form" onSubmit={placeOrder}>
      <div className="checkout-steps"><span className={!reviewing ? "active" : ""}>01 · DELIVERY</span><span className={reviewing ? "active" : ""}>02 · CONFIRMATION</span></div>
      {!reviewing ? <>
      <h2 className="checkout-heading">Delivery details</h2>
      <div className="field-grid">
        <div className="field full-field"><label htmlFor="delivery-name">Recipient name</label><input id="delivery-name" autoComplete="name" required minLength={2} maxLength={120} value={address.recipient} onChange={(e) => update("recipient", e.target.value)} /></div>
        <div className="field full-field"><label htmlFor="delivery-line1">Address</label><input id="delivery-line1" autoComplete="address-line1" required minLength={4} maxLength={180} value={address.line1} onChange={(e) => update("line1", e.target.value)} /></div>
        <div className="field full-field"><label htmlFor="delivery-line2">Apartment / area (optional)</label><input id="delivery-line2" autoComplete="address-line2" maxLength={180} value={address.line2} onChange={(e) => update("line2", e.target.value)} /></div>
        <div className="field"><label htmlFor="delivery-city">City</label><input id="delivery-city" autoComplete="address-level2" required minLength={2} maxLength={100} value={address.city} onChange={(e) => update("city", e.target.value)} /></div>
        <div className="field"><label htmlFor="delivery-region">State / region</label><input id="delivery-region" autoComplete="address-level1" required minLength={2} maxLength={100} value={address.region} onChange={(e) => update("region", e.target.value)} /></div>
        <div className="field"><label htmlFor="delivery-postal">Indian PIN code</label><input id="delivery-postal" autoComplete="postal-code" inputMode="numeric" pattern="[1-9][0-9]{5}" title="Enter a six-digit Indian PIN code" required maxLength={6} value={address.postal_code} onChange={(e) => update("postal_code", e.target.value)} /></div>
        <div className="field"><label htmlFor="delivery-country">Delivery country</label><input id="delivery-country" value="India" readOnly /></div>
        <div className="field full-field"><label htmlFor="delivery-phone">Phone for delivery updates</label><input id="delivery-phone" autoComplete="tel" required minLength={7} maxLength={30} value={address.phone} onChange={(e) => update("phone", e.target.value)} /></div>
      </div>
      <p className="checkout-info">{deliveryNote || "Delivery is available within India."} This is a simulated order. No payment is collected.</p>
      </> : <>
        <h2 className="checkout-heading">Review your order</h2>
        <p><strong>{address.recipient}</strong><br />{address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />{address.city}, {address.region} {address.postal_code}<br />India<br />{address.phone}</p>
        <button type="button" className="text-link" disabled={busy} onClick={() => { setReviewing(false); setNotice(""); }}>Edit delivery details</button>
        <fieldset className="field"><legend>Demo payment option</legend>
          <label className="check-field"><input type="radio" name="demo-payment" value="simulation" defaultChecked required /> Simulated payment · no charge</label>
        </fieldset>
        <p className="checkout-info">Confirming creates a demonstration order. No payment details are requested.</p>
      </>}
      {notice && <p className="form-error" role="alert">{notice}</p>}
      <button className="button button-dark" disabled={busy}>{busy ? "Placing demo order…" : reviewing ? "Confirm demo order" : "Review demo order"}</button>
    </form>
    <aside className="cart-summary"><h2>Your order</h2>
      {lines.map(({ line, product }) => <div className="summary-row checkout-item" key={`${line.productId}-${line.size}-${line.color}`}><span>{product.name} · {line.size} / {line.color} × {line.quantity}</span><strong>{formatINR(product.price * line.quantity)}</strong></div>)}
      <div className="summary-row"><span>Subtotal preview</span><span>{formatINR(subtotal)}</span></div>
      <div className="field coupon-field"><label htmlFor="coupon-code">Coupon code (optional)</label><input id="coupon-code" autoCapitalize="characters" maxLength={40} value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} /></div>
      <div className="summary-row"><span>Shipping</span><span>Calculated at order placement</span></div>
      <p className="fine-print">Prices, stock, discounts and delivery charges are checked when the demo order is placed.</p>
    </aside>
  </div>;
}
