"use client";

import Link from "next/link";
import { useState } from "react";
import { hasSupabaseConfig, createClient } from "@/lib/supabase/client";

export function AuthForm({ initialMode = "signin" }: { initialMode?: "signin" | "signup" | "reset" }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!hasSupabaseConfig) return <div className="setup-note"><p className="eyebrow">ACCOUNT SETUP</p><h2>Connect your Supabase project.</h2><p>Authentication uses Supabase Auth with secure, HTTP-only session cookies. Add your project URL and publishable key to <code>.env.local</code>, then run the SQL migration.</p><code>NEXT_PUBLIC_SUPABASE_URL=…<br />NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=…</code></div>;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    try {
      const supabase = createClient();
      if (mode === "reset") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` });
        if (resetError) throw resetError;
        setMessage("If an account uses that email, we’ve sent a password reset link.");
      } else if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name }, emailRedirectTo: `${window.location.origin}/auth/callback?next=/account` } });
        if (signUpError) throw signUpError;
        setMessage("Check your inbox for the verification link to finish creating your account.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        window.location.assign(new URLSearchParams(window.location.search).get("next") ?? "/account");
      }
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }

  return <form className="form-card" onSubmit={submit}><p className="eyebrow">YOUR KASHMIR LOOMS ACCOUNT</p><h1>{mode === "signup" ? "Make yourself at home." : mode === "reset" ? "Reset your password." : "Welcome back."}</h1><p>{mode === "signup" ? "Create an account to keep your details and orders together." : mode === "reset" ? "We’ll email you a secure link to choose a new password." : "Sign in to see your account, saved pieces, and orders."}</p>{mode === "signup" && <div className="field"><label htmlFor="full-name">Your name</label><input id="full-name" autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></div>}<div className="field"><label htmlFor="auth-email">Email address</label><input id="auth-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} /></div>{mode !== "reset" && <div className="field"><label htmlFor="auth-password">Password</label><input id="auth-password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} /><span className="size-note">Use at least 8 characters.</span></div>}{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status">{message}</p>}<button className="button button-dark" disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}</button>{mode === "signin" && <p className="form-switch"><button type="button" onClick={() => setMode("reset")}>Forgot your password?</button></p>}<p className="form-switch">{mode === "signup" ? "Already have an account? " : "New here? "}<button type="button" onClick={() => { setError(""); setMessage(""); setMode(mode === "signup" ? "signin" : "signup"); }}>{mode === "signup" ? "Sign in" : "Create an account"}</button></p><p className="form-switch"><Link href="/shop">Continue browsing</Link></p></form>;
}
