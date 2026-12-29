import { AdminNotice, AdminPagination } from "@/components/admin-list-tools";
import styles from "@/components/admin-data.module.css";
import { adminPageSize, formatAdminDate, getListPage } from "@/lib/admin-list";
import { formatINR } from "@/lib/money";
import { paidStatuses } from "@/lib/admin-reporting";
import { requireAdmin } from "@/lib/supabase/require-user";

export default async function AdminCustomersPage({ searchParams }: {
  searchParams: Promise<{ page?: string; q?: string; field?: string }>;
}) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const params = await searchParams;
  const page = getListPage(params.page);
  const term = (params.q ?? "").trim().slice(0, 100);
  const field = params.field === "email" ? "email" : "full_name";
  const start = (page - 1) * adminPageSize;
  let query = supabase.from("profiles").select("id,email,full_name,phone,created_at", { count: "exact" })
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .range(start, start + adminPageSize - 1);
  if (term) query = query.ilike(field, `%${term.replace(/[%_\\]/g, "\\$&")}%`);
  const { data: profiles, count, error } = await query;
  if (error) return <AdminNotice title="Customers unavailable">The customer list could not be loaded. Please try again.</AdminNotice>;
  const ids = profiles?.map((profile) => profile.id) ?? [];
  const orderResult = ids.length ? await supabase.from("orders").select("user_id,total,status", { count: "exact" }).in("user_id", ids) : { data: [], count: 0, error: null };
  const totals = new Map<string, { count: number; spend: number }>();
  for (const order of orderResult.data ?? []) {
    const value = totals.get(order.user_id) ?? { count: 0, spend: 0 };
    value.count += 1;
    if (paidStatuses.includes(order.status)) value.spend += order.total;
    totals.set(order.user_id, value);
  }
  const incomplete = Boolean(orderResult.error) || (orderResult.count ?? 0) > (orderResult.data?.length ?? 0);
  return <section className="account-card">
    <div className="account-section-title"><div><h2>Account profiles</h2><p>Registered profiles and their order summaries. This list includes all account types.</p></div></div>
    <form className={styles.filters} action="/admin/customers" method="get">
      <label>Search by<select name="field" defaultValue={field}><option value="full_name">Name</option><option value="email">Email</option></select></label>
      <label>Search<input name="q" defaultValue={term} maxLength={100} placeholder="Enter a search term" /></label>
      <button type="submit">Search customers</button>
    </form>
    {incomplete && <p className="checkout-info">Some order totals could not be loaded completely.</p>}
    {!profiles?.length ? <p className="empty-inline">No customer profiles match this view.</p> :
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Phone</th><th>Joined</th><th>Orders</th><th>Demo order total</th></tr></thead>
        <tbody>{profiles.map((profile) => {
          const total = totals.get(profile.id) ?? { count: 0, spend: 0 };
          return <tr key={profile.id}><td><strong>{profile.full_name || "Name not added"}</strong><small>{profile.email}</small></td>
            <td>{profile.phone || "—"}</td><td>{formatAdminDate(profile.created_at)}</td>
            <td>{incomplete ? "—" : total.count}</td><td>{incomplete ? "—" : formatINR(total.spend)}</td></tr>;
        })}</tbody></table></div>}
    <AdminPagination path="/admin/customers" page={page} total={count ?? 0} filters={{ field, q: term }} />
  </section>;
}
