import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/supabase/require-user";
import { formatINR } from "@/lib/money";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, userId } = await requireUser();
  if (!supabase || !userId) return <main className="page-wrap"><p>Connect Supabase to view orders.</p></main>;
  const { data: order } = await supabase.from("orders").select("id,status,total,subtotal,discount,shipping,currency,shipping_address,created_at,tracking_reference,order_items(product_name,size,color,unit_price,quantity)").eq("id", id).eq("user_id", userId).maybeSingle();
  if (!order) notFound();
  const address = order.shipping_address as Record<string, string>;
  return <main className="page-wrap"><p className="eyebrow">ORDER DETAILS</p><h1 className="order-title">Order #{order.id.slice(0, 8).toUpperCase()}</h1><p className="detail-category">Placed {new Date(order.created_at).toLocaleDateString("en-IN")} · {order.status.replaceAll("_", " ")}</p>
    {order.tracking_reference && <p>Tracking reference: {order.tracking_reference}</p>}<section className="account-card order-details"><h2>Items</h2>{order.order_items.map((item, index) => <div className="order-line" key={`${item.product_name}-${index}`}><span>{item.product_name} · {item.size} / {item.color} × {item.quantity}</span><strong>{formatINR(item.unit_price * item.quantity)}</strong></div>)}<div className="summary-row"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div>{order.discount > 0 && <div className="summary-row"><span>Coupon discount</span><span>−{formatINR(order.discount)}</span></div>}<div className="summary-row"><span>Shipping</span><span>{formatINR(order.shipping)}</span></div><div className="summary-row total"><span>Total</span><span>{formatINR(order.total)}</span></div></section>
    <section className="account-card address-card"><h2>Delivery address</h2><p>{address.recipient}<br />{address.line1}{address.line2 ? `, ${address.line2}` : ""}<br />{address.city}, {address.region} {address.postal_code}<br />{address.country_code}</p></section><Link className="text-link" href="/account">← Back to your account</Link></main>;
}
