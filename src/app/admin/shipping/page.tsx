import { AdminShippingManager } from "@/components/admin-shipping-manager";
import { requireAdmin } from "@/lib/supabase/require-user";

export default async function AdminShippingPage() {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const { data } = await supabase.from("shipping_rules").select("country_code,fee,free_over,delivery_note,active").order("country_code");
  return <AdminShippingManager initialRules={data ?? []} />;
}
