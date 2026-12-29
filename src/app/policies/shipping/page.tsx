import type { Metadata } from "next";
import { PolicyDocument, type PolicySection } from "@/components/care-layout";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Find out how Kashmir Looms handles shipping, tracking and delivery enquiries.",
};

const sections: PolicySection[] = [
  { id: "confirmation", heading: "Order confirmation", paragraphs: [
    "After placing an order, keep the order reference and the email address used at checkout. Payment and order status may need to be verified before fulfilment begins. Contact us if you are unsure whether your order was received.",
  ] },
  { id: "processing", heading: "Order processing", paragraphs: [
    "Processing includes reviewing the order and preparing the pieces for dispatch. Processing time can vary with the item and its availability. The store owner must confirm the usual processing timeframe.",
  ] },
  { id: "domestic", heading: "Shipping within India", paragraphs: [
    "Delivery availability depends on the destination and the shipping options configured at checkout. Enter your full address and PIN code to see the available options before placing your order.",
  ] },
  { id: "international", heading: "International shipping", paragraphs: [
    "International delivery is available only where an option is offered at checkout. If your destination is not listed, contact customer care to ask about availability before ordering. The owner must confirm the countries served.",
  ] },
  { id: "estimates", heading: "Delivery estimates", paragraphs: [
    "Delivery times depend on preparation, destination and transit conditions. Any estimate shown at checkout or in an order update is an estimate, not a guaranteed delivery date. Confirm the store's usual domestic and international estimates before publication.",
  ] },
  { id: "charges", heading: "Shipping charges", paragraphs: [
    "Applicable shipping charges and any available shipping offers should be shown at checkout before payment. Charges may vary by destination and order. The owner must confirm shipping rates and any free-shipping thresholds.",
  ] },
  { id: "tracking", heading: "Shipment tracking", paragraphs: [
    "Where tracking information is available, check your order details or shipment communications for the reference. If you cannot find it, contact us with your order number and we can check the available status.",
  ] },
  { id: "customs", heading: "Customs duties and taxes", paragraphs: [
    "International orders may be subject to import duties, taxes or handling charges in the destination country. These depend on local rules. The store owner must confirm whether such charges are included or payable by the recipient for each supported destination.",
  ] },
  { id: "delays", heading: "Delivery delays", paragraphs: [
    "Weather, holidays, carrier disruptions and customs processing can affect transit. If a shipment is taking longer than expected, contact us with your order reference so we can review its status.",
  ] },
  { id: "lost-damaged", heading: "Lost or damaged parcels", paragraphs: [
    "If a parcel appears lost or arrives damaged, contact customer care as soon as reasonably possible. Share your order reference and any tracking information or photographs of the packaging and item. We will review the issue and explain the next steps available to you.",
  ] },
  { id: "addresses", heading: "Incorrect delivery addresses", paragraphs: [
    "Check your name, phone number, street address and PIN or postal code before placing an order. If you spot an error, contact us promptly. We will check whether the address can still be updated; changes may not be possible after dispatch.",
  ] },
];

export default function ShippingPolicyPage() {
  return <PolicyDocument title="Shipping Policy"
    intro="Information about order preparation, delivery, tracking and help with shipments."
    notice={{ title: "Owner details to confirm", text: "Processing and delivery estimates, shipping rates, free-shipping thresholds, supported international destinations and responsibility for customs charges require owner confirmation." }}
    sections={sections} />;
}
