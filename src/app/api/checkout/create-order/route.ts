import { NextResponse } from "next/server";
import { demoCheckoutSchema } from "@/lib/demo-checkout";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ message: "Connect the store database before checkout." }, { status: 503 });
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  const email = auth?.claims?.email;
  if (!userId || typeof email !== "string") {
    return NextResponse.json({ message: "Sign in before checkout." }, { status: 401 });
  }
  const parsed = demoCheckoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Check your bag and Indian delivery details, then try again." }, { status: 400 });
  const database = createAdminClient();
  if (!database) return NextResponse.json({ message: "Demo checkout is not configured yet." }, { status: 503 });

  const { data, error } = await database.rpc("create_demo_order", {
    p_user_id: userId,
    p_email: email,
    p_checkout_key: parsed.data.checkoutKey,
    p_items: parsed.data.items,
    p_address: parsed.data.address,
    p_coupon_code: parsed.data.couponCode.toUpperCase() || null,
  });
  if (error || !data?.order_id) {
    const messages: Record<string, string> = {
      demo_stock_unavailable: "An item is no longer available in that size and colour. Review your bag.",
      demo_coupon_invalid: "This coupon is unavailable or does not meet the minimum subtotal.",
      demo_shipping_unavailable: "Delivery is not configured yet. Please try again later.",
      demo_checkout_key_conflict: "This checkout reference was already used for a different order.",
    };
    return NextResponse.json({ message: messages[error?.message ?? ""] ?? "The demo order could not be placed. Please try again." }, { status: 400 });
  }
  return NextResponse.json({ orderId: data.order_id });
}
