import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getStoreCategories } from "@/lib/catalog";

export const metadata: Metadata = { title: "Collections", description: "Explore the Kashmir Looms collections: pherans, pashmina, kaftans, cord sets, and accessories." };

export const dynamic = "force-dynamic";

export default async function CollectionsPage() {
  const categories = await getStoreCategories();
  return <main className="page-wrap"><div className="page-intro"><p className="eyebrow">AN INVITATION TO EXPLORE</p><h1>Collections, considered.</h1><p>Each collection starts with a feeling — a familiar shape, a particular shade, a piece you’ll reach for again.</p></div><div className="collection-grid">{categories.map((category, index) => <Link className={`collection-card collection-card-${index + 1}`} key={category.slug} href={`/shop?category=${encodeURIComponent(category.name)}`}><Image src={category.image} alt={"hasDatabasePhotography" in category && category.hasDatabasePhotography ? `${category.name} collection` : `Decorative textile artwork for the ${category.name} collection`} fill sizes="(max-width: 700px) 50vw, 25vw" /><span className="collection-number">0{index + 1}</span><div><span className="collection-note">{category.note}</span><h3>{category.name}</h3><span className="collection-cta">Discover the edit <ArrowRight size={14} /></span></div></Link>)}</div><div className="notice-box">Catalogue names and photos are starter content for this project. Replace them with approved Kashmir Looms products and photography before launch.</div></main>;
}
