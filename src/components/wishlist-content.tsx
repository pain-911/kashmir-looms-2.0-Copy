"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/product-card";
import { useStore } from "@/components/store-provider";

export function WishlistContent({ products }: { products: Product[] }) {
  const { wishlist, ready, moveToCart } = useStore();
  const saved = products.filter((product) => wishlist.includes(product.id));
  if (!ready) return <div className="empty-state"><p className="eyebrow">YOUR WISHLIST</p><h2>Just a moment.</h2></div>;
  if (!saved.length) return <div className="empty-state"><p className="eyebrow">YOUR WISHLIST</p><h2>Keep the pieces you love.</h2><p>Save a piece with the heart and find it here whenever you’re ready.</p><Link className="button button-dark" href="/shop">Explore the collection</Link></div>;
  return <div className="product-grid wishlist-grid">{saved.map((product, index) => <div key={product.id}><ProductCard product={product} index={index} /><button className="admin-action" style={{ marginTop: 4 }} onClick={() => moveToCart(product)}><ShoppingBag size={13} style={{ verticalAlign: "-3px", marginRight: 5 }} />Move to bag <ArrowRight size={12} style={{ verticalAlign: "-2px" }} /></button></div>)}</div>;
}
