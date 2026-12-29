import { AdminNotice, AdminPagination } from "@/components/admin-list-tools";
import styles from "@/components/admin-data.module.css";
import { adminPageSize, formatAdminDate, getListPage } from "@/lib/admin-list";
import { enquirySubjects } from "@/lib/contact";
import { requireAdmin } from "@/lib/supabase/require-user";

export default async function EnquiriesPage({ searchParams }: {
  searchParams: Promise<{ page?: string; subject?: string }>;
}) {
  const { supabase } = await requireAdmin();
  if (!supabase) return null;
  const params = await searchParams;
  const page = getListPage(params.page);
  const subject = enquirySubjects.find((option) => option === params.subject) ?? "";
  const start = (page - 1) * adminPageSize;
  let query = supabase.from("contact_enquiries")
    .select("id,full_name,email,phone,subject,message,created_at", { count: "exact" })
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .range(start, start + adminPageSize - 1);
  if (subject) query = query.eq("subject", subject);
  const { data, count, error } = await query;
  if (error) return <AdminNotice title="Enquiries unavailable">The enquiry list could not be loaded. Please try again.</AdminNotice>;
  return <section className="account-card">
    <div className="account-section-title"><div><h2>Customer enquiries</h2><p>Review messages submitted through the contact page.</p></div></div>
    <form className={styles.filters} action="/admin/enquiries" method="get">
      <label>Subject<select name="subject" defaultValue={subject}><option value="">All subjects</option>{enquirySubjects.map((option) => <option key={option}>{option}</option>)}</select></label>
      <button type="submit">Filter enquiries</button>
    </form>
    {!data?.length ? <p className="empty-inline">No enquiries match this view.</p> :
      <div className={styles.list}>{data.map((entry) => <details className={styles.entry} key={entry.id}>
        <summary>{entry.subject} · {entry.full_name}</summary>
        <p><small>Received {formatAdminDate(entry.created_at)}</small></p>
        <p>Email <a href={`mailto:${encodeURIComponent(entry.email)}`}>{entry.email}</a>{entry.phone ? ` · ${entry.phone}` : ""}</p>
        <p className={styles.message}>{entry.message}</p>
      </details>)}</div>}
    <AdminPagination path="/admin/enquiries" page={page} total={count ?? 0} filters={{ subject }} />
  </section>;
}
