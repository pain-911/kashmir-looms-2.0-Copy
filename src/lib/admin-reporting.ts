import type { requireAdmin } from "@/lib/supabase/require-user";

type AdminDatabase = NonNullable<Awaited<ReturnType<typeof requireAdmin>>["supabase"]>;
export type PaidOrder = { id: string; status: string; total: number; created_at: string };
export const paidStatuses = ["confirmed", "processing", "shipped", "delivered"];
const reportLimit = 5000;

export async function loadPaidOrders(database: AdminDatabase, since?: string) {
  const rows: PaidOrder[] = [];
  let total = 0;
  while (rows.length < reportLimit) {
    let query = database.from("orders").select("id,status,total,created_at", { count: "exact" })
      .in("status", paidStatuses).order("created_at", { ascending: false }).order("id", { ascending: false });
    if (since) query = query.gte("created_at", since);
    const { data, count, error } = await query.range(rows.length, Math.min(rows.length + 499, reportLimit - 1));
    if (error) return { rows, total, error: true, truncated: false };
    total = count ?? 0;
    if (!data?.length) break;
    rows.push(...data as PaidOrder[]);
    if (rows.length >= total) break;
  }
  return { rows, total, error: false, truncated: rows.length < total };
}

export function indiaMonth(offset: number) {
  const now = new Date(Date.now() + 330 * 60 * 1000);
  const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
  const key = month.toISOString().slice(0, 7);
  const start = new Date(month.getTime() - 330 * 60 * 1000).toISOString();
  const label = new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: "UTC" }).format(month);
  return { key, start, label, revenue: 0, count: 0 };
}

export function indiaMonthKey(value: string) {
  return new Date(new Date(value).getTime() + 330 * 60 * 1000).toISOString().slice(0, 7);
}
