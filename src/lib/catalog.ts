import { categories as starterCategories, products as starterProducts } from "@/lib/products";
import type { Product } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";

type DbProduct = {
  id: string; slug: string; name: string; description: string; price: number; compare_at: number | null; sku: string; featured: boolean; is_new: boolean;
  categories: { name: string } | { name: string }[] | null;
  product_images: { image_url: string; position: number }[];
  product_variants: { size: string; color: string; active: boolean; inventory: { quantity: number } | { quantity: number }[] | null }[];
};

function inventoryQuantity(inventory: DbProduct["product_variants"][number]["inventory"]) {
  return Array.isArray(inventory) ? inventory[0]?.quantity ?? 0 : inventory?.quantity ?? 0;
}

function fromDatabase(row: DbProduct): Product {
  const category = Array.isArray(row.categories) ? row.categories[0]?.name : row.categories?.name;
  const variants = row.product_variants.filter((variant) => variant.active);
  const images = [...row.product_images].sort((a, b) => a.position - b.position).map((image) => image.image_url);
  const fallback = starterProducts.find((product) => product.slug === row.slug)?.image ?? starterProducts[0].image;
  return { id: row.id, slug: row.slug, name: row.name, category: category ?? "Collection", description: row.description, price: row.price, ...(row.compare_at ? { compareAt: row.compare_at } : {}), image: images[0] || fallback, images: images.length ? images : [fallback], colors: [...new Set(variants.map((variant) => variant.color))], sizes: [...new Set(variants.map((variant) => variant.size))], variants: variants.map((variant) => ({ size: variant.size, color: variant.color, stock: inventoryQuantity(variant.inventory) })), stock: variants.reduce((sum, variant) => sum + inventoryQuantity(variant.inventory), 0), sku: row.sku, featured: row.featured, isNew: row.is_new, catalogSource: "database", hasDatabasePhotography: images.length > 0 };
}

export async function getStoreProducts(): Promise<Product[]> {
  const supabase = await createClient();
  if (!supabase) return starterProducts.map((product) => ({ ...product, catalogSource: "starter" }));
  const { data, error } = await supabase.from("products").select("id,slug,name,description,price,compare_at,sku,featured,is_new,categories(name),product_images(image_url,position),product_variants(size,color,active,inventory(quantity))").eq("active", true).order("created_at", { ascending: false });
  if (error) return starterProducts.map((product) => ({ ...product, catalogSource: "starter" }));
  if (!data?.length) return [];
  return (data as unknown as DbProduct[]).map(fromDatabase);
}

export async function getStoreCategories() {
  const supabase = await createClient();
  if (!supabase) return starterCategories;
  const { data, error } = await supabase.from("categories").select("name,slug,description,image_url").eq("active", true).order("position").order("name");
  if (error) return starterCategories;
  return (data ?? []).map((row) => ({
    name: row.name,
    slug: row.slug,
    note: row.description || "Explore the collection",
    image: row.image_url || starterCategories.find((category) => category.slug === row.slug)?.image || starterCategories[0].image,
    hasDatabasePhotography: Boolean(row.image_url),
  }));
}

export async function getStoreProduct(slug: string): Promise<Product | undefined> {
  const products = await getStoreProducts();
  return products.find((product) => product.slug === slug);
}
