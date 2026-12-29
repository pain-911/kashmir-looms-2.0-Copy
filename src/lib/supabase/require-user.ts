import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = await createClient();
  if (!supabase) return { supabase: null, userId: null, email: null };
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/login?next=/account");
  return { supabase, userId: claims.sub, email: typeof claims.email === "string" ? claims.email : null };
}

export async function requireAdmin() {
  const supabase = await createClient();

  if (!supabase) {
    return {
      supabase: null,
      userId: null,
      email: null,
      isAdmin: false,
    };
  }

  const { data, error } = await supabase.auth.getClaims();

  const userId =
    typeof data?.claims?.sub === "string"
      ? data.claims.sub
      : null;

  if (error || !userId) {
    return {
      supabase,
      userId: null,
      email: null,
      isAdmin: false,
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  return {
    supabase,
    userId,
    email:
  typeof data?.claims?.email === "string"
    ? data.claims.email
    : null,
    isAdmin: !profileError && profile?.role === "admin",
  };
}
