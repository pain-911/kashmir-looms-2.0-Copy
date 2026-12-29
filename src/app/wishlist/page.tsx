import type { Metadata } from "next";
import { WishlistContent } from "@/components/wishlist-content";
import { getStoreProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Your wishlist" };

export default async function WishlistPage() {
  const products = await getStoreProducts();
  return <main className="page-wrap"><div className="page-intro"><p className="eyebrow">SAVED FOR LATER</p><h1>Your wishlist.</h1><p>A small collection of pieces you’d like to come back to.</p></div><WishlistContent products={products} /></main>;
}
