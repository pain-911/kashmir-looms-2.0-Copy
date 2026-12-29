import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { getStoreProducts } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Demo checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const supabase = await createClient();
  if (!supabase) return <main className="page-wrap"><div className="setup-note"><h2>Connect the store before checkout.</h2><p>Demo checkout requires the store database.</p><Link className="text-link" href="/cart">Back to your bag</Link></div></main>;
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) redirect("/login?next=/checkout");
  const [{ data: address }, { data: rule }, products] = await Promise.all([
    supabase.from("addresses").select("recipient,line1,line2,city,region,postal_code,country_code,phone").eq("user_id", auth.claims.sub).eq("is_default", true).maybeSingle(),
    supabase.from("shipping_rules").select("country_code,delivery_note").eq("country_code", "IN").eq("active", true).maybeSingle(),
    getStoreProducts(),
  ]);
  return <main className="page-wrap"><div className="page-intro"><p className="eyebrow">PORTFOLIO DEMO</p><h1>Delivery & confirmation.</h1><p>Place a simulated order for delivery in India. No payment is collected.</p></div>
    {!rule ? <div className="setup-note"><h2>Demo delivery is not configured.</h2><p>Add an active India shipping rule in the admin dashboard after the demo schema is set up.</p><Link href="/cart" className="text-link">Return to bag</Link></div> :
      <CheckoutForm products={products} deliveryNote={rule.delivery_note ?? ""} initialAddress={address ?? {}} />}
  </main>;
}
