import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { formatINR } from "@/lib/money";

export const metadata = { title: "Order confirmation", robots: { index: false } };

export default async function CheckoutSuccessPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  const supabase = await createClient();
  if (!supabase) return <main className="page-wrap"><p>Store database is unavailable.</p></main>;
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/login?next=/account");
  if (!order) notFound();
  const { data } = await supabase.from("orders").select("id,status,total").eq("id", order).eq("user_id", claims.claims.sub).maybeSingle();
  if (!data) notFound();
  return <main className="page-wrap"><section className="empty-state order-confirmation"><p className="eyebrow">ORDER STATUS</p><h1>Thank you for your demo order.</h1><p>Order #{data.id.slice(0, 8).toUpperCase()} · {formatINR(data.total)}</p><p>No payment was collected. Current status: {data.status.replaceAll("_", " ")}. Follow updates in your account.</p><div className="hero-actions"><Link className="button button-dark" href={`/account/orders/${data.id}`}>View order details</Link><Link className="text-link" href="/shop">Continue browsing</Link></div></section></main>;
}
