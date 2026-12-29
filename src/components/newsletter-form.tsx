"use client";

import { useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);

  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const result = await response.json() as { message?: string };
      if (!response.ok) throw new Error(result.message ?? "We could not save your email just now.");
      setStatus("You’re on the list. Thank you.");
      setEmail("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="newsletter-form" onSubmit={subscribe} aria-busy={busy}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" /><button type="submit" disabled={busy} aria-label={busy ? "Joining the newsletter" : "Join the newsletter"}>{busy ? <LoaderCircle className="add-spinner" size={18} /> : <ArrowRight size={18} />}</button>{status && <p className="form-message" role="status">{status}</p>}</form>;
}
