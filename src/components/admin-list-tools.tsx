import Link from "next/link";
import { adminPageSize } from "@/lib/admin-list";
import styles from "./admin-data.module.css";

export function AdminPagination({ path, page, total, filters = {} }: {
  path: string; page: number; total: number; filters?: Record<string, string>;
}) {
  const pages = Math.max(1, Math.ceil(total / adminPageSize));
  function href(next: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
    if (next > 1) params.set("page", String(next));
    return params.size ? `${path}?${params}` : path;
  }
  return <nav className={styles.pagination} aria-label="Pagination">
    <span>{total} results · Page {page} of {pages}</span>
    <div>
      {page > 1 && <Link href={href(page - 1)}>Previous</Link>}
      {page < pages && <Link href={href(page + 1)}>Next</Link>}
      {page > pages && <Link href={href(1)}>First page</Link>}
    </div>
  </nav>;
}

export function AdminNotice({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="account-card"><h2>{title}</h2><p className="empty-inline">{children}</p></section>;
}
