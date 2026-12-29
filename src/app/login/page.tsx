import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in or create an account" };
export default function LoginPage() { return <main className="page-wrap"><AuthForm /></main>; }
