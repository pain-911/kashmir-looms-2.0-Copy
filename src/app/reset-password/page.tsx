import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/reset-password-form";

export const metadata: Metadata = { title: "Reset your password" };
export default function ResetPasswordPage() { return <main className="page-wrap"><ResetPasswordForm /></main>; }
