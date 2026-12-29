import Link from "next/link";
import { formatINR } from "@/lib/money";
import { loadPaidOrders } from "@/lib/admin-reporting";
import { formatAdminDate } from "@/lib/admin-list";
import { requireAdmin } from "@/lib/supabase/require-user";
import { AdminNotice } from "@/components/admin-list-tools";

export default async function AdminHomePage() {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const [products, customers, orders, pending, inventory, sales, recent] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("status", ["confirmed", "processing", "shipped"]),
    supabase.from("inventory").select("variant_id,product_variants!inner(active,products!inner(active))", { count: "exact", head: true })
      .lt("quantity", 5).eq("product_variants.active", true).eq("product_variants.products.active", true),
    loadPaidOrders(supabase),
    supabase.from("orders").select("id,email,status,total,created_at").order("created_at", { ascending: false }).limit(6),
  ]);
  const value = (result: { count: number | null; error: unknown }) => result.error || result.count === null ? "—" : String(result.count);
  const revenue = sales.rows.reduce((sum, row) => sum + row.total, 0);
  const metrics = [
    ["Demo order value", sales.error ? "—" : formatINR(revenue), sales.truncated ? "Latest 5,000 demo orders" : "Confirmed and fulfilment orders"],
    ["Orders", value(orders), "All order statuses"],
    ["Account profiles", value(customers), "All registered profiles"],
    ["Products", value(products), "All catalogue products"],
  ];
  return <>
    <section className="admin-metrics" aria-label="Store metrics">{metrics.map(([label, amount, note]) =>
      <article className="metric-card" key={label}><span>{label}</span><strong>{amount}</strong><small>{note}</small></article>)}</section>
    <div className="admin-home-grid">
      <section className="account-card">
        <div className="account-section-title"><div><h2>Recent orders</h2><p>Latest customer checkouts.</p></div><Link href="/admin/orders">All orders →</Link></div>
        {recent.error ? <p className="empty-inline">Recent orders could not be loaded.</p> : !recent.data?.length ? <p className="empty-inline">No orders have been placed yet.</p> :
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Status</th><th>Total</th></tr></thead>
            <tbody>{recent.data.map((order) => <tr key={order.id}>
              <td><Link href={`/admin/orders/${order.id}`}>#{order.id.slice(0, 8).toUpperCase()}</Link></td>
              <td>{order.email}</td><td>{formatAdminDate(order.created_at)}</td><td>{order.status.replaceAll("_", " ")}</td><td>{formatINR(order.total)}</td>
            </tr>)}</tbody></table></div>}
      </section>
      <aside className="admin-side-card"><p className="eyebrow">Needs attention</p>
        <h2>{value(pending)} open orders</h2><p>Confirmed orders awaiting delivery.</p><Link href="/admin/orders" className="text-link">Review orders →</Link>
        <hr /><h2>{value(inventory)} low-stock variants</h2><p>Active variants with fewer than five pieces available.</p><Link href="/admin/inventory?stock=low" className="text-link">Check inventory →</Link>
        <hr /><Link href="/admin/enquiries" className="text-link">Review enquiries →</Link>
      </aside>
    </div>
    {sales.error && <AdminNotice title="Revenue unavailable">The paid order report could not be loaded.</AdminNotice>}
  </>;
}
