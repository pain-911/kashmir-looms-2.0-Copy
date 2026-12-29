import type { MetadataRoute } from "next";
import { getStoreProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const routes = ["", "/shop", "/story", "/contact", "/policies/shipping", "/policies/returns", "/policies/privacy", "/policies/terms"];
  const products = await getStoreProducts();
  return [
    ...routes.map((route) => ({ url: `${baseUrl}${route}`, changeFrequency: "weekly" as const, priority: route === "" ? 1 : 0.6 })),
    ...products.map((product) => ({ url: `${baseUrl}/products/${product.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
