import { AdminCouponManager } from "@/components/admin-coupon-manager";
import { requireAdmin } from "@/lib/supabase/require-user";

export default async function AdminCouponsPage() {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const { data } = await supabase.from("coupons").select("id,code,discount_type,discount_value,minimum_subtotal,uses_limit,uses_count,active").order("code");
  return <AdminCouponManager initialCoupons={data ?? []} />;
}
