import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminNotice } from "@/components/admin-list-tools";
import { formatAdminDate } from "@/lib/admin-list";
import { formatINR } from "@/lib/money";
import { requireAdmin } from "@/lib/supabase/require-user";

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  const { data: order, error } = await supabase.from("orders")
    .select("id,email,status,total,subtotal,discount,shipping,created_at,tracking_reference,shipping_address,order_items(product_name,size,color,unit_price,quantity)")
    .eq("id", id).maybeSingle();
  if (error) return <AdminNotice title="Order unavailable">The order could not be loaded. Please try again.</AdminNotice>;
  if (!order) notFound();
  const address = order.shipping_address as Record<string, string> | null;
  return <>
    <section className="account-card">
      <div className="account-section-title"><div><h2>Order #{order.id.slice(0, 8).toUpperCase()}</h2><p>Placed {formatAdminDate(order.created_at)} · {order.status.replaceAll("_", " ")}</p></div>
        <Link href="/admin/orders">← All orders</Link></div>
      <p>Customer email · {order.email}</p>
      {order.tracking_reference && <p>Tracking reference · {order.tracking_reference}</p>}
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Piece</th><th>Variant</th><th>Quantity</th><th>Value</th></tr></thead>
        <tbody>{(order.order_items ?? []).map((item, index) => <tr key={index}><td>{item.product_name}</td><td>{item.size} / {item.color}</td><td>{item.quantity}</td><td>{formatINR(item.unit_price * item.quantity)}</td></tr>)}</tbody>
      </table></div>
      <div className="summary-row"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
      {order.discount > 0 && <div className="summary-row"><span>Discount</span><span>−{formatINR(order.discount)}</span></div>}
      <div className="summary-row"><span>Shipping</span><span>{formatINR(order.shipping)}</span></div>
      <div className="summary-row total"><strong>Total</strong><strong>{formatINR(order.total)}</strong></div>
    </section>
    <section className="account-card"><h2>Delivery address</h2>
      {address ? <p>{[address.recipient, address.line1, address.line2, [address.city, address.region, address.postal_code].filter(Boolean).join(", "), address.country_code].filter(Boolean).map((line, index) => <span key={index}>{line}<br /></span>)}</p> : <p>Address unavailable.</p>}
    </section>
  </>;
}
