import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const inputSchema = z.object({ email: z.string().trim().email().max(254) });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ message: "Newsletter sign-up is unavailable until the store database is connected." }, { status: 503 });
  const { error } = await supabase.from("newsletter_subscribers").insert({ email: parsed.data.email.toLowerCase(), active: true });
  if (error && error.code !== "23505") return NextResponse.json({ message: "We could not save your email just now. Please try again." }, { status: 503 });
  return NextResponse.json({ message: "You are on the list." });
}
