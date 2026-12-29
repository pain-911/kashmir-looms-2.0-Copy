import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy-page";

export const metadata: Metadata = { title: "Terms of service" };
export default function TermsPage() { return <PolicyPage title="Terms of service" intro="These starter terms explain the store flow but are not a substitute for the business’s final terms." sections={[{ heading: "Product listings", body: "Product availability and prices are checked again by the store database when an order is created. The store owner is responsible for accurate descriptions, imagery, and prices." }, { heading: "Orders and payment", body: "This portfolio storefront creates simulated orders. No payment is collected and no real shipment is arranged." }, { heading: "Final business terms", body: "Add the store’s legal business name, governing law, cancellation terms, and verified customer support details before launch." }]} />; }
