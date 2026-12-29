import type { Metadata } from "next";
import { PolicyDocument, type PolicySection } from "@/components/care-layout";

export const metadata: Metadata = {
  title: "Returns & Refunds",
  description: "Read the Kashmir Looms proposed return, exchange and refund process.",
};

const sections: PolicySection[] = [
  { id: "overview", heading: "About this policy", paragraphs: [
    "We want you to understand the steps to take if a piece is unsuitable or an order arrives with a problem. This proposed policy is subject to owner approval. Nothing here limits rights you may have under applicable consumer law.",
  ] },
  { id: "eligibility", heading: "Return eligibility", paragraphs: [
    "The proposed return window is 7 days from delivery. For a change-of-mind return, the item should be unused, unworn and in its original condition, with tags and original packaging where supplied. The owner must confirm the window and conditions before this is adopted.",
    "Please keep the item and packaging while your request is reviewed. Different considerations may apply if the product is damaged, defective, incorrect or otherwise does not match its description.",
  ] },
  { id: "request", heading: "How to request a return", paragraphs: [
    "Email painyt911@gmail.com with your order number, the item name, the reason for your request and the email used at checkout. Include clear photographs if they help explain the issue.",
    "Our team will review the request and share the next steps if it is eligible. Please wait for return instructions before sending a parcel. Responsibility for return shipping costs still needs owner confirmation.",
  ] },
  { id: "exchanges", heading: "Exchange requests", paragraphs: [
    "To request a different size or piece, contact us with your order details and the item you would prefer. An exchange depends on eligibility and availability; it is not guaranteed. The team will explain the available options after reviewing your request.",
  ] },
  { id: "refunds", heading: "Refund procedure", paragraphs: [
    "If a return or refund is approved, we will explain how it will be processed and the amount due. Where possible, a refund will be directed to the original payment method. The time for funds to appear can depend on the payment provider or bank.",
    "The refund processing timeframe and any applicable shipping deductions must be confirmed by the owner before publication. If you have not received an expected refund, contact us with your order reference.",
  ] },
  { id: "damaged", heading: "Damaged or defective products", paragraphs: [
    "If a piece arrives damaged or you discover a defect, contact us as soon as reasonably possible. Describe the problem and include photographs of the item and packaging if available. We will review the issue and explain the remedies available under the applicable policy and law.",
  ] },
  { id: "incorrect", heading: "Incorrect orders", paragraphs: [
    "If you receive an item different from the one ordered, email your order number and a description of what arrived. Keep the item and packaging until we provide instructions. We will review the discrepancy and advise on the next steps.",
  ] },
  { id: "exclusions", heading: "Non-returnable products", paragraphs: [
    "The proposed exclusions for change-of-mind returns are personalised or made-to-measure pieces and items that have been worn, altered or used. Any further exclusions must be confirmed and communicated before purchase.",
    "These proposed exclusions do not remove any rights that apply where an item is defective, incorrect or not as described.",
  ] },
  { id: "cancellations", heading: "Order cancellations", paragraphs: [
    "If you wish to cancel, contact us as soon as possible with your order number. We will check the order status and whether cancellation is still possible. Orders already dispatched may need to be handled through the applicable return process.",
  ] },
  { id: "support", heading: "Contact customer care", paragraphs: [
    "For questions about a return, exchange, cancellation or refund, email painyt911@gmail.com or use the Contact Us page. Please do not share passwords or payment card details.",
  ] },
];

export default function ReturnsPolicyPage() {
  return <PolicyDocument title="Returns & Refunds"
    intro="A clear guide to requesting a return, exchange or refund for your Kashmir Looms order."
    notice={{ title: "Proposed policy · Owner approval required", text: "The 7-day preference, eligibility, exclusions, return shipping costs and refund timing are proposed and must be approved before this policy is published as final." }}
    sections={sections} />;
}
