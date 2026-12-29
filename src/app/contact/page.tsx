import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CareHeading, instagramUrl, supportEmail } from "@/components/care-layout";
import { ContactEnquiryForm } from "@/components/contact-enquiry-form";
import styles from "@/components/care-pages.module.css";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Kashmir Looms for help with products, orders, delivery and privacy enquiries.",
};

export default function ContactPage() {
  return (
    <main className={styles.page}>
      <CareHeading eyebrow="Kashmir Looms · Customer care" title="Welcome to customer care."
        intro="From choosing a piece to following an order, our team is here to help. Send us an enquiry or get in touch using the details below." />
      <div className={styles.contactLayout}>
        <section className={styles.formPanel}>
          <p className={styles.smallLabel}>Customer enquiry</p>
          <h2>How can we help?</h2>
          <p>For an order enquiry, include your order number so we can find the details more easily.</p>
          <ContactEnquiryForm />
        </section>
        <aside className={styles.contactPanel}>
          <h2>Contact details</h2>
          <div className={styles.contactItem}>
            <h3>Email</h3>
            <a href={"mailto:" + supportEmail}>{supportEmail} <ArrowUpRight size={14} aria-hidden /></a>
          </div>
          <div className={styles.contactItem}>
            <h3>Instagram</h3>
            <a href={instagramUrl} target="_blank" rel="noreferrer">@kashmir_looms <ArrowUpRight size={14} aria-hidden /></a>
          </div>
          <div className={styles.contactItem}>
            <h3>Visit or write to us</h3>
            <p>Khan Masjid Complex, Gojwara, Srinagar, Jammu and Kashmir 190002, India.</p>
          </div>
          <div className={styles.contactItem}>
            <h3>Helpful policies</h3>
            <p><Link href="/policies/returns">Returns &amp; refunds</Link></p>
            <p><Link href="/policies/shipping">Shipping policy</Link></p>
            <p><Link href="/policies/privacy">Privacy policy</Link></p>
          </div>
        </aside>
      </div>
    </main>
  );
}
