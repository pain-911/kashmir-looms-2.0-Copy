import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ message: "Payment processing is unavailable in the portfolio demo." }, { status: 410 });
}
