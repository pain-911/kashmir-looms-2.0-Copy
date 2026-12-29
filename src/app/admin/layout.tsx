import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/require-user";
import { AdminShell } from "@/components/admin-shell";

export const metadata = { title: "Store administration" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { supabase, isAdmin } = await requireAdmin();
  if (!supabase) return <main className="page-wrap"><div className="setup-note"><p className="eyebrow">ADMIN SETUP</p><h2>Connect Supabase first.</h2><p>Add your environment variables, run the included migration, then promote your own profile to admin. Setup instructions are in the README.</p></div></main>;
  if (!isAdmin) return <main className="page-wrap"><section className="empty-state"><p className="eyebrow">PRIVATE AREA</p><h2>Administrator access required.</h2><p>This page checks your role on the server. Ask the store owner to grant admin access to your account.</p><Link href="/account" className="button button-dark">Return to account</Link></section></main>;
  return <AdminShell>{children}</AdminShell>;
}
