"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, LoaderCircle, Minus, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";
import { inr } from "@/lib/money";
import { useStore } from "@/components/store-provider";
import { useAddToBagFeedback } from "@/components/use-add-to-bag-feedback";
import { firstProductChoice, variantStock } from "@/lib/product-variants";

export function ProductQuickView({ product }: { product: Product }) {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(firstProductChoice(product).size);
  const [color, setColor] = useState(firstProductChoice(product).color);
  const [quantity, setQuantity] = useState(1);
  const available = variantStock(product, size, color);
  const [notice, setNotice] = useState("");
  const [buyNowPending, setBuyNowPending] = useState(false);
  const { addToCart } = useStore();
  const { state, add } = useAddToBagFeedback();
  const router = useRouter();
  const closeButton = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const triggerElement = trigger.current;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => closeButton.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKeyDown);
      triggerElement?.focus();
    };
  }, [open]);

  function addSelectedItem(imageSource: Element | null) {
    setNotice("");
    if (!add(product, size, color, quantity, imageSource, () => setOpen(false))) {
      setNotice("The selected quantity is no longer available.");
    }
  }

  function buySelectedItem() {
    if (buyNowPending) return;
    setBuyNowPending(true);
    if (!addToCart(product, size, color, quantity, { openDrawer: false })) {
      setBuyNowPending(false);
      setNotice("The selected quantity is no longer available.");
      return;
    }
    setOpen(false);
    router.push(product.catalogSource === "starter" ? "/demo-checkout" : "/checkout");
  }

  return <>
    <button ref={trigger} className="quick-view-trigger" type="button" onClick={() => setOpen(true)} aria-label={`Quick view ${product.name}`} aria-haspopup="dialog">Quick view</button>
    {typeof document !== "undefined" && createPortal(
      <AnimatePresence>
        {open && <motion.div className="quick-view-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
          <motion.section className="quick-view-panel" role="dialog" aria-modal="true" aria-labelledby={`quick-view-title-${product.id}`} initial={{ opacity: 0, y: 12, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.99 }} transition={{ duration: 0.22, ease: [0.22, 0.75, 0.18, 1] }}>
            <button ref={closeButton} className="quick-view-close" type="button" aria-label="Close quick view" onClick={() => setOpen(false)}><X size={20} /></button>
            <div className="quick-view-image"><Image src={product.image} alt={product.hasDatabasePhotography ? `${product.name} product image` : `Decorative textile artwork for ${product.name}`} fill sizes="(max-width: 700px) 90vw, 42vw" loading="eager" /></div>
            <div className="quick-view-copy">
            <p className="eyebrow">{product.category}{product.featured ? " · CONSIDERED FAVOURITE" : ""}</p>
            <h2 id={`quick-view-title-${product.id}`}>{product.name}</h2>
            <p className="quick-view-price">{inr(product.price)} {product.compareAt && <del>{inr(product.compareAt)}</del>}</p>
            <p className="quick-view-description">{product.description}</p>
            <label className="quick-view-label" htmlFor={`quick-view-color-${product.id}`}>Colour <span>{color}</span></label>
            <div className="quick-view-options" role="group" aria-label="Choose colour">{product.colors.map((item) => <button key={item} className={color === item ? "selected" : ""} type="button" aria-pressed={color === item} onClick={() => { setColor(item); setQuantity(1); }}>{item}</button>)}</div>
            <label className="quick-view-label" htmlFor={`quick-view-size-${product.id}`}>Size <span>{size}</span></label>
            <div className="quick-view-options" role="group" aria-label="Choose size">{product.sizes.map((item) => <button key={item} className={size === item ? "selected" : ""} type="button" aria-pressed={size === item} onClick={() => { setSize(item); setQuantity(1); }}>{item}</button>)}</div>
            {available < 1 && <p className="quick-view-notice" role="status">This size and colour combination is unavailable.</p>}
            <div className="quick-view-purchase">
              <div className="quick-view-quantity" aria-label={`Quantity ${quantity}`}><button type="button" aria-label="Reduce quantity" disabled={quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))}><Minus size={14} /></button><span>{quantity}</span><button type="button" aria-label="Increase quantity" disabled={quantity >= Math.min(available, 10)} onClick={() => setQuantity((current) => Math.min(Math.max(1, Math.min(available, 10)), current + 1))}><Plus size={14} /></button></div>
              <button className={`button button-dark add-to-bag-button add-to-bag-${state}`} type="button" disabled={available < 1 || state !== "idle"} aria-live="polite" onClick={(event) => addSelectedItem(event.currentTarget.closest(".quick-view-panel")?.querySelector(".quick-view-image") ?? null)}>{available < 1 ? "Unavailable" : state === "adding" ? <><LoaderCircle className="add-spinner" size={16} /> Adding to Bag</> : state === "added" ? <><Check size={16} /> Added to Bag</> : <>Add to bag · {inr(product.price * quantity)} <ArrowRight size={15} /></>}</button>
            </div>
            {notice && <p className="quick-view-notice" role="status">{notice}</p>}
            <button className="button button-outline quick-view-buy-now" type="button" disabled={available < 1 || buyNowPending} onClick={buySelectedItem}>{buyNowPending ? <><LoaderCircle className="add-spinner" size={16} /> Preparing checkout</> : <>Buy now <ArrowRight size={15} /></>}</button>
            {product.catalogSource === "starter" && <p className="quick-view-catalog-note">Starter catalogue details are awaiting final product information.</p>}
            <Link className="quick-view-details" href={`/products/${product.slug}`} onClick={() => setOpen(false)}>View full product details <ArrowRight size={14} /></Link>
            </div>
          </motion.section>
        </motion.div>}
      </AnimatePresence>,
      document.body,
    )}
  </>;
}
