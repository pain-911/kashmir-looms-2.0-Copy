"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/money";

type Coupon = { id: string; code: string; discount_type: "percent" | "fixed"; discount_value: number; minimum_subtotal: number; uses_limit: number | null; uses_count: number; active: boolean };
const blank = { code: "", discount_type: "percent" as "percent" | "fixed", discount_value: "", minimum_subtotal: "0", uses_limit: "", active: true };

export function AdminCouponManager({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const [coupons, setCoupons] = useState(initialCoupons);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  function edit(coupon: Coupon) { setEditingId(coupon.id); setForm({ code: coupon.code, discount_type: coupon.discount_type, discount_value: String(coupon.discount_value), minimum_subtotal: String(coupon.minimum_subtotal), uses_limit: coupon.uses_limit === null ? "" : String(coupon.uses_limit), active: coupon.active }); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    const payload = { code: form.code.trim().toUpperCase(), discount_type: form.discount_type, discount_value: Number(form.discount_value), minimum_subtotal: Number(form.minimum_subtotal), uses_limit: form.uses_limit ? Number(form.uses_limit) : null, active: form.active };
    const supabase = createClient();
    const result = editingId
      ? await supabase.from("coupons").update(payload).eq("id", editingId).select("id,code,discount_type,discount_value,minimum_subtotal,uses_limit,uses_count,active").single()
      : await supabase.from("coupons").insert(payload).select("id,code,discount_type,discount_value,minimum_subtotal,uses_limit,uses_count,active").single();
    if (result.error) setNotice(result.error.message); else { const coupon = result.data as Coupon; setCoupons((current) => [...current.filter((item) => item.id !== coupon.id), coupon].sort((a, b) => a.code.localeCompare(b.code))); setForm(blank); setEditingId(""); setNotice("Coupon saved."); }
    setBusy(false);
  }
  async function remove(coupon: Coupon) {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;
    setBusy(true); const result = await createClient().from("coupons").delete().eq("id", coupon.id);
    if (result.error) setNotice(result.error.message); else setCoupons((current) => current.filter((item) => item.id !== coupon.id)); setBusy(false);
  }
  return <><section className="account-card"><div className="account-section-title"><div><h2>{editingId ? `Edit ${form.code}` : "Create a coupon"}</h2><p>Discounts are validated and calculated inside the checkout database transaction.</p></div></div><form onSubmit={save}><div className="field-grid"><div className="field"><label htmlFor="coupon-code-admin">Code</label><input id="coupon-code-admin" required pattern="[A-Za-z0-9_-]+" maxLength={40} value={form.code} onChange={(event) => setForm((current) => ({ ...current, code: event.target.value.toUpperCase() }))} /></div><div className="field"><label htmlFor="coupon-type-admin">Discount type</label><select id="coupon-type-admin" value={form.discount_type} onChange={(event) => setForm((current) => ({ ...current, discount_type: event.target.value as "percent" | "fixed" }))}><option value="percent">Percentage</option><option value="fixed">Fixed INR amount</option></select></div><div className="field"><label htmlFor="coupon-value-admin">{form.discount_type === "percent" ? "Percent off" : "INR off"}</label><input id="coupon-value-admin" required type="number" min="1" max={form.discount_type === "percent" ? 100 : undefined} step="1" value={form.discount_value} onChange={(event) => setForm((current) => ({ ...current, discount_value: event.target.value }))} /></div><div className="field"><label htmlFor="coupon-min-admin">Minimum subtotal (INR)</label><input id="coupon-min-admin" required type="number" min="0" step="1" value={form.minimum_subtotal} onChange={(event) => setForm((current) => ({ ...current, minimum_subtotal: event.target.value }))} /></div><div className="field"><label htmlFor="coupon-limit-admin">Maximum uses (optional)</label><input id="coupon-limit-admin" type="number" min="1" step="1" value={form.uses_limit} onChange={(event) => setForm((current) => ({ ...current, uses_limit: event.target.value }))} /></div></div><label className="check-field"><input type="checkbox" checked={form.active} onChange={(event) => setForm((current) => ({ ...current, active: event.target.checked }))} /> Active at checkout</label>{notice && <p className="form-message" role="status">{notice}</p>}<button className="button button-dark" disabled={busy}>{busy ? "Saving…" : "Save coupon"}</button>{editingId && <button className="admin-action" type="button" onClick={() => { setEditingId(""); setForm(blank); }}>Cancel edit</button>}</form></section><section className="account-card"><h2>Coupons</h2>{!coupons.length ? <p className="empty-inline">No coupons have been created.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Code</th><th>Discount</th><th>Minimum</th><th>Uses</th><th>State</th><th /></tr></thead><tbody>{coupons.map((coupon) => <tr key={coupon.id}><td><strong>{coupon.code}</strong></td><td>{coupon.discount_type === "percent" ? `${coupon.discount_value}%` : formatINR(coupon.discount_value)}</td><td>{formatINR(coupon.minimum_subtotal)}</td><td>{coupon.uses_count}{coupon.uses_limit === null ? "" : ` / ${coupon.uses_limit}`}</td><td>{coupon.active ? "Active" : "Paused"}</td><td><button className="admin-action" type="button" onClick={() => edit(coupon)}>Edit</button> <button className="admin-action" type="button" disabled={busy} onClick={() => void remove(coupon)}>Delete</button></td></tr>)}</tbody></table></div>}</section></>;
}
