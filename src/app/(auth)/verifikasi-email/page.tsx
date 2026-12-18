import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { AuthShell } from "@/components/layout/auth-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Verifikasi Email", robots: { index: false } };

export default function VerifyEmailPage() {
  return (
    <AuthShell title="Cek email Anda" subtitle="Kami telah mengirim tautan verifikasi untuk mengaktifkan akun.">
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-card">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-soft text-primary"><MailCheck className="h-8 w-8" /></div>
        <p className="text-sm leading-relaxed text-muted-foreground">Klik tautan di email untuk memverifikasi akun, lalu masuk. Jika tidak ada, periksa folder spam.</p>
        <ButtonLink href="/masuk" className="mt-6 w-full">Ke halaman masuk</ButtonLink>
        <p className="mt-4 text-xs text-muted-foreground">Salah email? <Link href="/daftar" className="font-semibold text-primary">Daftar ulang</Link></p>
      </div>
    </AuthShell>
  );
}
