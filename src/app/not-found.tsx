import Link from "next/link";

export default function NotFound() {
  return <main className="page-wrap"><section className="empty-state">
    <p className="eyebrow">KASHMIR LOOMS</p>
    <h1>Page not found.</h1>
    <p>This page or piece may have moved. Explore the collection to find something new.</p>
    <div className="purchase-row"><Link className="button button-dark" href="/shop">Visit the shop</Link><Link className="button button-outline" href="/">Back to home</Link></div>
  </section></main>;
}
