import Link from "next/link";
import { requireUser } from "@/lib/supabase/require-user";
import { ProfileForm } from "@/components/profile-form";
import { SignOutButton } from "@/components/sign-out-button";
import { formatINR } from "@/lib/money";

export const metadata = { title: "Your account" };

export default async function AccountPage() {
  const { supabase, userId, email } = await requireUser();
  if (!supabase || !userId) return <main className="page-wrap"><div className="setup-note"><h2>Connect Supabase to open your account.</h2><p>Set the Supabase environment variables and run the migration first.</p></div></main>;
  const [{ data: profile, error: profileError }, { data: address, error: addressError }, { data: orders, error }] = await Promise.all([
    supabase.from("profiles").select("full_name,phone").eq("id", userId).maybeSingle(),
    supabase.from("addresses").select("id,recipient,line1,line2,city,region,postal_code,country_code,phone").eq("user_id", userId).eq("is_default", true).maybeSingle(),
    supabase.from("orders").select("id,status,total,currency,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(10),
  ]);
  return <main className="page-wrap"><div className="page-intro account-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h1>Welcome, {profile?.full_name || email?.split("@")[0] || "friend"}.</h1><p>{email}</p></div><SignOutButton /></div>
    {profileError || addressError ? <section className="account-card" role="alert">
      <h2>Could not load your saved details</h2>
      <p>Your saved details could not be loaded. Please try again.</p>
      <Link className="text-link" href="/account">Reload account</Link>
    </section> : <ProfileForm userId={userId} initialName={profile?.full_name ?? ""} initialPhone={profile?.phone ?? ""} initialAddress={address} />}
    <section className="account-card account-orders"><div className="account-section-title"><div><h2>Your orders</h2><p>Recent orders and their current fulfilment status.</p></div><Link href="/wishlist">View wishlist →</Link></div>
      {error ? <p className="empty-inline" role="alert">Order history is temporarily unavailable. <Link href="/account">Try again</Link></p> : !orders?.length ? <p className="empty-inline">Your order history will appear here after checkout.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Date</th><th>Status</th><th>Total</th><th /></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td>#{order.id.slice(0, 8).toUpperCase()}</td><td>{new Date(order.created_at).toLocaleDateString("en-IN")}</td><td>{order.status.replaceAll("_", " ")}</td><td>{formatINR(order.total)}</td><td><Link href={`/account/orders/${order.id}`}>Details →</Link></td></tr>)}</tbody></table></div>}
    </section><div className="account-links"><Link href="/shop">Continue shopping <span>→</span></Link><Link href="/wishlist">Saved pieces <span>→</span></Link><Link href="/contact">Need help? <span>→</span></Link></div>
  </main>;
}
