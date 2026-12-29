import { indiaMonth, indiaMonthKey, loadPaidOrders, paidStatuses } from "@/lib/admin-reporting";
import { formatINR } from "@/lib/money";
import { requireAdmin } from "@/lib/supabase/require-user";
import styles from "@/components/admin-data.module.css";
import { AdminNotice } from "@/components/admin-list-tools";

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ months?: string }> }) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const params = await searchParams;
  const months = params.months === "3" ? 3 : params.months === "12" ? 12 : 6;
  const periods = Array.from({ length: months }, (_, index) => indiaMonth(index - months + 1));
  const since = periods[0].start;
  const [sales, lines] = await Promise.all([
    loadPaidOrders(supabase, since),
    supabase.from("order_items").select("product_name,quantity,orders!inner(status,created_at)", { count: "exact" })
      .in("orders.status", paidStatuses).gte("orders.created_at", since).limit(5000),
  ]);
  if (sales.error) return <AdminNotice title="Analytics unavailable">The order report could not be loaded. Please try again.</AdminNotice>;
  const byMonth = new Map(periods.map((period) => [period.key, period]));
  for (const order of sales.rows) {
    const period = byMonth.get(indiaMonthKey(order.created_at));
    if (period) { period.revenue += order.total; period.count += 1; }
  }
  const max = Math.max(1, ...periods.map((period) => period.revenue));
  const top = new Map<string, number>();
  for (const line of lines.data ?? []) top.set(line.product_name, (top.get(line.product_name) ?? 0) + line.quantity);
  const bestsellers = [...top.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  return <>
    <section className="account-card">
      <div className="account-section-title"><div><h2>Revenue by month</h2><p>Simulated orders · INR · India time</p></div></div>
      <form className={styles.filters} action="/admin/analytics" method="get">
        <label>Reporting period<select name="months" defaultValue={months}><option value="3">3 months</option><option value="6">6 months</option><option value="12">12 months</option></select></label>
        <button type="submit">Update report</button>
      </form>
      <div className="revenue-chart" role="img" aria-label="Monthly demo order value chart">{periods.map((period) =>
        <div className="revenue-month" key={period.key}><span className="revenue-value">{formatINR(period.revenue)}</span>
          <div className="revenue-bar-track"><span style={{ height: `${Math.max(2, period.revenue / max * 100)}%` }} /></div>
          <strong>{period.label}</strong><small>{period.count} orders</small></div>)}</div>
      {sales.truncated && <p className="checkout-info">This report includes the latest 5,000 matching orders.</p>}
    </section>
    <section className="account-card"><h2>Top ordered products</h2>
      {lines.error ? <p className="empty-inline">Product totals could not be loaded.</p> : !bestsellers.length ? <p className="empty-inline">No demo order items in this period.</p> :
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Units ordered</th></tr></thead>
          <tbody>{bestsellers.map(([name, quantity]) => <tr key={name}><td>{name}</td><td>{quantity}</td></tr>)}</tbody></table></div>}
      {(lines.count ?? 0) > (lines.data?.length ?? 0) && <p className="checkout-info">Product totals include only the order items returned for this report.</p>}
    </section>
  </>;
}
