import type { Metadata } from "next";
import { DemoCheckout } from "@/components/demo-checkout-preview";
import { products } from "@/lib/products";

export const metadata: Metadata = { title: "Sample checkout", robots: { index: false } };

export default function DemoCheckoutPage() {
  return <main className="page-wrap">
    <div className="page-intro"><p className="eyebrow">PORTFOLIO PREVIEW</p><h1>Sample checkout.</h1>
      <p>Explore a simulated order using the illustrated collection. No payment is taken and no order is sent to the store.</p>
    </div>
    <DemoCheckout products={products} />
  </main>;
}
