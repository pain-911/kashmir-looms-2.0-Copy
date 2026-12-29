"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/money";

type Order = { id: string; email: string; status: string; total: number; created_at: string; tracking_reference: string | null };
function allowedStatuses(current: string) {

  if (current === "confirmed") return ["confirmed", "processing"];
  if (current === "processing") return ["processing", "shipped"];
  if (current === "shipped") return ["shipped", "delivered"];
  return [current];
}

export function AdminOrdersTable({ orders: initial }: { orders: Order[] }) {
  const [orders, setOrders] = useState(initial);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  async function update(id: string, changes: Partial<Order>) {
    setBusy(id); setNotice("");
    const result = await createClient().from("orders").update({ ...changes, updated_at: new Date().toISOString() }).eq("id", id);
    if (result.error) setNotice(result.error.message);
    else setOrders((current) => current.map((order) => order.id === id ? { ...order, ...changes } : order));
    setBusy("");
  }
  return <section className="account-card"><div className="account-section-title"><div><h2>Orders</h2><p>Advance simulated orders through fulfilment. No payment is collected.</p></div></div>{notice && <p className="form-error" role="alert">{notice}</p>}{!orders.length ? <p className="empty-inline">No orders yet.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order / customer</th><th>Placed</th><th>Total</th><th>Status</th><th>Tracking reference</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><Link href={`/admin/orders/${order.id}`}>#{order.id.slice(0, 8).toUpperCase()}</Link><small>{order.email}</small></td><td>{new Date(order.created_at).toLocaleDateString("en-IN")}</td><td>{formatINR(order.total)}</td><td><select aria-label={`Status for order ${order.id}`} value={order.status} disabled={busy === order.id} onChange={(event) => void update(order.id, { status: event.target.value })}>{allowedStatuses(order.status).map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}</select></td><td><input aria-label={`Tracking for order ${order.id}`} className="tracking-input" defaultValue={order.tracking_reference ?? ""} placeholder="Tracking ID" onBlur={(event) => { const value = event.target.value.trim() || null; if (value !== order.tracking_reference) void update(order.id, { tracking_reference: value }); }} /></td></tr>)}</tbody></table></div>}</section>;
}
