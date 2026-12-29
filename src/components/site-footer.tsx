import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { MapPin, MoveUpRight } from "lucide-react";

export function SiteFooter() {
  const supportEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand"><BrandLogo footer /><p>The art of Kashmir, beautifully crafted.<br />Contemporary pieces inspired by Kashmir.</p>{supportEmail ? <a className="footer-email" href={`mailto:${supportEmail}`}>{supportEmail}</a> : <Link className="footer-email" href="/contact">Contact the store</Link>}</div>
        <div className="footer-column"><h3>Explore</h3><Link href="/shop">Shop all</Link><Link href="/collections">Collections</Link><Link href="/story">Our story</Link><Link href="/shop?sort=new">New arrivals</Link></div>
        <div className="footer-column"><h3>Care</h3><Link href="/contact">Contact us</Link><Link href="/policies/shipping">Shipping</Link><Link href="/policies/returns">Returns</Link><Link href="/policies/privacy">Privacy</Link></div>
        <div className="footer-note"><h3>Find us</h3><p><MapPin size={14} /> Khan Masjid Complex, Gojwara,<br />Srinagar, Jammu and Kashmir 190002, India.</p><a className="footer-instagram" href="https://www.instagram.com/kashmir_looms/" target="_blank" rel="noreferrer">Instagram <MoveUpRight size={14} /></a></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Kashmir Looms</span><span>Inspired by Kashmir.</span><Link href="/policies/terms">Terms of service</Link></div>
    </footer>
  );
}
