import type { Metadata } from "next";
import { CartContent } from "@/components/cart-content";
import { getStoreProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Your bag" };

export default async function CartPage() {
  const products = await getStoreProducts();
  return <main className="page-wrap"><div className="page-intro"><p className="eyebrow">A PIECE YOU CHOSE</p><h1>Your bag.</h1></div><CartContent products={products} /></main>;
}
