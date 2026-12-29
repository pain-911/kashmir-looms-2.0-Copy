import type { Metadata } from "next";
import { PolicyDocument, type PolicySection } from "@/components/care-layout";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Learn how Kashmir Looms handles personal information and privacy enquiries.",
};

const sections: PolicySection[] = [
  { id: "scope", heading: "About this policy", paragraphs: [
    "This policy describes how Kashmir Looms handles personal information when you browse the store, create an account, place an order or contact us. Kashmir Looms is based in Srinagar, Jammu and Kashmir, India. For privacy questions, email painyt911@gmail.com.",
  ] },
  { id: "collection", heading: "Information we collect", paragraphs: [
    "We receive information you provide when you use the store, including contact details, account information, delivery addresses, order details and messages. If you subscribe to store updates, we also receive your email address for that purpose.",
    "Your browser and our hosting services may provide technical information such as device and browser details, IP address and request logs to deliver and maintain the website.",
  ] },
  { id: "account", heading: "Account and personal details", paragraphs: [
    "When you create or use an account, we process information needed to authenticate you and maintain your profile. This may include your name, email, phone number and saved addresses. You can update available profile details in your account or contact us for help.",
  ] },
  { id: "orders", heading: "Order information", paragraphs: [
    "When you order, we use the items selected, order totals, delivery details, order status and payment references to process and support your purchase. We may keep records needed for accounting, customer service and applicable legal obligations.",
  ] },
  { id: "payments", heading: "Payment processing", paragraphs: [
    "Demo checkout does not collect payment details or process charges. Please do not send card details or passwords by email or through the contact form.",
  ] },
  { id: "use", heading: "How we use information", paragraphs: [
    "We use information to operate accounts, fulfil orders, arrange delivery, respond to enquiries and manage returns or other order support. We may also use it to maintain the store, prevent misuse and meet applicable legal requirements.",
    "If you choose to subscribe to updates, we use your email for that purpose. You may contact us to withdraw your subscription or other consent where applicable.",
  ] },
  { id: "cookies", heading: "Cookies and website storage", paragraphs: [
    "The store uses cookies or similar browser storage for functions such as keeping you signed in and retaining your cart or wishlist on your device. You can manage browser storage in your settings, although disabling it may affect these features.",
    "Hosting services may record technical logs. If we introduce additional analytics or tracking tools, we will update this policy to explain their use and any choices available to you.",
  ] },
  { id: "providers", heading: "Service providers", paragraphs: [
    "We use service providers to operate parts of the store, including Supabase for account and store data. Hosting and delivery providers may receive information needed to provide their services. External sites such as Instagram have their own privacy policies.",
    "We may disclose information where required by law or where necessary to respond to a lawful request. Delivery providers may receive the contact and address details needed to deliver your order.",
  ] },
  { id: "security", heading: "Data security", paragraphs: [
    "We take steps to protect personal information and limit access to people and providers who need it for their work. No online service can guarantee absolute security. Contact us if you believe your account or personal information has been misused.",
  ] },
  { id: "retention", heading: "Data retention", paragraphs: [
    "We retain information for as long as needed for the purposes described here, including fulfilling orders, supporting customers and keeping records required by law. The appropriate period depends on the type of information and relevant obligations. Contact us about information you no longer need us to hold.",
  ] },
  { id: "rights", heading: "Your privacy choices and rights", paragraphs: [
    "Depending on the law applicable to your information, you may request access to information, correction or erasure, withdraw consent where processing depends on it, or raise a grievance. India's Digital Personal Data Protection Act, 2023 and related rules have a phased commencement; available rights and exceptions depend on the provisions in force and your circumstances.",
    "Email painyt911@gmail.com with the nature of your request. We may need to verify your identity before acting. Please do not send sensitive identity documents unless we explain why they are needed and how to provide them.",
  ] },
  { id: "children", heading: "Children's privacy", paragraphs: [
    "The store is intended for adult shoppers and is not directed at children. If you believe a child has provided personal information, a parent or guardian can contact us so we can review the request and take appropriate steps.",
  ] },
  { id: "changes", heading: "Policy changes", paragraphs: [
    "We may update this policy when our practices or applicable requirements change. The current version will be available on this page. Where appropriate, we will provide additional notice of material changes.",
  ] },
  { id: "contact", heading: "Privacy enquiries", paragraphs: [
    "For privacy requests or concerns, email painyt911@gmail.com or write to Kashmir Looms, Khan Masjid Complex, Gojwara, Srinagar, Jammu and Kashmir 190002, India. Include enough detail for us to understand your request.",
  ] },
];

export default function PrivacyPolicyPage() {
  return <PolicyDocument title="Privacy Policy"
    intro="An overview of the information we use, why we use it and how to contact us about your privacy."
    notice={{ title: "Owner review before publication", text: "Confirm the providers in use, retention periods, analytics practices and designated privacy grievance contact before publishing this policy." }}
    sections={sections} />;
}
