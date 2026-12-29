import type { Metadata } from "next";
import { getStoreProducts } from "@/lib/catalog";
import { ShopCatalog } from "@/components/shop-catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Shop the collection", description: "Explore considered Kashmiri fashion, pashmina, and keepsakes from Kashmir Looms." };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; sort?: string }> }) {
  const params = await searchParams;
  const products = await getStoreProducts();
  return <main className="page-wrap"><div className="page-intro"><p className="eyebrow">THE KASHMIR LOOMS COLLECTION</p><h1>Pieces to keep close.</h1><p>Considered layers and keepsakes, inspired by Kashmir and made to find their place in your everyday.</p></div><ShopCatalog products={products} initialQuery={params.q} initialCategory={params.category} initialSort={params.sort} /></main>;
}
