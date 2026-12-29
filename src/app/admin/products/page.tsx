import { AdminProductManager } from "@/components/admin-product-manager";
import { requireAdmin } from "@/lib/supabase/require-user";

export default async function AdminProductsPage() {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase.from("products").select("id,name,slug,description,sku,price,compare_at,category_id,active,featured,is_new,product_images(id,image_url,alt_text,position),product_variants(id,size,color,sku,active,inventory(quantity))").order("created_at", { ascending: false }),
    supabase.from("categories").select("id,name,slug").order("position"),
  ]);
  return <AdminProductManager initialProducts={products ?? []} categories={categories ?? []} />;
}
