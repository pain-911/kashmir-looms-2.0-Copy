import { AdminOrdersTable } from "@/components/admin-orders-table";
import { AdminNotice, AdminPagination } from "@/components/admin-list-tools";
import styles from "@/components/admin-data.module.css";
import { adminPageSize, getListPage } from "@/lib/admin-list";
import { requireAdmin } from "@/lib/supabase/require-user";

const statuses = ["confirmed", "processing", "shipped", "delivered", "cancelled"] as const;

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ page?: string; status?: string }> }) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const params = await searchParams;
  const page = getListPage(params.page);
  const status = statuses.find((value) => value === params.status) ?? "";
  const start = (page - 1) * adminPageSize;
  let query = supabase.from("orders").select("id,email,status,total,created_at,tracking_reference", { count: "exact" })
    .order("created_at", { ascending: false }).order("id", { ascending: false }).range(start, start + adminPageSize - 1);
  if (status) query = query.eq("status", status);
  const { data, count, error } = await query;
  if (error) return <AdminNotice title="Orders unavailable">The order list could not be loaded. Please try again.</AdminNotice>;
  return <>
    <form className={styles.filters} action="/admin/orders" method="get">
      <label>Order status<select name="status" defaultValue={status}><option value="">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select></label>
      <button type="submit">Filter orders</button>
    </form>
    <AdminOrdersTable key={`${page}-${status}`} orders={data ?? []} />
    <AdminPagination path="/admin/orders" page={page} total={count ?? 0} filters={{ status }} />
  </>;
}
