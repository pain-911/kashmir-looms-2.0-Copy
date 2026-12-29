import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStoreProduct, getStoreProducts } from "@/lib/catalog";
import { ProductDetail } from "@/components/product-detail";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStoreProduct(slug);
  return product ? { title: product.name, description: product.description, openGraph: { title: product.name, description: product.description, images: [product.image] } } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getStoreProduct(slug);
  if (!product) notFound();
  const catalogue = await getStoreProducts();
  const related = catalogue.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  return <><ProductDetail product={product} />{related.length > 0 && <section className="section bestsellers-section"><div className="section-heading"><div><p className="eyebrow">A FEW MORE TO CONSIDER</p><h2>Related pieces</h2></div></div><div className="product-grid">{related.map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}</div></section>}</>;
}
