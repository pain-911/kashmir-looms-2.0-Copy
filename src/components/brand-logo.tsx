import Link from "next/link";

export function BrandLogo({ footer = false }: { footer?: boolean }) {
  return (
    <Link className={`brand-lockup brand-lockup-${footer ? "footer" : "header"}`} href="/" aria-label="Kashmir Looms home">
      <svg className="brand-mark" viewBox="0 0 48 48" role="img" aria-label="Kashmir Looms floral emblem">
        <g>
          <path d="M24 5.5c-4 5.2-6.1 9.5-5 13.2 1 3.3 3.2 4.8 5 5.1 1.8-.3 4-1.8 5-5.1 1.1-3.7-1-8-5-13.2Z" />
          <path d="M42.5 24c-5.2-4-9.5-6.1-13.2-5-3.3 1-4.8 3.2-5.1 5 0 1.8 1.8 4 5.1 5 3.7 1.1 8-1 13.2-5Z" />
          <path d="M24 42.5c4-5.2 6.1-9.5 5-13.2-1-3.3-3.2-4.8-5-5.1-1.8.3-4 1.8-5 5.1-1.1 3.7 1 8 5 13.2Z" />
          <path d="M5.5 24c5.2 4 9.5 6.1 13.2 5 3.3-1 4.8-3.2 5.1-5 0-1.8-1.8-4-5.1-5C15 17.9 10.7 20 5.5 24Z" />
          <path d="M10.4 10.4c.2 6 1.5 10.6 5.1 12.8 2.8 1.8 5.5 1.5 6.9.8.7-1.4 1-4.1-.8-6.9-2.2-3.6-6.8-4.9-12.8-5.1Z" />
          <path d="M37.6 37.6c-.2-6-1.5-10.6-5.1-12.8-2.8-1.8-5.5-1.5-6.9-.8-.7 1.4-1 4.1.8 6.9 2.2 3.6 6.8 4.9 12.8 5.1Z" />
          <path d="M37.6 10.4c-6 .2-10.6 1.5-12.8 5.1-1.8 2.8-1.5 5.5-.8 6.9 1.4.7 4.1 1 6.9-.8 3.6-2.2 4.9-6.8 5.1-12.8Z" />
          <path d="M10.4 37.6c6-.2 10.6-1.5 12.8-5.1 1.8-2.8 1.5-5.5.8-6.9-1.4-.7-4.1-1-6.9.8-3.6 2.2-4.9 6.8-5.1 12.8Z" />
          <circle cx="24" cy="24" r="2.2" />
        </g>
      </svg>
      <span className="brand-wordmark-wrap">
        <span className="brand-name">KASHMIR LOOMS</span>
        <span className="brand-tagline">THE ART OF KASHMIR</span>
      </span>
    </Link>
  );
}
