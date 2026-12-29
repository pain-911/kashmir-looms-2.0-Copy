"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Check, Heart, LoaderCircle, Minus, Plus, Ruler } from "lucide-react";
import type { Product } from "@/lib/types";
import { inr } from "@/lib/money";
import { useStore } from "@/components/store-provider";
import { useAddToBagFeedback } from "@/components/use-add-to-bag-feedback";
import { firstProductChoice, variantStock } from "@/lib/product-variants";

export function ProductDetail({ product }: { product: Product }) {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const router = useRouter();
  const images = product.images.length > 0 ? product.images : [product.image];
  const [imageSelection, setImageSelection] = useState({ productId: product.id, index: 0 });
  const selectedIndex = imageSelection.productId === product.id ? Math.min(imageSelection.index, images.length - 1) : 0;
  const selectedImage = images[selectedIndex];
  const { state, add } = useAddToBagFeedback();
  const [size, setSize] = useState(firstProductChoice(product).size);
  const [color, setColor] = useState(firstProductChoice(product).color);
  const [quantity, setQuantity] = useState(1);
  const available = variantStock(product, size, color);
  const [buyNowPending, setBuyNowPending] = useState(false);
  const [purchaseNotice, setPurchaseNotice] = useState("");
  const saved = wishlist.includes(product.id);

  function buyNow() {
    if (buyNowPending) return;
    setBuyNowPending(true);
    setPurchaseNotice("");
    if (!addToCart(product, size, color, quantity, { openDrawer: false })) {
      setBuyNowPending(false);
      setPurchaseNotice("The selected quantity is no longer available.");
      return;
    }
    router.push(product.catalogSource === "starter" ? "/demo-checkout" : "/checkout");
  }

  function addSelectedItem(source: Element | null) {
    setPurchaseNotice("");
    if (!add(product, size, color, quantity, source)) setPurchaseNotice("The selected quantity is no longer available.");
  }

  return <main className="product-detail"><div className="product-gallery"><div className="product-gallery-stage"><Image src={selectedImage} alt={product.hasDatabasePhotography ? `${product.name} product image` : `Decorative textile artwork for ${product.name}`} fill priority sizes="(max-width: 700px) 90vw, 48vw" /></div>{images.length > 1 && <div className="product-gallery-thumbnails" aria-label="Product images">{images.map((image, index) => <button key={`${image}-${index}`} type="button" className={`product-gallery-thumb ${selectedIndex === index ? "selected" : ""}`} onClick={() => setImageSelection({ productId: product.id, index })} aria-label={`Show product image ${index + 1}`} aria-pressed={selectedIndex === index}><Image src={image} alt="" fill sizes="78px" /></button>)}</div>}</div><section className="product-detail-copy"><div className="breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/shop">Shop</Link><span>/</span><span>{product.category}</span></div><p className="eyebrow">{product.sku}</p><h1>{product.name}</h1><p className="detail-category">{product.category} <span>·</span> Kashmir Looms</p><p className="detail-price">{inr(product.price)} {product.compareAt && <del>{inr(product.compareAt)}</del>}</p><p className="detail-description">{product.description}{product.catalogSource === "starter" && <><br /><br /><span>Illustrated portfolio catalogue · Product details are for demonstration.</span></>}</p>
    <p className="variant-label">COLOUR <span>{color}</span></p><div className="swatches">{product.colors.map((item) => <button key={item} className={`swatch ${color === item ? "selected" : ""}`} onClick={() => { setColor(item); setQuantity(1); }} aria-pressed={color === item}>{item}</button>)}</div>
    <p className="variant-label">SIZE <span>{size}</span></p><div className="size-list">{product.sizes.map((item) => <button key={item} className={`size-choice ${size === item ? "selected" : ""}`} onClick={() => { setSize(item); setQuantity(1); }} aria-pressed={size === item}>{item}</button>)}</div><p className="size-note"><Ruler size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} /> Need help with fit? <Link href="/contact">Ask us</Link></p>
    <p className={`stock-line ${available === 0 ? "out" : ""}`}>{available > 0 ? `${available} pieces currently listed in this variant` : "Currently unavailable"}</p><div className="purchase-row"><div className="quantity-control"><button aria-label="Reduce quantity" disabled={quantity <= 1 || state === "adding"} onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={14} /></button><span>{quantity}</span><button aria-label="Increase quantity" disabled={state === "adding" || quantity >= Math.min(available, 10)} onClick={() => setQuantity(Math.min(available, 10, quantity + 1))}><Plus size={14} /></button></div><button className={`button button-dark add-to-bag-button add-to-bag-${state}`} disabled={available < 1 || state !== "idle"} aria-live="polite" onClick={(event) => addSelectedItem(event.currentTarget.closest(".product-detail")?.querySelector(".product-gallery-stage") ?? null)}>{state === "adding" ? <><LoaderCircle className="add-spinner" size={16} /> Adding to Bag</> : state === "added" ? <><Check size={16} /> Added to Bag</> : <>Add to bag · {inr(product.price * quantity)}</>}</button><button className={`detail-wish ${saved ? "is-saved" : ""}`} aria-label={saved ? "Remove from wishlist" : "Save to wishlist"} onClick={() => toggleWishlist(product.id)}><Heart size={18} fill={saved ? "currentColor" : "none"} /></button></div><button className="button button-outline product-buy-now" type="button" disabled={available < 1 || buyNowPending} onClick={buyNow}>{buyNowPending ? <><LoaderCircle className="add-spinner" size={16} /> Preparing checkout</> : <>Buy now <ArrowRight size={15} /></>}</button>{purchaseNotice && <p className="purchase-notice" role="status">{purchaseNotice}</p>}
    <div className="accordion"><details><summary>Piece details</summary><p>{product.catalogSource === "starter" ? "Illustrated sample piece in the Kashmir Looms portfolio collection." : "See the product description for details supplied by the store."}</p></details><details><summary>Delivery</summary><p>Shipping availability and fees depend on destination. Delivery information is shown at checkout after the store configures a rule.</p></details><details><summary>Returns</summary><p>Read the store’s <Link href="/policies/returns">returns policy</Link> before ordering.</p></details></div>
  </section></main>;
}
