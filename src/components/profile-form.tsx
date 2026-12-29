"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Address = { id?: string; recipient: string; line1: string; line2: string; city: string; region: string; postal_code: string; country_code: string; phone: string };
type SavedAddress = { [K in keyof Address]?: Address[K] | null };

function initialDeliveryAddress(saved: SavedAddress | null | undefined, name: string, phone: string): Address {
  return {
    id: saved?.id ?? undefined,
    recipient: saved?.recipient ?? name,
    line1: saved?.line1 ?? "",
    line2: saved?.line2 ?? "",
    city: saved?.city ?? "",
    region: saved?.region ?? "",
    postal_code: saved?.postal_code ?? "",
    country_code: saved?.country_code ?? "IN",
    phone: saved ? saved.phone ?? "" : phone,
  };
}

export function ProfileForm({ userId, initialName, initialPhone, initialAddress }: { userId: string; initialName: string; initialPhone: string; initialAddress?: SavedAddress | null }) {
  const router = useRouter();
  const saving = useRef(false);
  const addressTouched = useRef(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(true);
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState<Address>(() => initialDeliveryAddress(initialAddress, initialName, initialPhone));
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    };
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;
    if (!name.trim()) {
      setStatus("Enter your full name before saving.");
      return;
    }
    const saveAddress = Boolean(address.id || addressTouched.current || address.line1.trim());
    if (saveAddress && (!address.recipient.trim() || !address.line1.trim() || !address.city.trim() || !address.region.trim() || !address.postal_code.trim() || !/^[A-Za-z]{2}$/.test(address.country_code.trim()))) {
      setStatus("Enter the recipient, address, city, state or region, postal code and a two-letter country code.");
      return;
    }
    saving.current = true;
    setBusy(true); setStatus("");
    let profileSaved = false;
    let completed = false;
    try {
      const supabase = createClient();
      const profileDetails = { full_name: name.trim(), phone: phone.trim() || null, updated_at: new Date().toISOString() };
      const profile = await supabase.from("profiles").update(profileDetails).eq("id", userId).select("id").maybeSingle();
      if (profile.error) throw new Error(`Profile update failed. ${profile.error.message}`);
      if (!profile.data) {
        const created = await supabase.from("profiles").insert({ id: userId, ...profileDetails }).select("id").maybeSingle();
        if (created.error) throw new Error(`The profile could not be created. ${created.error.message}`);
        if (!created.data) throw new Error("The profile save could not be confirmed. Please try again.");
      }
      profileSaved = true;
      if (saveAddress) {
        const details = { recipient: address.recipient.trim(), line1: address.line1.trim(), line2: address.line2.trim() || null, city: address.city.trim(), region: address.region.trim(), postal_code: address.postal_code.trim(), country_code: address.country_code.toUpperCase().trim(), phone: address.phone.trim() || null };
        const result = address.id
          ? await supabase.from("addresses").update(details).eq("id", address.id).eq("user_id", userId).select("id").maybeSingle()
          : await supabase.from("addresses").insert({ ...details, user_id: userId, label: "Default", is_default: true }).select("id").maybeSingle();
        if (result.error) throw new Error(`Address save failed. ${result.error.message}`);
        if (!result.data) throw new Error("The address save could not be confirmed. Refresh your account before trying again.");
        const savedAddressId = result.data.id;
        if (mounted.current && !address.id) setAddress((current) => ({ ...current, id: savedAddressId }));
      }
      completed = true;
      if (mounted.current) {
        setStatus("Your details have been saved.");
        redirectTimer.current = setTimeout(() => router.replace("/"), 1400);
      }
    } catch (error) {
      if (mounted.current) {
        const message = error instanceof Error ? error.message : "Please try again.";
        setStatus(profileSaved ? `Profile saved, but the delivery address could not be saved. ${message}` : `Could not save your details. ${message}`);
      }
    } finally {
      if (!completed) {
        saving.current = false;
        if (mounted.current) setBusy(false);
      }
    }
  }
  function update(key: keyof Address, value: string) { addressTouched.current = true; setAddress((current) => ({ ...current, [key]: value })); }
  return <form className="account-card" onSubmit={save}>
    <h2>Your details</h2><p>Update your profile and save a default delivery address.</p>
    <div className="field-grid"><div className="field"><label htmlFor="profile-name">Full name</label><input id="profile-name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></div><div className="field"><label htmlFor="profile-phone">Phone</label><input id="profile-phone" autoComplete="tel" maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
      <div className="field"><label htmlFor="address-recipient">Delivery recipient</label><input id="address-recipient" autoComplete="shipping name" required={Boolean(address.line1.trim())} maxLength={120} value={address.recipient} onChange={(e) => update("recipient", e.target.value)} /></div>
      <div className="field"><label htmlFor="address-phone">Delivery phone (optional)</label><input id="address-phone" type="tel" autoComplete="shipping tel" maxLength={30} value={address.phone} onChange={(e) => update("phone", e.target.value)} /></div>
      <div className="field full-field"><label htmlFor="address-line1">Address</label><input id="address-line1" required={Boolean(address.line1)} autoComplete="address-line1" maxLength={180} value={address.line1} onChange={(e) => update("line1", e.target.value)} placeholder="Street and house number" /></div>
      <div className="field full-field"><label htmlFor="address-line2">Apartment or area (optional)</label><input id="address-line2" autoComplete="address-line2" maxLength={180} value={address.line2} onChange={(e) => update("line2", e.target.value)} /></div>
      <div className="field"><label htmlFor="address-city">City</label><input id="address-city" required={Boolean(address.line1)} autoComplete="address-level2" maxLength={100} value={address.city} onChange={(e) => update("city", e.target.value)} /></div><div className="field"><label htmlFor="address-region">State / region</label><input id="address-region" required={Boolean(address.line1)} autoComplete="address-level1" maxLength={100} value={address.region} onChange={(e) => update("region", e.target.value)} /></div>
      <div className="field"><label htmlFor="address-postal">Postal code</label><input id="address-postal" required={Boolean(address.line1)} autoComplete="postal-code" maxLength={20} value={address.postal_code} onChange={(e) => update("postal_code", e.target.value)} /></div><div className="field"><label htmlFor="address-country">Country code (2 letters)</label><input id="address-country" required={Boolean(address.line1)} pattern="[A-Za-z]{2}" maxLength={2} value={address.country_code} onChange={(e) => update("country_code", e.target.value.toUpperCase())} /></div>
    </div>{status && <p className="form-message" role="status">{status}</p>}<button className="button button-dark" disabled={busy}>{busy ? "Saving…" : "Save details"}</button>
  </form>;
}
