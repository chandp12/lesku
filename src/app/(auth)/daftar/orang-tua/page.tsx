import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/layout/auth-shell";
import { RegisterForm } from "@/components/layout/auth-forms";
import { RoleChip } from "@/components/layout/role-chip";
import { registerParent } from "@/features/auth/actions";

export const metadata: Metadata = { title: "Daftar Orang Tua", robots: { index: false } };

export default function Page() {
  return (
    <AuthShell chip={<RoleChip role="PARENT" />} title="Daftarkan anak Anda" subtitle="Buat akun orang tua. Anda bisa menambahkan lebih dari satu anak." footer={<>Sudah punya akun? <Link href="/masuk/orang-tua" className="font-bold text-primary hover:underline">Masuk</Link><br />Ingin mengajar? <Link href="/daftar/guru" className="font-bold text-primary hover:underline">Daftar sebagai guru</Link></>}>
      <RegisterForm action={registerParent} />
    </AuthShell>
  );
}
