"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { Product } from "@/lib/types";
import { inr } from "@/lib/money";
import { variantStock } from "@/lib/product-variants";
import { useStore } from "@/components/store-provider";

export function CartContent({ products }: { products: Product[] }) {
  const { cart, ready, setQuantity, removeFromCart } = useStore();
  const lines = cart.map((line) => ({ line, product: products.find((product) => product.id === line.productId) }));
  const subtotal = lines.reduce((total, { line, product }) => total + (product?.price ?? 0) * line.quantity, 0);
  const unavailable = lines.some(({ line, product }) => !product || line.quantity > variantStock(product, line.size, line.color));
  const sampleOnly = lines.length > 0 && lines.every(({ product }) => product?.catalogSource === "starter");

  if (!ready) return <div className="empty-state"><p className="eyebrow">YOUR BAG</p><h2>Just a moment.</h2></div>;
  if (!lines.length) return <div className="empty-state"><p className="eyebrow">YOUR BAG IS WAITING</p><h2>Nothing here just yet.</h2><p>When a piece feels like yours, add it to your bag and it’ll be here.</p><Link className="button button-dark" href="/shop">Explore the collection</Link></div>;

  return <div className="cart-layout"><div>
    <div className="cart-head"><span>Piece</span><span>Price</span><span>Quantity</span><span /></div>
    {lines.map(({ line, product }) => {
      const available = product ? variantStock(product, line.size, line.color) : 0;
      const name = product?.name ?? "Unavailable piece";
      return <div className="cart-item" key={`${line.productId}-${line.size}-${line.color}`}>
        <div className="cart-product">
          {product && <Link className="cart-product-image" href={`/products/${product.slug}`}><Image src={product.image} alt={product.hasDatabasePhotography ? `${name} product image` : `Decorative textile artwork for ${name}`} fill sizes="72px" /></Link>}
          <div>{product ? <Link className="cart-product-name" href={`/products/${product.slug}`}>{name}</Link> : <strong>{name}</strong>}
            <p className="cart-product-detail">{line.color} · {line.size}</p>
            {line.quantity > available && <p className="cart-product-detail">This selection is no longer available in that quantity.</p>}
          </div>
        </div>
        <span className="cart-price">{product ? inr(product.price) : "—"}</span>
        <div className="cart-quantity">
          <button aria-label={`Reduce ${name} quantity`} onClick={() => line.quantity <= 1 ? removeFromCart(line.productId, line.size, line.color) : setQuantity(line.productId, line.size, line.color, line.quantity - 1)}><Minus size={12} /></button>
          <span>{line.quantity}</span>
          <button aria-label={`Increase ${name} quantity`} disabled={line.quantity >= Math.min(available, 10)} onClick={() => setQuantity(line.productId, line.size, line.color, line.quantity + 1)}><Plus size={12} /></button>
        </div>
        <button className="remove-button" aria-label={`Remove ${name}`} onClick={() => removeFromCart(line.productId, line.size, line.color)}><Trash2 size={15} /></button>
      </div>;
    })}
  </div><aside className="cart-summary"><h2>Your order</h2>
    <div className="summary-row"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
    <div className="summary-row"><span>Shipping</span><span>Calculated by destination</span></div>
    <div className="summary-row total"><strong>Subtotal</strong><strong>{inr(subtotal)}</strong></div>
    <p className="fine-print">Final delivery charges are shown during demo checkout.</p>
    {unavailable ? <p role="alert">Review or remove unavailable selections before checkout.</p> : <Link className="button button-dark" href={sampleOnly ? "/demo-checkout" : "/checkout"}>{sampleOnly ? "Sample checkout" : "Continue to checkout"} <span>→</span></Link>}
    {sampleOnly && <p className="fine-print">Sample orders stay in this browser.</p>}
    <Link className="text-link" style={{ marginTop: 17 }} href="/shop">Continue browsing</Link>
  </aside></div>;
}
