import { getStoreProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ids = [...new Set((url.searchParams.get("ids") ?? "").split(",").filter(Boolean))].slice(0, 50);
  if (!ids.length) return Response.json({ products: [] });
  const products = await getStoreProducts();
  return Response.json({ products: products.filter((product) => ids.includes(product.id)) });
}
