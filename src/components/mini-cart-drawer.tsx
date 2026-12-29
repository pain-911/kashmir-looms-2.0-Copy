"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Minus, Plus, Trash2, X } from "lucide-react";
import { useStore } from "@/components/store-provider";
import { inr } from "@/lib/money";
import { variantStock } from "@/lib/product-variants";
import type { Product } from "@/lib/types";

export function MiniCartDrawer() {
  const { cart, lastAdded, cartDrawerOpen, closeCartDrawer, setQuantity, removeFromCart } = useStore();
  const [productsById, setProductsById] = useState<Map<string, Product>>(() => new Map());
  const closeButton = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const knownProducts = useMemo(() => {
    const next = new Map(productsById);
    if (lastAdded) next.set(lastAdded.product.id, lastAdded.product);
    return next;
  }, [productsById, lastAdded]);

  useEffect(() => {
    if (!cartDrawerOpen || cart.length === 0) return;
    const newestProductId = lastAdded?.product.id;
    const ids = [...new Set(cart.map((line) => line.productId))]
      .filter((id) => id !== newestProductId && !knownProducts.has(id));
    if (!ids.length) return;
    const controller = new AbortController();
    void fetch(`/api/catalog/lookup?ids=${encodeURIComponent(ids.join(","))}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() as Promise<{ products: Product[] }> : Promise.reject(new Error("Catalog lookup failed")))
      .then(({ products }) => setProductsById((current) => {
        const next = new Map(current);
        for (const product of products) next.set(product.id, product);
        return next;
      }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
      });
    return () => controller.abort();
  }, [cart, cartDrawerOpen, lastAdded, knownProducts]);

  useEffect(() => {
    if (!cartDrawerOpen) return;
    previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => closeButton.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCartDrawer();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = document.querySelector<HTMLElement>(".cart-drawer-panel");
      const focusable = panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus.current?.focus();
    };
  }, [cartDrawerOpen, closeCartDrawer]);

  const subtotal = useMemo(() => cart.reduce((sum, line) => {
    const product = knownProducts.get(line.productId);
    return sum + (product?.price ?? 0) * line.quantity;
  }, 0), [cart, knownProducts]);
  const subtotalReady = cart.every((line) => knownProducts.has(line.productId));
  const sampleOnly = cart.length > 0 && cart.every((line) => knownProducts.get(line.productId)?.catalogSource === "starter");
  const addedProduct = lastAdded?.product;

  if (!lastAdded || !addedProduct) return null;

  return (
    <div className={`cart-drawer ${cartDrawerOpen ? "is-open" : ""}`} inert={!cartDrawerOpen}>
      <button className="cart-drawer-backdrop" type="button" tabIndex={cartDrawerOpen ? 0 : -1} aria-label="Close bag drawer" onClick={closeCartDrawer} />
      <aside className="cart-drawer-panel" role={cartDrawerOpen ? "dialog" : undefined} aria-modal={cartDrawerOpen || undefined} aria-labelledby="cart-drawer-title" inert={!cartDrawerOpen}>
        <div className="cart-drawer-header">
          <div><p className="eyebrow">KASHMIR LOOMS · YOUR BAG</p><h2 id="cart-drawer-title">Your considered edit.</h2></div>
          <button ref={closeButton} className="cart-drawer-close" type="button" tabIndex={cartDrawerOpen ? 0 : -1} aria-label="Close bag drawer" onClick={closeCartDrawer}><X size={20} /></button>
        </div>
        {cartDrawerOpen && <div className="cart-drawer-confirmation" role="status"><span><Check size={15} strokeWidth={2.2} /></span><p>{lastAdded.quantity} {lastAdded.quantity === 1 ? "piece added" : "pieces added"} to your bag</p></div>}
        <div className="cart-drawer-latest">
          <div className="cart-drawer-latest-image"><Image src={addedProduct.image} alt="" fill priority sizes="58px" /></div>
          <div><strong>{addedProduct.name}</strong><span>Colour: {lastAdded.color} · Size: {lastAdded.size}</span><span>Quantity added: {lastAdded.quantity}</span></div>
        </div>
        <div className="cart-drawer-lines" aria-label="Items in your bag">
          {cart.map((line) => {
            const product = knownProducts.get(line.productId);
            const quantityLimit = product ? Math.min(variantStock(product, line.size, line.color), 10) : 0;
            return <article className="cart-drawer-item" key={`${line.productId}-${line.size}-${line.color}`}>
              <div className="cart-drawer-image">{product ? <Image src={product.image} alt={product.hasDatabasePhotography ? `${product.name} product image` : `Decorative textile artwork for ${product.name}`} fill sizes="72px" /> : <span>Loading</span>}</div>
              <div className="cart-drawer-item-copy">
                <h3>{product?.name ?? "Product details updating"}</h3>
                <p>Colour: {line.color}</p><p>Size: {line.size}</p>
                <div className="cart-drawer-line-actions">
                  <div className="cart-drawer-quantity" aria-label={`Quantity ${line.quantity}`}>
                    <button type="button" aria-label={`Reduce ${product?.name ?? "item"} quantity`} disabled={line.quantity <= 1} onClick={() => setQuantity(line.productId, line.size, line.color, line.quantity - 1)}><Minus size={12} /></button>
                    <span>{line.quantity}</span>
                    <button type="button" aria-label={`Increase ${product?.name ?? "item"} quantity`} disabled={line.quantity >= quantityLimit} onClick={() => setQuantity(line.productId, line.size, line.color, line.quantity + 1)}><Plus size={12} /></button>
                  </div>
                  <button className="cart-drawer-remove" type="button" onClick={() => removeFromCart(line.productId, line.size, line.color)} aria-label={`Remove ${product?.name ?? "item"} from bag`}><Trash2 size={14} /> Remove</button>
                </div>
              </div>
              <strong>{product ? inr(product.price * line.quantity) : "—"}</strong>
            </article>;
          })}
          {cart.length === 0 && <p className="cart-drawer-empty">Your bag is ready for something lovely.</p>}
        </div>
        <p className="cart-drawer-note">A considered piece, made part of your day.</p>
        <div className="cart-drawer-summary"><span>Bag subtotal</span><strong>{subtotalReady ? inr(subtotal) : "Updating…"}</strong></div>
        <p className="cart-drawer-shipping">Shipping is calculated after you confirm your delivery address.</p>
        <div className="cart-drawer-actions">
          <Link className="button button-dark" href="/cart" onClick={closeCartDrawer} tabIndex={cartDrawerOpen ? 0 : -1}>View Bag <span>→</span></Link>
          {cart.length > 0 && <Link className="button button-outline" href={sampleOnly ? "/demo-checkout" : "/checkout"} onClick={closeCartDrawer} tabIndex={cartDrawerOpen ? 0 : -1}>{sampleOnly ? "Sample checkout" : "Checkout"} <span>↗</span></Link>}
          <button className="cart-drawer-continue" type="button" tabIndex={cartDrawerOpen ? 0 : -1} onClick={closeCartDrawer}>Continue shopping</button>
        </div>
      </aside>
    </div>
  );
}
