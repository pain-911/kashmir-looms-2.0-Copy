"use client";

import Link from "next/link";

export default function StorefrontError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="page-wrap"><section className="empty-state" role="alert">
    <p className="eyebrow">KASHMIR LOOMS</p>
    <h1>This page could not be loaded.</h1>
    <p>Please try again, or return to the collection.</p>
    <div className="purchase-row"><button className="button button-dark" type="button" onClick={reset}>Try again</button><Link className="button button-outline" href="/shop">Visit the shop</Link></div>
  </section></main>;
}
