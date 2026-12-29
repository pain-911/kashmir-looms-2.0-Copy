"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useStore } from "@/components/store-provider";
import { BrandLogo } from "@/components/brand-logo";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const { cart, wishlist } = useStore();
  const bagCount = cart.reduce((total, line) => total + line.quantity, 0);
  const nav = [{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: "Collections", href: "/collections" }, { label: "Our story", href: "/story" }, { label: "Contact", href: "/contact" }];

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`/shop?q=${encodeURIComponent(query)}`);
    setSearchOpen(false);
    setMenuOpen(false);
  }

  return (
    <div className="site-header-shell">
      <div className="announcement"><span>THE ART OF KASHMIR, WOVEN INTO ELEGANCE</span><Link href="/shop">Discover the collection <span aria-hidden>↗</span></Link></div>
      <header className="site-header">
        <button className="icon-button mobile-menu-button" aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        <BrandLogo />
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map((item) => <Link key={item.href} href={item.href} className={pathname === item.href ? "active" : ""} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}
        </nav>
        <div className="header-actions">
          <button className="icon-button search-toggle" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)}><Search size={18} /></button>
          <Link className="icon-button header-account" href="/account" aria-label="My account"><UserRound size={18} /></Link>
          <Link className="icon-button header-wish" href="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}><Heart size={18} />{wishlist.length > 0 && <span className="action-count">{wishlist.length}</span>}</Link>
          <Link className="icon-button bag-icon-button" href="/cart" aria-label={`Shopping bag, ${bagCount} items`}><ShoppingBag className="bag-icon-mark" size={18} />{bagCount > 0 && <span className="action-count bag-count">{bagCount}</span>}</Link>
        </div>
        {searchOpen && <form className="search-panel" onSubmit={submitSearch}><Search size={17} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the collection" aria-label="Search the collection" /><button type="submit">Search</button><button type="button" className="search-close" aria-label="Close search" onClick={() => setSearchOpen(false)}><X size={17} /></button></form>}
      </header>
      <AnimatePresence>
        {menuOpen && <motion.div className="mobile-menu" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}><nav aria-label="Mobile navigation">{nav.map((item) => <Link key={item.href} onClick={() => setMenuOpen(false)} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.label}<span>↗</span></Link>)}<Link onClick={() => setMenuOpen(false)} href="/account">My account<span>↗</span></Link></nav><p>THE ART OF KASHMIR, WOVEN INTO ELEGANCE.</p></motion.div>}
      </AnimatePresence>
    </div>
  );
}
