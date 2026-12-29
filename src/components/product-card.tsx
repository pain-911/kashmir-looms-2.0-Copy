"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Heart, LoaderCircle, Plus } from "lucide-react";
import type { Product } from "@/lib/types";
import { inr } from "@/lib/money";
import { useStore } from "@/components/store-provider";
import { useAddToBagFeedback } from "@/components/use-add-to-bag-feedback";
import { firstProductChoice } from "@/lib/product-variants";
import { ProductQuickView } from "@/components/product-quick-view";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { wishlist, toggleWishlist } = useStore();
  const { state, add } = useAddToBagFeedback();
  const saved = wishlist.includes(product.id);
  const choice = firstProductChoice(product);
  return (
    <article className="product-card" style={{ "--card-index": index } as React.CSSProperties}>
      <div className="product-card-image">
        <Link href={`/products/${product.slug}`} aria-label={`View ${product.name}`}><Image src={product.image} alt={product.hasDatabasePhotography ? `${product.name} product image` : `Decorative textile artwork for ${product.name}`} fill priority={index === 0} sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 25vw" /></Link>
        {(product.isNew || product.featured) && <span className="product-badge">{product.isNew ? "New season" : "Bestseller"}</span>}
        <button className={`wishlist-button ${saved ? "is-saved" : ""}`} onClick={() => toggleWishlist(product.id)} aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button>
        <ProductQuickView product={product} />
        <button className={`quick-add quick-add-${state}`} disabled={product.stock < 1 || state !== "idle"} onClick={(event) => add(product, choice.size, choice.color, 1, event.currentTarget.closest(".product-card-image"))} aria-live="polite" aria-label={product.stock < 1 ? `${product.name} unavailable` : `${state === "added" ? "Added" : "Add"} ${product.name} to bag`}>
          {state === "adding" ? <LoaderCircle className="add-spinner" size={16} /> : state === "added" ? <Check size={16} /> : <Plus size={15} />}
          <span>{product.stock < 1 ? "Unavailable" : state === "adding" ? "Adding…" : state === "added" ? "Added to Bag" : "Add to bag"}</span>
        </button>
      </div>
      <div className="product-meta"><div><Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link><p>{product.category} <span>·</span> {product.colors.length} colours</p></div><div className="product-price"><span>{inr(product.price)}</span>{product.compareAt && <del>{inr(product.compareAt)}</del>}</div></div>
    </article>
  );
}
