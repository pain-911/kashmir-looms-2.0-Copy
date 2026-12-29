"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  BarChart3, Boxes, ChevronRight, ClipboardList, LayoutDashboard, Mail,
  Menu, Package, Settings, Store, Ticket, Truck, Users, X,
} from "lucide-react";
import styles from "./admin-shell.module.css";

const groups = [
  { label: "Store", links: [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/inventory", label: "Inventory", icon: Boxes },
    { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  ] },
  { label: "Operations", links: [
    { href: "/admin/customers", label: "Customers", icon: Users },
    { href: "/admin/enquiries", label: "Enquiries", icon: Mail },
    { href: "/admin/shipping", label: "Shipping", icon: Truck },
    { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  ] },
  { label: "Account", links: [
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ] },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const current = groups.flatMap((group) => group.links).find((link) =>
    link.href === pathname || (link.href !== "/admin" && pathname?.startsWith(`${link.href}/`))
  );
  return (
    <main className={styles.shell}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarTop}>
          <Link href="/admin" className={styles.brand} onClick={() => setMenuOpen(false)}>
            <span className={styles.monogram} aria-hidden>KL</span>
            <span><strong>Kashmir Looms</strong><small>Store administration</small></span>
          </Link>
          <button className={styles.menuButton} type="button" aria-label={menuOpen ? "Close dashboard navigation" : "Open dashboard navigation"} aria-expanded={menuOpen} aria-controls="admin-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <nav id="admin-navigation" aria-label="Admin navigation" className={`${styles.navigation} ${menuOpen ? styles.open : ""}`}>
          {groups.map((group) => <div className={styles.navGroup} key={group.label}>
            <p>{group.label}</p>
            {group.links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={current?.href === href ? "page" : undefined} onClick={() => setMenuOpen(false)}>
              <Icon size={18} strokeWidth={1.7} aria-hidden /><span>{label}</span>
              {current?.href === href && <ChevronRight size={15} aria-hidden className={styles.chevron} />}
            </Link>)}
          </div>)}
          <Link href="/" className={styles.storeLink} onClick={() => setMenuOpen(false)}><Store size={17} aria-hidden /> View storefront</Link>
        </nav>
      </aside>
      <div className={styles.content}>
        <header className={styles.heading}>
          <p>Kashmir Looms <span aria-hidden> / </span> Administration</p>
          <h1>{pathname?.startsWith("/admin/orders/") ? "Order details" : current?.label ?? "Store administration"}</h1>
        </header>
        <div className={styles.pages}>{children}</div>
      </div>
    </main>
  );
}
