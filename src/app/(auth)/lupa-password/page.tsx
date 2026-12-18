import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { EmailOnlyForm } from "@/components/layout/auth-forms";
import { forgotPassword } from "@/features/auth/actions";

export const metadata: Metadata = { title: "Lupa Kata Sandi", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell title="Lupa kata sandi?" subtitle="Masukkan email Anda, kami kirim tautan untuk membuat kata sandi baru." footer={<Link href="/masuk" className="font-bold text-primary hover:underline">Kembali ke halaman masuk</Link>}>
      <EmailOnlyForm action={forgotPassword} />
    </AuthShell>
  );
}
