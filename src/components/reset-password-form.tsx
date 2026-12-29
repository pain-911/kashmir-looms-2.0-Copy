"use client";

import { useState } from "react";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/client";

export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      if (!hasSupabaseConfig) throw new Error("Connect Supabase before resetting a password.");
      const { error: updateError } = await createClient().auth.updateUser({ password });
      if (updateError) throw updateError;
      setMessage("Your password has been updated. You can now sign in.");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We could not update your password."); }
    finally { setBusy(false); }
  }
  return <form className="form-card" onSubmit={submit}><p className="eyebrow">ACCOUNT SECURITY</p><h1>Choose a new password.</h1><p>Use at least 8 characters. You can sign in after saving it.</p><div className="field"><label htmlFor="new-password">New password</label><input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></div>{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message} <a href="/login">Sign in →</a></p>}<button className="button button-dark" disabled={busy}>{busy ? "Saving…" : "Save password"}</button></form>;
}
