import Link from "next/link";
import { AdminNotice, AdminPagination } from "@/components/admin-list-tools";
import styles from "@/components/admin-data.module.css";
import { adminPageSize, getListPage } from "@/lib/admin-list";
import { requireAdmin } from "@/lib/supabase/require-user";

type InventoryRow = {
  quantity: number;
  product_variants: { id: string; size: string; color: string; sku: string; active: boolean;
    products: { name: string; slug: string; active: boolean } | null } | null;
};

export default async function InventoryPage({ searchParams }: {
  searchParams: Promise<{ page?: string; stock?: string }>;
}) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const params = await searchParams;
  const page = getListPage(params.page);
  const low = params.stock === "low";
  const start = (page - 1) * adminPageSize;
  let query = supabase.from("inventory")
    .select("quantity,product_variants!inner(id,size,color,sku,active,products!inner(name,slug,active))", { count: "exact" })
    .order("quantity", { ascending: true }).order("variant_id", { ascending: true })
    .range(start, start + adminPageSize - 1);
  if (low) query = query.lt("quantity", 5).eq("product_variants.active", true).eq("product_variants.products.active", true);
  const { data, count, error } = await query;
  if (error) return <AdminNotice title="Inventory unavailable">The stock list could not be loaded. Please try again.</AdminNotice>;
  const rows = (data ?? []) as unknown as InventoryRow[];
  return <section className="account-card">
    <div className="account-section-title"><div><h2>Variant inventory</h2><p>Stock quantities by product, size and colour. Edit quantities in product management.</p></div><Link href="/admin/products">Manage products →</Link></div>
    <form className={styles.filters} action="/admin/inventory" method="get">
      <label>Stock view<select name="stock" defaultValue={low ? "low" : "all"}><option value="all">All variants</option><option value="low">Active, fewer than 5</option></select></label>
      <button type="submit">Filter stock</button>
    </form>
    {!rows.length ? <p className="empty-inline">No inventory entries match this view.</p> :
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Variant</th><th>SKU</th><th>Quantity</th><th>State</th></tr></thead>
        <tbody>{rows.map((row) => {
          const variant = row.product_variants;
          if (!variant) return null;
          return <tr key={variant.id}><td>{variant.products?.name ?? "Product"}</td><td>{variant.size} / {variant.color}</td><td>{variant.sku}</td>
            <td><span className={`${styles.badge} ${row.quantity < 5 ? styles.warn : ""}`}>{row.quantity}</span></td>
            <td>{variant.active && variant.products?.active ? "Active" : "Inactive"}</td></tr>;
        })}</tbody></table></div>}
    <AdminPagination path="/admin/inventory" page={page} total={count ?? 0} filters={{ stock: low ? "low" : "all" }} />
  </section>;
}
