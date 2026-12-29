"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/money";

type Rule = { country_code: string; fee: number; free_over: number | null; delivery_note: string; active: boolean };
const empty = { country_code: "IN", fee: "", free_over: "", delivery_note: "", active: true };

export function AdminShippingManager({ initialRules }: { initialRules: Rule[] }) {
  const [rules, setRules] = useState(initialRules);
  const [form, setForm] = useState(empty);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  function edit(rule: Rule) { setForm({ country_code: rule.country_code, fee: String(rule.fee), free_over: rule.free_over === null ? "" : String(rule.free_over), delivery_note: rule.delivery_note, active: rule.active }); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    const row: Rule = { country_code: form.country_code.trim().toUpperCase(), fee: Number(form.fee), free_over: form.free_over === "" ? null : Number(form.free_over), delivery_note: form.delivery_note.trim(), active: form.active };
    const result = await createClient().from("shipping_rules").upsert(row, { onConflict: "country_code" });
    if (result.error) setNotice(result.error.message); else { setRules((current) => [...current.filter((item) => item.country_code !== row.country_code), row].sort((a, b) => a.country_code.localeCompare(b.country_code))); setForm(empty); setNotice("Shipping rule saved."); }
    setBusy(false);
  }
  async function remove(rule: Rule) {
    if (!window.confirm(`Remove shipping to ${rule.country_code}? Customers in that country will not be able to check out.`)) return;
    setBusy(true); const result = await createClient().from("shipping_rules").delete().eq("country_code", rule.country_code);
    if (result.error) setNotice(result.error.message); else setRules((current) => current.filter((item) => item.country_code !== rule.country_code));
    setBusy(false);
  }
  return <><section className="account-card"><div className="account-section-title"><div><h2>India shipping rule</h2><p>Use only fees and delivery notes confirmed by your fulfilment partner.</p></div></div><form onSubmit={save}><div className="field-grid"><div className="field"><label htmlFor="shipping-country">Country code</label><input id="shipping-country" value={form.country_code} readOnly /></div><div className="field"><label htmlFor="shipping-fee">Shipping fee (INR)</label><input id="shipping-fee" required type="number" min="0" step="1" value={form.fee} onChange={(event) => setForm((current) => ({ ...current, fee: event.target.value }))} /></div><div className="field"><label htmlFor="shipping-free">Free shipping threshold (optional, INR)</label><input id="shipping-free" type="number" min="0" step="1" value={form.free_over} onChange={(event) => setForm((current) => ({ ...current, free_over: event.target.value }))} /></div><div className="field"><label htmlFor="shipping-note">Delivery information</label><input id="shipping-note" maxLength={240} value={form.delivery_note} onChange={(event) => setForm((current) => ({ ...current, delivery_note: event.target.value }))} placeholder="Confirmed delivery guidance" /></div></div><label className="check-field"><input type="checkbox" checked={form.active} onChange={(event) => setForm((current) => ({ ...current, active: event.target.checked }))} /> Offer this destination at checkout</label>{notice && <p className="form-message" role="status">{notice}</p>}<button className="button button-dark" disabled={busy}>{busy ? "Saving…" : "Save shipping rule"}</button>{form.country_code && <button className="admin-action" type="button" onClick={() => setForm(empty)}>Clear form</button>}</form></section><section className="account-card"><h2>Configured destinations</h2>{!rules.length ? <p className="empty-inline">No shipping destinations are configured. Checkout remains unavailable until you add a confirmed rule.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Country</th><th>Fee</th><th>Free over</th><th>Delivery note</th><th>State</th><th /></tr></thead><tbody>{rules.map((rule) => <tr key={rule.country_code}><td>{rule.country_code}</td><td>{formatINR(rule.fee)}</td><td>{rule.free_over === null ? "Not offered" : formatINR(rule.free_over)}</td><td>{rule.delivery_note || "—"}</td><td>{rule.active ? "Active" : "Paused"}</td><td><button className="admin-action" type="button" onClick={() => edit(rule)}>Edit</button> <button className="admin-action" type="button" disabled={busy} onClick={() => void remove(rule)}>Remove</button></td></tr>)}</tbody></table></div>}</section></>;
}
