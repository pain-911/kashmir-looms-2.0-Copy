import Link from "next/link";
import styles from "@/components/admin-data.module.css";

export default function AdminSettingsPage() {
  return <>
    <section className="account-card">
      <h2>Account profile</h2>
      <p>Use your existing Kashmir Looms account page to update your name, phone and default address.</p>
      <div className={styles.actions}><Link href="/account">Open account settings →</Link></div>
    </section>
    <section className="account-card">
      <h2>Store settings</h2>
      <p>Manage the delivery destinations and promotional codes shown at checkout.</p>
      <div className={styles.actions}><Link href="/admin/shipping">Shipping rules →</Link><Link href="/admin/coupons">Coupons →</Link></div>
    </section>
  </>;
}
